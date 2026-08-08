import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UseCase } from 'common/interfaces/use-case.interface';
import { GraphHttpClient } from 'common/http/graph-http.client';
import { graphNetworkError } from 'common/http/graph-network-error';
import { Result, err, ok } from 'common/types/result';
import {
  FACEBOOK_AUTH_REPOSITORY,
  FacebookAuthRepository,
} from '../../domain/repositories/facebook-auth.repository';

const GRAPH_VERSION = 'v25.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

export interface HandleFacebookOAuthCallbackInput {
  code: string;
  state: string;
}

export interface HandleFacebookOAuthCallbackOutput {
  userId: string;
}

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: { message?: string };
}

@Injectable()
export class HandleFacebookOAuthCallbackUseCase implements UseCase<
  HandleFacebookOAuthCallbackInput,
  Result<HandleFacebookOAuthCallbackOutput>
> {
  private readonly logger = new Logger(HandleFacebookOAuthCallbackUseCase.name);

  constructor(
    private readonly jwtService: JwtService,
    @Inject(FACEBOOK_AUTH_REPOSITORY)
    private readonly facebookAuthRepository: FacebookAuthRepository,
    private readonly config: ConfigService,
    private readonly graphHttp: GraphHttpClient,
  ) {}

  async execute(
    input: HandleFacebookOAuthCallbackInput,
  ): Promise<Result<HandleFacebookOAuthCallbackOutput>> {
    let userId: string;
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub?: string;
        purpose?: string;
      }>(input.state);
      if (payload.purpose !== 'facebook_oauth' || !payload.sub) {
        return err(new Error('Invalid OAuth state'));
      }
      userId = payload.sub;
    } catch {
      return err(new Error('Invalid or expired OAuth state'));
    }

    const appId = this.config.get<string>('FACEBOOK_APP_ID')?.trim();
    const appSecret = this.config.get<string>('FACEBOOK_APP_SECRET')?.trim();
    const redirectUri = this.config.get<string>('FACEBOOK_OAUTH_REDIRECT_URI')?.trim();
    if (!appId || !appSecret || !redirectUri) {
      return err(new Error('Facebook OAuth is not configured'));
    }

    const shortLived = await this.exchangeCode(appId, appSecret, redirectUri, input.code);
    if (!shortLived.ok) {
      return shortLived;
    }

    const longLived = await this.exchangeLongLived(appId, appSecret, shortLived.value.token);
    if (!longLived.ok) {
      return longLived;
    }

    const expiresAt =
      longLived.value.expiresIn != null
        ? new Date(Date.now() + longLived.value.expiresIn * 1000)
        : null;

    await this.facebookAuthRepository.upsert(userId, longLived.value.token, expiresAt);
    this.logger.log(`Stored long-lived Facebook token for user ${userId}`);

    return ok({ userId });
  }

  private async exchangeCode(
    appId: string,
    appSecret: string,
    redirectUri: string,
    code: string,
  ): Promise<Result<{ token: string }>> {
    const params = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code,
    });
    const url = `${GRAPH_BASE}/oauth/access_token?${params.toString()}`;
    let res: Response;
    try {
      res = await this.graphHttp.get(url, 'oauth');
    } catch (e) {
      return err(graphNetworkError('OAuth code exchange', e));
    }
    const json = (await res.json()) as TokenResponse;
    if (!res.ok || !json.access_token) {
      return err(new Error(json.error?.message ?? 'Failed to exchange OAuth code'));
    }
    return ok({ token: json.access_token });
  }

  private async exchangeLongLived(
    appId: string,
    appSecret: string,
    shortLivedToken: string,
  ): Promise<Result<{ token: string; expiresIn?: number }>> {
    const params = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: shortLivedToken,
    });
    const url = `${GRAPH_BASE}/oauth/access_token?${params.toString()}`;
    let res: Response;
    try {
      res = await this.graphHttp.get(url, 'oauth');
    } catch (e) {
      return err(graphNetworkError('OAuth long-lived exchange', e));
    }
    const json = (await res.json()) as TokenResponse;
    if (!res.ok || !json.access_token) {
      return err(new Error(json.error?.message ?? 'Failed to exchange long-lived token'));
    }
    return ok({ token: json.access_token, expiresIn: json.expires_in });
  }
}
