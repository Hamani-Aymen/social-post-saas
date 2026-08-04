import { isVideoPublishEnabledFlag, validate } from './env.validation';

function baseEnv(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    APP_PORT: '3000',
    APP_ENV: 'development',
    DATABASE_URL: 'postgresql://admin:admin@localhost:5433/social_post',
    JWT_SECRET: 'test-secret',
    JWT_ACCESS_EXPIRATION: '60m',
    ...overrides,
  };
}

describe('env.validation', () => {
  it('accepts a minimal valid env (Meta optional)', () => {
    const result = validate(baseEnv());
    expect(result.APP_PORT).toBe('3000');
    expect(result.APP_ENV).toBe('development');
  });

  it('fails when JWT_SECRET is missing', () => {
    const withoutSecret = { ...baseEnv() };
    delete withoutSecret.JWT_SECRET;
    expect(() => validate(withoutSecret)).toThrow(/Environment validation failed/);
  });

  it('fails on invalid APP_ENV', () => {
    expect(() => validate(baseEnv({ APP_ENV: 'staging' }))).toThrow(
      /Environment validation failed/,
    );
  });

  it('accepts FACEBOOK_ADAPTER=fake and VIDEO_PUBLISH_ENABLED=false', () => {
    const result = validate(
      baseEnv({
        FACEBOOK_ADAPTER: 'fake',
        VIDEO_PUBLISH_ENABLED: 'false',
      }),
    );
    expect(result.FACEBOOK_ADAPTER).toBe('fake');
    expect(result.VIDEO_PUBLISH_ENABLED).toBe('false');
  });

  it('isVideoPublishEnabledFlag defaults on and treats false/0 as off', () => {
    expect(isVideoPublishEnabledFlag(undefined)).toBe(true);
    expect(isVideoPublishEnabledFlag('')).toBe(true);
    expect(isVideoPublishEnabledFlag('true')).toBe(true);
    expect(isVideoPublishEnabledFlag('false')).toBe(false);
    expect(isVideoPublishEnabledFlag('0')).toBe(false);
  });
});
