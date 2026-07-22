// ignore_for_file: avoid_print
// Fails if app_*.arb files disagree on message keys (excluding @metadata keys).
import 'dart:convert';
import 'dart:io';

void main() {
  final l10nDir = Directory('lib/l10n');
  if (!l10nDir.existsSync()) {
    stderr.writeln('check_arb_parity: lib/l10n/ not found');
    exit(2);
  }

  final arbFiles = l10nDir
      .listSync()
      .whereType<File>()
      .where((f) => f.path.endsWith('.arb'))
      .toList()
    ..sort((a, b) => a.path.compareTo(b.path));

  if (arbFiles.length < 2) {
    stderr.writeln(
      'check_arb_parity: need at least 2 .arb files, found ${arbFiles.length}',
    );
    exit(2);
  }

  final keysByFile = <String, Set<String>>{};
  for (final file in arbFiles) {
    final name = file.uri.pathSegments.last;
    final map = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    keysByFile[name] = map.keys.where((k) => !k.startsWith('@')).toSet();
  }

  final referenceName = keysByFile.keys.first;
  final reference = keysByFile[referenceName]!;
  var failed = false;

  for (final entry in keysByFile.entries) {
    if (entry.key == referenceName) continue;
    final missing = reference.difference(entry.value);
    final extra = entry.value.difference(reference);
    if (missing.isNotEmpty || extra.isNotEmpty) {
      failed = true;
      stderr.writeln('check_arb_parity: ${entry.key} vs $referenceName');
      if (missing.isNotEmpty) {
        stderr.writeln('  missing: ${missing.toList()..sort()}');
      }
      if (extra.isNotEmpty) {
        stderr.writeln('  extra: ${extra.toList()..sort()}');
      }
    }
  }

  if (failed) {
    exit(1);
  }
  print('check_arb_parity: OK (${keysByFile.length} locales)');
  exit(0);
}
