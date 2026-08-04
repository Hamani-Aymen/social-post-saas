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

/**
 * Boot-time environment schema (ConfigModule.validate).
 * Required vars fail fast; Meta/OAuth optional so fake adapter still boots.
 * When FACEBOOK_ADAPTER=real, FACEBOOK_APP_SECRET is required.
 */
export class EnvironmentVariables {
  @Transform(({ value }) => Number.parseInt(String(value), 10))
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

  /** Required when FACEBOOK_ADAPTER=real (fail closed for webhook HMAC). */
  @ValidateIf((o: EnvironmentVariables) => o.FACEBOOK_ADAPTER === 'real')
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

/** VIDEO_PUBLISH_ENABLED: default on; `false` / `0` off. */
export function isVideoPublishEnabledFlag(raw: string | undefined): boolean {
  if (raw === undefined || raw === '') {
    return true;
  }
  return raw.toLowerCase() !== 'false' && raw !== '0';
}
