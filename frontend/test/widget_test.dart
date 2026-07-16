import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/app.dart';
import 'package:social_post_saas/core/di/service_locator.dart';
import 'package:social_post_saas/core/routing/app_router.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';
import 'package:social_post_saas/features/auth/domain/entities/user.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/login_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/logout_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/register_use_case.dart';
import 'package:social_post_saas/features/posts/domain/entities/post.dart';
import 'package:social_post_saas/features/posts/domain/use_cases/create_post_use_case.dart';
import 'package:social_post_saas/features/posts/domain/use_cases/delete_post_use_case.dart';
import 'package:social_post_saas/features/posts/domain/use_cases/get_post_use_case.dart';
import 'package:social_post_saas/features/posts/domain/use_cases/list_posts_use_case.dart';
import 'package:social_post_saas/features/posts/domain/use_cases/update_post_use_case.dart';

class _MockLoginUseCase extends Mock implements LoginUseCase {}

class _MockRegisterUseCase extends Mock implements RegisterUseCase {}

class _MockLogoutUseCase extends Mock implements LogoutUseCase {}

class _MockListPostsUseCase extends Mock implements ListPostsUseCase {}

class _MockCreatePostUseCase extends Mock implements CreatePostUseCase {}

class _MockUpdatePostUseCase extends Mock implements UpdatePostUseCase {}

class _MockDeletePostUseCase extends Mock implements DeletePostUseCase {}

class _MockGetPostUseCase extends Mock implements GetPostUseCase {}

void main() {
  late _MockLoginUseCase loginUseCase;
  late _MockRegisterUseCase registerUseCase;
  late _MockLogoutUseCase logoutUseCase;
  late _MockListPostsUseCase listPostsUseCase;
  late SessionNotifier sessionNotifier;

  setUp(() async {
    await getIt.reset();
    loginUseCase = _MockLoginUseCase();
    registerUseCase = _MockRegisterUseCase();
    logoutUseCase = _MockLogoutUseCase();
    listPostsUseCase = _MockListPostsUseCase();
    sessionNotifier = SessionNotifier(isAuthenticated: false);

    getIt.registerSingleton<LoginUseCase>(loginUseCase);
    getIt.registerSingleton<RegisterUseCase>(registerUseCase);
    getIt.registerSingleton<LogoutUseCase>(logoutUseCase);
    getIt.registerSingleton<SessionNotifier>(sessionNotifier);
    getIt.registerSingleton<ListPostsUseCase>(listPostsUseCase);
    getIt.registerSingleton<CreatePostUseCase>(_MockCreatePostUseCase());
    getIt.registerSingleton<UpdatePostUseCase>(_MockUpdatePostUseCase());
    getIt.registerSingleton<DeletePostUseCase>(_MockDeletePostUseCase());
    getIt.registerSingleton<GetPostUseCase>(_MockGetPostUseCase());
  });

  tearDown(() async {
    await getIt.reset();
  });

  testWidgets('LoginScreen renders sign-in form then navigates to posts',
      (tester) async {
    when(() => loginUseCase.execute(any(), any())).thenAnswer(
      (_) async => const User(id: '1', email: 'demo@example.com'),
    );
    when(() => listPostsUseCase.execute()).thenAnswer(
      (_) async => [
        Post(
          id: 'p1',
          content: 'Hello demo',
          status: 'DRAFT',
          createdAt: DateTime.parse('2026-01-01T00:00:00.000Z'),
        ),
      ],
    );

    final router = createAppRouter(sessionNotifier);
    await tester.pumpWidget(SocialPostApp(router: router));
    await tester.pumpAndSettle();

    expect(find.text('Sign in'), findsOneWidget);
    expect(find.text('Login'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);

    await tester.enterText(
      find.byType(TextField).at(0),
      'demo@example.com',
    );
    await tester.enterText(
      find.byType(TextField).at(1),
      'Password123!',
    );
    await tester.tap(find.text('Login'));
    await tester.pumpAndSettle();

    expect(find.text('Posts'), findsOneWidget);
    expect(find.text('Hello demo'), findsOneWidget);
  });

  testWidgets('login happy path navigates to posts list', (tester) async {
    when(() => loginUseCase.execute(any(), any())).thenAnswer(
      (_) async => const User(id: '1', email: 'demo@example.com'),
    );
    when(() => listPostsUseCase.execute()).thenAnswer(
      (_) async => [
        Post(
          id: 'p1',
          content: 'Hello demo',
          status: 'DRAFT',
          createdAt: DateTime.parse('2026-01-01T00:00:00.000Z'),
        ),
      ],
    );

    final router = createAppRouter(sessionNotifier);
    await tester.pumpWidget(SocialPostApp(router: router));
    await tester.pumpAndSettle();

    expect(find.text('Sign in'), findsOneWidget);

    await tester.enterText(
      find.byType(TextField).at(0),
      'demo@example.com',
    );
    await tester.enterText(
      find.byType(TextField).at(1),
      'Password123!',
    );
    await tester.tap(find.text('Login'));
    await tester.pumpAndSettle();

    expect(find.text('Posts'), findsOneWidget);
    expect(find.text('Hello demo'), findsOneWidget);
    expect(sessionNotifier.isAuthenticated, isTrue);
    verify(() => loginUseCase.execute('demo@example.com', 'Password123!'))
        .called(1);
    verify(() => listPostsUseCase.execute()).called(1);
  });
}
