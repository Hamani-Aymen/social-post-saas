import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';

import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/settings/app_preferences_controller.dart';
import '../../auth/presentation/auth_cubit.dart';
import 'connect_screen.dart';

class AccountScreen extends StatelessWidget {
  const AccountScreen({super.key});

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
          const SizedBox(height: AppSpacing.xl),
        ],
      ),
    );
  }
}
