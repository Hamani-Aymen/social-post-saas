import { plainToInstance, Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  validateSync,
} from 'class-validator';

/** Shared kill-switch tokens (VIDEO_PUBLISH_ENABLED + INBOX_REALTIME_ENABLED). */
export const FEATURE_FLAG_TOKENS = ['true', '1', 'false', '0'] as const;
const VIDEO_PUBLISH_TOKENS = FEATURE_FLAG_TOKENS;

/**
 * Boot-time environment schema (ConfigModule.validate).
 * Required vars fail fast; Meta/OAuth optional so fake adapter still boots.
 * When FACEBOOK_ADAPTER=real, FACEBOOK_APP_SECRET is required.
 */
export class EnvironmentVariables {
  /** Strict digits only — rejects `"3000abc"` (unlike parseInt). */
  @Transform(({ value }) => {
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value !== 'string') {
      return value;
    }
    const trimmed = value.trim();
    return /^\d+$/.test(trimmed) ? Number(trimmed) : value;
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Max(65535)
  APP_PORT!: number;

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

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    return String(value).trim().toLowerCase();
  })
  @IsOptional()
  @IsIn(['fake', 'real'])
  FACEBOOK_ADAPTER?: 'fake' | 'real';

  /**
   * Kill switch: unset/empty → enabled; `true`/`1` → enabled; `false`/`0` → disabled.
   * Transform runs before `@IsIn` so `" TRUE "` becomes `"true"`.
   */
  @Transform(({ value }) => {
    if (value === undefined || value === null) {
      return undefined;
    }
    return String(value).trim().toLowerCase();
  })
  @IsOptional()
  @IsIn(['', ...VIDEO_PUBLISH_TOKENS])
  VIDEO_PUBLISH_ENABLED?: string;

  /**
   * Inbox Socket.IO kill switch — same tokens as VIDEO_PUBLISH_ENABLED (ADR-013).
   * Unset → enabled; false/0 → handshake reject `realtime_disabled`.
   */
  @Transform(({ value }) => {
    if (value === undefined || value === null) {
      return undefined;
    }
    return String(value).trim().toLowerCase();
  })
  @IsOptional()
  @IsIn(['', ...FEATURE_FLAG_TOKENS])
  INBOX_REALTIME_ENABLED?: string;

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

  /** Required when FACEBOOK_ADAPTER=real (fail closed for webhook HMAC). */
  @ValidateIf((o: EnvironmentVariables) => (o.FACEBOOK_ADAPTER ?? 'fake') === 'real')
  @IsString()
  @IsNotEmpty()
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

/**
 * Validate known keys; merge back onto the original config so undeclared env
 * vars remain available via ConfigService (whitelist must not drop them).
 */
export function validate(config: Record<string, unknown>): Record<string, unknown> {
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
      .map((e) => {
        const constraints = Object.values(e.constraints ?? {}).join(', ');
        return constraints ? `${e.property}: ${constraints}` : e.property;
      })
      .filter(Boolean)
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }
  return { ...config, ...validated };
}

/**
 * Feature kill switch after boot validation: unset/empty/`true`/`1` → on; `false`/`0` → off.
 * Callers should pass ConfigService values that already passed {@link validate}.
 */
export function isFeatureEnabledFlag(raw: string | undefined): boolean {
  if (raw === undefined || raw === '') {
    return true;
  }
  return raw === 'true' || raw === '1';
}

/** @see isFeatureEnabledFlag */
export function isVideoPublishEnabledFlag(raw: string | undefined): boolean {
  return isFeatureEnabledFlag(raw);
}

/** @see isFeatureEnabledFlag — INBOX_REALTIME_ENABLED (ADR-013). */
export function isInboxRealtimeEnabledFlag(raw: string | undefined): boolean {
  return isFeatureEnabledFlag(raw);
}
