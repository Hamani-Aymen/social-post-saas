import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/networking/api_client.dart';
import '../domain/use_cases/create_post_use_case.dart';
import '../domain/use_cases/delete_post_use_case.dart';
import '../domain/use_cases/get_post_use_case.dart';
import '../domain/use_cases/update_post_use_case.dart';

class PostEditorScreen extends StatefulWidget {
  const PostEditorScreen({
    super.key,
    this.postId,
    required this.createPostUseCase,
    required this.updatePostUseCase,
    required this.deletePostUseCase,
    required this.getPostUseCase,
  });

  final String? postId;
  final CreatePostUseCase createPostUseCase;
  final UpdatePostUseCase updatePostUseCase;
  final DeletePostUseCase deletePostUseCase;
  final GetPostUseCase getPostUseCase;

  bool get isEdit => postId != null;

  @override
  State<PostEditorScreen> createState() => _PostEditorScreenState();
}

class _PostEditorScreenState extends State<PostEditorScreen> {
  late final TextEditingController _content;
  bool _loading = false;
  String? _loadError;

  @override
  void initState() {
    super.initState();
    _content = TextEditingController();
    if (widget.isEdit) {
      _loadPost();
    }
  }

  Future<void> _loadPost() async {
    setState(() => _loading = true);
    try {
      final post = await widget.getPostUseCase.execute(widget.postId!);
      _content.text = post.content;
    } catch (e) {
      _loadError = e is DioException ? messageFromDioError(e) : e.toString();
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _content.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    setState(() => _loading = true);
    try {
      final text = _content.text.trim();
      if (widget.isEdit) {
        await widget.updatePostUseCase.execute(widget.postId!, text);
      } else {
        await widget.createPostUseCase.execute(text);
      }
      if (!mounted) return;
      context.go('/posts');
    } on DioException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(messageFromDioError(e))),
      );
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _delete() async {
    if (!widget.isEdit) return;
    setState(() => _loading = true);
    try {
      await widget.deletePostUseCase.execute(widget.postId!);
      if (!mounted) return;
      context.go('/posts');
    } on DioException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(messageFromDioError(e))),
      );
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading &&
        _content.text.isEmpty &&
        widget.isEdit &&
        _loadError == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (_loadError != null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Edit post')),
        body: Center(child: Text(_loadError!)),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.isEdit ? 'Edit post' : 'New post'),
        actions: [
          if (widget.isEdit)
            IconButton(
              icon: const Icon(Icons.delete_outline),
              onPressed: _loading ? null : _delete,
            ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(
              controller: _content,
              maxLines: 8,
              decoration: const InputDecoration(
                labelText: 'Content',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: _loading ? null : _save,
              child: Text(widget.isEdit ? 'Save' : 'Create'),
            ),
          ],
        ),
      ),
    );
  }
}
