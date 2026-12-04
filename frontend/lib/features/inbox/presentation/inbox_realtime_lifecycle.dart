import 'package:flutter/widgets.dart';

import '../../../core/di/service_locator.dart';
import '../data/inbox_realtime_service.dart';

/// Suspends WS reconnect in background; resumes + REST reload on foreground.
class InboxRealtimeLifecycle extends StatefulWidget {
  const InboxRealtimeLifecycle({super.key, required this.child});

  final Widget child;

  @override
  State<InboxRealtimeLifecycle> createState() => _InboxRealtimeLifecycleState();
}

class _InboxRealtimeLifecycleState extends State<InboxRealtimeLifecycle>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (!getIt.isRegistered<InboxRealtimeService>()) return;
    getIt<InboxRealtimeService>().onAppLifecycle(state);
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
