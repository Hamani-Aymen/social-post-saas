import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../core/di/service_locator.dart';
import '../../../core/networking/api_client.dart';
import '../../../core/storage/session_notifier.dart';
import '../../inbox/data/inbox_realtime_service.dart';
import '../domain/errors/auth_errors.dart';
import '../domain/use_cases/login_use_case.dart';
import '../domain/use_cases/logout_use_case.dart';
import '../domain/use_cases/register_use_case.dart';

part 'auth_state.dart';

class AuthCubit extends Cubit<AuthState> {
  AuthCubit(
    this._loginUseCase,
    this._registerUseCase,
    this._logoutUseCase,
    this._sessionNotifier,
  ) : super(
          _sessionNotifier.isAuthenticated
              ? const AuthAuthenticated()
              : const AuthUnauthenticated(),
        );

  final LoginUseCase _loginUseCase;
  final RegisterUseCase _registerUseCase;
  final LogoutUseCase _logoutUseCase;
  final SessionNotifier _sessionNotifier;

  Future<void> login(String email, String password) async {
    emit(const AuthLoading());
    try {
      await _loginUseCase.execute(email, password);
      _sessionNotifier.authenticate();
      emit(const AuthAuthenticated());
    } catch (e) {
      emit(AuthFailure(_errorMessage(e)));
    }
  }

  Future<void> register(String email, String password) async {
    emit(const AuthLoading());
    try {
      await _registerUseCase.execute(email, password);
      _sessionNotifier.authenticate();
      emit(const AuthAuthenticated());
    } on RegistrationLoginFailedException catch (e) {
      emit(AuthFailure(e.message));
    } catch (e) {
      emit(AuthFailure(_errorMessage(e)));
    }
  }

  Future<void> logout() async {
    try {
      if (getIt.isRegistered<InboxRealtimeService>()) {
        await getIt<InboxRealtimeService>().logoutDisconnect();
      }
      await _logoutUseCase.execute();
      _sessionNotifier.signOut();
      emit(const AuthUnauthenticated());
    } catch (e) {
      // Repository logout clears local token; if it fails mid-clear, still drop
      // in-memory session so the UI cannot stay "signed in" with a broken store.
      _sessionNotifier.signOut();
      emit(AuthFailure(_errorMessage(e)));
    }
  }

  String _errorMessage(Object error) {
    if (error is DioException) return messageFromDioError(error);
    return error.toString();
  }
}
