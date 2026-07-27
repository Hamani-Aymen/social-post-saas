import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/settings/app_preferences_controller.dart';
import '../../../core/widgets/app_feedback.dart';
import '../../auth/presentation/auth_cubit.dart';
import 'connect_screen.dart';

/// Hosted legal pages (SPS-23 / W0-1) — GitHub Pages, Algeria-scoped.
const _privacyPolicyUrl =
    'https://hamani-aymen.github.io/dellali-legal/privacy.html';
const _termsOfServiceUrl =
    'https://hamani-aymen.github.io/dellali-legal/terms.html';

class AccountScreen extends StatelessWidget {
  const AccountScreen({super.key});

  Future<void> _openExternalUrl(BuildContext context, String url) async {
    final l10n = AppLocalizations.of(context);
    final uri = Uri.parse(url);
    final launched = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!context.mounted) return;
    if (!launched) {
      AppAlerts.showError(context, l10n.couldNotOpenBrowser);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final prefs = getIt<AppPreferencesController>();

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.accountTitle),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: l10n.logout,
            onPressed: () => context.read<AuthCubit>().logout(),
          ),
        ],
      ),
      body: ListView(
        children: [
          const ConnectScreen(),
          const Divider(),
          Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Text(
              l10n.languageSection,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ),
          ListenableBuilder(
            listenable: prefs,
            builder: (context, _) {
              final code = prefs.locale?.languageCode ?? 'fr';
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
                child: SegmentedButton<String>(
                  segments: const [
                    ButtonSegment(value: 'fr', label: Text('FR')),
                    ButtonSegment(value: 'ar', label: Text('AR')),
                    ButtonSegment(value: 'en', label: Text('EN')),
                  ],
                  selected: {code},
                  onSelectionChanged: (values) {
                    prefs.setLocale(Locale(values.first));
                  },
                ),
              );
            },
          ),
          Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Text(
              l10n.themeSection,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ),
          ListenableBuilder(
            listenable: prefs,
            builder: (context, _) {
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
                child: SegmentedButton<ThemeMode>(
                  segments: [
                    ButtonSegment(
                      value: ThemeMode.system,
                      label: Text(l10n.themeSystem),
                    ),
                    ButtonSegment(
                      value: ThemeMode.light,
                      label: Text(l10n.themeLight),
                    ),
                    ButtonSegment(
                      value: ThemeMode.dark,
                      label: Text(l10n.themeDark),
                    ),
                  ],
                  selected: {prefs.themeMode},
                  onSelectionChanged: (values) {
                    prefs.setThemeMode(values.first);
                  },
                ),
              );
            },
          ),
          const Divider(),
          Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Text(
              l10n.legalSection,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ),
          ListTile(
            title: Text(l10n.privacyPolicy),
            trailing: const Icon(Icons.open_in_new),
            onTap: () => _openExternalUrl(context, _privacyPolicyUrl),
          ),
          ListTile(
            title: Text(l10n.termsOfService),
            trailing: const Icon(Icons.open_in_new),
            onTap: () => _openExternalUrl(context, _termsOfServiceUrl),
          ),
          const SizedBox(height: AppSpacing.xl),
        ],
      ),
    );
  }
}
