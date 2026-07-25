/// Design spacing, radius, and icon size tokens.
/// Screens must not invent magic padding numbers — use these.
abstract final class AppSpacing {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 16;
  static const double lg = 24;
  static const double xl = 32;
  static const double xxl = 48;

  static const double pageHPadPhone = md;
  static const double pageHPadTablet = xl;
  static const double pageVPad = lg;

  static const double cardPadding = md;
  static const double cardGap = md;
  static const double sectionGap = lg;

  static const double minTapTarget = 48;
}

abstract final class AppRadius {
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double full = 999;
}

abstract final class AppIconSize {
  static const double sm = 16;
  static const double md = 24;
  static const double lg = 32;
  static const double xl = 48;
}
