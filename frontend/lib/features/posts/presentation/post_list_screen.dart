import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/app_layout.dart';
import '../../../core/design/app_spacing.dart';
import '../../../core/di/service_locator.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/app_feedback.dart';
import '../domain/use_cases/list_posts_use_case.dart';
import 'posts_cubit.dart';

class PostListScreen extends StatelessWidget {
  const PostListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => PostsCubit(getIt<ListPostsUseCase>())..loadPosts(),
      child: const _PostListView(),
    );
  }
}

String _statusLabel(AppLocalizations l10n, String status) {
  return switch (status) {
    'PUBLISHED' => l10n.statusPublished,
    'SCHEDULED' => l10n.statusScheduled,
    'DRAFT' => l10n.statusDraft,
    'FAILED' => l10n.statusFailed,
    _ => status,
  };
}

Color _statusColor(BuildContext context, String status) {
  final semantic = AppSemanticColors.of(context);
  return switch (status) {
    'PUBLISHED' => semantic.published,
    'SCHEDULED' => semantic.scheduled,
    'FAILED' => semantic.failed,
    'DRAFT' => semantic.draft,
    _ => semantic.draft,
  };
}

class _PostListView extends StatelessWidget {
  const _PostListView();

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final reduceMotion = MediaQuery.disableAnimationsOf(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.postsTitle)),
      body: BlocBuilder<PostsCubit, PostsState>(
        builder: (context, state) {
          return switch (state) {
            PostsInitial() || PostsLoading() => const AppSkeletonList(),
            PostsFailure(:final message, :final offline) => AppErrorView(
                message: offline ? l10n.offlineTitle : message,
                offline: offline,
                offlineTitle: l10n.offlineTitle,
                offlineHint: l10n.offlineHint,
                retryLabel: l10n.retry,
                onRetry: () => context.read<PostsCubit>().loadPosts(),
              ),
            PostsLoaded(:final posts) => RefreshIndicator(
                onRefresh: () => context.read<PostsCubit>().loadPosts(),
                child: posts.isEmpty
                    ? ListView(
                        children: [
                          SizedBox(
                            height: MediaQuery.sizeOf(context).height * 0.6,
                            child: AppEmptyState(
                              title: l10n.postsEmptyTitle,
                              hint: l10n.postsEmptyHint,
                              icon: Icons.article_outlined,
                              actionLabel: l10n.postsNew,
                              onAction: () => context.push('/posts/new'),
                            ),
                          ),
                        ],
                      )
                    : LayoutBuilder(
                        builder: (context, constraints) {
                          final layout = AppLayout.of(constraints);
                          final useGrid = !layout.isCompact;
                          if (useGrid) {
                            return GridView.builder(
                              padding: EdgeInsets.all(layout.pageHPad),
                              gridDelegate:
                                  const SliverGridDelegateWithFixedCrossAxisCount(
                                crossAxisCount: 2,
                                mainAxisSpacing: AppSpacing.md,
                                crossAxisSpacing: AppSpacing.md,
                                childAspectRatio: 1.6,
                              ),
                              itemCount: posts.length,
                              itemBuilder: (context, index) {
                                final p = posts[index];
                                return _PostCard(
                                  content: p.content,
                                  statusLabel: _statusLabel(l10n, p.status),
                                  statusColor: _statusColor(context, p.status),
                                  mediaCount: p.media.length,
                                  mediaCountLabel: l10n.mediaCount(p.media.length),
                                  onTap: () => context.push('/posts/${p.id}'),
                                ).animate(
                                  target: reduceMotion ? 0 : 1,
                                ).fadeIn(
                                  delay: (40 * index).ms,
                                  duration: 250.ms,
                                );
                              },
                            );
                          }
                          return ListView.separated(
                            padding: EdgeInsets.all(layout.pageHPad),
                            itemCount: posts.length,
                            separatorBuilder: (_, __) =>
                                const SizedBox(height: AppSpacing.sm),
                            itemBuilder: (context, index) {
                              final p = posts[index];
                              return _PostCard(
                                content: p.content,
                                statusLabel: _statusLabel(l10n, p.status),
                                statusColor: _statusColor(context, p.status),
                                mediaCount: p.media.length,
                                mediaCountLabel: l10n.mediaCount(p.media.length),
                                onTap: () => context.push('/posts/${p.id}'),
                              ).animate(
                                target: reduceMotion ? 0 : 1,
                              ).fadeIn(
                                delay: (30 * index).ms,
                                duration: 250.ms,
                              );
                            },
                          );
                        },
                      ),
              ),
          };
        },
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/posts/new'),
        icon: const Icon(Icons.add),
        label: Text(l10n.postsNew),
      ),
    );
  }
}

class _PostCard extends StatelessWidget {
  const _PostCard({
    required this.content,
    required this.statusLabel,
    required this.statusColor,
    required this.mediaCount,
    required this.mediaCountLabel,
    required this.onTap,
  });

  final String content;
  final String statusLabel;
  final Color statusColor;
  final int mediaCount;
  final String mediaCountLabel;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppRadius.md),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                content,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: Theme.of(context).textTheme.bodyLarge,
              ),
              const SizedBox(height: AppSpacing.sm),
              Row(
                children: [
                  Chip(
                    label: Text(statusLabel),
                    visualDensity: VisualDensity.compact,
                    labelStyle: TextStyle(color: statusColor),
                    side: BorderSide(color: statusColor.withValues(alpha: 0.4)),
                  ),
                  if (mediaCount > 0) ...[
                    const SizedBox(width: AppSpacing.sm),
                    Flexible(
                      child: Text(
                        mediaCountLabel,
                        style: Theme.of(context).textTheme.bodySmall,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
