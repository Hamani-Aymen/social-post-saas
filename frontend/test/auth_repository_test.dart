import 'package:api_client/api_client.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/storage/token_storage.dart';
import 'package:social_post_saas/features/auth/data/repositories/auth_repository_impl.dart';

class _MockSocialPostApiClient extends Mock implements SocialPostApiClient {}

class _MockAuthApi extends Mock implements AuthApi {}

class _FakeTokenStorage implements TokenStorage {
  String? token;
  var clearCount = 0;

  @override
  Future<void> saveToken(String value) async => token = value;

  @override
  Future<String?> readToken() async => token;

  @override
  Future<void> clear() async {
    clearCount++;
    token = null;
  }
}

void main() {
  late _MockSocialPostApiClient client;
  late _MockAuthApi authApi;
  late _FakeTokenStorage tokenStorage;
  late AuthRepositoryImpl repository;

  setUp(() {
    client = _MockSocialPostApiClient();
    authApi = _MockAuthApi();
    tokenStorage = _FakeTokenStorage();
    when(() => client.auth).thenReturn(authApi);
    repository = AuthRepositoryImpl(client, tokenStorage);
  });

  group('AuthRepositoryImpl.validateSession', () {
    test('returns null without clearing when no token stored', () async {
      final user = await repository.validateSession();

      expect(user, isNull);
      expect(tokenStorage.clearCount, 0);
      verifyNever(() => authApi.me());
    });

    test('returns mapped user when /auth/me succeeds', () async {
      tokenStorage.token = 'jwt';
      when(() => authApi.me()).thenAnswer(
        (_) async => AuthUserDto(id: '1', email: 'a@b.com'),
      );

      final user = await repository.validateSession();

      expect(user?.id, '1');
      expect(user?.email, 'a@b.com');
      expect(tokenStorage.token, 'jwt');
      expect(tokenStorage.clearCount, 0);
    });

    test('clears token on HTTP 401', () async {
      tokenStorage.token = 'jwt';
      when(() => authApi.me()).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/auth/me'),
          response: Response(
            requestOptions: RequestOptions(path: '/auth/me'),
            statusCode: 401,
          ),
          type: DioExceptionType.badResponse,
        ),
      );

      final user = await repository.validateSession();

      expect(user, isNull);
      expect(tokenStorage.token, isNull);
      expect(tokenStorage.clearCount, 1);
    });

    test('rethrows network DioException and preserves token', () async {
      tokenStorage.token = 'jwt';
      when(() => authApi.me()).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/auth/me'),
          type: DioExceptionType.connectionTimeout,
        ),
      );

      await expectLater(
        () => repository.validateSession(),
        throwsA(isA<DioException>()),
      );
      expect(tokenStorage.token, 'jwt');
      expect(tokenStorage.clearCount, 0);
    });
  });

  group('AuthRepositoryImpl.login', () {
    test('persists access token on success', () async {
      when(
        () => authApi.login(
          email: any(named: 'email'),
          password: any(named: 'password'),
        ),
      ).thenAnswer(
        (_) async => LoginResponseDto(
          accessToken: 'tok',
          user: AuthUserDto(id: '1', email: 'a@b.com'),
        ),
      );

      final user = await repository.login('a@b.com', 'Password123!');

      expect(user.email, 'a@b.com');
      expect(tokenStorage.token, 'tok');
    });
  });
}
