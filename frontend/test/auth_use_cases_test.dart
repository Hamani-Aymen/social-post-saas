import 'package:api_client/api_client.dart';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/storage/token_storage.dart';
import 'package:social_post_saas/features/auth/data/repositories/auth_repository_impl.dart';
import 'package:social_post_saas/features/auth/domain/entities/user.dart';
import 'package:social_post_saas/features/auth/domain/errors/auth_errors.dart';
import 'package:social_post_saas/features/auth/domain/repositories/i_auth_repository.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/check_session_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/login_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/register_use_case.dart';

class _MockAuthRepository extends Mock implements IAuthRepository {}

class _MockSocialPostApiClient extends Mock implements SocialPostApiClient {}

class _MockAuthApi extends Mock implements AuthApi {}

class _FakeTokenStorage implements TokenStorage {
  String? token;
  var clearCount = 0;
  var saveCount = 0;

  @override
  Future<void> saveToken(String value) async {
    saveCount++;
    token = value;
  }

  @override
  Future<String?> readToken() async => token;

  @override
  Future<void> clear() async {
    clearCount++;
    token = null;
  }
}

void main() {
  late _MockAuthRepository repository;

  setUp(() {
    repository = _MockAuthRepository();
  });

  group('LoginUseCase', () {
    test('delegates to repository.login', () async {
      when(() => repository.login('a@b.com', 'Password123!')).thenAnswer(
        (_) async => const User(id: '1', email: 'a@b.com'),
      );

      final user =
          await LoginUseCase(repository).execute('a@b.com', 'Password123!');

      expect(user.id, '1');
      verify(() => repository.login('a@b.com', 'Password123!')).called(1);
    });
  });

  group('RegisterUseCase', () {
    test('happy path chains register then login', () async {
      when(() => repository.register(any(), any())).thenAnswer((_) async {});
      when(() => repository.login('a@b.com', 'Password123!')).thenAnswer(
        (_) async => const User(id: '1', email: 'a@b.com'),
      );

      final user =
          await RegisterUseCase(repository).execute('a@b.com', 'Password123!');

      expect(user.email, 'a@b.com');
      verifyInOrder([
        () => repository.register('a@b.com', 'Password123!'),
        () => repository.login('a@b.com', 'Password123!'),
      ]);
    });

    test('register OK + login fail throws RegistrationLoginFailedException',
        () async {
      final client = _MockSocialPostApiClient();
      final authApi = _MockAuthApi();
      final tokenStorage = _FakeTokenStorage();
      when(() => client.auth).thenReturn(authApi);
      when(
        () => authApi.register(
          email: any(named: 'email'),
          password: any(named: 'password'),
        ),
      ).thenAnswer(
        (_) async => UserResponseDto(
          id: '1',
          email: 'a@b.com',
          createdAt: '2026-01-01T00:00:00.000Z',
        ),
      );
      when(
        () => authApi.login(
          email: any(named: 'email'),
          password: any(named: 'password'),
        ),
      ).thenThrow(Exception('network'));

      final impl = AuthRepositoryImpl(client, tokenStorage);

      await expectLater(
        () => RegisterUseCase(impl).execute('a@b.com', 'Password123!'),
        throwsA(isA<RegistrationLoginFailedException>()),
      );
      verify(
        () => authApi.login(
          email: 'a@b.com',
          password: 'Password123!',
        ),
      ).called(1);
      expect(tokenStorage.saveCount, 0);
      expect(tokenStorage.token, isNull);
    });
  });

  group('CheckSessionUseCase', () {
    test('returns user when session valid', () async {
      when(() => repository.validateSession()).thenAnswer(
        (_) async => const User(id: '1', email: 'a@b.com'),
      );

      final user = await CheckSessionUseCase(repository).execute();

      expect(user?.email, 'a@b.com');
    });

    test('returns null when session invalid', () async {
      when(() => repository.validateSession()).thenAnswer((_) async => null);

      final user = await CheckSessionUseCase(repository).execute();

      expect(user, isNull);
    });

    test('401 path: repository returns null after clearing token', () async {
      final client = _MockSocialPostApiClient();
      final authApi = _MockAuthApi();
      final tokenStorage = _FakeTokenStorage()..token = 'jwt';
      when(() => client.auth).thenReturn(authApi);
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

      final user = await CheckSessionUseCase(
        AuthRepositoryImpl(client, tokenStorage),
      ).execute();

      expect(user, isNull);
      expect(tokenStorage.token, isNull);
      expect(tokenStorage.clearCount, 1);
    });

    test('network failure: propagates and leaves token intact', () async {
      final client = _MockSocialPostApiClient();
      final authApi = _MockAuthApi();
      final tokenStorage = _FakeTokenStorage()..token = 'jwt';
      when(() => client.auth).thenReturn(authApi);
      when(() => authApi.me()).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/auth/me'),
          type: DioExceptionType.connectionTimeout,
        ),
      );

      await expectLater(
        () => CheckSessionUseCase(
          AuthRepositoryImpl(client, tokenStorage),
        ).execute(),
        throwsA(isA<DioException>()),
      );
      expect(tokenStorage.token, 'jwt');
      expect(tokenStorage.clearCount, 0);
    });
  });
}
