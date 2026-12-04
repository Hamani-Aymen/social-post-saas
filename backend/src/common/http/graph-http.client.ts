import { Injectable, Logger, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { Agent, fetch as undiciFetch } from 'undici';
import { isGraphConnectTimeout, throwGraphFetchFailure } from './graph-network-error';

/** Agent-level TCP connect budget for Meta Graph JSON/form (shared; not per-profile). */
export const GRAPH_CONNECT_TIMEOUT_MS = 60_000;

/** Log/metrics label for multipart compatibility transport (not the owned Agent). */
export const JULY22_MULTIPART_TRANSPORT = 'july22-global-fetch';

export type GraphHttpProfile = 'oauth' | 'read' | 'photoUpload' | 'videoTransfer' | 'videoPoll';

type ProfileConfig = {
  /** AbortSignal total deadline; null = caller must supply signal (video phases). */
  totalDeadlineMs: number | null;
  retryConnectTimeout: boolean;
};

export const GRAPH_HTTP_PROFILES: Record<GraphHttpProfile, ProfileConfig> = {
  oauth: { totalDeadlineMs: 45_000, retryConnectTimeout: false },
  read: { totalDeadlineMs: 60_000, retryConnectTimeout: false },
  photoUpload: { totalDeadlineMs: 120_000, retryConnectTimeout: true },
  videoTransfer: { totalDeadlineMs: null, retryConnectTimeout: false },
  videoPoll: { totalDeadlineMs: null, retryConnectTimeout: false },
};

export type GraphMultipartInput = {
  url: string;
  fields: Record<string, string>;
  fileField: string;
  buffer: Buffer;
  filename: string;
  mime: string;
  profile: GraphHttpProfile;
  /** Remaining phase budget (required for videoTransfer / videoPoll). */
  signal?: AbortSignal;
};

type InFlight = {
  controller: AbortController;
  promise: Promise<unknown>;
};

/** Thrown when Graph HTTP is draining — maps to HTTP 503 via Nest filter. */
export class GraphHttpUnavailableError extends ServiceUnavailableException {
  constructor() {
    super({
      statusCode: 503,
      message: 'Meta Graph HTTP client is shutting down',
      code: 'GRAPH_HTTP_UNAVAILABLE',
    });
  }
}

/**
 * Scoped Meta Graph HTTP (ADR-012). Owns one undici Agent for JSON/form; no setGlobalDispatcher.
 * Multipart uses {@link JULY22_MULTIPART_TRANSPORT} (global fetch) — Agent 60s connect does not apply.
 */
@Injectable()
export class GraphHttpClient implements OnModuleDestroy {
  private readonly logger = new Logger(GraphHttpClient.name);
  private readonly agent = new Agent({
    connect: { timeout: GRAPH_CONNECT_TIMEOUT_MS },
  });
  private accepting = true;
  private readonly inFlight = new Set<InFlight>();

  async get(url: string, profile: GraphHttpProfile, signal?: AbortSignal): Promise<Response> {
    return this.run(profile, signal, 'get', true, (merged) =>
      this.agentFetch(url, { method: 'GET', signal: merged }),
    );
  }

  async postJson(
    url: string,
    body: unknown,
    profile: GraphHttpProfile,
    signal?: AbortSignal,
  ): Promise<Response> {
    return this.run(profile, signal, 'postJson', true, (merged) =>
      this.agentFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: merged,
      }),
    );
  }

  async postForm(
    url: string,
    fields: Record<string, string>,
    profile: GraphHttpProfile,
    signal?: AbortSignal,
  ): Promise<Response> {
    return this.run(profile, signal, 'postForm', true, (merged) =>
      this.agentFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields),
        signal: merged,
      }),
    );
  }

  /**
   * Multipart via July 22 compatibility transport (FormData + Blob + body fields).
   * Does **not** use the owned Agent — Meta `#324` on undici multipart.
   * Video must pass chunk buffers only — never the full ≤25 MiB file.
   * Photo retry (if any) shares one outer profile deadline including the backoff sleep.
   */
  async postMultipart(input: GraphMultipartInput): Promise<Response> {
    const cfg = GRAPH_HTTP_PROFILES[input.profile];
    const { signal: operationSignal, dispose } = this.createOperationDeadline(
      input.profile,
      input.signal,
    );

    const once = (merged: AbortSignal) => {
      const form = new FormData();
      for (const [key, value] of Object.entries(input.fields)) {
        form.append(key, value);
      }
      form.append(
        input.fileField,
        new Blob([new Uint8Array(input.buffer)], { type: input.mime }),
        input.filename,
      );
      return this.fetchJuly22Multipart(input.url, form, merged);
    };

    try {
      try {
        return await this.run(input.profile, operationSignal, 'postMultipart', false, once);
      } catch (first) {
        if (!cfg.retryConnectTimeout || !isGraphConnectTimeout(first)) {
          throw first;
        }
        this.logger.warn(
          `graph profile=${input.profile} transport=${JULY22_MULTIPART_TRANSPORT} ` +
            `outcome=network connect timeout; retrying once`,
        );
        await sleepUnlessAborted(500, operationSignal);
        return await this.run(input.profile, operationSignal, 'postMultipart', false, once);
      }
    } finally {
      dispose();
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.shutdown(5_000);
  }

  /** Test / explicit shutdown hook. */
  async shutdown(drainMs: number): Promise<void> {
    this.accepting = false;
    const pending = [...this.inFlight].map((e) => e.promise);
    if (pending.length > 0) {
      let timer: NodeJS.Timeout | undefined;
      const drain = new Promise<void>((resolve) => {
        timer = setTimeout(resolve, drainMs);
        // Do not keep the process alive solely for drain timeout.
        timer.unref();
      });
      try {
        await Promise.race([Promise.allSettled(pending), drain]);
      } finally {
        if (timer !== undefined) {
          clearTimeout(timer);
        }
      }
    }
    for (const entry of [...this.inFlight]) {
      entry.controller.abort();
    }
    await this.agent.destroy();
  }

  /**
   * Compatibility transport for Meta multipart (photo + video chunks).
   * Uses Node `globalThis.fetch` — **not** {@link agent}; default connect is ~10s.
   */
  private fetchJuly22Multipart(
    url: string,
    form: FormData,
    signal: AbortSignal,
  ): Promise<Response> {
    this.logger.debug(
      `graph transport=${JULY22_MULTIPART_TRANSPORT} op=postMultipart (owned Agent not used)`,
    );
    return globalThis.fetch(url, {
      method: 'POST',
      body: form,
      signal,
    });
  }

  /**
   * One AbortSignal for the full logical operation (attempts + retry delay).
   * Profile timer applies when configured; caller signal is merged.
   */
  private createOperationDeadline(
    profile: GraphHttpProfile,
    external: AbortSignal | undefined,
  ): { signal: AbortSignal; dispose: () => void } {
    const cfg = GRAPH_HTTP_PROFILES[profile];
    const controller = new AbortController();
    const timers: NodeJS.Timeout[] = [];

    if (cfg.totalDeadlineMs != null) {
      timers.push(setTimeout(() => controller.abort(), cfg.totalDeadlineMs));
    } else if (!external) {
      throw new Error(`GraphHttpClient profile=${profile} requires an AbortSignal`);
    }

    const onExternalAbort = () => controller.abort();
    if (external) {
      if (external.aborted) {
        controller.abort();
      } else {
        external.addEventListener('abort', onExternalAbort);
      }
    }

    return {
      signal: controller.signal,
      dispose: () => {
        for (const t of timers) clearTimeout(t);
        if (external) {
          external.removeEventListener('abort', onExternalAbort);
        }
      },
    };
  }

  /**
   * @param applyProfileDeadline When false, `external` is the sole deadline (multipart retry).
   */
  private async run(
    profile: GraphHttpProfile,
    external: AbortSignal | undefined,
    op: string,
    applyProfileDeadline: boolean,
    exec: (signal: AbortSignal) => Promise<Response>,
  ): Promise<Response> {
    if (!this.accepting) {
      throw new GraphHttpUnavailableError();
    }

    const cfg = GRAPH_HTTP_PROFILES[profile];
    const controller = new AbortController();
    const timers: NodeJS.Timeout[] = [];

    if (applyProfileDeadline) {
      if (cfg.totalDeadlineMs != null) {
        timers.push(setTimeout(() => controller.abort(), cfg.totalDeadlineMs));
      } else if (!external) {
        throw new Error(`GraphHttpClient profile=${profile} requires an AbortSignal`);
      }
    } else if (!external) {
      throw new Error(`GraphHttpClient profile=${profile} requires an operation AbortSignal`);
    }

    const onExternalAbort = () => controller.abort();
    if (external) {
      if (external.aborted) {
        controller.abort();
      } else {
        external.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    let settle!: (v: unknown) => void;
    const tracked = new Promise((resolve) => {
      settle = resolve;
    });
    const entry: InFlight = { controller, promise: tracked };
    this.inFlight.add(entry);

    let result: Response | undefined;
    let failure: unknown;
    try {
      result = await exec(controller.signal);
      const transport = op === 'postMultipart' ? ` transport=${JULY22_MULTIPART_TRANSPORT}` : '';
      this.logger.debug(`graph profile=${profile} op=${op}${transport} outcome=success`);
    } catch (err) {
      this.logger.warn(`graph profile=${profile} op=${op} outcome=network`);
      failure = err;
    } finally {
      for (const t of timers) clearTimeout(t);
      if (external) {
        external.removeEventListener('abort', onExternalAbort);
      }
      this.inFlight.delete(entry);
      settle(undefined);
    }

    if (failure !== undefined) {
      throwGraphFetchFailure(op, failure);
    }
    return result as Response;
  }

  private agentFetch(
    url: string,
    init: {
      method?: string;
      headers?: Record<string, string>;
      body?: BodyInit | null;
      signal?: AbortSignal;
    },
  ): Promise<Response> {
    return undiciFetch(url, {
      ...init,
      dispatcher: this.agent,
    } as Parameters<typeof undiciFetch>[1]) as unknown as Promise<Response>;
  }
}

async function sleepUnlessAborted(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    throw Object.assign(new Error('aborted'), { name: 'AbortError' });
  }
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}
