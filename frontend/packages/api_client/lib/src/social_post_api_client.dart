import 'package:dio/dio.dart';

import 'models.dart';

/// Typed Dio wrapper for auth endpoints (`/auth/*`).
class AuthApi {
  AuthApi(this._dio);

  final Dio _dio;

  Future<UserResponseDto> register({
    required String email,
    required String password,
  }) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/auth/register',
      data: {'email': email, 'password': password},
    );
    return UserResponseDto.fromJson(res.data!);
  }

  Future<LoginResponseDto> login({
    required String email,
    required String password,
  }) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return LoginResponseDto.fromJson(res.data!);
  }

  Future<AuthUserDto> me() async {
    final res = await _dio.get<Map<String, dynamic>>('/auth/me');
    return AuthUserDto.fromJson(res.data!);
  }
}

/// Typed Dio wrapper for posts endpoints (`/posts/*`).
class PostsApi {
  PostsApi(this._dio);

  final Dio _dio;

  Future<PaginatedPostsResponseDto> listPosts(
      {int page = 1, int limit = 20}) async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/posts',
      queryParameters: {'page': page, 'limit': limit},
    );
    return PaginatedPostsResponseDto.fromJson(res.data!);
  }

  Future<PostResponseDto> getPost(String id) async {
    final res = await _dio.get<Map<String, dynamic>>('/posts/$id');
    return PostResponseDto.fromJson(res.data!);
  }

  Future<CreatePostResponseDto> createPost({
    required String content,
    List<String>? mediaPaths,
    String? scheduledFor,
  }) async {
    final data = <String, dynamic>{'content': content};
    if (mediaPaths != null) {
      data['mediaPaths'] = mediaPaths;
    }
    if (scheduledFor != null) {
      data['scheduledFor'] = scheduledFor;
    }
    final res = await _dio.post<Map<String, dynamic>>(
      '/posts',
      data: data,
    );
    return CreatePostResponseDto.fromJson(res.data!);
  }

  Future<PublishPostResponseDto> publishPost({
    required String id,
    required String pageId,
  }) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/posts/$id/publish',
      data: {'pageId': pageId},
      // SPS-41: publish may wait on Graph video transfer+poll (adapter ≤90s).
      options: Options(
        sendTimeout: const Duration(seconds: 30),
        receiveTimeout: const Duration(seconds: 100),
      ),
    );
    return PublishPostResponseDto.fromJson(res.data!);
  }

  Future<UpdatePostResponseDto> updatePost({
    required String id,
    required UpdatePostDto body,
  }) async {
    final res = await _dio.patch<Map<String, dynamic>>(
      '/posts/$id',
      data: body.toJson(),
    );
    return UpdatePostResponseDto.fromJson(res.data!);
  }

  Future<DeletePostResponseDto> deletePost(String id) async {
    final res = await _dio.delete<Map<String, dynamic>>('/posts/$id');
    return DeletePostResponseDto.fromJson(res.data!);
  }
}

/// Typed Dio wrapper for Facebook Page integrations (`/integrations/*`).
class IntegrationsApi {
  IntegrationsApi(this._dio);

  final Dio _dio;

  Future<List<AvailablePageDto>> listAvailablePages() async {
    final res = await _dio.post<List<dynamic>>('/integrations/facebook/connect');
    return res.data!
        .map((e) => AvailablePageDto.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<ConnectedPageDto> connectPage(String platformPageId) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/integrations/facebook/pages',
      data: {'platformPageId': platformPageId},
    );
    return ConnectedPageDto.fromJson(res.data!);
  }

  Future<List<ConnectedPageDto>> listConnectedPages() async {
    final res = await _dio.get<List<dynamic>>('/integrations/pages');
    return res.data!
        .map((e) => ConnectedPageDto.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<DisconnectPageResponseDto> disconnectPage(String id) async {
    final res = await _dio.delete<Map<String, dynamic>>(
      '/integrations/pages/$id',
    );
    return DisconnectPageResponseDto.fromJson(res.data!);
  }

  /// Backend-driven Facebook Login URL (open in system browser).
  Future<String> getFacebookOAuthUrl() async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/integrations/facebook/oauth/url',
    );
    final url = res.data?['url'];
    if (url is! String || url.isEmpty) {
      throw StateError('OAuth URL missing from response');
    }
    return url;
  }
}

/// Typed Dio wrapper for media upload (`/media`).
class MediaApi {
  MediaApi(this._dio);

  final Dio _dio;

  Future<MediaUploadDto> uploadFile({
    required String filePath,
    String? filename,
  }) async {
    final formData = FormData.fromMap({
      'file': await MultipartFile.fromFile(
        filePath,
        filename: filename ?? filePath.split(RegExp(r'[\\/]')).last,
      ),
    });
    final res = await _dio.post<Map<String, dynamic>>(
      '/media',
      data: formData,
      // SPS-41: video multipart ≤25 MiB may need longer than default 15s.
      options: Options(
        sendTimeout: const Duration(seconds: 60),
        receiveTimeout: const Duration(seconds: 60),
      ),
    );
    return MediaUploadDto.fromJson(res.data!);
  }
}

/// Typed Dio wrapper for inbox conversations (`/conversations/*`).
class ConversationsApi {
  ConversationsApi(this._dio);

  final Dio _dio;

  Future<List<ConversationDto>> listConversations({String? pageId}) async {
    final res = await _dio.get<List<dynamic>>(
      '/conversations',
      queryParameters: {
        if (pageId != null) 'pageId': pageId,
      },
    );
    return res.data!
        .map((e) => ConversationDto.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<MessageDto>> getMessages(String conversationId) async {
    final res = await _dio.get<List<dynamic>>(
      '/conversations/$conversationId/messages',
    );
    return res.data!
        .map((e) => MessageDto.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<MessageDto> reply({
    required String conversationId,
    required String text,
  }) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/conversations/$conversationId/messages',
      data: {'text': text},
    );
    return MessageDto.fromJson(res.data!);
  }

  Future<UpdateConversationResponseDto> updateConversation({
    required String conversationId,
    String? status,
    bool? markRead,
  }) async {
    final data = <String, dynamic>{};
    if (status != null) data['status'] = status;
    if (markRead != null) data['markRead'] = markRead;
    final res = await _dio.patch<Map<String, dynamic>>(
      '/conversations/$conversationId',
      data: data,
    );
    return UpdateConversationResponseDto.fromJson(res.data!);
  }

  Future<SimulateIncomingResponseDto> simulateIncomingMessage({
    required String text,
    String? pageId,
    String? customerName,
  }) async {
    final data = <String, dynamic>{'text': text};
    if (pageId != null) data['pageId'] = pageId;
    if (customerName != null) data['customerName'] = customerName;
    final res = await _dio.post<Map<String, dynamic>>(
      '/dev/simulate-incoming-message',
      data: data,
    );
    return SimulateIncomingResponseDto.fromJson(res.data!);
  }
}

/// Root API client — pass a configured Dio instance (base URL + JWT interceptor).
class SocialPostApiClient {
  SocialPostApiClient(this._dio)
      : auth = AuthApi(_dio),
        posts = PostsApi(_dio),
        integrations = IntegrationsApi(_dio),
        media = MediaApi(_dio),
        conversations = ConversationsApi(_dio);

  final Dio _dio;
  final AuthApi auth;
  final PostsApi posts;
  final IntegrationsApi integrations;
  final MediaApi media;
  final ConversationsApi conversations;

  Dio get dio => _dio;
}
