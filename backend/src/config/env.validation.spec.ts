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
  it('accepts a minimal valid env (Meta optional) and coerces APP_PORT to number', () => {
    const result = validate(baseEnv());
    expect(result.APP_PORT).toBe(3000);
    expect(result.APP_ENV).toBe('development');
  });

  it('preserves undeclared env keys after whitelist validate', () => {
    const result = validate(baseEnv({ CUSTOM_EXTRA_VAR: 'keep-me' }));
    expect(result.CUSTOM_EXTRA_VAR).toBe('keep-me');
  });

  it('fails when JWT_SECRET is missing with property-named message', () => {
    const withoutSecret = { ...baseEnv() };
    delete withoutSecret.JWT_SECRET;
    expect(() => validate(withoutSecret)).toThrow(/JWT_SECRET:/);
  });

  it('fails on invalid APP_ENV', () => {
    expect(() => validate(baseEnv({ APP_ENV: 'staging' }))).toThrow(
      /Environment validation failed/,
    );
  });

  it('rejects non-numeric or out-of-range APP_PORT', () => {
    expect(() => validate(baseEnv({ APP_PORT: 'abc' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: '0' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: '70000' }))).toThrow(/APP_PORT:/);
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

  it('requires FACEBOOK_APP_SECRET when FACEBOOK_ADAPTER=real', () => {
    expect(() => validate(baseEnv({ FACEBOOK_ADAPTER: 'real' }))).toThrow(/FACEBOOK_APP_SECRET:/);
  });

  it('accepts FACEBOOK_ADAPTER=real with FACEBOOK_APP_SECRET set', () => {
    const result = validate(
      baseEnv({
        FACEBOOK_ADAPTER: 'real',
        FACEBOOK_APP_SECRET: 'meta-app-secret',
      }),
    );
    expect(result.FACEBOOK_ADAPTER).toBe('real');
    expect(result.FACEBOOK_APP_SECRET).toBe('meta-app-secret');
  });

  it('isVideoPublishEnabledFlag defaults on and treats false/0 as off', () => {
    expect(isVideoPublishEnabledFlag(undefined)).toBe(true);
    expect(isVideoPublishEnabledFlag('')).toBe(true);
    expect(isVideoPublishEnabledFlag('true')).toBe(true);
    expect(isVideoPublishEnabledFlag('false')).toBe(false);
    expect(isVideoPublishEnabledFlag('0')).toBe(false);
  });
});
