import { RealFacebookAdapter } from './real-facebook.adapter';

describe('RealFacebookAdapter', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...originalEnv };
    delete process.env.FACEBOOK_PAGE_ID;
    delete process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
    delete process.env.FACEBOOK_PAGE_NAME;
    delete process.env.FACEBOOK_USER_ACCESS_TOKEN;
  });

  afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it('listAvailablePages returns env Page when PAGE_ID and PAGE_ACCESS_TOKEN are set', async () => {
    process.env.FACEBOOK_PAGE_ID = '1288616400997209';
    process.env.FACEBOOK_PAGE_ACCESS_TOKEN = 'page-token';
    process.env.FACEBOOK_PAGE_NAME = 'Dellali';

    const adapter = new RealFacebookAdapter();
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
    process.env.FACEBOOK_USER_ACCESS_TOKEN = 'user-token';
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

    const adapter = new RealFacebookAdapter();
    const pages = await adapter.listAvailablePages();

    expect(pages).toHaveLength(1);
    expect(pages[0]).toMatchObject({
      platformPageId: 'page-1',
      name: 'Shop',
      accessToken: 'page-tok',
    });
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/me/accounts'));
  });

  it('listAvailablePages prefers OAuth user token over env Page credentials', async () => {
    process.env.FACEBOOK_PAGE_ID = 'env-page';
    process.env.FACEBOOK_PAGE_ACCESS_TOKEN = 'env-token';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [{ id: 'oauth-page', name: 'OAuth Shop', access_token: 'oauth-page-tok' }],
      }),
    }) as unknown as typeof fetch;

    const adapter = new RealFacebookAdapter();
    const pages = await adapter.listAvailablePages('oauth-user-token');

    expect(pages[0].platformPageId).toBe('oauth-page');
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('oauth-user-token'));
  });

  it('listAvailablePages throws when no credentials are configured', async () => {
    const adapter = new RealFacebookAdapter();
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

    const adapter = new RealFacebookAdapter();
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

    const adapter = new RealFacebookAdapter();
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

    const adapter = new RealFacebookAdapter();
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

    const adapter = new RealFacebookAdapter();
    await expect(
      adapter.publishPost({
        pageAccessToken: 'page-token',
        content: 'Hello',
        photoPaths: [],
      }),
    ).rejects.toThrow(/pages_manage_posts/);
  });
});
