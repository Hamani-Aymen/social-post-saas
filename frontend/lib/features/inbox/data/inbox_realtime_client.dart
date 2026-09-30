import 'package:flutter/foundation.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

import '../../../core/config/api_config.dart';
import '../../../core/utils/logger.dart' show logger;

typedef RealtimeEventHandler = void Function(Map<String, dynamic> payload);

enum InboxRealtimeConnectionState {
  disconnected,
  connecting,
  connected,
  disabled,
}

/// Socket.IO client for `/inbox` namespace (ADR-013).
///
/// Library auto-reconnect is **disabled**. Unexpected disconnects notify
/// [onUnexpectedDisconnect] so [InboxRealtimeService] can reconnect with a
/// freshly read JWT (ADR: reconnect auth uses current session token).
class InboxRealtimeClient {
  InboxRealtimeClient();

  io.Socket? _socket;
  InboxRealtimeConnectionState _state = InboxRealtimeConnectionState.disconnected;
  bool _manualDisconnect = false;
  bool _suspended = false;
  bool _suppressUnexpectedDisconnect = false;

  InboxRealtimeConnectionState get state => _state;

  void Function(InboxRealtimeConnectionState state)? onStateChanged;
  RealtimeEventHandler? onInboxMessage;

  /// Fired after a non-manual, non-disabled, non-suspended disconnect so the
  /// service can reconnect with a current token.
  void Function()? onUnexpectedDisconnect;

  /// When true, [connect] skips Socket.IO (unit tests only).
  @visibleForTesting
  bool debugSkipNetwork = false;

  /// Last token passed to [connect] (unit tests).
  @visibleForTesting
  String? debugLastConnectToken;

  Future<void> connect({required String token}) async {
    if (_state == InboxRealtimeConnectionState.disabled) return;
    // disconnect() sets _manualDisconnect=true; clear flags *after* so a later
    // network drop can still schedule unexpected reconnect.
    await disconnect(clearDisabled: false);
    _manualDisconnect = false;
    _suspended = false;

    debugLastConnectToken = token;
    _setState(InboxRealtimeConnectionState.connecting);

    if (debugSkipNetwork) {
      _setState(InboxRealtimeConnectionState.connected);
      return;
    }

    final socket = io.io(
      '${ApiConfig.wsOrigin}/inbox',
      io.OptionBuilder()
          .setTransports(['websocket'])
          .disableReconnection()
          .setTimeout(20000)
          .setAuth({'token': token})
          .build(),
    );

    socket.onConnect((_) {
      logger.d('Inbox WS connected');
      _setState(InboxRealtimeConnectionState.connected);
    });

    socket.onDisconnect((_) => _onSocketDisconnect());

    // Handshake / transport failures (Manager-level).
    socket.onConnectError((data) {
      if (_handleServerSignal(data, socket)) return;
      logger.w('Inbox WS connect_error: $data');
      if (!_manualDisconnect && !_suspended) {
        _setState(InboxRealtimeConnectionState.connecting);
        onUnexpectedDisconnect?.call();
      }
    });

    // Nest gateway post-connect signals: client.emit('error', { code }).
    socket.on('error', (data) {
      if (_handleServerSignal(data, socket)) return;
      logger.w('Inbox WS error: $data');
    });

    socket.on('inbox.message.v1', (data) {
      if (data is Map) {
        onInboxMessage?.call(Map<String, dynamic>.from(data));
      }
    });

    _socket = socket;
    socket.connect();
  }

  void _onSocketDisconnect() {
    if (_suppressUnexpectedDisconnect ||
        _manualDisconnect ||
        _state == InboxRealtimeConnectionState.disabled) {
      if (_state != InboxRealtimeConnectionState.disabled) {
        _setState(InboxRealtimeConnectionState.disconnected);
      }
      return;
    }
    if (_suspended) {
      _setState(InboxRealtimeConnectionState.disconnected);
      return;
    }
    _setState(InboxRealtimeConnectionState.connecting);
    onUnexpectedDisconnect?.call();
  }

  /// Returns true when the signal was handled (disabled / auth_failed).
  bool _handleServerSignal(Object? data, io.Socket? socket) {
    if (_isCode(data, 'realtime_disabled')) {
      _enterDisabled(socket);
      return true;
    }
    if (_isCode(data, 'auth_failed')) {
      // Mark intentional tear-down so a late async 'disconnect' does not
      // fire a second onUnexpectedDisconnect (race vs suppress flag).
      _manualDisconnect = true;
      _suppressUnexpectedDisconnect = true;
      try {
        if (socket != null) {
          _tearDownSocket(socket);
        } else {
          _socket = null;
        }
        _setState(InboxRealtimeConnectionState.disconnected);
      } finally {
        _suppressUnexpectedDisconnect = false;
      }
      if (!_suspended) {
        onUnexpectedDisconnect?.call();
      }
      return true;
    }
    return false;
  }

  bool _isCode(Object? data, String code) {
    if (data is Map && data['code'] == code) return true;
    if (data is String && data.contains(code)) return true;
    return false;
  }

  void _enterDisabled(io.Socket? socket) {
    logger.i('Inbox realtime disabled by server');
    _manualDisconnect = true;
    _suppressUnexpectedDisconnect = true;
    try {
      if (socket != null) {
        _tearDownSocket(socket);
      } else {
        _socket = null;
      }
      _setState(InboxRealtimeConnectionState.disabled);
    } finally {
      _suppressUnexpectedDisconnect = false;
    }
  }

  void _tearDownSocket(io.Socket socket) {
    socket.io.options?['reconnection'] = false;
    socket.disconnect();
    if (identical(_socket, socket)) {
      _socket = null;
    }
  }

  void suspendReconnect() {
    _suspended = true;
    final socket = _socket;
    if (socket != null) {
      _manualDisconnect = true;
      // Dispose (not only disconnect) so listeners are released — mirrors [disconnect].
      socket.io.options?['reconnection'] = false;
      socket.dispose();
      _socket = null;
    }
    _setState(InboxRealtimeConnectionState.disconnected);
  }

  /// After max reconnect attempts, leave `connecting` so UI does not spin forever.
  void markReconnectExhausted() {
    if (_state == InboxRealtimeConnectionState.connecting) {
      _setState(InboxRealtimeConnectionState.disconnected);
    }
  }

  Future<void> disconnect({bool clearDisabled = true}) async {
    _manualDisconnect = true;
    final socket = _socket;
    _socket = null;
    if (socket != null) {
      socket.io.options?['reconnection'] = false;
      socket.dispose();
    }
    if (clearDisabled) {
      _setState(InboxRealtimeConnectionState.disconnected);
    }
  }

  /// Test seam: run the same handler path as `socket.on('error', …)`.
  @visibleForTesting
  void debugEmitServerError(Object data) {
    _handleServerSignal(data, _socket);
  }

  /// Test seam: late async disconnect after intentional tear-down.
  @visibleForTesting
  void debugSimulateDisconnectEvent() => _onSocketDisconnect();

  void _setState(InboxRealtimeConnectionState next) {
    if (_state == next) return;
    _state = next;
    onStateChanged?.call(next);
  }
}
