import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

Set<String> _messageKeys(String relativePath) {
  final file = File(relativePath);
  expect(file.existsSync(), isTrue, reason: 'missing $relativePath');
  final map = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
  return map.keys.where((k) => !k.startsWith('@')).toSet();
}

void main() {
  test('EN/FR/AR ARB message keys are identical and non-empty', () {
    final en = _messageKeys('lib/l10n/app_en.arb');
    final fr = _messageKeys('lib/l10n/app_fr.arb');
    final ar = _messageKeys('lib/l10n/app_ar.arb');

    expect(en.length, greaterThan(0));
    expect(fr, equals(en), reason: 'FR keys must match EN');
    expect(ar, equals(en), reason: 'AR keys must match EN');

    final frMap =
        jsonDecode(File('lib/l10n/app_fr.arb').readAsStringSync())
            as Map<String, dynamic>;
    final arMap =
        jsonDecode(File('lib/l10n/app_ar.arb').readAsStringSync())
            as Map<String, dynamic>;
    for (final key in en) {
      expect(
        (frMap[key] as String?)?.trim().isNotEmpty,
        isTrue,
        reason: 'FR empty: $key',
      );
      expect(
        (arMap[key] as String?)?.trim().isNotEmpty,
        isTrue,
        reason: 'AR empty: $key',
      );
    }
  });
}
