import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/domain/use_cases/login_use_case.dart';
import '../../features/auth/domain/use_cases/logout_use_case.dart';
import '../../features/auth/domain/use_cases/register_use_case.dart';
import '../../features/auth/presentation/auth_cubit.dart';
import '../../features/auth/presentation/login_screen.dart';
import '../../features/posts/domain/use_cases/create_post_use_case.dart';
import '../../features/posts/domain/use_cases/delete_post_use_case.dart';
import '../../features/posts/domain/use_cases/get_post_use_case.dart';
import '../../features/posts/domain/use_cases/update_post_use_case.dart';
import '../../features/posts/presentation/post_editor_screen.dart';
import '../../features/posts/presentation/post_list_screen.dart';
import '../di/service_locator.dart';
import '../storage/session_notifier.dart';

GoRouter createAppRouter(SessionNotifier sessionNotifier) {
  return GoRouter(
    initialLocation: '/',
    refreshListenable: sessionNotifier,
    redirect: (context, state) {
      final loggedIn = sessionNotifier.isAuthenticated;
      final location = state.matchedLocation;

      if (location == '/') {
        return loggedIn ? '/posts' : '/login';
      }
      if (!loggedIn && location != '/login') {
        return '/login';
      }
      if (loggedIn && location == '/login') {
        return '/posts';
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => BlocProvider(
          create: (_) => AuthCubit(
            getIt<LoginUseCase>(),
            getIt<RegisterUseCase>(),
            getIt<LogoutUseCase>(),
            getIt<SessionNotifier>(),
          ),
          child: const LoginScreen(),
        ),
      ),
      GoRoute(
        path: '/posts',
        builder: (context, state) => BlocProvider(
          create: (_) => AuthCubit(
            getIt<LoginUseCase>(),
            getIt<RegisterUseCase>(),
            getIt<LogoutUseCase>(),
            getIt<SessionNotifier>(),
          ),
          child: const PostListScreen(),
        ),
      ),
      GoRoute(
        path: '/posts/new',
        builder: (context, state) => PostEditorScreen(
          createPostUseCase: getIt<CreatePostUseCase>(),
          updatePostUseCase: getIt<UpdatePostUseCase>(),
          deletePostUseCase: getIt<DeletePostUseCase>(),
          getPostUseCase: getIt<GetPostUseCase>(),
        ),
      ),
      GoRoute(
        path: '/posts/:id',
        builder: (context, state) {
          final id = state.pathParameters['id']!;
          return PostEditorScreen(
            postId: id,
            createPostUseCase: getIt<CreatePostUseCase>(),
            updatePostUseCase: getIt<UpdatePostUseCase>(),
            deletePostUseCase: getIt<DeletePostUseCase>(),
            getPostUseCase: getIt<GetPostUseCase>(),
          );
        },
      ),
    ],
  );
}
