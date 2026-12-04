/// Feature flags via `--dart-define`.
///
/// Friend-demo release: `.\tool\build_release.ps1 -IncludeSimulator`
/// Default release: simulator button hidden.
abstract final class AppFlags {
  static const bool simulatorEnabled = bool.fromEnvironment(
    'SIMULATOR_ENABLED',
    defaultValue: false,
  );
}
