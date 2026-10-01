import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/core/routing/app_router.dart';

void main() {
  group('routerRecoveryLocation', () {
    test('dellali scheme recovers to account when authenticated', () {
      expect(
        routerRecoveryLocation(
          uri: Uri.parse('dellali://oauth/callback?status=success'),
          authenticated: true,
        ),
        '/account',
      );
    });

    test('dellali scheme recovers to login when logged out', () {
      expect(
        routerRecoveryLocation(
          uri: Uri.parse('dellali://oauth/callback?status=error&reason=denied'),
          authenticated: false,
        ),
        '/login',
      );
    });

    test('non-dellali unmatched location returns null (visible error path)', () {
      expect(
        routerRecoveryLocation(
          uri: Uri.parse('/nope'),
          authenticated: true,
        ),
        isNull,
      );
    });
  });
}
