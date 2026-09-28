import 'package:intl/intl.dart';

/// D-DIGITS: force Western digits (0–9) for counts/badges in all locales.
final NumberFormat westernCountFormat = NumberFormat('0', 'en');

String formatWesternCount(int value) => westernCountFormat.format(value);
