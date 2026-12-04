import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/networking/api_client.dart';
import '../../../core/widgets/app_feedback.dart';
import '../domain/entities/conversation.dart';
import '../domain/use_cases/get_messages_use_case.dart';
import '../domain/use_cases/reply_to_conversation_use_case.dart';
import '../data/inbox_realtime_service.dart';
import '../domain/use_cases/update_conversation_use_case.dart';

class ConversationThreadScreen extends StatefulWidget {
  const ConversationThreadScreen({
    super.key,
    required this.conversationId,
    this.customerName,
  });

  final String conversationId;
  final String? customerName;

  @override
  State<ConversationThreadScreen> createState() =>
      _ConversationThreadScreenState();
}

class _ConversationThreadScreenState extends State<ConversationThreadScreen> {
  final _replyController = TextEditingController();
  final _scrollController = ScrollController();
  List<Message> _messages = const [];
  bool _loading = true;
  bool _sending = false;
  String? _error;
  bool _offline = false;
  int _loadGeneration = 0;
  Future<void> Function()? _ownedReloadOpenThread;

  @override
  void initState() {
    super.initState();
    _ownedReloadOpenThread = _load;
    if (getIt.isRegistered<InboxRealtimeService>()) {
      getIt<InboxRealtimeService>().reloadOpenThread = _ownedReloadOpenThread;
    }
    _load();
  }

  @override
  void dispose() {
    if (getIt.isRegistered<InboxRealtimeService>()) {
      final realtime = getIt<InboxRealtimeService>();
      if (identical(realtime.reloadOpenThread, _ownedReloadOpenThread)) {
        realtime.reloadOpenThread = null;
      }
    }
    _replyController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scrollController.hasClients) return;
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeOut,
      );
    });
  }

  Future<void> _load() async {
    final generation = ++_loadGeneration;
    setState(() {
      _loading = true;
      _error = null;
      _offline = false;
    });
    try {
      final messages =
          await getIt<GetMessagesUseCase>().execute(widget.conversationId);
      if (!mounted || generation != _loadGeneration) return;
      setState(() => _messages = messages);
      _scrollToBottom();
    } on DioException catch (e) {
      if (!mounted || generation != _loadGeneration) return;
      setState(() {
        _error = messageFromDioError(e);
        _offline = isOfflineDioError(e);
      });
    } catch (e) {
      if (!mounted || generation != _loadGeneration) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted && generation == _loadGeneration) {
        setState(() => _loading = false);
      }
    }
  }

  Future<void> _reply() async {
    final l10n = AppLocalizations.of(context);
    final text = _replyController.text.trim();
    if (text.isEmpty) return;

    final connectivity = await Connectivity().checkConnectivity();
    if (connectivity.contains(ConnectivityResult.none)) {
      if (!mounted) return;
      AppAlerts.showError(context, l10n.offlineHint);
      return;
    }

    setState(() => _sending = true);
    try {
      await getIt<ReplyToConversationUseCase>().execute(
        conversationId: widget.conversationId,
        text: text,
      );
      _replyController.clear();
      await _load();
    } on DioException catch (e) {
      if (!mounted) return;
      AppAlerts.showError(context, messageFromDioError(e));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _archive() async {
    final l10n = AppLocalizations.of(context);
    setState(() => _sending = true);
    try {
      await getIt<UpdateConversationUseCase>().execute(
        conversationId: widget.conversationId,
        status: 'ARCHIVED',
      );
      if (!mounted) return;
      AppAlerts.showSuccess(context, l10n.archive);
      context.pop();
    } on DioException catch (e) {
      if (!mounted) return;
      AppAlerts.showError(context, messageFromDioError(e));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final title = widget.customerName?.isNotEmpty == true
        ? widget.customerName!
        : l10n.conversationFallback;

    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        actions: [
          TextButton(
            onPressed: _sending ? null : _archive,
            child: Text(l10n.archive),
          ),
        ],
      ),
      body: _loading
          ? AppLoadingView(message: l10n.loading)
          : _error != null
              ? AppErrorView(
                  message: _offline ? l10n.offlineTitle : _error!,
                  offline: _offline,
                  offlineTitle: l10n.offlineTitle,
                  offlineHint: l10n.offlineHint,
                  retryLabel: l10n.retry,
                  onRetry: _load,
                )
              : Column(
                  children: [
                    Expanded(
                      child: _messages.isEmpty
                          ? AppEmptyState(
                              title: l10n.threadEmptyTitle,
                              hint: l10n.threadEmptyHint,
                              icon: Icons.chat_bubble_outline,
                            )
                          : ListView.builder(
                              controller: _scrollController,
                              padding: const EdgeInsets.all(AppSpacing.md),
                              itemCount: _messages.length,
                              itemBuilder: (context, index) {
                                final m = _messages[index];
                                final isOut = m.direction == 'OUT';
                                return Align(
                                  alignment: isOut
                                      ? AlignmentDirectional.centerEnd
                                      : AlignmentDirectional.centerStart,
                                  child: Container(
                                    margin: const EdgeInsets.symmetric(
                                      vertical: AppSpacing.xs,
                                    ),
                                    padding: const EdgeInsets.all(AppSpacing.md),
                                    constraints: BoxConstraints(
                                      maxWidth:
                                          MediaQuery.sizeOf(context).width *
                                              0.75,
                                    ),
                                    decoration: BoxDecoration(
                                      color: isOut
                                          ? Theme.of(context)
                                              .colorScheme
                                              .primaryContainer
                                          : Theme.of(context)
                                              .colorScheme
                                              .surfaceContainerHighest,
                                      borderRadius:
                                          BorderRadius.circular(AppRadius.md),
                                    ),
                                    child: Text(m.text),
                                  ),
                                );
                              },
                            ),
                    ),
                    SafeArea(
                      child: Padding(
                        padding: const EdgeInsets.all(AppSpacing.sm),
                        child: Row(
                          children: [
                            Expanded(
                              child: TextField(
                                controller: _replyController,
                                decoration: InputDecoration(
                                  hintText: l10n.replyHint,
                                ),
                                onSubmitted: (_) => _reply(),
                              ),
                            ),
                            const SizedBox(width: AppSpacing.sm),
                            IconButton.filled(
                              onPressed: _sending ? null : _reply,
                              icon: const Icon(Icons.send),
                              tooltip: l10n.send,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
    );
  }
}
