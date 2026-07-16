import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';

void main() {
  group('SessionNotifier', () {
    test('starts with the given authentication flag', () {
      expect(SessionNotifier(isAuthenticated: false).isAuthenticated, isFalse);
      expect(SessionNotifier(isAuthenticated: true).isAuthenticated, isTrue);
    });

    test('authenticate notifies once when transitioning to signed-in', () {
      final notifier = SessionNotifier(isAuthenticated: false);
      var notifications = 0;
      notifier.addListener(() => notifications++);

      notifier.authenticate();
      notifier.authenticate();

      expect(notifier.isAuthenticated, isTrue);
      expect(notifications, 1);
    });

    test('signOut notifies once when transitioning to signed-out', () {
      final notifier = SessionNotifier(isAuthenticated: true);
      var notifications = 0;
      notifier.addListener(() => notifications++);

      notifier.signOut();
      notifier.signOut();

      expect(notifier.isAuthenticated, isFalse);
      expect(notifications, 1);
    });
  });
}
