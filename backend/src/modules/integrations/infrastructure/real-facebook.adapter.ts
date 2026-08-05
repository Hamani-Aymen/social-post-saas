import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFile } from 'fs/promises';
import { basename, join, isAbsolute } from 'path';
import { PUBLISH_ERROR_CODES, PublishFailureError } from '../domain/publish-failure.error';
import {
  AvailablePage,
  FacebookPort,
  PublishPostInput,
  PublishPostResult,
  SendMessageInput,
  SendMessageResult,
} from '../domain/ports/facebook.port';
import { graphFetch } from 'common/http/graph-http';
import { isGraphConnectTimeout, throwGraphFetchFailure } from 'common/http/graph-network-error';
import { isAbortError, withDeadline } from './with-deadline';

const GRAPH_VERSION = 'v25.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

/** Budgets for Page Videos chunked upload (SPS-41). Mutable for unit tests. */
export const VIDEO_UPLOAD_BUDGETS = {
  chunkBytes: 4 * 1024 * 1024,
  transferFinishMs: 60_000,
  pollMs: 30_000,
  pollIntervalMs: 2_000,
};

interface GraphErrorBody {
  error?: { message?: string; type?: string; code?: number; error_subcode?: number };
}

interface MeAccountsResponse {
  data?: Array<{
    id: string;
    name: string;
    access_token: string;
  }>;
}

interface GraphIdResponse {
  id?: string;
}

interface VideoStartResponse {
  upload_session_id?: string;
  video_id?: string;
  start_offset?: string | number;
  end_offset?: string | number;
}

interface VideoTransferResponse {
  start_offset?: string | number;
  end_offset?: string | number;
}

interface VideoStatusResponse {
  status?: { video_status?: string };
}

/**
 * Real Meta Graph adapter for solo/dev testing.
 *
 * Credential modes (env):
 * 1. FACEBOOK_PAGE_ID + FACEBOOK_PAGE_ACCESS_TOKEN → single Page (fastest solo path)
 * 2. FACEBOOK_USER_ACCESS_TOKEN → GET /me/accounts
 *
 * Publish uses Page token with `/me/...` endpoints (Page token scopes to that Page).
 */
@Injectable()
export class RealFacebookAdapter implements FacebookPort {
  private readonly logger = new Logger(RealFacebookAdapter.name);

  constructor(private readonly config: ConfigService) {}

  async listAvailablePages(userAccessToken?: string): Promise<AvailablePage[]> {
    // OAuth long-lived user token takes precedence over env Page credentials.
    const oauthToken = userAccessToken?.trim();
    if (oauthToken) {
      return this.listViaUserToken(oauthToken);
    }

    const pageId = this.config.get<string>('FACEBOOK_PAGE_ID')?.trim();
    const pageToken = this.config.get<string>('FACEBOOK_PAGE_ACCESS_TOKEN')?.trim();
    if (pageId && pageToken) {
      const name = this.config.get<string>('FACEBOOK_PAGE_NAME')?.trim() || 'Connected Page';
      return [{ platformPageId: pageId, name, accessToken: pageToken }];
    }

    const envUserToken = this.config.get<string>('FACEBOOK_USER_ACCESS_TOKEN')?.trim();
    if (!envUserToken) {
      throw new Error(
        'Real Facebook adapter: complete Facebook OAuth, or set FACEBOOK_PAGE_ID + ' +
          'FACEBOOK_PAGE_ACCESS_TOKEN, or FACEBOOK_USER_ACCESS_TOKEN',
      );
    }

    return this.listViaUserToken(envUserToken);
  }

  async resolveCustomerName(pageAccessToken: string, customerPsid: string): Promise<string> {
    const fallback = `Client ${customerPsid.slice(-4) || '0000'}`;
    try {
      const url =
        `${GRAPH_BASE}/${encodeURIComponent(customerPsid)}` +
        `?fields=first_name,last_name&access_token=${encodeURIComponent(pageAccessToken)}`;
      const data = await this.graphGet<{ first_name?: string; last_name?: string }>(url);
      const name = [data.first_name, data.last_name].filter(Boolean).join(' ').trim();
      return name || fallback;
    } catch {
      return fallback;
    }
  }

  private async listViaUserToken(token: string): Promise<AvailablePage[]> {
    const url = `${GRAPH_BASE}/me/accounts?fields=id,name,access_token&access_token=${encodeURIComponent(token)}`;
    const data = await this.graphGet<MeAccountsResponse>(url);
    const pages = data.data ?? [];
    if (pages.length === 0) {
      throw new Error('No Facebook Pages returned for this user token');
    }
    return pages.map((p) => ({
      platformPageId: p.id,
      name: p.name,
      accessToken: p.access_token,
    }));
  }

  async publishPost(input: PublishPostInput): Promise<PublishPostResult> {
    const token = input.pageAccessToken;
    if (!token) {
      throw new Error('Missing page access token');
    }

    const videoPath = input.videoPath?.trim();
    if (videoPath) {
      if (input.photoPaths.length > 0) {
        throw new Error('Cannot mix photos and video on the same post');
      }
      const videoId = await this.publishVideoChunked(token, videoPath, input.content);
      return { platformPostId: videoId };
    }

    if (input.photoPaths.length === 0) {
      const result = await this.graphPostForm<GraphIdResponse>(`${GRAPH_BASE}/me/feed`, {
        message: input.content,
        access_token: token,
      });
      if (!result.id) {
        throw new Error('Graph feed publish returned no id');
      }
      return { platformPostId: result.id };
    }

    const photoIds: string[] = [];
    for (const relativePath of input.photoPaths) {
      const absolute = this.resolvePath(relativePath);
      const buffer = await readFile(absolute);
      const photoId = await this.uploadUnpublishedPhoto(token, buffer, basename(absolute));
      photoIds.push(photoId);
    }

    const fields: Record<string, string> = {
      message: input.content,
      access_token: token,
    };
    photoIds.forEach((id, index) => {
      fields[`attached_media[${index}]`] = JSON.stringify({ media_fbid: id });
    });

    const result = await this.graphPostForm<GraphIdResponse>(`${GRAPH_BASE}/me/feed`, fields);
    if (!result.id) {
      throw new Error('Graph multi-photo publish returned no id');
    }
    return { platformPostId: result.id };
  }

  /**
   * Page Videos resumable upload: start → transfer → finish → poll status.
   * Fail closed on transfer errors (no second start in-request).
   * Individual Graph fetches are bounded by AbortController (remaining budget).
   */
  private async publishVideoChunked(
    pageAccessToken: string,
    relativePath: string,
    description: string,
  ): Promise<string> {
    const absolute = this.resolvePath(relativePath);
    const buffer = await readFile(absolute);
    const fileSize = buffer.length;
    const budgets = VIDEO_UPLOAD_BUDGETS;
    const transferDeadline = Date.now() + budgets.transferFinishMs;

    const start = await this.withVideoPhase(transferDeadline, 'transfer', undefined, (signal) =>
      this.graphPostForm<VideoStartResponse>(
        `${GRAPH_BASE}/me/videos`,
        {
          upload_phase: 'start',
          file_size: String(fileSize),
          access_token: pageAccessToken,
        },
        signal,
      ),
    );

    const sessionId = start.upload_session_id;
    const videoId = start.video_id;
    if (!sessionId || !videoId) {
      throw new Error('Graph video start returned no upload_session_id/video_id');
    }

    let startOffset = Number(start.start_offset ?? 0);
    let endOffset = Number(
      start.end_offset ?? Math.min(startOffset + budgets.chunkBytes, fileSize),
    );

    while (startOffset < fileSize) {
      if (Date.now() > transferDeadline) {
        throw new PublishFailureError(
          'Video upload timed out during transfer',
          PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
          videoId,
          'transfer',
        );
      }
      if (endOffset <= startOffset) {
        endOffset = Math.min(startOffset + budgets.chunkBytes, fileSize);
      }
      const chunk = buffer.subarray(startOffset, endOffset);
      let transfer: VideoTransferResponse;
      try {
        transfer = await this.withVideoPhase(transferDeadline, 'transfer', videoId, (signal) =>
          this.graphPostMultipart<VideoTransferResponse>(
            `${GRAPH_BASE}/me/videos`,
            {
              upload_phase: 'transfer',
              upload_session_id: sessionId,
              start_offset: String(startOffset),
              access_token: pageAccessToken,
            },
            chunk,
            basename(absolute),
            signal,
          ),
        );
      } catch (e) {
        // Fail closed: do not restart the session in this request.
        throw e instanceof Error ? e : new Error('Graph video transfer failed');
      }

      const nextStart = Number(transfer.start_offset ?? endOffset);
      const nextEnd = Number(
        transfer.end_offset ?? Math.min(nextStart + budgets.chunkBytes, fileSize),
      );
      if (nextStart <= startOffset && nextStart < fileSize) {
        throw new Error('Graph video transfer did not advance start_offset');
      }
      startOffset = nextStart;
      endOffset = nextEnd;
    }

    if (Date.now() > transferDeadline) {
      throw new PublishFailureError(
        'Video upload timed out before finish',
        PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
        videoId,
        'transfer',
      );
    }

    await this.withVideoPhase(transferDeadline, 'transfer', videoId, (signal) =>
      this.graphPostForm<GraphIdResponse>(
        `${GRAPH_BASE}/me/videos`,
        {
          upload_phase: 'finish',
          upload_session_id: sessionId,
          access_token: pageAccessToken,
          description,
          title: description.slice(0, 100),
        },
        signal,
      ),
    );

    await this.pollVideoReady(pageAccessToken, videoId);
    return videoId;
  }

  private async pollVideoReady(pageAccessToken: string, videoId: string): Promise<void> {
    const budgets = VIDEO_UPLOAD_BUDGETS;
    const deadline = Date.now() + budgets.pollMs;
    while (Date.now() <= deadline) {
      const url =
        `${GRAPH_BASE}/${encodeURIComponent(videoId)}` +
        `?fields=status&access_token=${encodeURIComponent(pageAccessToken)}`;
      const data = await this.withVideoPhase(deadline, 'poll', videoId, (signal) =>
        this.graphGet<VideoStatusResponse>(url, signal),
      );
      const status = data.status?.video_status?.toLowerCase();
      if (status === 'ready' || status === 'published') {
        return;
      }
      if (status === 'error') {
        throw new Error('Graph reported video processing error');
      }
      await this.sleep(budgets.pollIntervalMs);
    }
    throw new PublishFailureError(
      'Video processing timed out after upload',
      PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
      videoId,
      'poll',
    );
  }

  /** Bound a video-path Graph call to the remaining phase budget. */
  private async withVideoPhase<T>(
    deadlineMs: number,
    phase: 'transfer' | 'poll',
    videoId: string | undefined,
    run: (signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    const remainingMs = Math.max(0, deadlineMs - Date.now());
    try {
      return await withDeadline(remainingMs, run);
    } catch (error) {
      if (isAbortError(error)) {
        throw new PublishFailureError(
          phase === 'poll'
            ? 'Video processing timed out after upload'
            : 'Video upload timed out during transfer',
          PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
          videoId,
          phase,
        );
      }
      throw error;
    }
  }

  async sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
    // Token as query param — JSON-body access_token often triggers Meta (#-1).
    const url =
      `${GRAPH_BASE}/me/messages?access_token=` + encodeURIComponent(input.pageAccessToken);
    let res: Response;
    try {
      res = await graphFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: { id: input.customerPsid },
          message: { text: input.text },
          messaging_type: 'RESPONSE',
        }),
      });
    } catch (err) {
      throwGraphFetchFailure('sendMessage', err);
    }
    const json = (await res.json()) as GraphErrorBody & { message_id?: string };
    if (!res.ok || json.error) {
      this.logger.warn(
        `sendMessage failed status=${res.status} code=${json.error?.code} ` +
          `subcode=${json.error?.error_subcode} msg=${json.error?.message ?? '(none)'}`,
      );
      throw new Error(this.mapSendMessageError(json.error, res.status));
    }
    if (!json.message_id) {
      throw new Error('Graph sendMessage returned no message_id');
    }
    return { metaMessageId: json.message_id };
  }

  /**
   * Map common Messenger Send API failures (esp. 24h RESPONSE window) to readable copy.
   * Meta codes: 10 (permission), 551 / (#551) outside allowed window — message text varies.
   */
  private mapSendMessageError(error: GraphErrorBody['error'] | undefined, status: number): string {
    const raw = error?.message ?? `Graph sendMessage failed (${status})`;
    const code = error?.code;
    const subcode = error?.error_subcode;
    const lower = raw.toLowerCase();
    const outsideWindow =
      code === 10 ||
      code === 551 ||
      code === 1545041 ||
      lower.includes('outside the allowed window') ||
      lower.includes('message has been sent outside') ||
      lower.includes('24 hour') ||
      lower.includes('24-hour');
    if (outsideWindow) {
      return 'Customer must message first / reply window expired';
    }
    if (code === -1 || code === 1 || code === 2) {
      return (
        `${raw}` +
        (subcode != null ? ` (subcode ${subcode})` : '') +
        '. Reconnect the Page in Dellali to refresh the Page token, then retry. ' +
        'Ensure the sender is an App Tester and the Page is subscribed to messages.'
      );
    }
    return subcode != null ? `${raw} (code ${code}, subcode ${subcode})` : raw;
  }

  private async uploadUnpublishedPhoto(
    pageAccessToken: string,
    buffer: Buffer,
    filename: string,
  ): Promise<string> {
    // Global fetch (not undici graphFetch): undici multipart breaks Meta (#324) for /me/photos.
    // Shape matches July 22 working smoke — Blob source + form access_token.
    const postOnce = async (): Promise<GraphIdResponse> => {
      const form = new FormData();
      form.append('source', new Blob([new Uint8Array(buffer)]), filename);
      form.append('published', 'false');
      form.append('access_token', pageAccessToken);

      let res: Response;
      try {
        res = await globalThis.fetch(`${GRAPH_BASE}/me/photos`, {
          method: 'POST',
          body: form,
        });
      } catch (err) {
        throwGraphFetchFailure('photo upload', err);
      }
      const json = (await res.json()) as GraphErrorBody & GraphIdResponse;
      if (!res.ok || json.error) {
        throw new Error(json.error?.message ?? `Graph photo upload failed (${res.status})`);
      }
      return json;
    };

    let json: GraphIdResponse;
    try {
      json = await postOnce();
    } catch (first) {
      if (!isGraphConnectTimeout(first)) {
        throw first;
      }
      this.logger.warn('photo upload connect timeout; retrying once');
      await this.sleep(500);
      json = await postOnce();
    }
    if (!json.id) {
      throw new Error('Graph photo upload returned no id');
    }
    return json.id;
  }

  private resolvePath(relativeOrAbsolute: string): string {
    if (isAbsolute(relativeOrAbsolute)) {
      return relativeOrAbsolute;
    }
    return join(process.cwd(), relativeOrAbsolute);
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async graphGet<T>(url: string, signal?: AbortSignal): Promise<T> {
    let res: Response;
    try {
      res = signal ? await graphFetch(url, { signal }) : await graphFetch(url);
    } catch (err) {
      throwGraphFetchFailure('GET', err);
    }
    const json = (await res.json()) as T & GraphErrorBody;
    if (!res.ok || json.error) {
      const message = json.error?.message ?? `Graph GET failed (${res.status})`;
      this.logger.warn(message);
      throw new Error(message);
    }
    return json;
  }

  private async graphPostForm<T>(
    url: string,
    fields: Record<string, string>,
    signal?: AbortSignal,
  ): Promise<T> {
    const body = new URLSearchParams(fields);
    let res: Response;
    try {
      res = await graphFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal,
      });
    } catch (err) {
      throwGraphFetchFailure('POST form', err);
    }
    const json = (await res.json()) as T & GraphErrorBody;
    if (!res.ok || json.error) {
      const message = json.error?.message ?? `Graph POST failed (${res.status})`;
      this.logger.warn(message);
      throw new Error(message);
    }
    return json;
  }

  private mimeFromFilename(filename: string): string {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.gif')) return 'image/gif';
    if (lower.endsWith('.webp')) return 'image/webp';
    return 'image/jpeg';
  }

  private async graphPostMultipart<T>(
    url: string,
    fields: Record<string, string>,
    chunk: Buffer,
    filename: string,
    signal?: AbortSignal,
    fileFieldName = 'video_file_chunk',
  ): Promise<T> {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      form.append(key, value);
    }
    form.append(
      fileFieldName,
      new File([new Uint8Array(chunk)], filename, { type: this.mimeFromFilename(filename) }),
    );

    let res: Response;
    try {
      res = await graphFetch(url, { method: 'POST', body: form, signal });
    } catch (err) {
      throwGraphFetchFailure('POST multipart', err);
    }
    const json = (await res.json()) as T & GraphErrorBody;
    if (!res.ok || json.error) {
      const message = json.error?.message ?? `Graph multipart POST failed (${res.status})`;
      this.logger.warn(message);
      throw new Error(message);
    }
    return json;
  }
}
