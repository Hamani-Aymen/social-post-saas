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

  Future<CreatePostResponseDto> createPost({required String content}) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/posts',
      data: {'content': content},
    );
    return CreatePostResponseDto.fromJson(res.data!);
  }

  Future<UpdatePostResponseDto> updatePost({
    required String id,
    required String content,
  }) async {
    final res = await _dio.patch<Map<String, dynamic>>(
      '/posts/$id',
      data: {'content': content},
    );
    return UpdatePostResponseDto.fromJson(res.data!);
  }

  Future<DeletePostResponseDto> deletePost(String id) async {
    final res = await _dio.delete<Map<String, dynamic>>('/posts/$id');
    return DeletePostResponseDto.fromJson(res.data!);
  }
}

/// Root API client — pass a configured Dio instance (base URL + JWT interceptor).
class SocialPostApiClient {
  SocialPostApiClient(this._dio)
      : auth = AuthApi(_dio),
        posts = PostsApi(_dio);

  final Dio _dio;
  final AuthApi auth;
  final PostsApi posts;

  Dio get dio => _dio;
}
