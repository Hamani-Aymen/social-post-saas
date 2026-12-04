import 'dart:async';
import 'dart:math';

import 'package:flutter/widgets.dart';

import '../../../core/storage/session_notifier.dart';
import '../../../core/storage/token_storage.dart';
import 'inbox_realtime_client.dart';

typedef InboxReloadCallback = Future<void> Function();
typedef ThreadReloadCallback = Future<void> Function();

/// ADR-013 finite reconnect: Socket.IO Manager / backo2-compatible delay.
///
/// Library auto-reconnect is disabled so each attempt re-reads [TokenStorage];
/// timing still matches frozen ADR params (base 1s, max 5s, factor 2, jitter 0.5).
@visibleForTesting
int inboxRealtimeReconnectDelayMs({
  required int attempt,
  required Random random,
  int baseMs = 1000,
  int maxMs = 5000,
  double factor = 2,
  double randomizationFactor = 0.5,
}) {
  assert(attempt >= 1);
  final attempts0 = attempt - 1;
  var ms = baseMs * pow(factor, attempts0);
  if (randomizationFactor > 0) {
    final rand = random.nextDouble();
    final deviation = (rand * randomizationFactor * ms).floor();
    ms = ((rand * 10).floor() & 1) == 0 ? ms - deviation : ms + deviation;
  }
  final clamped = ms.floor().clamp(0, maxMs);
  return clamped;
}

/// Session-scoped inbox invalidation over Socket.IO + lifecycle hooks.
class InboxRealtimeService {
  InboxRealtimeService(
    this._tokenStorage,
    this._client, {
    Random? random,
  }) : _random = random ?? Random();

  final TokenStorage _tokenStorage;
  final InboxRealtimeClient _client;
  final Random _random;

  SessionNotifier? _sessionNotifier;
  InboxReloadCallback? reloadInbox;
  ThreadReloadCallback? reloadOpenThread;

  /// Bumped on logout / dispose so in-flight `readToken` cannot connect after logout.
  int _sessionGeneration = 0;
  bool _connectInFlight = false;
  /// Set when connect is requested while another connect is in flight.
  bool _connectPending = false;
  int _unexpectedAttempts = 0;
  Timer? _retryTimer;

  /// When non-null, replaces ADR backoff (unit tests only).
  @visibleForTesting
  Duration? debugFixedRetryDelay;

  InboxRealtimeConnectionState get connectionState => _client.state;

  @visibleForTesting
  int get sessionGeneration => _sessionGeneration;

  @visibleForTesting
  bool get retryScheduled => _retryTimer?.isActive ?? false;

  void Function(InboxRealtimeConnectionState state)? onConnectionStateChanged;

  void bindSession(SessionNotifier sessionNotifier) {
    _sessionNotifier?.removeListener(_onSessionChanged);
    _sessionNotifier = sessionNotifier;
    sessionNotifier.addListener(_onSessionChanged);
    _client.onUnexpectedDisconnect = () {
      _scheduleReconnectAfterUnexpected();
    };
    if (sessionNotifier.isAuthenticated) {
      unawaited(_connectIfAuthenticated());
    }
  }

  void _onSessionChanged() {
    if (_sessionNotifier?.isAuthenticated ?? false) {
      unawaited(_connectIfAuthenticated());
    } else {
      unawaited(logoutDisconnect());
    }
  }

  /// At most one delayed retry per session; additional disconnects are coalesced.
  void _scheduleReconnectAfterUnexpected() {
    if (_client.state == InboxRealtimeConnectionState.disabled) return;
    if (!(_sessionNotifier?.isAuthenticated ?? false)) return;
    if (_retryTimer?.isActive ?? false) return;

    _unexpectedAttempts++;
    if (_unexpectedAttempts > 8) {
      _client.markReconnectExhausted();
      return;
    }

    final delay = debugFixedRetryDelay ??
        Duration(
          milliseconds: inboxRealtimeReconnectDelayMs(
            attempt: _unexpectedAttempts,
            random: _random,
          ),
        );
    final gen = _sessionGeneration;
    _retryTimer = Timer(delay, () {
      _retryTimer = null;
      if (gen != _sessionGeneration) return;
      unawaited(_connectIfAuthenticated());
    });
  }

  /// Test seam: request connect (exercises in-flight `_connectPending` coalescing).
  @visibleForTesting
  Future<void> connectIfAuthenticatedForTest() => _connectIfAuthenticated();

  Future<void> _connectIfAuthenticated() async {
    if (_connectInFlight) {
      _connectPending = true;
      return;
    }
    if (!(_sessionNotifier?.isAuthenticated ?? false)) return;
    if (_client.state == InboxRealtimeConnectionState.disabled) return;

    final gen = _sessionGeneration;
    _connectInFlight = true;
    try {
      final token = await _tokenStorage.readToken();
      if (gen != _sessionGeneration) return;
      if (!(_sessionNotifier?.isAuthenticated ?? false)) return;
      if (token == null || token.isEmpty) return;

      _client.onStateChanged = (state) {
        onConnectionStateChanged?.call(state);
        if (state == InboxRealtimeConnectionState.connected) {
          _unexpectedAttempts = 0;
          _retryTimer?.cancel();
          _retryTimer = null;
          unawaited(_triggerReloads());
        }
      };
      _client.onInboxMessage = (_) => unawaited(_triggerReloads());
      await _client.connect(token: token);
    } finally {
      _connectInFlight = false;
      if (_connectPending) {
        _connectPending = false;
        if ((_sessionNotifier?.isAuthenticated ?? false) &&
            _client.state != InboxRealtimeConnectionState.disabled &&
            gen == _sessionGeneration) {
          unawaited(_connectIfAuthenticated());
        }
      }
    }
  }

  Future<void> _triggerReloads() async {
    await reloadInbox?.call();
    await reloadOpenThread?.call();
  }

  Future<void> onAppLifecycle(AppLifecycleState state) async {
    switch (state) {
      case AppLifecycleState.paused:
      case AppLifecycleState.detached:
      case AppLifecycleState.hidden:
        _retryTimer?.cancel();
        _retryTimer = null;
        _client.suspendReconnect();
        return;
      case AppLifecycleState.resumed:
        // Skip tear-down when already healthy (notification shade / permission
        // dialogs fire resumed without a prior pause).
        if (!(_sessionNotifier?.isAuthenticated ?? false)) return;
        final s = _client.state;
        if (s == InboxRealtimeConnectionState.connected ||
            s == InboxRealtimeConnectionState.connecting) {
          return;
        }
        await _connectIfAuthenticated();
        return;
      case AppLifecycleState.inactive:
        return;
    }
  }

  Future<void> logoutDisconnect() async {
    _sessionGeneration++;
    _unexpectedAttempts = 0;
    _connectPending = false;
    _retryTimer?.cancel();
    _retryTimer = null;
    reloadInbox = null;
    reloadOpenThread = null;
    onConnectionStateChanged = null;
    await _client.disconnect();
  }

  Future<void> dispose() async {
    _sessionGeneration++;
    _connectPending = false;
    _retryTimer?.cancel();
    _retryTimer = null;
    _sessionNotifier?.removeListener(_onSessionChanged);
    _client.onUnexpectedDisconnect = null;
    await _client.disconnect();
  }
}
