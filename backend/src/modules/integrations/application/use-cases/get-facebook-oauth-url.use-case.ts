import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';

const OAUTH_SCOPES = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'pages_manage_metadata',
  'pages_messaging',
].join(',');

export interface GetFacebookOAuthUrlInput {
  userId: string;
}

export interface GetFacebookOAuthUrlOutput {
  url: string;
}

@Injectable()
export class GetFacebookOAuthUrlUseCase implements UseCase<
  GetFacebookOAuthUrlInput,
  Result<GetFacebookOAuthUrlOutput>
> {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async execute(input: GetFacebookOAuthUrlInput): Promise<Result<GetFacebookOAuthUrlOutput>> {
    const appId = this.config.get<string>('FACEBOOK_APP_ID')?.trim();
    const redirectUri = this.config.get<string>('FACEBOOK_OAUTH_REDIRECT_URI')?.trim();
    if (!appId || !redirectUri) {
      return err(
        new Error(
          'Facebook OAuth is not configured (FACEBOOK_APP_ID and FACEBOOK_OAUTH_REDIRECT_URI required)',
        ),
      );
    }

    const state = await this.jwtService.signAsync(
      { sub: input.userId, purpose: 'facebook_oauth' },
      { expiresIn: '10m' },
    );

    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      state,
      scope: OAUTH_SCOPES,
      response_type: 'code',
    });

    return ok({
      url: `https://www.facebook.com/v25.0/dialog/oauth?${params.toString()}`,
    });
  }
}
