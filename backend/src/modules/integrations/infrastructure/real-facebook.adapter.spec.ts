import { ConfigService } from '@nestjs/config';
import { readFile } from 'fs/promises';
import { PublishFailureError, PUBLISH_ERROR_CODES } from '../domain/publish-failure.error';
import { RealFacebookAdapter, VIDEO_UPLOAD_BUDGETS } from './real-facebook.adapter';

jest.mock('fs/promises', () => ({
  readFile: jest.fn(),
}));

jest.mock('common/http/graph-http', () => ({
  GRAPH_CONNECT_TIMEOUT_MS: 60_000,
  graphHttpAgent: {},
  graphFetch: (input: unknown, init?: unknown) =>
    (global.fetch as (i: unknown, n?: unknown) => Promise<unknown>)(input, init),
}));

const readFileMock = readFile as jest.MockedFunction<typeof readFile>;

function mockConfig(values: Record<string, string | undefined> = {}): ConfigService {
  return {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;
}

describe('RealFacebookAdapter', () => {
  const originalFetch = global.fetch;
  const originalBudgets = { ...VIDEO_UPLOAD_BUDGETS };

  beforeEach(() => {
    jest.resetAllMocks();
    Object.assign(VIDEO_UPLOAD_BUDGETS, originalBudgets);
  });

  afterAll(() => {
    global.fetch = originalFetch;
    Object.assign(VIDEO_UPLOAD_BUDGETS, originalBudgets);
  });

  it('listAvailablePages returns env Page when PAGE_ID and PAGE_ACCESS_TOKEN are set', async () => {
    const adapter = new RealFacebookAdapter(
      mockConfig({
        FACEBOOK_PAGE_ID: '1288616400997209',
        FACEBOOK_PAGE_ACCESS_TOKEN: 'page-token',
        FACEBOOK_PAGE_NAME: 'Dellali',
      }),
    );
    const pages = await adapter.listAvailablePages();

    expect(pages).toEqual([
      {
        platformPageId: '1288616400997209',
        name: 'Dellali',
        accessToken: 'page-token',
      },
    ]);
  });

  it('listAvailablePages calls me/accounts when user token is provided', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 'page-1',
            name: 'Shop',
            access_token: 'page-tok',
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(
      mockConfig({ FACEBOOK_USER_ACCESS_TOKEN: 'user-token' }),
    );
    const pages = await adapter.listAvailablePages();

    expect(pages).toHaveLength(1);
    expect(pages[0]).toMatchObject({
      platformPageId: 'page-1',
      name: 'Shop',
      accessToken: 'page-tok',
    });
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/me/accounts'), undefined);
  });

  it('listAvailablePages prefers OAuth user token over env Page credentials', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [{ id: 'oauth-page', name: 'OAuth Shop', access_token: 'oauth-page-tok' }],
      }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(
      mockConfig({
        FACEBOOK_PAGE_ID: 'env-page',
        FACEBOOK_PAGE_ACCESS_TOKEN: 'env-token',
      }),
    );
    const pages = await adapter.listAvailablePages('oauth-user-token');

    expect(pages[0].platformPageId).toBe('oauth-page');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('oauth-user-token'),
      undefined,
    );
  });

  it('listAvailablePages throws when no credentials are configured', async () => {
    const adapter = new RealFacebookAdapter(mockConfig());
    await expect(adapter.listAvailablePages()).rejects.toThrow(
      /FACEBOOK_PAGE_ID|FACEBOOK_USER_ACCESS_TOKEN|OAuth/,
    );
  });

  it('sendMessage maps 24h window Graph errors to readable copy', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: {
          message: 'This message is sent outside of allowed window',
          code: 10,
        },
      }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    await expect(
      adapter.sendMessage({
        pageAccessToken: 'page-token',
        customerPsid: 'psid-1',
        text: 'Salam',
      }),
    ).rejects.toThrow(/reply window expired/);
  });

  it('sendMessage returns metaMessageId', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message_id: 'mid.123' }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    const result = await adapter.sendMessage({
      pageAccessToken: 'page-token',
      customerPsid: 'psid-1',
      text: 'Salam',
    });

    expect(result.metaMessageId).toBe('mid.123');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/me/messages?access_token=page-token'),
      expect.objectContaining({
        method: 'POST',
        body: expect.not.stringContaining('access_token'),
      }),
    );
  });

  it('publishPost posts text-only feed and returns platformPostId', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: '1288616400997209_99' }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    const result = await adapter.publishPost({
      pageAccessToken: 'page-token',
      content: 'Hello',
      photoPaths: [],
    });

    expect(result.platformPostId).toBe('1288616400997209_99');
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/me/feed'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('publishPost surfaces Graph error message', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: { message: '(#200) Requires pages_manage_posts' },
      }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    await expect(
      adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Hello',
        photoPaths: [],
      }),
    ).rejects.toThrow(/pages_manage_posts/);
  });

  it('publishPost surfaces undici cause on network failure', async () => {
    const cause = Object.assign(new Error('Connect Timeout Error'), {
      name: 'ConnectTimeoutError',
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    global.fetch = jest
      .fn()
      .mockRejectedValue(
        Object.assign(new Error('fetch failed'), { cause }),
      ) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    await expect(
      adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Hello',
        photoPaths: [],
      }),
    ).rejects.toThrow(/UND_ERR_CONNECT_TIMEOUT/);
  });

  it('publishPost photo retries once on UND_ERR_CONNECT_TIMEOUT then succeeds', async () => {
    readFileMock.mockResolvedValue(Buffer.from([0xff, 0xd8, 0xff]));
    const cause = Object.assign(new Error('Connect Timeout Error'), {
      name: 'ConnectTimeoutError',
      code: 'UND_ERR_CONNECT_TIMEOUT',
    });
    const connectFail = Object.assign(new Error('fetch failed'), { cause });

    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(connectFail)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'photo-1' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'feed-1' }),
      }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    const result = await adapter.publishPost({
      pageAccessToken: 'page-token',
      content: 'Hi',
      photoPaths: ['uploads/a.jpg'],
    });

    expect(result.platformPostId).toBe('feed-1');
    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/me\/photos$/),
      expect.objectContaining({ method: 'POST', body: expect.any(FormData) }),
    );
  });

  it('publishPost video happy path: start → transfer → finish → poll ready', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          upload_session_id: 'sess-1',
          video_id: 'vid-1',
          start_offset: 0,
          end_offset: fileSize,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ start_offset: fileSize, end_offset: fileSize }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'vid-1' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: { video_status: 'ready' } }),
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    const result = await adapter.publishPost({
      pageAccessToken: 'page-token',
      content: 'Video caption',
      photoPaths: [],
      videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
    });

    expect(result.platformPostId).toBe('vid-1');
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const startBody = String(fetchMock.mock.calls[0][1]?.body ?? '');
    expect(startBody).toContain('upload_phase=start');
  });

  it('publishPost video fail-closed: transfer error does not issue a second start', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          upload_session_id: 'sess-1',
          video_id: 'vid-1',
          start_offset: 0,
          end_offset: fileSize,
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: 'transfer boom' } }),
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    await expect(
      adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      }),
    ).rejects.toThrow(/transfer boom/);

    const startBodies = fetchMock.mock.calls
      .map((c) => String(c[1]?.body ?? ''))
      .filter((b) => b.includes('upload_phase=start'));
    expect(startBodies).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('publishPost video poll timeout returns VIDEO_PROCESSING_TIMEOUT after finish', async () => {
    const fileSize = 50;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    VIDEO_UPLOAD_BUDGETS.pollMs = 5;
    VIDEO_UPLOAD_BUDGETS.pollIntervalMs = 1;

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          upload_session_id: 'sess-1',
          video_id: 'vid-ghost',
          start_offset: 0,
          end_offset: fileSize,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ start_offset: fileSize, end_offset: fileSize }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'vid-ghost' }),
      })
      .mockResolvedValue({
        ok: true,
        json: async () => ({ status: { video_status: 'processing' } }),
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    try {
      await adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      });
      fail('expected timeout');
    } catch (e) {
      expect(e).toBeInstanceOf(PublishFailureError);
      expect(e).toMatchObject({
        code: PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
        graphVideoId: 'vid-ghost',
        phase: 'poll',
      });
    }
  });

  it('publishPost video aborts hung Graph fetch during transfer as VIDEO_PROCESSING_TIMEOUT', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    VIDEO_UPLOAD_BUDGETS.transferFinishMs = 30;

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          upload_session_id: 'sess-1',
          video_id: 'vid-hang',
          start_offset: 0,
          end_offset: fileSize,
        }),
      })
      .mockImplementation(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            const signal = init?.signal;
            if (signal?.aborted) {
              reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
              return;
            }
            signal?.addEventListener('abort', () => {
              reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
            });
          }),
      );
    global.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter(mockConfig());
    try {
      await adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      });
      fail('expected abort timeout');
    } catch (e) {
      expect(e).toBeInstanceOf(PublishFailureError);
      expect(e).toMatchObject({
        code: PUBLISH_ERROR_CODES.VIDEO_PROCESSING_TIMEOUT,
        graphVideoId: 'vid-hang',
        phase: 'transfer',
      });
    }
  });
});
