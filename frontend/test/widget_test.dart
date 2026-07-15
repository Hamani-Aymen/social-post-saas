import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/login_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/logout_use_case.dart';
import 'package:social_post_saas/features/auth/domain/use_cases/register_use_case.dart';
import 'package:social_post_saas/features/auth/presentation/auth_cubit.dart';
import 'package:social_post_saas/features/auth/presentation/login_screen.dart';

class _MockLoginUseCase extends Mock implements LoginUseCase {}

class _MockRegisterUseCase extends Mock implements RegisterUseCase {}

class _MockLogoutUseCase extends Mock implements LogoutUseCase {}

void main() {
  late _MockLoginUseCase loginUseCase;
  late _MockRegisterUseCase registerUseCase;
  late _MockLogoutUseCase logoutUseCase;
  late SessionNotifier sessionNotifier;

  setUp(() {
    loginUseCase = _MockLoginUseCase();
    registerUseCase = _MockRegisterUseCase();
    logoutUseCase = _MockLogoutUseCase();
    sessionNotifier = SessionNotifier(isAuthenticated: false);
  });

  testWidgets('LoginScreen renders sign-in form', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider(
          create: (_) => AuthCubit(
            loginUseCase,
            registerUseCase,
            logoutUseCase,
            sessionNotifier,
          ),
          child: const LoginScreen(),
        ),
      ),
    );

    expect(find.text('Sign in'), findsOneWidget);
    expect(find.text('Login'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
  });
}
