import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'core/di/service_locator.dart';

class SocialPostApp extends StatelessWidget {
  const SocialPostApp({super.key, required this.router});

  final GoRouter router;

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Social Post SaaS',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      routerConfig: router,
    );
  }
}

Future<void> bootstrapApp() async {
  final router = await setupServiceLocator();
  runApp(SocialPostApp(router: router));
}
