part of 'inbox_cubit.dart';

sealed class InboxState {
  const InboxState();
}

final class InboxInitial extends InboxState {
  const InboxInitial();
}

final class InboxLoading extends InboxState {
  const InboxLoading();
}

final class InboxLoaded extends InboxState {
  const InboxLoaded(this.conversations);

  final List<Conversation> conversations;
}

final class InboxFailure extends InboxState {
  const InboxFailure(this.message, {this.offline = false});

  final String message;
  final bool offline;
}
