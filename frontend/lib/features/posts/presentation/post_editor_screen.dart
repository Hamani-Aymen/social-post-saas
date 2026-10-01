import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/networking/api_client.dart';
import '../../../core/presentation/app_failure_messages.dart';
import '../../integrations/domain/entities/page.dart';
import '../../integrations/presentation/active_page_cubit.dart';
import '../domain/entities/post.dart';
import '../domain/use_cases/create_post_use_case.dart';
import '../domain/use_cases/delete_post_use_case.dart';
import '../domain/use_cases/get_post_use_case.dart';
import '../domain/use_cases/publish_post_use_case.dart';
import '../domain/use_cases/update_post_use_case.dart';
import '../domain/use_cases/upload_media_use_case.dart';

class PostEditorScreen extends StatefulWidget {
  const PostEditorScreen({
    super.key,
    this.postId,
    required this.createPostUseCase,
    required this.updatePostUseCase,
    required this.deletePostUseCase,
    required this.getPostUseCase,
    required this.publishPostUseCase,
    required this.uploadMediaUseCase,
  });

  final String? postId;
  final CreatePostUseCase createPostUseCase;
  final UpdatePostUseCase updatePostUseCase;
  final DeletePostUseCase deletePostUseCase;
  final GetPostUseCase getPostUseCase;
  final PublishPostUseCase publishPostUseCase;
  final UploadMediaUseCase uploadMediaUseCase;

  bool get isEdit => postId != null;

  @override
  State<PostEditorScreen> createState() => _PostEditorScreenState();
}

class _PostEditorScreenState extends State<PostEditorScreen> {
  late final TextEditingController _content;
  final _picker = ImagePicker();
  final List<XFile> _pickedPhotos = [];
  XFile? _pickedVideo;
  List<PostMedia> _existingMedia = const [];
  List<PostTarget> _targets = const [];
  String? _status;
  String? _editingPostId;
  /// Media kind of the post created (or loaded) in this editor — for publish retry copy.
  bool? _postIsVideo;
  bool _loading = false;
  String? _loadError;

  @override
  void initState() {
    super.initState();
    _content = TextEditingController();
    _editingPostId = widget.postId;
    if (widget.isEdit) {
      _loadPost();
    }
  }

  Future<void> _loadPost() async {
    setState(() => _loading = true);
    try {
      final post = await widget.getPostUseCase.execute(widget.postId!);
      _content.text = post.content;
      _status = post.status;
      _existingMedia = post.media;
      _targets = post.targets;
      _postIsVideo = post.media.any((m) => m.type.toUpperCase() == 'VIDEO');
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

  Future<bool> _confirmClearMedia() async {
    final l10n = AppLocalizations.of(context);
    final cancelLabel = MaterialLocalizations.of(context).cancelButtonLabel;
    final answer = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        content: Text(l10n.clearMediaConfirm),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(cancelLabel),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(l10n.clearMedia),
          ),
        ],
      ),
    );
    return answer ?? false;
  }

  /// XOR UX: opposing pick buttons are disabled while the other type is set;
  /// user must [Clear media] (confirm) before switching. No in-pick switch path.
  Future<void> _pickPhotos() async {
    if (_pickedVideo != null) return;
    final files = await _picker.pickMultiImage(imageQuality: 85);
    if (files.isEmpty) return;
    setState(() => _pickedPhotos.addAll(files));
  }

  Future<void> _pickVideo() async {
    if (_pickedPhotos.isNotEmpty || _pickedVideo != null) return;
    final file = await _picker.pickVideo(source: ImageSource.gallery);
    if (file == null) return;
    setState(() {
      _pickedVideo = file;
      _pickedPhotos.clear();
    });
  }

  Future<void> _clearPickedMedia() async {
    if (_pickedPhotos.isEmpty && _pickedVideo == null) return;
    final ok = await _confirmClearMedia();
    if (!ok || !mounted) return;
    setState(() {
      _pickedPhotos.clear();
      _pickedVideo = null;
    });
  }

  Future<List<String>> _uploadPicked() async {
    final paths = <String>[];
    if (_pickedVideo != null) {
      final file = _pickedVideo!;
      final path = await widget.uploadMediaUseCase.execute(
        file.path,
        filename: file.name,
      );
      paths.add(path);
      return paths;
    }
    for (final file in _pickedPhotos) {
      final path = await widget.uploadMediaUseCase.execute(
        file.path,
        filename: file.name,
      );
      paths.add(path);
    }
    return paths;
  }

  void _showDioSnack(DioException e, AppLocalizations l10n, DioFailureContext ctx) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(userMessageFromDio(e, l10n, context: ctx))),
    );
  }

  Future<void> _save({bool publishAfter = false}) async {
    final l10n = AppLocalizations.of(context);
    final uploadingVideo = _pickedVideo != null;
    setState(() => _loading = true);
    try {
      final text = _content.text.trim();
      String postId;
      if (_editingPostId != null) {
        await widget.updatePostUseCase.execute(_editingPostId!, text);
        postId = _editingPostId!;
      } else {
        final List<String> mediaPaths;
        try {
          mediaPaths = await _uploadPicked();
        } on DioException catch (e) {
          if (!mounted) return;
          _showDioSnack(
            e,
            l10n,
            uploadingVideo
                ? DioFailureContext.videoUpload
                : DioFailureContext.photoUpload,
          );
          return;
        }
        try {
          final created = await widget.createPostUseCase.execute(
            text,
            mediaPaths: mediaPaths.isEmpty ? null : mediaPaths,
          );
          postId = created.id;
          _editingPostId = created.id;
          _status = created.status;
          _postIsVideo = uploadingVideo;
          _pickedPhotos.clear();
          _pickedVideo = null;
        } on DioException catch (e) {
          if (!mounted) return;
          _showDioSnack(e, l10n, DioFailureContext.generic);
          return;
        }
      }

      if (publishAfter) {
        if (!mounted) return;
        final page = context.read<ActivePageCubit>().state;
        if (page == null) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(l10n.connectPageBeforePublish)),
          );
          return;
        }
        try {
          await widget.publishPostUseCase.execute(
            postId: postId,
            pageId: page.id,
          );
          _status = 'PUBLISHED';
        } on DioException catch (e) {
          if (!mounted) return;
          _showDioSnack(
            e,
            l10n,
            uploadingVideo
                ? DioFailureContext.videoPublish
                : DioFailureContext.photoPublish,
          );
          return;
        }
      }

      if (!mounted) return;
      context.go('/posts');
    } on DioException catch (e) {
      if (!mounted) return;
      _showDioSnack(e, l10n, DioFailureContext.generic);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _publishOnly() async {
    final postId = _editingPostId;
    if (postId == null) {
      await _save(publishAfter: true);
      return;
    }
    final page = context.read<ActivePageCubit>().state;
    final l10n = AppLocalizations.of(context);
    if (page == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.connectPageBeforePublish)),
      );
      return;
    }
    setState(() => _loading = true);
    try {
      await widget.publishPostUseCase.execute(postId: postId, pageId: page.id);
      if (!mounted) return;
      setState(() => _status = 'PUBLISHED');
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.publishedSuccess)),
      );
      context.go('/posts');
    } on DioException catch (e) {
      if (!mounted) return;
      // Prefer tracked create/load media kind; never infer video from `/publish` URL.
      final ctx = _postIsVideo == true
          ? DioFailureContext.videoPublish
          : DioFailureContext.photoPublish;
      _showDioSnack(e, l10n, ctx);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _delete() async {
    if (_editingPostId == null) return;
    setState(() => _loading = true);
    try {
      await widget.deletePostUseCase.execute(_editingPostId!);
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

  Widget _statusChip(String label) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: Chip(label: Text(label)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    if (_loading &&
        _content.text.isEmpty &&
        widget.isEdit &&
        _loadError == null) {
      return Scaffold(body: Center(child: Text(l10n.loading)));
    }

    if (_loadError != null) {
      return Scaffold(
        appBar: AppBar(title: Text(l10n.editorTitleEdit)),
        body: Center(child: Text(_loadError!)),
      );
    }

    final canPublish = _status != 'PUBLISHED';

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.isEdit ? l10n.editorTitleEdit : l10n.editorTitleNew),
        actions: [
          if (_editingPostId != null)
            IconButton(
              icon: const Icon(Icons.delete_outline),
              tooltip: l10n.deletePost,
              onPressed: _loading ? null : _delete,
            ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: ListView(
          children: [
            if (_status != null || _targets.isNotEmpty)
              Wrap(
                children: [
                  if (_status != null) _statusChip(_status!),
                  ..._targets.map(
                    (t) => _statusChip('${t.platform}: ${t.status}'),
                  ),
                ],
              ),
            if (_status != null || _targets.isNotEmpty)
              const SizedBox(height: 12),
            TextField(
              controller: _content,
              maxLines: 8,
              decoration: InputDecoration(
                labelText: l10n.contentLabel,
                border: const OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),
            if (_existingMedia.isNotEmpty) ...[
              Text(
                l10n.mediaCount(_existingMedia.length),
                style: Theme.of(context).textTheme.titleSmall,
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: _existingMedia
                    .map(
                      (m) => Chip(
                        avatar: const Icon(Icons.image, size: 18),
                        label: Text(m.path.split('/').last),
                      ),
                    )
                    .toList(),
              ),
              const SizedBox(height: 12),
            ],
            if (!widget.isEdit) ...[
              OutlinedButton.icon(
                onPressed: _loading || _pickedVideo != null ? null : _pickPhotos,
                icon: const Icon(Icons.photo_library_outlined),
                label: Text(
                  _pickedPhotos.isEmpty
                      ? l10n.addPhotos
                      : l10n.mediaCount(_pickedPhotos.length),
                ),
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: _loading ||
                        _pickedPhotos.isNotEmpty ||
                        _pickedVideo != null
                    ? null
                    : _pickVideo,
                icon: const Icon(Icons.videocam_outlined),
                label: Text(
                  _pickedVideo == null ? l10n.addVideo : _pickedVideo!.name,
                ),
              ),
              if (_pickedPhotos.isNotEmpty || _pickedVideo != null) ...[
                const SizedBox(height: 8),
                TextButton(
                  onPressed: _loading ? null : _clearPickedMedia,
                  child: Text(l10n.clearMedia),
                ),
              ],
              if (_pickedPhotos.isNotEmpty) ...[
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  children: _pickedPhotos
                      .map(
                        (f) => Chip(
                          label: Text(f.name),
                          onDeleted: _loading
                              ? null
                              : () => setState(() => _pickedPhotos.remove(f)),
                        ),
                      )
                      .toList(),
                ),
              ],
              const SizedBox(height: 16),
            ],
            BlocBuilder<ActivePageCubit, ConnectedPage?>(
              builder: (context, page) {
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    FilledButton(
                      onPressed: _loading ? null : () => _save(),
                      child: Text(l10n.saveDraft),
                    ),
                    const SizedBox(height: 8),
                    if (canPublish)
                      FilledButton.tonal(
                        onPressed: _loading
                            ? null
                            : () {
                                if (widget.isEdit || _editingPostId != null) {
                                  _publishOnly();
                                } else {
                                  _save(publishAfter: true);
                                }
                              },
                        child: Text(
                          page == null
                              ? l10n.publish
                              : '${l10n.publish} — ${page.name}',
                        ),
                      ),
                  ],
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
