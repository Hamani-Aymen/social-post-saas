import 'package:flutter/material.dart';

/// Single source of truth for all color values in the app.
///
/// Widgets must not use [Colors], [Color] hex literals, or this class directly
/// for surfaces — consume [ThemeData.colorScheme] and [AppSemanticColors]
/// via [Theme.of]. Enforced by `tool/check_color_literals.dart`.
abstract final class AppColors {
  // Brand
  static const Color brandPrimary = Color(0xFFB45309); // warm amber / copper
  static const Color brandSecondary = Color(0xFF0F766E); // teal accent
  static const Color brandOnPrimary = Color(0xFFFFFFFF);

  // Light surfaces
  static const Color lightBackground = Color(0xFFFAF7F2);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightSurfaceContainer = Color(0xFFF3EDE4);
  static const Color lightOnBackground = Color(0xFF1C1917);
  static const Color lightOnSurface = Color(0xFF1C1917);
  static const Color lightOnSurfaceVariant = Color(0xFF57534E);
  static const Color lightOutline = Color(0xFFD6D3D1);
  static const Color lightError = Color(0xFFB91C1C);
  static const Color lightOnError = Color(0xFFFFFFFF);

  // Dark surfaces
  static const Color darkBackground = Color(0xFF1C1917);
  static const Color darkSurface = Color(0xFF292524);
  static const Color darkSurfaceContainer = Color(0xFF44403C);
  static const Color darkOnBackground = Color(0xFFFAFAF9);
  static const Color darkOnSurface = Color(0xFFFAFAF9);
  static const Color darkOnSurfaceVariant = Color(0xFFA8A29E);
  static const Color darkOutline = Color(0xFF57534E);
  static const Color darkError = Color(0xFFF87171);
  static const Color darkOnError = Color(0xFF1C1917);

  // Semantic status (AA-checked on light and dark surfaces)
  static const Color statusDraftLight = Color(0xFF78716C);
  static const Color statusDraftDark = Color(0xFFA8A29E);
  static const Color statusScheduledLight = Color(0xFF1D4ED8);
  static const Color statusScheduledDark = Color(0xFF93C5FD);
  static const Color statusPublishedLight = Color(0xFF15803D);
  static const Color statusPublishedDark = Color(0xFF86EFAC);
  static const Color statusFailedLight = Color(0xFFB91C1C);
  static const Color statusFailedDark = Color(0xFFFCA5A5);
  static const Color statusUnreadLight = Color(0xFFB45309);
  static const Color statusUnreadDark = Color(0xFFFBBF24);
  static const Color statusSuccessLight = Color(0xFF15803D);
  static const Color statusSuccessDark = Color(0xFF86EFAC);
  static const Color statusWarningLight = Color(0xFFB45309);
  static const Color statusWarningDark = Color(0xFFFBBF24);
}

/// Semantic colors that flip with brightness via [ThemeExtension].
@immutable
class AppSemanticColors extends ThemeExtension<AppSemanticColors> {
  const AppSemanticColors({
    required this.draft,
    required this.scheduled,
    required this.published,
    required this.failed,
    required this.unread,
    required this.success,
    required this.warning,
  });

  final Color draft;
  final Color scheduled;
  final Color published;
  final Color failed;
  final Color unread;
  final Color success;
  final Color warning;

  static const AppSemanticColors light = AppSemanticColors(
    draft: AppColors.statusDraftLight,
    scheduled: AppColors.statusScheduledLight,
    published: AppColors.statusPublishedLight,
    failed: AppColors.statusFailedLight,
    unread: AppColors.statusUnreadLight,
    success: AppColors.statusSuccessLight,
    warning: AppColors.statusWarningLight,
  );

  static const AppSemanticColors dark = AppSemanticColors(
    draft: AppColors.statusDraftDark,
    scheduled: AppColors.statusScheduledDark,
    published: AppColors.statusPublishedDark,
    failed: AppColors.statusFailedDark,
    unread: AppColors.statusUnreadDark,
    success: AppColors.statusSuccessDark,
    warning: AppColors.statusWarningDark,
  );

  static AppSemanticColors of(BuildContext context) {
    return Theme.of(context).extension<AppSemanticColors>()!;
  }

  @override
  AppSemanticColors copyWith({
    Color? draft,
    Color? scheduled,
    Color? published,
    Color? failed,
    Color? unread,
    Color? success,
    Color? warning,
  }) {
    return AppSemanticColors(
      draft: draft ?? this.draft,
      scheduled: scheduled ?? this.scheduled,
      published: published ?? this.published,
      failed: failed ?? this.failed,
      unread: unread ?? this.unread,
      success: success ?? this.success,
      warning: warning ?? this.warning,
    );
  }

  @override
  AppSemanticColors lerp(ThemeExtension<AppSemanticColors>? other, double t) {
    if (other is! AppSemanticColors) return this;
    return AppSemanticColors(
      draft: Color.lerp(draft, other.draft, t)!,
      scheduled: Color.lerp(scheduled, other.scheduled, t)!,
      published: Color.lerp(published, other.published, t)!,
      failed: Color.lerp(failed, other.failed, t)!,
      unread: Color.lerp(unread, other.unread, t)!,
      success: Color.lerp(success, other.success, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
    );
  }
}
