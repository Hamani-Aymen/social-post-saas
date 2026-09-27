import 'dart:async';

import 'package:app_links/app_links.dart';
import 'package:flutter/foundation.dart';

import '../../features/integrations/domain/dellali_oauth_callback_uri.dart';
import '../../features/integrations/presentation/active_page_cubit.dart';
import '../storage/session_notifier.dart';

/// Handles `dellali://oauth/callback` cold/warm; refetches connection state only.
class OAuthDeepLinkService extends ChangeNotifier {
  OAuthDeepLinkService(
    this._sessionNotifier,
    this._activePageCubit,
  );

  final SessionNotifier _sessionNotifier;
  final ActivePageCubit _activePageCubit;
  final AppLinks _appLinks = AppLinks();

  StreamSubscription<Uri>? _linkSub;
  bool _initialLinkConsumed = false;
  String? _queuedUri;
  bool _authLoading = false;
  bool _refetchInFlight = false;
  DateTime? _lastRefetchAt;

  OAuthDeepLinkReason? _lastErrorReason;
  bool _sessionRequiredAfterDiscard = false;

  OAuthDeepLinkReason? get lastErrorReason => _lastErrorReason;

  bool get sessionRequiredAfterDiscard => _sessionRequiredAfterDiscard;

  void clearSessionRequiredFlag() {
    if (!_sessionRequiredAfterDiscard) return;
    _sessionRequiredAfterDiscard = false;
    notifyListeners();
  }

  void clearLastError() {
    if (_lastErrorReason == null) return;
    _lastErrorReason = null;
    notifyListeners();
  }

  Future<void> start() async {
    if (!_initialLinkConsumed) {
      _initialLinkConsumed = true;
      final initial = await _appLinks.getInitialLink();
      if (initial != null) {
        await _enqueueOrHandle(initial.toString());
      }
    }
    await _linkSub?.cancel();
    _linkSub = _appLinks.uriLinkStream.listen(
      (uri) => unawaited(_enqueueOrHandle(uri.toString())),
    );
  }

  void onAuthState({required bool loading, required bool authenticated}) {
    _authLoading = loading;
    if (loading) return;
    if (_queuedUri != null) {
      final pending = _queuedUri!;
      _queuedUri = null;
      unawaited(_handleUri(pending));
    } else if (authenticated && _sessionNotifier.isAuthenticated) {
      // No-op; deep links processed individually.
    }
  }

  Future<void> _enqueueOrHandle(String raw) async {
    if (_authLoading) {
      _queuedUri = raw;
      return;
    }
    await _handleUri(raw);
  }

  Future<void> _handleUri(String raw) async {
    final parsed = parseDellaliOAuthCallbackUri(raw);
    if (parsed == null) return;

    if (!_sessionNotifier.isAuthenticated) {
      _sessionRequiredAfterDiscard = true;
      notifyListeners();
      return;
    }

    switch (parsed) {
      case DellaliOAuthSuccess():
        _lastErrorReason = null;
      case DellaliOAuthError(:final reason):
        _lastErrorReason = reason;
    }
    notifyListeners();

    await _refetchConnectionStateOnce();
  }

  Future<void> _refetchConnectionStateOnce() async {
    final now = DateTime.now();
    if (_refetchInFlight) return;
    if (_lastRefetchAt != null &&
        now.difference(_lastRefetchAt!) < const Duration(milliseconds: 400)) {
      return;
    }
    _refetchInFlight = true;
    _lastRefetchAt = now;
    try {
      await _activePageCubit.refresh();
    } finally {
      _refetchInFlight = false;
    }
  }

  @override
  void dispose() {
    unawaited(_linkSub?.cancel());
    super.dispose();
  }
}
