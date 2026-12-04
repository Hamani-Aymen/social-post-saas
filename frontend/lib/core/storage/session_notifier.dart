import 'package:flutter/foundation.dart';

/// In-memory session flag for go_router redirects.
///
/// Resolved once in [setupServiceLocator] before [runApp]; redirect reads
/// [isAuthenticated] synchronously only (ADR-009).
class SessionNotifier extends ChangeNotifier {
  SessionNotifier({required bool isAuthenticated})
      : _isAuthenticated = isAuthenticated;

  bool _isAuthenticated;

  bool get isAuthenticated => _isAuthenticated;

  void authenticate() {
    if (_isAuthenticated) return;
    _isAuthenticated = true;
    notifyListeners();
  }

  void signOut() {
    if (!_isAuthenticated) return;
    _isAuthenticated = false;
    notifyListeners();
  }
}
