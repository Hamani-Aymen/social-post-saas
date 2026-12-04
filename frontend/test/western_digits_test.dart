import 'package:flutter_test/flutter_test.dart';
import 'package:intl/intl.dart';
import 'package:social_post_saas/core/utils/western_digits.dart';

void main() {
  String? previousDefaultLocale;

  setUp(() {
    previousDefaultLocale = Intl.defaultLocale;
    Intl.defaultLocale = 'ar';
  });

  tearDown(() {
    Intl.defaultLocale = previousDefaultLocale;
  });

  test('formatWesternCount emits ASCII digits under Arabic default locale', () {
    expect(Intl.defaultLocale, 'ar');
    expect(formatWesternCount(0), '0');
    expect(formatWesternCount(7), '7');
    expect(formatWesternCount(123), '123');
    expect(formatWesternCount(1234), '1234');
  });
}
