import 'package:flutter/widgets.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/domain/use_cases/login_use_case.dart';
import '../../features/auth/domain/use_cases/logout_use_case.dart';
import '../../features/auth/domain/use_cases/register_use_case.dart';
import '../../features/auth/presentation/auth_cubit.dart';
import '../../features/auth/presentation/login_screen.dart';
import '../../features/inbox/presentation/conversation_thread_screen.dart';
import '../../features/inbox/presentation/inbox_screen.dart';
import '../../features/integrations/presentation/account_screen.dart';
import '../../features/integrations/presentation/active_page_cubit.dart';
import '../../features/posts/domain/use_cases/create_post_use_case.dart';
import '../../features/posts/domain/use_cases/delete_post_use_case.dart';
import '../../features/posts/domain/use_cases/get_post_use_case.dart';
import '../../features/posts/domain/use_cases/publish_post_use_case.dart';
import '../../features/posts/domain/use_cases/update_post_use_case.dart';
import '../../features/posts/domain/use_cases/upload_media_use_case.dart';
import '../../features/posts/presentation/post_editor_screen.dart';
import '../../features/posts/presentation/post_list_screen.dart';
import '../deeplink/oauth_deep_link_host.dart';
import '../di/service_locator.dart';
import '../storage/session_notifier.dart';
import '../../features/inbox/presentation/inbox_realtime_lifecycle.dart';
import 'app_shell.dart';

BlocProvider<AuthCubit> _authCubitProvider({required Widget child}) {
  return BlocProvider(
    create: (_) => AuthCubit(
      getIt<LoginUseCase>(),
      getIt<RegisterUseCase>(),
      getIt<LogoutUseCase>(),
      getIt<SessionNotifier>(),
    ),
    child: child,
  );
}

Widget _withShellProviders({required Widget child}) {
  return _authCubitProvider(
    child: OAuthDeepLinkHost(
      child: InboxRealtimeLifecycle(
        child: BlocProvider.value(
          value: getIt<ActivePageCubit>()..refresh(),
          child: child,
        ),
      ),
    ),
  );
}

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
        builder: (context, state) => _authCubitProvider(
          child: const OAuthDeepLinkHost(child: LoginScreen()),
        ),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return _withShellProviders(
            child: AppShell(navigationShell: navigationShell),
          );
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/posts',
                builder: (context, state) => const PostListScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/inbox',
                builder: (context, state) => const InboxScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/account',
                builder: (context, state) => const AccountScreen(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(
        path: '/posts/new',
        builder: (context, state) => _withShellProviders(
          child: PostEditorScreen(
            createPostUseCase: getIt<CreatePostUseCase>(),
            updatePostUseCase: getIt<UpdatePostUseCase>(),
            deletePostUseCase: getIt<DeletePostUseCase>(),
            getPostUseCase: getIt<GetPostUseCase>(),
            publishPostUseCase: getIt<PublishPostUseCase>(),
            uploadMediaUseCase: getIt<UploadMediaUseCase>(),
          ),
        ),
      ),
      GoRoute(
        path: '/posts/:id',
        builder: (context, state) {
          final id = state.pathParameters['id']!;
          return _withShellProviders(
            child: PostEditorScreen(
              postId: id,
              createPostUseCase: getIt<CreatePostUseCase>(),
              updatePostUseCase: getIt<UpdatePostUseCase>(),
              deletePostUseCase: getIt<DeletePostUseCase>(),
              getPostUseCase: getIt<GetPostUseCase>(),
              publishPostUseCase: getIt<PublishPostUseCase>(),
              uploadMediaUseCase: getIt<UploadMediaUseCase>(),
            ),
          );
        },
      ),
      GoRoute(
        path: '/inbox/:id',
        builder: (context, state) {
          final id = state.pathParameters['id']!;
          final customerName =
              state.extra is String ? state.extra as String : null;
          return _withShellProviders(
            child: ConversationThreadScreen(
              conversationId: id,
              customerName: customerName,
            ),
          );
        },
      ),
    ],
  );
}
