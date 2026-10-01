import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/features/integrations/domain/dellali_oauth_callback_uri.dart';

void main() {
  group('parseDellaliOAuthCallbackUri', () {
    test('accepts success', () {
      expect(
        parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=success'),
        isA<DellaliOAuthSuccess>(),
      );
    });

    test('accepts known error reasons', () {
      for (final reason in oauthDeepLinkReasons) {
        final parsed = parseDellaliOAuthCallbackUri(
          'dellali://oauth/callback?status=error&reason=$reason',
        );
        expect(parsed, isA<DellaliOAuthError>());
        expect((parsed! as DellaliOAuthError).reason, reason);
      }
    });

    test('rejects ambiguous or invalid queries', () {
      expect(
        parseDellaliOAuthCallbackUri(
          'dellali://oauth/callback?status=success&status=error',
        ),
        isNull,
      );
      expect(
        parseDellaliOAuthCallbackUri('dellali://oauth/callback?Status=success'),
        isNull,
      );
      expect(parseDellaliOAuthCallbackUri('dellali://oauth/callback?status=error'), isNull);
      expect(
        parseDellaliOAuthCallbackUri(
          'dellali://oauth/callback?status=error&reason=nope',
        ),
        isNull,
      );
      expect(
        parseDellaliOAuthCallbackUri(
          'dellali://oauth/callback?status=success&code=x',
        ),
        isNull,
      );
      expect(
        parseDellaliOAuthCallbackUri(
          'dellali://oauth/callback/extra?status=success',
        ),
        isNull,
      );
    });
  });
}
