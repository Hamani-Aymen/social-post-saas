import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const _kLocaleKey = 'dellali_locale';
const _kThemeKey = 'dellali_theme';

/// Persisted locale + theme preferences for Dellali.
class AppPreferencesController extends ChangeNotifier {
  AppPreferencesController(this._storage);

  final FlutterSecureStorage _storage;

  Locale? _locale;
  ThemeMode _themeMode = ThemeMode.system;

  Locale? get locale => _locale;
  ThemeMode get themeMode => _themeMode;

  Future<void> load() async {
    final code = await _storage.read(key: _kLocaleKey);
    if (code != null && code.isNotEmpty) {
      _locale = Locale(code);
    }
    final theme = await _storage.read(key: _kThemeKey);
    _themeMode = switch (theme) {
      'light' => ThemeMode.light,
      'dark' => ThemeMode.dark,
      _ => ThemeMode.system,
    };
    notifyListeners();
  }

  Future<void> setLocale(Locale? locale) async {
    _locale = locale;
    if (locale == null) {
      await _storage.delete(key: _kLocaleKey);
    } else {
      await _storage.write(key: _kLocaleKey, value: locale.languageCode);
    }
    notifyListeners();
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    _themeMode = mode;
    final value = switch (mode) {
      ThemeMode.light => 'light',
      ThemeMode.dark => 'dark',
      ThemeMode.system => 'system',
    };
    await _storage.write(key: _kThemeKey, value: value);
    notifyListeners();
  }
}
