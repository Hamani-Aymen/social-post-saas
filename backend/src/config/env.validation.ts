import { plainToInstance } from 'class-transformer';
import { IsIn, IsNotEmpty, IsOptional, IsString, validateSync } from 'class-validator';

/**
 * Boot-time environment schema (ConfigModule.validate).
 * Required vars fail fast; Meta/OAuth optional so fake adapter still boots.
 */
export class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  APP_PORT!: string;

  @IsIn(['development', 'production', 'test'])
  APP_ENV!: 'development' | 'production' | 'test';

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_EXPIRATION!: string;

  @IsOptional()
  @IsIn(['fake', 'real'])
  FACEBOOK_ADAPTER?: 'fake' | 'real';

  /** Kill switch: unset/empty → enabled; `false`/`0` → disabled. */
  @IsOptional()
  @IsString()
  VIDEO_PUBLISH_ENABLED?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_PAGE_ID?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_PAGE_ACCESS_TOKEN?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_PAGE_NAME?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_USER_ACCESS_TOKEN?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_APP_ID?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_APP_SECRET?: string;

  @IsOptional()
  @IsString()
  FACEBOOK_OAUTH_REDIRECT_URI?: string;

  @IsOptional()
  @IsString()
  MESSENGER_VERIFY_TOKEN?: string;

  @IsOptional()
  @IsString()
  NGROK_DOMAIN?: string;
}

export function validate(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(validated, {
    skipMissingProperties: false,
    whitelist: true,
    forbidNonWhitelisted: false,
  });
  if (errors.length > 0) {
    const messages = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .filter(Boolean)
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }
  return validated;
}

/** VIDEO_PUBLISH_ENABLED: default on; `false` / `0` off. */
export function isVideoPublishEnabledFlag(raw: string | undefined): boolean {
  if (raw === undefined || raw === '') {
    return true;
  }
  return raw.toLowerCase() !== 'false' && raw !== '0';
}
