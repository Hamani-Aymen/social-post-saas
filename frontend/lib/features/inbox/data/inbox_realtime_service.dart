import 'dart:async';

import 'package:flutter/widgets.dart';

import '../../../core/storage/session_notifier.dart';
import '../../../core/storage/token_storage.dart';
import 'inbox_realtime_client.dart';

typedef InboxReloadCallback = Future<void> Function();
typedef ThreadReloadCallback = Future<void> Function();

/// Session-scoped inbox invalidation over Socket.IO + lifecycle hooks.
class InboxRealtimeService {
  InboxRealtimeService(this._tokenStorage, this._client);

  final TokenStorage _tokenStorage;
  final InboxRealtimeClient _client;

  SessionNotifier? _sessionNotifier;
  InboxReloadCallback? reloadInbox;
  ThreadReloadCallback? reloadOpenThread;

  InboxRealtimeConnectionState get connectionState => _client.state;

  void Function(InboxRealtimeConnectionState state)? onConnectionStateChanged;

  void bindSession(SessionNotifier sessionNotifier) {
    _sessionNotifier?.removeListener(_onSessionChanged);
    _sessionNotifier = sessionNotifier;
    sessionNotifier.addListener(_onSessionChanged);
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

  Future<void> _connectIfAuthenticated() async {
    final token = await _tokenStorage.readToken();
    if (token == null || token.isEmpty) return;
    _client.onStateChanged = (state) {
      onConnectionStateChanged?.call(state);
      if (state == InboxRealtimeConnectionState.connected) {
        unawaited(_triggerReloads());
      }
    };
    _client.onInboxMessage = (_) => unawaited(_triggerReloads());
    await _client.connect(token: token);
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
        _client.suspendReconnect();
      case AppLifecycleState.resumed:
      case AppLifecycleState.inactive:
        if (_sessionNotifier?.isAuthenticated ?? false) {
          final token = await _tokenStorage.readToken();
          if (token != null && token.isNotEmpty) {
            await _client.resumeReconnect(token: token);
            await _triggerReloads();
          }
        }
    }
  }

  Future<void> logoutDisconnect() async {
    reloadInbox = null;
    reloadOpenThread = null;
    await _client.disconnect();
  }

  Future<void> dispose() async {
    _sessionNotifier?.removeListener(_onSessionChanged);
    await _client.disconnect();
  }
}
