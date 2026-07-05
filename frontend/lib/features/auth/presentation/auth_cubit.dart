import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../core/networking/api_client.dart';
import '../data/auth_repository.dart';

part 'auth_state.dart';

class AuthCubit extends Cubit<AuthState> {
  AuthCubit(this._repository) : super(const AuthInitial());

  final AuthRepository _repository;

  Future<void> checkSession() async {
    emit(const AuthLoading());
    final hasSession = await _repository.hasSession();
    emit(hasSession ? const AuthAuthenticated() : const AuthUnauthenticated());
  }

  Future<void> login(String email, String password) async {
    emit(const AuthLoading());
    try {
      await _repository.login(email, password);
      emit(const AuthAuthenticated());
    } catch (e) {
      emit(AuthFailure(_errorMessage(e)));
    }
  }

  Future<void> register(String email, String password) async {
    emit(const AuthLoading());
    try {
      await _repository.register(email, password);
      await _repository.login(email, password);
      emit(const AuthAuthenticated());
    } catch (e) {
      emit(AuthFailure(_errorMessage(e)));
    }
  }

  String _errorMessage(Object error) {
    if (error is DioException) return messageFromDioError(error);
    return error.toString();
  }

  Future<void> logout() async {
    await _repository.logout();
    emit(const AuthUnauthenticated());
  }
}
