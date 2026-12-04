import 'package:flutter/foundation.dart';
import 'package:logger/logger.dart';

/// Global app logger. Prefer structural messages; never log conversation bodies.
final Logger logger = Logger(
  level: kReleaseMode ? Level.warning : Level.debug,
  printer: PrettyPrinter(
    methodCount: 0,
    errorMethodCount: 5,
    lineLength: 80,
    colors: false,
    printEmojis: false,
  ),
);

void installErrorHooks() {
  FlutterError.onError = (details) {
    logger.e(
      'FlutterError',
      error: details.exception,
      stackTrace: details.stack,
    );
    FlutterError.presentError(details);
  };
  PlatformDispatcher.instance.onError = (error, stack) {
    logger.e('Uncaught', error: error, stackTrace: stack);
    return true;
  };
}
