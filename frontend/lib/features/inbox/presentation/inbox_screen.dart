import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:go_router/go_router.dart';

import '../../../core/config/app_flags.dart';
import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/networking/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/western_digits.dart';
import '../../../core/widgets/app_feedback.dart';
import '../../integrations/domain/entities/page.dart';
import '../../integrations/presentation/active_page_cubit.dart';
import '../data/inbox_realtime_client.dart';
import '../data/inbox_realtime_service.dart';
import '../domain/use_cases/list_conversations_use_case.dart';
import '../domain/use_cases/simulate_incoming_message_use_case.dart';
import 'inbox_cubit.dart';

class InboxScreen extends StatefulWidget {
  const InboxScreen({super.key});

  @override
  State<InboxScreen> createState() => _InboxScreenState();
}

class _InboxScreenState extends State<InboxScreen> {
  InboxRealtimeConnectionState _realtimeState =
      InboxRealtimeConnectionState.disconnected;
  bool _disabledBannerDismissed = false;

  void Function(InboxRealtimeConnectionState state)? _ownedStateCallback;
  InboxReloadCallback? _ownedReloadCallback;

  @override
  void initState() {
    super.initState();
    if (!getIt.isRegistered<InboxRealtimeService>()) return;
    final realtime = getIt<InboxRealtimeService>();
    _realtimeState = realtime.connectionState;
    _ownedStateCallback = (state) {
      if (!mounted) return;
      setState(() {
        _realtimeState = state;
        if (state != InboxRealtimeConnectionState.disabled) {
          _disabledBannerDismissed = false;
        }
      });
    };
    realtime.onConnectionStateChanged = _ownedStateCallback;
  }

  @override
  void dispose() {
    if (getIt.isRegistered<InboxRealtimeService>()) {
      final realtime = getIt<InboxRealtimeService>();
      if (identical(realtime.reloadInbox, _ownedReloadCallback)) {
        realtime.reloadInbox = null;
      }
      if (identical(realtime.onConnectionStateChanged, _ownedStateCallback)) {
        realtime.onConnectionStateChanged = null;
      }
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) {
        final cubit = InboxCubit(getIt<ListConversationsUseCase>());
        final page = context.read<ActivePageCubit>().state;
        cubit.load(pageId: page?.id);
        if (getIt.isRegistered<InboxRealtimeService>()) {
          _ownedReloadCallback = () async {
            final activePage = getIt<ActivePageCubit>().state;
            await cubit.load(pageId: activePage?.id);
          };
          getIt<InboxRealtimeService>().reloadInbox = _ownedReloadCallback;
        }
        return cubit;
      },
      child: BlocListener<ActivePageCubit, ConnectedPage?>(
        listener: (context, page) {
          context.read<InboxCubit>().load(pageId: page?.id);
        },
        child: _InboxView(
          realtimeState: _realtimeState,
          disabledBannerDismissed: _disabledBannerDismissed,
          onDismissDisabledBanner: () {
            setState(() => _disabledBannerDismissed = true);
          },
        ),
      ),
    );
  }
}

class _InboxView extends StatelessWidget {
  const _InboxView({
    required this.realtimeState,
    required this.disabledBannerDismissed,
    required this.onDismissDisabledBanner,
  });

  final InboxRealtimeConnectionState realtimeState;
  final bool disabledBannerDismissed;
  final VoidCallback onDismissDisabledBanner;

  Future<void> _simulate(BuildContext context) async {
    final l10n = AppLocalizations.of(context);
    final page = context.read<ActivePageCubit>().state;
    if (page == null) {
      AppAlerts.showInfo(context, l10n.simulateNeedPage);
      return;
    }
    try {
      await getIt<SimulateIncomingMessageUseCase>().execute(
        text: l10n.simulateMessageBody,
        pageId: page.id,
        customerName: l10n.simulateCustomerName,
      );
      if (!context.mounted) return;
      await context.read<InboxCubit>().load(pageId: page.id);
      if (!context.mounted) return;
      AppAlerts.showSuccess(context, l10n.simulateSuccess);
    } on DioException catch (e) {
      if (!context.mounted) return;
      AppAlerts.showError(context, messageFromDioError(e));
    }
  }

  Widget? _realtimeBanner(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    if (realtimeState == InboxRealtimeConnectionState.disabled &&
        !disabledBannerDismissed) {
      return MaterialBanner(
        content: Text(l10n.liveUpdatesUnavailable),
        actions: [
          TextButton(
            onPressed: onDismissDisabledBanner,
            child: Text(MaterialLocalizations.of(context).closeButtonLabel),
          ),
        ],
      );
    }
    if (realtimeState == InboxRealtimeConnectionState.connecting) {
      return MaterialBanner(
        content: Text(l10n.connectingRealtime),
        actions: const [SizedBox.shrink()],
      );
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final semantic = AppSemanticColors.of(context);
    final banner = _realtimeBanner(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.inboxTitle),
        actions: [
          if (AppFlags.simulatorEnabled)
            IconButton(
              icon: const Icon(Icons.bug_report_outlined),
              tooltip: l10n.simulateMessage,
              onPressed: () => _simulate(context),
            ),
        ],
      ),
      body: BlocBuilder<ActivePageCubit, ConnectedPage?>(
        builder: (context, page) {
          if (page == null) {
            return AppEmptyState(
              title: l10n.inboxTitle,
              hint: l10n.inboxNeedPage,
              icon: Icons.link_off,
            );
          }
          return BlocBuilder<InboxCubit, InboxState>(
            builder: (context, state) {
              final listBody = switch (state) {
                InboxInitial() || InboxLoading() => const AppSkeletonList(),
                InboxFailure(:final message, :final offline) => AppErrorView(
                    message: offline ? l10n.offlineTitle : message,
                    offline: offline,
                    offlineTitle: l10n.offlineTitle,
                    offlineHint: l10n.offlineHint,
                    retryLabel: l10n.retry,
                    onRetry: () =>
                        context.read<InboxCubit>().load(pageId: page.id),
                  ),
                InboxLoaded(:final conversations) => RefreshIndicator(
                    onRefresh: () =>
                        context.read<InboxCubit>().load(pageId: page.id),
                    child: conversations.isEmpty
                        ? ListView(
                            children: [
                              SizedBox(
                                height:
                                    MediaQuery.sizeOf(context).height * 0.6,
                                child: AppEmptyState(
                                  title: l10n.inboxEmptyTitle,
                                  hint: l10n.inboxEmptyHint,
                                ),
                              ),
                            ],
                          )
                        : ListView.separated(
                            padding: const EdgeInsets.all(AppSpacing.sm),
                            itemCount: conversations.length,
                            separatorBuilder: (_, __) =>
                                const Divider(height: 1),
                            itemBuilder: (context, index) {
                              final c = conversations[index];
                              final initial = c.customerName.isNotEmpty
                                  ? c.customerName.characters.first
                                      .toUpperCase()
                                  : '?';
                              return ListTile(
                                contentPadding: const EdgeInsets.symmetric(
                                  horizontal: AppSpacing.md,
                                  vertical: AppSpacing.sm,
                                ),
                                leading: CircleAvatar(
                                  backgroundColor: semantic.unread
                                      .withValues(alpha: 0.15),
                                  foregroundColor: semantic.unread,
                                  child: Text(initial),
                                ),
                                title: Text(
                                  c.customerName,
                                  style: c.unreadCount > 0
                                      ? const TextStyle(
                                          fontWeight: FontWeight.w700,
                                        )
                                      : null,
                                ),
                                subtitle: Text(c.status),
                                trailing: c.unreadCount > 0
                                    ? Semantics(
                                        label: l10n.unreadCount(c.unreadCount),
                                        excludeSemantics: true,
                                        child: Badge(
                                          label: Text(
                                            formatWesternCount(c.unreadCount),
                                          ),
                                          backgroundColor: semantic.unread,
                                        ),
                                      )
                                    : null,
                                onTap: () async {
                                  await context.push(
                                    '/inbox/${c.id}',
                                    extra: c.customerName,
                                  );
                                  if (!context.mounted) return;
                                  await context
                                      .read<InboxCubit>()
                                      .load(pageId: page.id);
                                },
                              );
                            },
                          ),
                  ),
              };

              if (banner == null) return listBody;
              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  banner,
                  Expanded(child: listBody),
                ],
              );
            },
          );
        },
      ),
    );
  }
}
