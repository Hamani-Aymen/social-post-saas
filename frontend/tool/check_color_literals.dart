// ignore_for_file: avoid_print
// Fails if UI color literals appear outside lib/core/theme/.
// Allowed: Colors.*, Color(0x...), and hex-like 0xFF… only under lib/core/theme/.
import 'dart:io';

final _colorLiteral = RegExp(
  r'''(?<![A-Za-z0-9_])Colors\.[A-Za-z_]|Color\(\s*0x[0-9A-Fa-f]+|0xFF[0-9A-Fa-f]{6}''',
);

void main() {
  final libDir = Directory('lib');
  if (!libDir.existsSync()) {
    stderr.writeln('check_color_literals: lib/ not found (run from frontend/)');
    exit(2);
  }

  final violations = <String>[];
  for (final entity in libDir.listSync(recursive: true)) {
    if (entity is! File || !entity.path.endsWith('.dart')) continue;
    final normalized = entity.path.replaceAll('\\', '/');
    // Allow the entire theme package (app_colors.dart + app_theme.dart).
    if (normalized.contains('lib/core/theme/')) continue;

    final lines = entity.readAsLinesSync();
    for (var i = 0; i < lines.length; i++) {
      final line = lines[i];
      if (line.trimLeft().startsWith('//')) continue;
      if (_colorLiteral.hasMatch(line)) {
        violations.add('$normalized:${i + 1}: $line');
      }
    }
  }

  if (violations.isEmpty) {
    print('check_color_literals: OK');
    exit(0);
  }

  stderr.writeln(
    'check_color_literals: color literals must live only under lib/core/theme/',
  );
  for (final v in violations) {
    stderr.writeln(v);
  }
  exit(1);
}
