import 'package:flutter/material.dart';

import 'app.dart';
import 'core/utils/logger.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  installErrorHooks();
  await bootstrapApp();
}
