import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { readFile } from 'fs/promises';
import { GraphHttpClient } from 'common/http/graph-http.client';
import { PublishFailureError, PUBLISH_ERROR_CODES } from '../domain/publish-failure.error';
import { RealFacebookAdapter, VIDEO_UPLOAD_BUDGETS } from './real-facebook.adapter';

jest.mock('fs/promises', () => ({
  readFile: jest.fn(),
}));

const readFileMock = readFile as jest.MockedFunction<typeof readFile>;

function mockConfig(values: Record<string, string | undefined> = {}): ConfigService {
  return {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;
}

function okJson(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function mockGraphHttp(): jest.Mocked<
  Pick<GraphHttpClient, 'get' | 'postJson' | 'postForm' | 'postMultipart'>
> {
  return {
    get: jest.fn(),
    postJson: jest.fn(),
    postForm: jest.fn(),
    postMultipart: jest.fn(),
  };
}

function adapter(
  http: ReturnType<typeof mockGraphHttp>,
  config: ConfigService = mockConfig(),
): RealFacebookAdapter {
  return new RealFacebookAdapter(config, http as unknown as GraphHttpClient);
}

describe('RealFacebookAdapter', () => {
  const originalBudgets = { ...VIDEO_UPLOAD_BUDGETS };

  beforeEach(() => {
    jest.resetAllMocks();
    Object.assign(VIDEO_UPLOAD_BUDGETS, originalBudgets);
  });

  afterAll(() => {
    Object.assign(VIDEO_UPLOAD_BUDGETS, originalBudgets);
  });

  it('listAvailablePages returns env Page when PAGE_ID and PAGE_ACCESS_TOKEN are set', async () => {
    const http = mockGraphHttp();
    const pages = await adapter(
      http,
      mockConfig({
        FACEBOOK_PAGE_ID: '1234567890123456',
        FACEBOOK_PAGE_ACCESS_TOKEN: 'page-token',
        FACEBOOK_PAGE_NAME: 'Test Shop Page',
      }),
    ).listAvailablePages();

    expect(pages).toEqual([
      {
        platformPageId: '1234567890123456',
        name: 'Test Shop Page',
        accessToken: 'page-token',
      },
    ]);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('listAvailablePages calls GraphHttpClient.get for me/accounts', async () => {
    const http = mockGraphHttp();
    http.get.mockResolvedValue(
      okJson({
        data: [{ id: 'page-1', name: 'Shop', access_token: 'page-tok' }],
      }),
    );

    const pages = await adapter(
      http,
      mockConfig({ FACEBOOK_USER_ACCESS_TOKEN: 'user-token' }),
    ).listAvailablePages();

    expect(pages).toHaveLength(1);
    expect(pages[0]).toMatchObject({
      platformPageId: 'page-1',
      name: 'Shop',
      accessToken: 'page-tok',
    });
    expect(http.get).toHaveBeenCalledWith(
      expect.stringContaining('/me/accounts'),
      'read',
      undefined,
    );
  });

  it('listAvailablePages prefers OAuth user token over env Page credentials', async () => {
    const http = mockGraphHttp();
    http.get.mockResolvedValue(
      okJson({
        data: [{ id: 'oauth-page', name: 'OAuth Shop', access_token: 'oauth-page-tok' }],
      }),
    );

    const pages = await adapter(
      http,
      mockConfig({
        FACEBOOK_PAGE_ID: 'env-page',
        FACEBOOK_PAGE_ACCESS_TOKEN: 'env-token',
      }),
    ).listAvailablePages('oauth-user-token');

    expect(pages[0].platformPageId).toBe('oauth-page');
    expect(http.get).toHaveBeenCalledWith(
      expect.stringContaining('oauth-user-token'),
      'read',
      undefined,
    );
  });

  it('listAvailablePages throws when no credentials are configured', async () => {
    await expect(adapter(mockGraphHttp(), mockConfig()).listAvailablePages()).rejects.toThrow(
      /FACEBOOK_PAGE_ID|FACEBOOK_USER_ACCESS_TOKEN|OAuth/,
    );
  });

  it('sendMessage maps 24h window Graph errors to readable copy', async () => {
    const http = mockGraphHttp();
    http.postJson.mockResolvedValue(
      okJson(
        {
          error: {
            message: 'This message is sent outside of allowed window',
            code: 10,
          },
        },
        400,
      ),
    );

    await expect(
      adapter(http).sendMessage({
        pageAccessToken: 'page-token',
        customerPsid: 'psid-1',
        text: 'Salam',
      }),
    ).rejects.toThrow(/reply window expired/);
  });

  it('sendMessage returns metaMessageId via postJson', async () => {
    const http = mockGraphHttp();
    http.postJson.mockResolvedValue(okJson({ message_id: 'mid.123' }));

    const result = await adapter(http).sendMessage({
      pageAccessToken: 'page-token',
      customerPsid: 'psid-1',
      text: 'Salam',
    });

    expect(result.metaMessageId).toBe('mid.123');
    expect(http.postJson).toHaveBeenCalledWith(
      expect.stringContaining('/me/messages?access_token=page-token'),
      expect.objectContaining({
        recipient: { id: 'psid-1' },
        message: { text: 'Salam' },
      }),
      'read',
    );
  });

  it('publishPost posts text-only feed via postForm', async () => {
    const http = mockGraphHttp();
    http.postForm.mockResolvedValue(okJson({ id: '1234567890123456_99' }));

    const result = await adapter(http).publishPost({
      pageAccessToken: 'page-token',
      content: 'Hello',
      photoPaths: [],
    });

    expect(result.platformPostId).toBe('1234567890123456_99');
    expect(http.postForm).toHaveBeenCalledWith(
      expect.stringContaining('/me/feed'),
      expect.objectContaining({ message: 'Hello', access_token: 'page-token' }),
      'read',
      undefined,
    );
  });

  it('publishPost surfaces Graph error message', async () => {
    const http = mockGraphHttp();
    http.postForm.mockResolvedValue(
      okJson({ error: { message: '(#200) Requires pages_manage_posts' } }, 400),
    );

    await expect(
      adapter(http).publishPost({
        pageAccessToken: 'page-token',
        content: 'Hello',
        photoPaths: [],
      }),
    ).rejects.toThrow(/pages_manage_posts/);
  });

  it('publishPost surfaces GraphHttpClient network failures', async () => {
    const http = mockGraphHttp();
    http.postForm.mockRejectedValue(
      new Error('Graph POST form network failure: ConnectTimeoutError [UND_ERR_CONNECT_TIMEOUT]'),
    );

    await expect(
      adapter(http).publishPost({
        pageAccessToken: 'page-token',
        content: 'Hello',
        photoPaths: [],
      }),
    ).rejects.toThrow(/UND_ERR_CONNECT_TIMEOUT/);
  });

  it('publishPost photo delegates to postMultipart then postForm feed', async () => {
    readFileMock.mockResolvedValue(Buffer.from([0xff, 0xd8, 0xff]));
    const http = mockGraphHttp();
    http.postMultipart.mockResolvedValue(okJson({ id: 'photo-1' }));
    http.postForm.mockResolvedValue(okJson({ id: 'feed-1' }));

    const result = await adapter(http).publishPost({
      pageAccessToken: 'page-token',
      content: 'Hi',
      photoPaths: ['uploads/a.jpg'],
    });

    expect(result.platformPostId).toBe('feed-1');
    expect(http.postMultipart).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.stringMatching(/\/me\/photos$/),
        fileField: 'source',
        profile: 'photoUpload',
        fields: expect.objectContaining({
          published: 'false',
          access_token: 'page-token',
        }),
      }),
    );
    expect(http.postForm).toHaveBeenCalledTimes(1);
  });

  it('publishPost video happy path: start → transfer → finish → poll ready → post_id', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    const http = mockGraphHttp();
    http.postForm
      .mockResolvedValueOnce(
        okJson({
          upload_session_id: 'sess-1',
          video_id: 'vid-1',
          start_offset: 0,
          end_offset: fileSize,
        }),
      )
      .mockResolvedValueOnce(okJson({ id: 'vid-1' }));
    http.postMultipart.mockResolvedValue(okJson({ start_offset: fileSize, end_offset: fileSize }));
    http.get
      .mockResolvedValueOnce(okJson({ status: { video_status: 'ready' } }))
      .mockResolvedValueOnce(okJson({ post_id: '1234567890123456_99' }));

    const result = await adapter(http).publishPost({
      pageAccessToken: 'page-token',
      content: 'Video caption',
      photoPaths: [],
      videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
    });

    expect(result.platformPostId).toBe('1234567890123456_99');
    expect(result.platformPostId).not.toBe('vid-1');
    expect(http.postForm).toHaveBeenCalled();
    expect(http.postMultipart).toHaveBeenCalledWith(
      expect.objectContaining({
        fileField: 'video_file_chunk',
        profile: 'videoTransfer',
      }),
    );
    expect(http.get).toHaveBeenCalledTimes(2);
    expect(http.get.mock.calls[1][0]).toContain('fields=post_id');
  });

  it('publishPost video fail-closed when post_id missing (never returns video id)', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    const http = mockGraphHttp();
    http.postForm
      .mockResolvedValueOnce(
        okJson({
          upload_session_id: 'sess-1',
          video_id: 'vid-1',
          start_offset: 0,
          end_offset: fileSize,
        }),
      )
      .mockResolvedValueOnce(okJson({ id: 'vid-1' }));
    http.postMultipart.mockResolvedValue(okJson({ start_offset: fileSize, end_offset: fileSize }));
    http.get
      .mockResolvedValueOnce(okJson({ status: { video_status: 'ready' } }))
      .mockResolvedValueOnce(okJson({}));

    await expect(
      adapter(http).publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      }),
    ).rejects.toThrow(/no post_id/);
  });

  it('publishPost video rejects non-numeric transfer offsets', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    const http = mockGraphHttp();
    http.postForm.mockResolvedValueOnce(
      okJson({
        upload_session_id: 'sess-1',
        video_id: 'vid-1',
        start_offset: 0,
        end_offset: 50,
      }),
    );
    http.postMultipart.mockResolvedValue(okJson({ start_offset: 'abc', end_offset: 100 }));

    await expect(
      adapter(http).publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      }),
    ).rejects.toThrow(/start_offset is not a finite non-negative integer/);
  });

  it('publishPost video fail-closed: transfer error does not issue a second start', async () => {
    const fileSize = 100;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    const http = mockGraphHttp();
    http.postForm.mockResolvedValueOnce(
      okJson({
        upload_session_id: 'sess-1',
        video_id: 'vid-1',
        start_offset: 0,
        end_offset: fileSize,
      }),
    );
    http.postMultipart.mockResolvedValue(okJson({ error: { message: 'transfer boom' } }, 500));

    await expect(
      adapter(http).publishPost({
        pageAccessToken: 'page-token',
        content: 'Video caption',
        photoPaths: [],
        videoPath: 'uploads/11111111-1111-1111-1111-111111111111.mp4',
      }),
    ).rejects.toThrow(/transfer boom/);

    const startCalls = http.postForm.mock.calls.filter((c) => c[1]?.upload_phase === 'start');
    expect(startCalls).toHaveLength(1);
    expect(http.postForm).toHaveBeenCalledTimes(1);
    expect(http.postMultipart).toHaveBeenCalledTimes(1);
  });

  it('publishPost video poll timeout returns VIDEO_PROCESSING_TIMEOUT after finish', async () => {
    const fileSize = 50;
    readFileMock.mockResolvedValue(Buffer.alloc(fileSize, 1));
    VIDEO_UPLOAD_BUDGETS.pollMs = 5;
    VIDEO_UPLOAD_BUDGETS.pollIntervalMs = 1;

    const http = mockGraphHttp();
    http.postForm
      .mockResolvedValueOnce(
        okJson({
          upload_session_id: 'sess-1',
          video_id: 'vid-ghost',
          start_offset: 0,
          end_offset: fileSize,
        }),
      )
      .mockResolvedValueOnce(okJson({ id: 'vid-ghost' }));
    http.postMultipart.mockResolvedValue(okJson({ start_offset: fileSize, end_offset: fileSize }));
    http.get.mockResolvedValue(okJson({ status: { video_status: 'processing' } }));

    try {
      await adapter(http).publishPost({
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

    const http = mockGraphHttp();
    http.postForm.mockResolvedValueOnce(
      okJson({
        upload_session_id: 'sess-1',
        video_id: 'vid-hang',
        start_offset: 0,
        end_offset: fileSize,
      }),
    );
    http.postMultipart.mockImplementation(
      (_input: unknown) =>
        new Promise((_resolve, reject) => {
          const signal = (_input as { signal?: AbortSignal }).signal;
          if (signal?.aborted) {
            reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
            return;
          }
          signal?.addEventListener('abort', () => {
            reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
          });
        }),
    );

    try {
      await adapter(http).publishPost({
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

  describe('subscribePageMessages', () => {
    it('posts form and accepts success:true', async () => {
      const http = mockGraphHttp();
      http.postForm.mockResolvedValue(okJson({ success: true }));
      const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

      await adapter(http).subscribePageMessages({
        platformPageId: 'page-1',
        pageAccessToken: 'secret-page-token',
      });

      expect(http.postForm).toHaveBeenCalledWith(
        expect.stringContaining('/page-1/subscribed_apps'),
        {
          subscribed_fields: 'messages',
          access_token: 'secret-page-token',
        },
        'read',
      );
      const logged = logSpy.mock.calls.map((c) => String(c[0])).join('\n');
      expect(logged).toContain('platformPageId=page-1');
      expect(logged).not.toContain('secret-page-token');
      expect(logged).not.toContain('access_token');
      logSpy.mockRestore();
    });

    it('fails when success:true but error is non-null', async () => {
      const http = mockGraphHttp();
      http.postForm.mockResolvedValue(
        okJson({ success: true, error: { message: 'weird', code: 1 } }),
      );

      await expect(
        adapter(http).subscribePageMessages({
          platformPageId: 'page-1',
          pageAccessToken: 'tok',
        }),
      ).rejects.toThrow(/subscribePageMessages failed/);
    });

    it('fails on success:"true" string or empty object', async () => {
      const http = mockGraphHttp();
      http.postForm.mockResolvedValueOnce(okJson({ success: 'true' }));
      await expect(
        adapter(http).subscribePageMessages({
          platformPageId: 'page-1',
          pageAccessToken: 'tok',
        }),
      ).rejects.toThrow(/subscribePageMessages failed/);

      http.postForm.mockResolvedValueOnce(okJson({}));
      await expect(
        adapter(http).subscribePageMessages({
          platformPageId: 'page-1',
          pageAccessToken: 'tok',
        }),
      ).rejects.toThrow(/subscribePageMessages failed/);
    });

    it('network rejection logs network_error marker only (no token / raw message)', async () => {
      const http = mockGraphHttp();
      http.postForm.mockRejectedValue(
        new Error('connect ECONNREFUSED access_token=secret-page-token leaked'),
      );
      const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);

      await expect(
        adapter(http).subscribePageMessages({
          platformPageId: 'page-1',
          pageAccessToken: 'secret-page-token',
        }),
      ).rejects.toThrow('subscribePageMessages network failure');

      const logged = warnSpy.mock.calls.map((c) => String(c[0])).join('\n');
      expect(logged).toContain('platformPageId=page-1');
      expect(logged).toContain('network_error');
      expect(logged).not.toContain('secret-page-token');
      expect(logged).not.toContain('access_token');
      expect(logged).not.toContain('ECONNREFUSED');
      warnSpy.mockRestore();
    });
  });
});
