import 'package:flutter/material.dart';

import 'app.dart';
import 'core/config/api_config.dart';
import 'core/utils/logger.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  ApiConfig.ensureReleaseApiBaseIsHttps();
  installErrorHooks();
  await bootstrapApp();
}
