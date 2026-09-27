import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/deeplink/oauth_deep_link_service.dart';
import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/networking/api_client.dart';
import '../../../core/widgets/app_feedback.dart';
import '../domain/entities/page.dart';
import '../domain/use_cases/connect_page_use_case.dart';
import '../domain/use_cases/disconnect_page_use_case.dart';
import '../domain/use_cases/get_facebook_oauth_url_use_case.dart';
import '../domain/use_cases/list_available_pages_use_case.dart';
import 'active_page_cubit.dart';

class ConnectScreen extends StatefulWidget {
  const ConnectScreen({super.key});

  @override
  State<ConnectScreen> createState() => _ConnectScreenState();
}

class _ConnectScreenState extends State<ConnectScreen> {
  bool _loading = false;
  List<AvailablePage> _available = const [];
  String? _error;

  Future<void> _connectWithFacebook() async {
    final l10n = AppLocalizations.of(context);
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final url = await getIt<GetFacebookOAuthUrlUseCase>().execute();
      final uri = Uri.parse(url);
      final launched = await launchUrl(uri, mode: LaunchMode.externalApplication);
      if (!mounted) return;
      if (!launched) {
        setState(() => _error = l10n.couldNotOpenBrowser);
        return;
      }
      if (getIt.isRegistered<OAuthDeepLinkService>()) {
        getIt<OAuthDeepLinkService>().clearLastError();
        getIt<OAuthDeepLinkService>().clearSessionRequiredFlag();
      }
      AppAlerts.showInfo(context, l10n.facebookOAuthOpenedHint);
    } on DioException catch (e) {
      if (!mounted) return;
      setState(() => _error = messageFromDioError(e));
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _startConnect() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final pages = await getIt<ListAvailablePagesUseCase>().execute();
      if (!mounted) return;
      setState(() => _available = pages);
    } on DioException catch (e) {
      if (!mounted) return;
      setState(() => _error = messageFromDioError(e));
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _selectPage(AvailablePage page) async {
    final l10n = AppLocalizations.of(context);
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final connected =
          await getIt<ConnectPageUseCase>().execute(page.platformPageId);
      if (!mounted) return;
      context.read<ActivePageCubit>().setPage(connected);
      setState(() => _available = const []);
      AppAlerts.showSuccess(context, l10n.connectedNamed(connected.name));
    } on DioException catch (e) {
      if (!mounted) return;
      setState(() => _error = messageFromDioError(e));
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _disconnect(ConnectedPage page) async {
    final l10n = AppLocalizations.of(context);
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await getIt<DisconnectPageUseCase>().execute(page.id);
      if (!mounted) return;
      context.read<ActivePageCubit>().clear();
      AppAlerts.showInfo(context, l10n.pageDisconnected);
    } on DioException catch (e) {
      if (!mounted) return;
      setState(() => _error = messageFromDioError(e));
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String? _oauthErrorMessage(AppLocalizations l10n) {
    if (!getIt.isRegistered<OAuthDeepLinkService>()) return null;
    final oauth = getIt<OAuthDeepLinkService>();
    if (oauth.sessionRequiredAfterDiscard) {
      return l10n.oauthSessionRequired;
    }
    final reason = oauth.lastErrorReason;
    if (reason == null) return null;
    return l10n.errorGeneric;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final oauthService =
        getIt.isRegistered<OAuthDeepLinkService>() ? getIt<OAuthDeepLinkService>() : null;
    Widget child = BlocBuilder<ActivePageCubit, ConnectedPage?>(
          builder: (context, activePage) {
            final oauthHint =
                oauthService != null ? _oauthErrorMessage(l10n) : null;
            return ListView(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          padding: const EdgeInsets.all(AppSpacing.md),
          children: [
            Text(
              l10n.facebookPageSection,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: AppSpacing.sm),
            if (activePage != null) ...[
              Card(
                child: ListTile(
                  title: Text(activePage.name),
                  subtitle: Text(
                    '${activePage.status} · ${activePage.platformPageId}',
                  ),
                  trailing: TextButton(
                    onPressed: _loading ? null : () => _disconnect(activePage),
                    child: Text(l10n.disconnect),
                  ),
                ),
              ),
            ] else ...[
              Text(l10n.noPageConnected),
              const SizedBox(height: AppSpacing.md),
              FilledButton(
                onPressed: _loading ? null : _connectWithFacebook,
                child: Text(l10n.connectWithFacebookButton),
              ),
              const SizedBox(height: AppSpacing.sm),
              OutlinedButton(
                onPressed: _loading ? null : _startConnect,
                child: _loading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : Text(l10n.connectPageButton),
              ),
            ],
            if (oauthHint != null) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                oauthHint,
                style: TextStyle(color: Theme.of(context).colorScheme.error),
              ),
              const SizedBox(height: AppSpacing.sm),
              FilledButton.tonal(
                onPressed: _loading ? null : _connectWithFacebook,
                child: Text(l10n.oauthReconnectCta),
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                _error!,
                style: TextStyle(color: Theme.of(context).colorScheme.error),
              ),
            ],
            if (_available.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.lg),
              Text(
                l10n.selectPage,
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: AppSpacing.sm),
              ..._available.map(
                (p) => ListTile(
                  title: Text(p.name),
                  subtitle: Text(p.platformPageId),
                  onTap: _loading ? null : () => _selectPage(p),
                ),
              ),
            ],
          ],
            );
          },
        );
    if (oauthService != null) {
      return ListenableBuilder(
        listenable: oauthService,
        builder: (context, _) => child,
      );
    }
    return child;
  }
}
