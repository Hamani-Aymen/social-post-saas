import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/features/auth/domain/entities/user.dart';
import 'package:social_post_saas/features/auth/domain/errors/auth_errors.dart';
import 'package:social_post_saas/features/auth/domain/repositories/i_auth_repository.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/check_session_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/register_use_case.dart';

class _MockAuthRepository extends Mock implements IAuthRepository {}

void main() {
  late _MockAuthRepository repository;

  setUp(() {
    repository = _MockAuthRepository();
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
      verify(() => repository.register('a@b.com', 'Password123!')).called(1);
      verify(() => repository.login('a@b.com', 'Password123!')).called(1);
    });

    test('register OK + login fail throws RegistrationLoginFailedException',
        () async {
      when(() => repository.register(any(), any())).thenAnswer((_) async {});
      when(() => repository.login(any(), any()))
          .thenThrow(Exception('network'));

      expect(
        () => RegisterUseCase(repository).execute('a@b.com', 'Password123!'),
        throwsA(isA<RegistrationLoginFailedException>()),
      );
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
  });
}
