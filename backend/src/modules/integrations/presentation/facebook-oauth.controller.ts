import { BadRequestException, Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { GetFacebookOAuthUrlUseCase } from '../application/use-cases/get-facebook-oauth-url.use-case';
import { HandleFacebookOAuthCallbackUseCase } from '../application/use-cases/handle-facebook-oauth-callback.use-case';
import {
  buildDellaliOAuthCallbackUri,
  OAuthDeepLinkReason,
} from '../domain/dellali-oauth-callback.uri';

class OAuthUrlResponseDto {
  url!: string;
}

@ApiTags('integrations')
@Controller({ path: 'integrations/facebook/oauth', version: '1' })
export class FacebookOAuthController {
  constructor(
    private readonly getOAuthUrl: GetFacebookOAuthUrlUseCase,
    private readonly handleCallback: HandleFacebookOAuthCallbackUseCase,
  ) {}

  @Get('url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
  @ApiOperation({ summary: 'Get Facebook Login dialog URL (backend-driven OAuth)' })
  @ApiOkResponse({ type: OAuthUrlResponseDto })
  async oauthUrl(@CurrentUser() user: { id: string }): Promise<OAuthUrlResponseDto> {
    const result = await this.getOAuthUrl.execute({ userId: user.id });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return { url: result.value.url };
  }

  @Get('callback')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiOperation({ summary: 'Facebook OAuth redirect callback (public)' })
  async oauthCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Query('error') error?: string,
    @Query('error_description') _errorDescription?: string,
    @Query('redirect') _redirectIgnored?: string,
  ): Promise<string> {
    // Client-supplied redirect is never honored (Plan 02 I6).
    void _redirectIgnored;

    if (error) {
      return this.interstitialHtml(
        buildDellaliOAuthCallbackUri({
          status: 'error',
          reason: this.mapMetaErrorToReason(error),
        }),
      );
    }
    if (!code || !state) {
      return this.interstitialHtml(
        buildDellaliOAuthCallbackUri({ status: 'error', reason: 'missing_params' }),
      );
    }

    const result = await this.handleCallback.execute({ code, state });
    if (!result.ok) {
      return this.interstitialHtml(
        buildDellaliOAuthCallbackUri({
          status: 'error',
          reason: this.mapCallbackFailureToReason(result.error.message),
        }),
      );
    }

    return this.interstitialHtml(buildDellaliOAuthCallbackUri({ status: 'success' }));
  }

  /** Disposition A — spinner + Open Dellali only; no narrative OAuth copy (Plan 02 I8). */
  private interstitialHtml(appUri: string): string {
    const href = this.escapeHtml(appUri);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="refresh" content="0;url=${href}" />
  <title>Dellali</title>
  <style>
    body { font-family: system-ui, sans-serif; display: flex; flex-direction: column;
      align-items: center; justify-content: center; min-height: 100vh; margin: 0; color: #1c1917; }
    a { color: #166534; font-size: 1.1rem; }
  </style>
</head>
<body>
  <p><a href="${href}">Open Dellali</a></p>
</body>
</html>`;
  }

  private mapMetaErrorToReason(error: string): OAuthDeepLinkReason {
    const normalized = error.toLowerCase();
    if (normalized.includes('access_denied') || normalized.includes('denied')) {
      return 'denied';
    }
    return 'unknown';
  }

  private mapCallbackFailureToReason(message: string): OAuthDeepLinkReason {
    const m = message.toLowerCase();
    if (m.includes('state')) return 'invalid_state';
    if (m.includes('exchange') || m.includes('token')) return 'exchange_failed';
    return 'unknown';
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
