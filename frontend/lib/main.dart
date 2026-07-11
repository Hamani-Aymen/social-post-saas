import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import 'core/networking/api_client.dart';
import 'core/storage/token_storage.dart';
import 'features/auth/data/auth_repository.dart';
import 'features/auth/presentation/auth_cubit.dart';
import 'features/posts/data/posts_repository.dart';
import 'app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  final tokenStorage = TokenStorage();
  final dio = createDio(tokenStorage);
  final authRepository = AuthRepository(dio, tokenStorage);
  final postsRepository = PostsRepository(dio);

  runApp(
    MultiRepositoryProvider(
      providers: [
        RepositoryProvider<AuthRepository>.value(value: authRepository),
        RepositoryProvider<PostsRepository>.value(value: postsRepository),
      ],
      child: BlocProvider(
        create: (context) => AuthCubit(authRepository)..checkSession(),
        child: const SocialPostApp(),
      ),
    ),
  );
}
