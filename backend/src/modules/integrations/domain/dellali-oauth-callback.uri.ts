/**
 * App deep-link destination for Facebook OAuth return (Plan 02 / D-SCHEME).
 * CODE CONSTANT only — no env override this pass.
 */
export const DELLALI_OAUTH_APP_CALLBACK = 'dellali://oauth/callback';

export const OAUTH_DEEP_LINK_STATUSES = ['success', 'error'] as const;
export type OAuthDeepLinkStatus = (typeof OAUTH_DEEP_LINK_STATUSES)[number];

export const OAUTH_DEEP_LINK_REASONS = [
  'missing_params',
  'invalid_state',
  'exchange_failed',
  'denied',
  'unknown',
] as const;
export type OAuthDeepLinkReason = (typeof OAUTH_DEEP_LINK_REASONS)[number];

export type DellaliOAuthCallbackInput =
  | { status: 'success' }
  | { status: 'error'; reason: OAuthDeepLinkReason };

/**
 * Single URI builder — feeds meta refresh redirect and HTML "Open Dellali" href.
 * Keys ⊆ {status, reason}; no secrets; no fragments.
 */
export function buildDellaliOAuthCallbackUri(input: DellaliOAuthCallbackInput): string {
  const url = new URL(DELLALI_OAUTH_APP_CALLBACK);
  url.searchParams.set('status', input.status);
  if (input.status === 'error') {
    url.searchParams.set('reason', input.reason);
  }
  return url.toString();
}

/**
 * Parse / validate deep-link query (reject ambiguous). Used by Nest tests + Flutter mirror.
 */
export function parseDellaliOAuthCallbackUri(raw: string): DellaliOAuthCallbackInput | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'dellali:') return null;
  if (url.host !== 'oauth') return null;
  if (url.pathname !== '/callback') return null;
  if (url.hash) return null;

  const keys = [...url.searchParams.keys()];
  const allowed = new Set(['status', 'reason']);
  for (const key of keys) {
    if (!allowed.has(key)) return null;
  }
  const statusValues = url.searchParams.getAll('status');
  const reasonValues = url.searchParams.getAll('reason');
  if (statusValues.length !== 1) return null;
  if (reasonValues.length > 1) return null;

  const status = statusValues[0];
  if (status !== 'success' && status !== 'error') return null;

  if (status === 'success') {
    if (reasonValues.length > 0) return null;
    return { status: 'success' };
  }

  if (reasonValues.length !== 1) return null;
  const reason = reasonValues[0];
  if (!(OAUTH_DEEP_LINK_REASONS as readonly string[]).includes(reason)) return null;
  return { status: 'error', reason: reason as OAuthDeepLinkReason };
}
