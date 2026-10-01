// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get appName => 'دلّالي';

  @override
  String get navPosts => 'المنشورات';

  @override
  String get navInbox => 'الرسائل';

  @override
  String get navAccount => 'الحساب';

  @override
  String get signInTitle => 'تسجيل الدخول';

  @override
  String get emailLabel => 'البريد الإلكتروني';

  @override
  String get passwordLabel => 'كلمة المرور';

  @override
  String get loginButton => 'دخول';

  @override
  String get createAccountButton => 'إنشاء حساب';

  @override
  String get loginTagline => 'انشر وردّ من مكان واحد';

  @override
  String get postsTitle => 'المنشورات';

  @override
  String get postsEmptyTitle => 'لا توجد منشورات';

  @override
  String get postsEmptyHint => 'أنشئ أول منشور لصفحتك على فيسبوك';

  @override
  String get postsNew => 'منشور جديد';

  @override
  String get retry => 'إعادة المحاولة';

  @override
  String get offlineTitle => 'أنت غير متصل';

  @override
  String get offlineHint => 'تحقق من الاتصال ثم أعد المحاولة';

  @override
  String get inboxTitle => 'الرسائل';

  @override
  String get inboxEmptyTitle => 'لا توجد محادثات';

  @override
  String get inboxEmptyHint => 'ستظهر رسائل الزبائن هنا';

  @override
  String get inboxNeedPage => 'اربط صفحة فيسبوك لعرض الرسائل';

  @override
  String get simulateMessage => 'محاكاة رسالة';

  @override
  String get simulateNeedPage => 'اربط صفحة أولاً';

  @override
  String get simulateSuccess => 'تم محاكاة رسالة واردة';

  @override
  String get simulateCustomerName => 'زبون تجريبي';

  @override
  String get simulateMessageBody => 'مرحبا من المحاكي';

  @override
  String get accountTitle => 'الحساب';

  @override
  String get legalSection => 'القانونية';

  @override
  String get privacyPolicy => 'سياسة الخصوصية';

  @override
  String get termsOfService => 'شروط الاستخدام';

  @override
  String get logout => 'خروج';

  @override
  String get facebookPageSection => 'صفحة فيسبوك';

  @override
  String get noPageConnected => 'لا توجد صفحة مربوطة.';

  @override
  String get connectPageButton => 'ربط صفحة فيسبوك';

  @override
  String get connectWithFacebookButton => 'الاتصال عبر فيسبوك';

  @override
  String get facebookOAuthOpenedHint =>
      'أكمل تسجيل الدخول في المتصفح، ثم اضغط «ربط صفحة فيسبوك» لاختيار صفحتك.';

  @override
  String get couldNotOpenBrowser => 'تعذر فتح المتصفح.';

  @override
  String get selectPage => 'اختر صفحة';

  @override
  String get disconnect => 'فك الربط';

  @override
  String get pageDisconnected => 'تم فك ربط الصفحة';

  @override
  String connectedNamed(String name) {
    return 'تم الربط: $name';
  }

  @override
  String get languageSection => 'اللغة';

  @override
  String get themeSection => 'المظهر';

  @override
  String get themeSystem => 'النظام';

  @override
  String get themeLight => 'فاتح';

  @override
  String get themeDark => 'داكن';

  @override
  String get statusDraft => 'مسودة';

  @override
  String get statusScheduled => 'مجدول';

  @override
  String get statusPublished => 'منشور';

  @override
  String get statusFailed => 'فشل';

  @override
  String get conversationFallback => 'محادثة';

  @override
  String get replyHint => 'اكتب رداً';

  @override
  String get send => 'إرسال';

  @override
  String get archive => 'أرشفة';

  @override
  String get threadEmptyTitle => 'لا توجد رسائل';

  @override
  String get threadEmptyHint => 'أرسل أول رسالة';

  @override
  String get editorTitleNew => 'منشور جديد';

  @override
  String get editorTitleEdit => 'تعديل المنشور';

  @override
  String get contentLabel => 'المحتوى';

  @override
  String get saveDraft => 'حفظ';

  @override
  String get publish => 'نشر';

  @override
  String get addPhotos => 'إضافة صور';

  @override
  String get deletePost => 'حذف';

  @override
  String mediaCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count صورة',
      many: '$count صورة',
      few: '$count صور',
      two: 'صورتان',
      one: 'صورة واحدة',
      zero: 'لا صور',
    );
    return '$_temp0';
  }

  @override
  String unreadCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count غير مقروء',
      many: '$count غير مقروء',
      few: '$count غير مقروءة',
      two: 'غير مقروءان',
      one: 'غير مقروء واحد',
      zero: 'لا غير مقروء',
    );
    return '$_temp0';
  }

  @override
  String get loading => 'جارٍ التحميل…';

  @override
  String get errorGeneric => 'حدث خطأ ما';

  @override
  String get videoPublishDisabled => 'نشر الفيديو غير متاح مؤقتًا.';

  @override
  String get videoProcessingTimeout =>
      'انتهت مهلة معالجة الفيديو. أعد المحاولة أو تحقق من فيسبوك.';

  @override
  String get videoTooLarge => 'حجم هذا الفيديو كبير جدًا للرفع.';

  @override
  String get unsupportedVideo => 'استخدم فيديو MP4 أو MOV.';

  @override
  String get videoUploadTimeout => 'انتهت مهلة رفع الفيديو. تحقق من اتصالك.';

  @override
  String get videoPublishFailed => 'فشل نشر الفيديو. أعد المحاولة.';

  @override
  String get mediaXorViolation => 'اختر صورًا أو فيديو واحدًا، وليس كليهما.';

  @override
  String get publishFailedGeneric => 'فشل النشر. أعد المحاولة.';

  @override
  String get liveUpdatesUnavailable =>
      'التحديثات المباشرة غير متاحة. اسحب للتحديث.';

  @override
  String get connectingRealtime => 'جارٍ الاتصال…';

  @override
  String get oauthReconnectCta => 'إعادة ربط فيسبوك';

  @override
  String get oauthSessionRequired => 'سجّل الدخول لإكمال ربط فيسبوك.';

  @override
  String get addVideo => 'إضافة فيديو';

  @override
  String get clearMedia => 'مسح الوسائط';

  @override
  String get clearMediaConfirm =>
      'استبدال الوسائط الحالية؟ لا يمكن الجمع بين الصور والفيديو.';

  @override
  String get connectPageBeforePublish => 'اربط صفحة قبل النشر';

  @override
  String get publishedSuccess => 'تم النشر';
}
