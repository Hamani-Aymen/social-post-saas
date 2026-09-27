import { isInboxRealtimeEnabledFlag, isVideoPublishEnabledFlag, validate } from './env.validation';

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

  it('accepts APP_PORT with surrounding whitespace', () => {
    expect(validate(baseEnv({ APP_PORT: ' 3000 ' })).APP_PORT).toBe(3000);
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

  it('rejects non-numeric, partial-numeric, empty, or out-of-range APP_PORT', () => {
    expect(() => validate(baseEnv({ APP_PORT: '' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: 'abc' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: '3000abc' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: '0' }))).toThrow(/APP_PORT:/);
    expect(() => validate(baseEnv({ APP_PORT: '70000' }))).toThrow(/APP_PORT:/);
  });

  it('normalizes FACEBOOK_ADAPTER casing and VIDEO_PUBLISH_ENABLED tokens', () => {
    const result = validate(
      baseEnv({
        FACEBOOK_ADAPTER: ' Fake ',
        VIDEO_PUBLISH_ENABLED: ' FALSE ',
      }),
    );
    expect(result.FACEBOOK_ADAPTER).toBe('fake');
    expect(result.VIDEO_PUBLISH_ENABLED).toBe('false');
  });

  it('rejects unknown VIDEO_PUBLISH_ENABLED values at boot', () => {
    expect(() => validate(baseEnv({ VIDEO_PUBLISH_ENABLED: 'yes' }))).toThrow(
      /VIDEO_PUBLISH_ENABLED:/,
    );
    expect(() => validate(baseEnv({ VIDEO_PUBLISH_ENABLED: 'falsefoo' }))).toThrow(
      /VIDEO_PUBLISH_ENABLED:/,
    );
  });

  it('requires FACEBOOK_APP_SECRET when FACEBOOK_ADAPTER=real (incl. normalized casing)', () => {
    expect(() => validate(baseEnv({ FACEBOOK_ADAPTER: 'real' }))).toThrow(/FACEBOOK_APP_SECRET:/);
    expect(() => validate(baseEnv({ FACEBOOK_ADAPTER: 'REAL' }))).toThrow(/FACEBOOK_APP_SECRET:/);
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
    expect(isVideoPublishEnabledFlag('1')).toBe(true);
    expect(isVideoPublishEnabledFlag('false')).toBe(false);
    expect(isVideoPublishEnabledFlag('0')).toBe(false);
  });

  it('rejects unknown INBOX_REALTIME_ENABLED values at boot', () => {
    expect(() => validate(baseEnv({ INBOX_REALTIME_ENABLED: 'yes' }))).toThrow(
      /INBOX_REALTIME_ENABLED:/,
    );
  });

  it('isInboxRealtimeEnabledFlag mirrors video tokens', () => {
    expect(isInboxRealtimeEnabledFlag(undefined)).toBe(true);
    expect(isInboxRealtimeEnabledFlag('false')).toBe(false);
    expect(isInboxRealtimeEnabledFlag('0')).toBe(false);
  });
});
