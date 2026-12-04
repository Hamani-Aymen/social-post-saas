import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../di/service_locator.dart';
import '../../features/auth/presentation/auth_cubit.dart';
import 'oauth_deep_link_service.dart';

/// Forwards auth loading gates to [OAuthDeepLinkService] and starts link
/// listening only after the current AuthCubit state is known (Plan 02 I3/I10).
class OAuthDeepLinkHost extends StatefulWidget {
  const OAuthDeepLinkHost({super.key, required this.child});

  final Widget child;

  @override
  State<OAuthDeepLinkHost> createState() => _OAuthDeepLinkHostState();
}

class _OAuthDeepLinkHostState extends State<OAuthDeepLinkHost> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _syncAuthAndStart());
  }

  void _syncAuthAndStart() {
    if (!mounted || !getIt.isRegistered<OAuthDeepLinkService>()) return;
    final service = getIt<OAuthDeepLinkService>();
    final state = context.read<AuthCubit>().state;
    service.onAuthState(
      loading: state is AuthLoading,
      authenticated: state is AuthAuthenticated,
    );
    // ignore: discarded_futures
    service.start();
  }

  @override
  Widget build(BuildContext context) {
    return BlocListener<AuthCubit, AuthState>(
      listenWhen: (previous, current) =>
          previous.runtimeType != current.runtimeType ||
          (current is AuthLoading) != (previous is AuthLoading),
      listener: (context, state) {
        if (!getIt.isRegistered<OAuthDeepLinkService>()) return;
        getIt<OAuthDeepLinkService>().onAuthState(
          loading: state is AuthLoading,
          authenticated: state is AuthAuthenticated,
        );
      },
      child: widget.child,
    );
  }
}
