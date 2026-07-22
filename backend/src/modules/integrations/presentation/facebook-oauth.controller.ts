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
    @Query('error_description') errorDescription?: string,
  ): Promise<string> {
    if (error) {
      return this.htmlPage('Facebook connection failed', errorDescription || error, false);
    }
    if (!code || !state) {
      return this.htmlPage('Facebook connection failed', 'Missing code or state.', false);
    }

    const result = await this.handleCallback.execute({ code, state });
    if (!result.ok) {
      return this.htmlPage('Facebook connection failed', result.error.message, false);
    }

    return this.htmlPage(
      'Facebook connected',
      'Return to Dellali and tap Connect Facebook Page to choose your Page.',
      true,
    );
  }

  private htmlPage(title: string, body: string, success: boolean): string {
    const color = success ? '#166534' : '#991b1b';
    const safeTitle = this.escapeHtml(title);
    const safeBody = this.escapeHtml(body);
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} — Dellali</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 28rem; margin: 3rem auto; padding: 1rem; color: #1c1917; }
    h1 { color: ${color}; font-size: 1.35rem; }
    p { line-height: 1.5; }
  </style>
</head>
<body>
  <h1>${safeTitle}</h1>
  <p>${safeBody}</p>
  <p>You can close this tab and return to the Dellali app.</p>
</body>
</html>`;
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
