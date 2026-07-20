import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../../core/di/service_locator.dart';
import '../domain/use_cases/list_posts_use_case.dart';
import '../../auth/presentation/auth_cubit.dart';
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

class _PostListView extends StatelessWidget {
  const _PostListView();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Posts'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => context.read<AuthCubit>().logout(),
          ),
        ],
      ),
      body: BlocBuilder<PostsCubit, PostsState>(
        builder: (context, state) {
          return switch (state) {
            PostsInitial() ||
            PostsLoading() =>
              const Center(child: CircularProgressIndicator()),
            PostsFailure(:final message) => Center(child: Text(message)),
            PostsLoaded(:final posts) => RefreshIndicator(
                onRefresh: () => context.read<PostsCubit>().loadPosts(),
                child: posts.isEmpty
                    ? ListView(
                        children: const [
                          SizedBox(height: 120),
                          Center(child: Text('No posts yet')),
                        ],
                      )
                    : ListView(
                        padding: const EdgeInsets.all(8),
                        children: posts
                            .map(
                              (p) => ListTile(
                                title: Text(
                                  p.content,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                subtitle: Text(p.status),
                                onTap: () => context.push('/posts/${p.id}'),
                              ),
                            )
                            .toList(),
                      ),
              ),
          };
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.push('/posts/new'),
        child: const Icon(Icons.add),
      ),
    );
  }
}
