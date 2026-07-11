import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../auth/presentation/auth_cubit.dart';
import '../../auth/presentation/login_screen.dart';
import '../data/posts_repository.dart';
import 'post_editor_screen.dart';
import 'posts_cubit.dart';

class PostListScreen extends StatelessWidget {
  const PostListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (context) => PostsCubit(context.read<PostsRepository>())..loadPosts(),
      child: const _PostListView(),
    );
  }
}

class _PostListView extends StatelessWidget {
  const _PostListView();

  Future<void> _logout(BuildContext context) async {
    await context.read<AuthCubit>().logout();
    if (!context.mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Posts'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => _logout(context),
          ),
        ],
      ),
      body: BlocBuilder<PostsCubit, PostsState>(
        builder: (context, state) {
          return switch (state) {
            PostsInitial() || PostsLoading() => const Center(child: CircularProgressIndicator()),
            PostsFailure(:final message) => Center(child: Text(message)),
            PostsLoaded(:final posts) => RefreshIndicator(
                onRefresh: () => context.read<PostsCubit>().loadPosts(),
                child: ListView(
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
                          onTap: () async {
                            await Navigator.of(context).push(
                              MaterialPageRoute(
                                builder: (_) => PostEditorScreen(post: p),
                              ),
                            );
                            if (context.mounted) {
                              await context.read<PostsCubit>().loadPosts();
                            }
                          },
                        ),
                      )
                      .toList(),
                ),
              ),
          };
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          await Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => const PostEditorScreen()),
          );
          if (context.mounted) {
            await context.read<PostsCubit>().loadPosts();
          }
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}
