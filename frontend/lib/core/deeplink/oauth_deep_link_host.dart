import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../di/service_locator.dart';
import '../../features/auth/presentation/auth_cubit.dart';
import 'oauth_deep_link_service.dart';

/// Forwards auth loading gates to [OAuthDeepLinkService].
class OAuthDeepLinkHost extends StatefulWidget {
  const OAuthDeepLinkHost({super.key, required this.child});

  final Widget child;

  @override
  State<OAuthDeepLinkHost> createState() => _OAuthDeepLinkHostState();
}

class _OAuthDeepLinkHostState extends State<OAuthDeepLinkHost> {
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
