import {
  buildDellaliOAuthCallbackUri,
  DELLALI_OAUTH_APP_CALLBACK,
  parseDellaliOAuthCallbackUri,
} from './dellali-oauth-callback.uri';

describe('dellali OAuth callback URI builder', () => {
  it('builds success without reason', () => {
    const uri = buildDellaliOAuthCallbackUri({ status: 'success' });
    expect(uri.startsWith(DELLALI_OAUTH_APP_CALLBACK)).toBe(true);
    expect(parseDellaliOAuthCallbackUri(uri)).toEqual({ status: 'success' });
  });

  it('builds error with reason and round-trips', () => {
    for (const reason of [
      'missing_params',
      'invalid_state',
      'exchange_failed',
      'denied',
      'unknown',
    ] as const) {
      const uri = buildDellaliOAuthCallbackUri({ status: 'error', reason });
      expect(parseDellaliOAuthCallbackUri(uri)).toEqual({ status: 'error', reason });
    }
  });

  it('rejects duplicates, unknown keys, wrong case, and pathPrefix matches', () => {
    expect(
      parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=success&status=error'),
    ).toBeNull();
    expect(parseDellaliOAuthCallbackUri('dellali://oauth/callback?Status=success')).toBeNull();
    expect(parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=error')).toBeNull();
    expect(
      parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=error&reason=nope'),
    ).toBeNull();
    expect(
      parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=success&code=x'),
    ).toBeNull();
    expect(
      parseDellaliOAuthCallbackUri('dellali://oauth/callback/extra?status=success'),
    ).toBeNull();
  });

  it('percent-encodes reserved characters via URLSearchParams (I7 defense-in-depth)', () => {
    // Production reasons are enum-finite; still assert the builder stack encodes.
    const rawReason = 'a b&c=d';
    const url = new URL(DELLALI_OAUTH_APP_CALLBACK);
    url.searchParams.set('status', 'error');
    url.searchParams.set('reason', rawReason);
    expect(url.toString()).toBe(
      'dellali://oauth/callback?status=error&reason=a+b%26c%3Dd',
    );
    // Decoded form round-trips through URLSearchParams.
    expect(url.searchParams.get('reason')).toBe(rawReason);
    // Closed enum: encoded unknown reason still rejects at parser.
    expect(parseDellaliOAuthCallbackUri(url.toString())).toBeNull();
  });
});
