import 'package:flutter_bloc/flutter_bloc.dart';

import '../domain/entities/page.dart';
import '../domain/use_cases/list_connected_pages_use_case.dart';

/// Holds the currently connected Facebook Page (v1.0: 0 or 1).
class ActivePageCubit extends Cubit<ConnectedPage?> {
  ActivePageCubit(this._listConnectedPagesUseCase) : super(null);

  final ListConnectedPagesUseCase _listConnectedPagesUseCase;

  Future<void> refresh() async {
    final pages = await _listConnectedPagesUseCase.execute();
    emit(pages.isEmpty ? null : pages.first);
  }

  void setPage(ConnectedPage? page) => emit(page);

  void clear() => emit(null);
}
