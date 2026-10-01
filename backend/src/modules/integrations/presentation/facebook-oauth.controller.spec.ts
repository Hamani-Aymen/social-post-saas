import { FacebookOAuthController } from './facebook-oauth.controller';
import { GetFacebookOAuthUrlUseCase } from '../application/use-cases/get-facebook-oauth-url.use-case';
import { HandleFacebookOAuthCallbackUseCase } from '../application/use-cases/handle-facebook-oauth-callback.use-case';
import { ok } from '../../../common/types/result';

describe('FacebookOAuthController callback', () => {
  const getOAuthUrl = {} as GetFacebookOAuthUrlUseCase;
  const handleCallback = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<HandleFacebookOAuthCallbackUseCase>;

  let controller: FacebookOAuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new FacebookOAuthController(getOAuthUrl, handleCallback);
  });

  it('ignores arbitrary redirect query (I6) and still returns dellali success HTML', async () => {
    (handleCallback.execute as jest.Mock).mockResolvedValue(ok({ userId: 'u1' }));
    const html = await controller.oauthCallback(
      'meta-code',
      'state-jwt',
      undefined,
      undefined,
      'https://evil.example/steal',
    );
    expect(html).toContain('dellali://oauth/callback?status=success');
    expect(html).toContain('Open Dellali');
    expect(html).not.toContain('evil.example');
    expect(handleCallback.execute).toHaveBeenCalledWith({
      code: 'meta-code',
      state: 'state-jwt',
    });
  });
});
