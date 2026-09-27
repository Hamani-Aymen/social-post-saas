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
class InboxRealtimeClient {
  InboxRealtimeClient();

  io.Socket? _socket;
  InboxRealtimeConnectionState _state = InboxRealtimeConnectionState.disconnected;
  bool _manualDisconnect = false;
  bool _suspended = false;

  InboxRealtimeConnectionState get state => _state;

  void Function(InboxRealtimeConnectionState state)? onStateChanged;
  RealtimeEventHandler? onInboxMessage;

  Future<void> connect({required String token}) async {
    if (_state == InboxRealtimeConnectionState.disabled) return;
    _manualDisconnect = false;
    await disconnect(clearDisabled: false);

    _setState(InboxRealtimeConnectionState.connecting);

    final socket = io.io(
      '${ApiConfig.wsOrigin}/inbox',
      io.OptionBuilder()
          .setTransports(['websocket'])
          .enableReconnection()
          .setReconnectionAttempts(8)
          .setReconnectionDelay(1000)
          .setReconnectionDelayMax(5000)
          .setRandomizationFactor(0.5)
          .setTimeout(20000)
          .setAuth({'token': token})
          .build(),
    );

    socket.onConnect((_) {
      logger.d('Inbox WS connected');
      _setState(InboxRealtimeConnectionState.connected);
    });

    socket.onReconnect((_) {
      logger.d('Inbox WS reconnected');
      _setState(InboxRealtimeConnectionState.connected);
    });

    socket.onReconnectAttempt((_) {
      if (_state != InboxRealtimeConnectionState.disabled) {
        _setState(InboxRealtimeConnectionState.connecting);
      }
    });

    socket.onDisconnect((_) {
      if (_manualDisconnect || _state == InboxRealtimeConnectionState.disabled) {
        _setState(InboxRealtimeConnectionState.disconnected);
      } else if (!_suspended) {
        _setState(InboxRealtimeConnectionState.connecting);
      }
    });

    socket.onConnectError((data) {
      if (_isRealtimeDisabled(data)) {
        _disableAutoReconnect(socket);
        return;
      }
      logger.w('Inbox WS connect_error: $data');
    });

    socket.on('inbox.message.v1', (data) {
      if (data is Map) {
        onInboxMessage?.call(Map<String, dynamic>.from(data));
      }
    });

    _socket = socket;
    socket.connect();
  }

  bool _isRealtimeDisabled(Object? data) {
    if (data is Map && data['code'] == 'realtime_disabled') return true;
    if (data is String && data.contains('realtime_disabled')) return true;
    return false;
  }

  void _disableAutoReconnect(io.Socket socket) {
    logger.i('Inbox realtime disabled by server');
    socket.io.options?['reconnection'] = false;
    socket.disconnect();
    _socket = null;
    _setState(InboxRealtimeConnectionState.disabled);
  }

  void suspendReconnect() {
    _suspended = true;
    final socket = _socket;
    if (socket != null) {
      socket.io.options?['reconnection'] = false;
      socket.disconnect();
    }
    _setState(InboxRealtimeConnectionState.disconnected);
  }

  Future<void> resumeReconnect({required String token}) async {
    _suspended = false;
    if (_state == InboxRealtimeConnectionState.disabled) return;
    await connect(token: token);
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

  void _setState(InboxRealtimeConnectionState next) {
    if (_state == next) return;
    _state = next;
    onStateChanged?.call(next);
  }
}
