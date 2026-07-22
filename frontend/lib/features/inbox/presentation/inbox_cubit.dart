import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../core/networking/api_client.dart';
import '../domain/entities/conversation.dart';
import '../domain/use_cases/list_conversations_use_case.dart';

part 'inbox_state.dart';

class InboxCubit extends Cubit<InboxState> {
  InboxCubit(this._listConversationsUseCase) : super(const InboxInitial());

  final ListConversationsUseCase _listConversationsUseCase;

  Future<void> load({String? pageId}) async {
    emit(const InboxLoading());
    try {
      final conversations =
          await _listConversationsUseCase.execute(pageId: pageId);
      emit(InboxLoaded(conversations));
    } on DioException catch (e) {
      emit(InboxFailure(messageFromDioError(e), offline: isOfflineDioError(e)));
    } catch (e) {
      emit(InboxFailure(e.toString()));
    }
  }
}
