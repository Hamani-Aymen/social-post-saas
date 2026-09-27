/// App deep-link destination for Facebook OAuth return (mirrors Nest Plan 02).
const dellaliOAuthAppCallback = 'dellali://oauth/callback';

const oauthDeepLinkStatuses = ['success', 'error'];
const oauthDeepLinkReasons = [
  'missing_params',
  'invalid_state',
  'exchange_failed',
  'denied',
  'unknown',
];

typedef OAuthDeepLinkReason = String;

sealed class DellaliOAuthCallbackInput {
  const DellaliOAuthCallbackInput();
}

final class DellaliOAuthSuccess extends DellaliOAuthCallbackInput {
  const DellaliOAuthSuccess();
}

final class DellaliOAuthError extends DellaliOAuthCallbackInput {
  const DellaliOAuthError(this.reason);

  final OAuthDeepLinkReason reason;
}

/// Parse / validate deep-link query (reject ambiguous). Mirrors backend parser.
DellaliOAuthCallbackInput? parseDellaliOAuthCallbackUri(String raw) {
  final Uri url;
  try {
    url = Uri.parse(raw);
  } catch (_) {
    return null;
  }
  if (url.scheme != 'dellali') return null;
  if (url.host != 'oauth') return null;
  if (url.path != '/callback') return null;
  if (url.fragment.isNotEmpty) return null;

  final keys = url.queryParameters.keys.toList();
  const allowed = {'status', 'reason'};
  for (final key in keys) {
    if (!allowed.contains(key)) return null;
  }

  final statusValues = url.queryParametersAll['status'] ?? [];
  final reasonValues = url.queryParametersAll['reason'] ?? [];
  if (statusValues.length != 1) return null;
  if (reasonValues.length > 1) return null;

  final status = statusValues.single;
  if (status != 'success' && status != 'error') return null;

  if (status == 'success') {
    if (reasonValues.isNotEmpty) return null;
    return const DellaliOAuthSuccess();
  }

  if (reasonValues.length != 1) return null;
  final reason = reasonValues.single;
  if (!oauthDeepLinkReasons.contains(reason)) return null;
  return DellaliOAuthError(reason);
}
