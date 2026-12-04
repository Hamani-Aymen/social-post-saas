import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';

import '../../../core/deeplink/oauth_deep_link_service.dart';
import '../../../core/design/app_layout.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/design/app_spacing.dart';
import 'auth_cubit.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _email = TextEditingController();
  final _password = TextEditingController();

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final oauthService = getIt.isRegistered<OAuthDeepLinkService>()
        ? getIt<OAuthDeepLinkService>()
        : null;

    Widget authBody = BlocBuilder<AuthCubit, AuthState>(
      builder: (context, state) {
        final loading = state is AuthLoading;
        final error = state is AuthFailure ? state.message : null;
        final oauthSessionRequired =
            oauthService?.sessionRequiredAfterDiscard ?? false;

        Widget form = Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Image.asset(
              'assets/brand/dellali-logo-1024.png',
              height: 96,
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              l10n.appName,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(
              l10n.loginTagline,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
            ),
            const SizedBox(height: AppSpacing.xl),
            TextField(
              controller: _email,
              decoration: InputDecoration(labelText: l10n.emailLabel),
              keyboardType: TextInputType.emailAddress,
              textInputAction: TextInputAction.next,
            ),
            const SizedBox(height: AppSpacing.md),
            TextField(
              controller: _password,
              decoration: InputDecoration(labelText: l10n.passwordLabel),
              obscureText: true,
              onSubmitted: (_) {
                if (!loading) {
                  context.read<AuthCubit>().login(
                        _email.text.trim(),
                        _password.text,
                      );
                }
              },
            ),
            if (oauthSessionRequired) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                l10n.oauthSessionRequired,
                style: TextStyle(color: Theme.of(context).colorScheme.error),
              ),
            ],
            if (error != null) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                error,
                style: TextStyle(color: Theme.of(context).colorScheme.error),
              ),
            ],
            const SizedBox(height: AppSpacing.lg),
            FilledButton(
              onPressed: loading
                  ? null
                  : () => context.read<AuthCubit>().login(
                        _email.text.trim(),
                        _password.text,
                      ),
              child: loading
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : Text(l10n.loginButton),
            ),
            TextButton(
              onPressed: loading
                  ? null
                  : () => context.read<AuthCubit>().register(
                        _email.text.trim(),
                        _password.text,
                      ),
              child: Text(l10n.createAccountButton),
            ),
          ],
        );

        if (!reduceMotion) {
          form = form
              .animate()
              .fadeIn(duration: 400.ms)
              .slideY(begin: 0.05, end: 0, duration: 400.ms);
        }

        return Scaffold(
          resizeToAvoidBottomInset: true,
          body: SafeArea(
            child: LayoutBuilder(
              builder: (context, constraints) {
                final layout = AppLayout.of(constraints);
                return Align(
                  alignment: Alignment.topCenter,
                  child: SingleChildScrollView(
                    padding: EdgeInsets.symmetric(
                      horizontal: layout.pageHPad,
                      vertical: AppSpacing.xl,
                    ),
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: layout.contentMaxWidth.clamp(0, 420),
                      ),
                      child: form,
                    ),
                  ),
                );
              },
            ),
          ),
        );
      },
    );

    if (oauthService != null) {
      return ListenableBuilder(
        listenable: oauthService,
        builder: (context, _) => authBody,
      );
    }
    return authBody;
  }
}
