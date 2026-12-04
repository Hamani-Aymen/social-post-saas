import * as http from 'http';
import { AddressInfo } from 'net';
import { Logger } from '@nestjs/common';
import {
  GRAPH_CONNECT_TIMEOUT_MS,
  GRAPH_HTTP_PROFILES,
  GraphHttpClient,
  GraphHttpUnavailableError,
  JULY22_MULTIPART_TRANSPORT,
} from './graph-http.client';

jest.mock('undici', () => {
  const actual = jest.requireActual<typeof import('undici')>('undici');
  return {
    ...actual,
    fetch: (input: unknown, init?: RequestInit & { dispatcher?: unknown }) => {
      if (!init) {
        return globalThis.fetch(input as string);
      }
      const { dispatcher, ...rest } = init;
      void dispatcher;
      return globalThis.fetch(input as string, rest);
    },
  };
});

describe('GraphHttpClient', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('exports 60s Agent connect and profile deadlines without per-profile connectMs', () => {
    expect(GRAPH_CONNECT_TIMEOUT_MS).toBe(60_000);
    expect(GRAPH_HTTP_PROFILES.oauth.totalDeadlineMs).toBe(45_000);
    expect(GRAPH_HTTP_PROFILES.photoUpload.retryConnectTimeout).toBe(true);
    expect(GRAPH_HTTP_PROFILES.oauth.retryConnectTimeout).toBe(false);
    expect(GRAPH_HTTP_PROFILES.read.retryConnectTimeout).toBe(false);
    expect(JULY22_MULTIPART_TRANSPORT).toBe('july22-global-fetch');
  });

  it('photo multipart: access_token and published in body; token not in query; file present', async () => {
    const received: {
      url: string;
      contentType: string;
      body: Buffer;
    }[] = [];

    const server = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c as Buffer));
      req.on('end', () => {
        received.push({
          url: req.url ?? '',
          contentType: String(req.headers['content-type'] ?? ''),
          body: Buffer.concat(chunks),
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id: 'photo-wire-1' }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    const client = new GraphHttpClient();

    try {
      const res = await client.postMultipart({
        url: `http://127.0.0.1:${port}/me/photos`,
        fields: { published: 'false', access_token: 'secret-token-xyz' },
        fileField: 'source',
        buffer: Buffer.from([0xff, 0xd8, 0xff]),
        filename: 'shot.jpg',
        mime: 'image/jpeg',
        profile: 'photoUpload',
      });
      expect(res.ok).toBe(true);
      expect(received).toHaveLength(1);
      const hit = received[0];
      expect(hit.url).toBe('/me/photos');
      expect(hit.url).not.toContain('access_token');
      expect(hit.contentType).toMatch(/^multipart\/form-data;/);
      const body = hit.body.toString('binary');
      expect(body).toContain('name="access_token"');
      expect(body).toContain('secret-token-xyz');
      expect(body).toContain('name="published"');
      expect(body).toContain('false');
      expect(body).toContain('name="source"');
      expect(body).toContain('filename="shot.jpg"');
      expect(body).toContain('Content-Type: image/jpeg');
    } finally {
      await client.shutdown(100);
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      );
    }
  });

  it('does not log access_token values on multipart success', async () => {
    const debugSpy = jest.spyOn(Logger.prototype, 'debug').mockImplementation(() => undefined);
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'p1' }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const client = new GraphHttpClient();

    try {
      await client.postMultipart({
        url: 'http://example.test/me/photos',
        fields: { published: 'false', access_token: 'secret-token-xyz' },
        fileField: 'source',
        buffer: Buffer.from([1]),
        filename: 'a.jpg',
        mime: 'image/jpeg',
        profile: 'photoUpload',
      });
      const logged = [...debugSpy.mock.calls, ...warnSpy.mock.calls]
        .map((c) => String(c[0] ?? ''))
        .join('\n');
      expect(logged).toContain(JULY22_MULTIPART_TRANSPORT);
      expect(logged).not.toContain('secret-token-xyz');
    } finally {
      debugSpy.mockRestore();
      warnSpy.mockRestore();
      await client.shutdown(100);
    }
  });

  it('video chunk multipart: video_file_chunk + upload_phase=transfer; chunk only', async () => {
    const received: Buffer[] = [];
    const server = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c as Buffer));
      req.on('end', () => {
        received.push(Buffer.concat(chunks));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ start_offset: 4, end_offset: 4 }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    const client = new GraphHttpClient();
    const chunk = Buffer.from([1, 2, 3, 4]);

    try {
      const ac = new AbortController();
      await client.postMultipart({
        url: `http://127.0.0.1:${port}/me/videos`,
        fields: {
          upload_phase: 'transfer',
          upload_session_id: 'sess',
          start_offset: '0',
          access_token: 'tok',
        },
        fileField: 'video_file_chunk',
        buffer: chunk,
        filename: 'clip.mp4',
        mime: 'video/mp4',
        profile: 'videoTransfer',
        signal: ac.signal,
      });
      const body = received[0].toString('binary');
      expect(body).toContain('name="video_file_chunk"');
      expect(body).toContain('upload_phase');
      expect(body).toContain('transfer');
      expect(body).toContain('filename="clip.mp4"');
      expect(received[0].length).toBeLessThan(50_000);
    } finally {
      await client.shutdown(100);
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      );
    }
  });

  it('retries photo multipart once on UND_ERR_CONNECT_TIMEOUT and restores fetch', async () => {
    const cause = Object.assign(new Error('Connect Timeout Error'), {
      name: 'ConnectTimeoutError',
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    const connectFail = Object.assign(new Error('fetch failed'), { cause });
    const fetchMock = jest
      .fn()
      .mockRejectedValueOnce(connectFail)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'ok' }),
      });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const client = new GraphHttpClient();
    try {
      const res = await client.postMultipart({
        url: 'http://example.test/me/photos',
        fields: { published: 'false', access_token: 't' },
        fileField: 'source',
        buffer: Buffer.from([1]),
        filename: 'a.jpg',
        mime: 'image/jpeg',
        profile: 'photoUpload',
      });
      expect(res.ok).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      await client.shutdown(100);
      globalThis.fetch = originalFetch;
    }
    expect(globalThis.fetch).toBe(originalFetch);
  });

  it('photo retry shares one outer deadline (does not reset 120s)', async () => {
    const saved = GRAPH_HTTP_PROFILES.photoUpload.totalDeadlineMs;
    // Shorter than retry backoff (500ms): shared deadline must abort during sleep,
    // never starting a second full profile window.
    GRAPH_HTTP_PROFILES.photoUpload.totalDeadlineMs = 200;

    const cause = Object.assign(new Error('Connect Timeout Error'), {
      name: 'ConnectTimeoutError',
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    const connectFail = Object.assign(new Error('fetch failed'), { cause });

    let call = 0;
    globalThis.fetch = jest.fn().mockImplementation(() => {
      call += 1;
      return Promise.reject(connectFail);
    }) as unknown as typeof fetch;

    const client = new GraphHttpClient();
    const started = Date.now();
    try {
      await expect(
        client.postMultipart({
          url: 'http://example.test/me/photos',
          fields: { published: 'false', access_token: 't' },
          fileField: 'source',
          buffer: Buffer.from([1]),
          filename: 'a.jpg',
          mime: 'image/jpeg',
          profile: 'photoUpload',
        }),
      ).rejects.toThrow(/AbortError|aborted|network failure/);
      // Shared 200ms deadline aborts during 500ms backoff → no second attempt.
      expect(call).toBe(1);
      expect(Date.now() - started).toBeLessThan(800);
    } finally {
      GRAPH_HTTP_PROFILES.photoUpload.totalDeadlineMs = saved;
      await client.shutdown(100);
      globalThis.fetch = originalFetch;
    }
  });

  it('shutdown rejects new work as GraphHttpUnavailableError (503)', async () => {
    const client = new GraphHttpClient();
    await client.shutdown(50);
    await expect(client.get('http://example.test/x', 'read')).rejects.toBeInstanceOf(
      GraphHttpUnavailableError,
    );
    const err = await client.get('http://example.test/x', 'read').catch((e) => e);
    expect(err).toBeInstanceOf(GraphHttpUnavailableError);
    expect(err.getStatus()).toBe(503);
  });

  it('shutdown aborts outstanding requests after drain window', async () => {
    let aborted = false;
    globalThis.fetch = jest.fn().mockImplementation((_url: string, init?: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        signal?.addEventListener('abort', () => {
          aborted = true;
          reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
        });
      });
    }) as unknown as typeof fetch;

    const client = new GraphHttpClient();
    const pending = client.postMultipart({
      url: 'http://example.test/me/photos',
      fields: { published: 'false', access_token: 't' },
      fileField: 'source',
      buffer: Buffer.from([1]),
      filename: 'a.jpg',
      mime: 'image/jpeg',
      profile: 'photoUpload',
    });

    await client.shutdown(30);
    await expect(pending).rejects.toThrow();
    expect(aborted).toBe(true);
    globalThis.fetch = originalFetch;
  });
});
