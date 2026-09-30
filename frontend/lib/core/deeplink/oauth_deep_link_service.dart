import 'dart:async';

import 'package:app_links/app_links.dart';
import 'package:flutter/foundation.dart';

import '../../features/integrations/domain/dellali_oauth_callback_uri.dart';
import '../../features/integrations/presentation/active_page_cubit.dart';
import '../storage/session_notifier.dart';

/// Handles `dellali://oauth/callback` cold/warm; refetches connection state only.
///
/// Plan 02 I3: do not process links until auth bootstrap state is known.
/// Call [onAuthState] with the current cubit state **before** [start].
class OAuthDeepLinkService extends ChangeNotifier {
  OAuthDeepLinkService(
    this._sessionNotifier,
    this._activePageCubit, {
    AppLinks? appLinks,
    Future<Uri?> Function()? getInitialLink,
    Stream<Uri>? uriLinkStream,
  })  : _appLinks = appLinks ?? AppLinks(),
        _getInitialLinkOverride = getInitialLink,
        _uriLinkStreamOverride = uriLinkStream;

  final SessionNotifier _sessionNotifier;
  final ActivePageCubit _activePageCubit;
  final AppLinks _appLinks;
  final Future<Uri?> Function()? _getInitialLinkOverride;
  final Stream<Uri>? _uriLinkStreamOverride;

  StreamSubscription<Uri>? _linkSub;
  bool _started = false;
  bool _initialLinkConsumed = false;
  String? _queuedUri;
  /// Conservative default: queue until [onAuthState] supplies bootstrap state.
  bool _authLoading = true;
  bool _authStateKnown = false;
  bool _refetchInFlight = false;
  /// Set when a callback arrives while a refetch is already running — one follow-up.
  bool _refetchPending = false;
  DateTime? _lastRefetchAt;
  int _refetchCount = 0;

  OAuthDeepLinkReason? _lastErrorReason;
  bool _sessionRequiredAfterDiscard = false;

  OAuthDeepLinkReason? get lastErrorReason => _lastErrorReason;

  bool get sessionRequiredAfterDiscard => _sessionRequiredAfterDiscard;

  @visibleForTesting
  bool get authLoading => _authLoading;

  @visibleForTesting
  bool get authStateKnown => _authStateKnown;

  @visibleForTesting
  String? get queuedUri => _queuedUri;

  @visibleForTesting
  int get refetchCount => _refetchCount;

  @visibleForTesting
  bool get refetchInFlight => _refetchInFlight;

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

  /// Must be called with current [AuthCubit] state before/around [start].
  void onAuthState({required bool loading, required bool authenticated}) {
    _authStateKnown = true;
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

  /// Starts link listeners. Safe to call once; initial URI is processed only
  /// after auth bootstrap is known (else queued under `_authLoading`).
  Future<void> start() async {
    if (_started) return;
    _started = true;

    if (!_initialLinkConsumed) {
      _initialLinkConsumed = true;
      final getInitial = _getInitialLinkOverride;
      final initial = await (getInitial != null
          ? getInitial()
          : _appLinks.getInitialLink());
      if (initial != null) {
        await _enqueueOrHandle(initial.toString());
      }
    }

    await _linkSub?.cancel();
    final stream = _uriLinkStreamOverride ?? _appLinks.uriLinkStream;
    _linkSub = stream.listen(
      (uri) => unawaited(_enqueueOrHandle(uri.toString())),
    );
  }

  @visibleForTesting
  Future<void> enqueueOrHandleForTest(String raw) => _enqueueOrHandle(raw);

  Future<void> _enqueueOrHandle(String raw) async {
    if (!_authStateKnown || _authLoading) {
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

  Future<void> _refetchConnectionStateOnce({bool ignoreThrottle = false}) async {
    if (_refetchInFlight) {
      _refetchPending = true;
      return;
    }
    final now = DateTime.now();
    if (!ignoreThrottle &&
        _lastRefetchAt != null &&
        now.difference(_lastRefetchAt!) < const Duration(milliseconds: 400)) {
      return;
    }
    _refetchInFlight = true;
    _lastRefetchAt = now;
    try {
      await _activePageCubit.refresh();
      _refetchCount++;
    } finally {
      _refetchInFlight = false;
      if (_refetchPending) {
        _refetchPending = false;
        // Pending follow-up must not be dropped by the 400 ms throttle.
        await _refetchConnectionStateOnce(ignoreThrottle: true);
      }
    }
  }

  @override
  void dispose() {
    unawaited(_linkSub?.cancel());
    super.dispose();
  }
}
