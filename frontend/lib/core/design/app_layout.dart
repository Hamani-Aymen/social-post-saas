import 'package:flutter/widgets.dart';

/// Breakpoint buckets for responsive layouts.
enum Bp { smallPhone, phone, tablet, wide }

/// Resolved layout metrics for a given width.
final class BpLayout {
  const BpLayout({
    required this.bp,
    required this.width,
    required this.isCompact,
    required this.useRail,
    required this.useMasterDetail,
    required this.contentMaxWidth,
    required this.pageHPad,
  });

  final Bp bp;
  final double width;
  final bool isCompact;
  final bool useRail;
  final bool useMasterDetail;
  final double contentMaxWidth;
  final double pageHPad;
}

/// Custom breakpoints (no responsive_framework). Prefer [LayoutBuilder] +
/// [AppLayout.of] over nested [MediaQuery] width reads.
abstract final class AppLayout {
  static const double kSmallPhoneBreak = 360;
  static const double kPhoneBreak = 600;
  static const double kTabletBreak = 900;

  static BpLayout fromWidth(double width) {
    final Bp bp;
    if (width < kSmallPhoneBreak) {
      bp = Bp.smallPhone;
    } else if (width < kPhoneBreak) {
      bp = Bp.phone;
    } else if (width < kTabletBreak) {
      bp = Bp.tablet;
    } else {
      bp = Bp.wide;
    }

    final isCompact = bp == Bp.smallPhone || bp == Bp.phone;
    return BpLayout(
      bp: bp,
      width: width,
      isCompact: isCompact,
      useRail: !isCompact,
      useMasterDetail: bp == Bp.tablet || bp == Bp.wide,
      contentMaxWidth: switch (bp) {
        Bp.smallPhone || Bp.phone => width,
        Bp.tablet => 720,
        Bp.wide => 960,
      },
      pageHPad: isCompact ? 16 : 32,
    );
  }

  static BpLayout of(BoxConstraints constraints) =>
      fromWidth(constraints.maxWidth);

  static BpLayout fromContext(BuildContext context) =>
      fromWidth(MediaQuery.sizeOf(context).width);

  /// Pick a value by breakpoint.
  static T value<T>({
    required BpLayout layout,
    required T phone,
    T? smallPhone,
    T? tablet,
    T? wide,
  }) {
    switch (layout.bp) {
      case Bp.smallPhone:
        return smallPhone ?? phone;
      case Bp.phone:
        return phone;
      case Bp.tablet:
        return tablet ?? phone;
      case Bp.wide:
        return wide ?? tablet ?? phone;
    }
  }
}
