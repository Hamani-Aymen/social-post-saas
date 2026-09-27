// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Dellali';

  @override
  String get navPosts => 'Posts';

  @override
  String get navInbox => 'Inbox';

  @override
  String get navAccount => 'Account';

  @override
  String get signInTitle => 'Sign in';

  @override
  String get emailLabel => 'Email';

  @override
  String get passwordLabel => 'Password';

  @override
  String get loginButton => 'Log in';

  @override
  String get createAccountButton => 'Create account';

  @override
  String get loginTagline => 'Publish and reply from one place';

  @override
  String get postsTitle => 'Posts';

  @override
  String get postsEmptyTitle => 'No posts yet';

  @override
  String get postsEmptyHint => 'Create your first Facebook Page post';

  @override
  String get postsNew => 'New post';

  @override
  String get retry => 'Retry';

  @override
  String get offlineTitle => 'You\'re offline';

  @override
  String get offlineHint => 'Check your connection, then try again';

  @override
  String get inboxTitle => 'Inbox';

  @override
  String get inboxEmptyTitle => 'No conversations yet';

  @override
  String get inboxEmptyHint => 'Customer messages will show up here';

  @override
  String get inboxNeedPage => 'Connect a Facebook Page to view inbox';

  @override
  String get simulateMessage => 'Simulate message';

  @override
  String get simulateNeedPage => 'Connect a Page first';

  @override
  String get simulateSuccess => 'Simulated incoming message';

  @override
  String get simulateCustomerName => 'Demo Customer';

  @override
  String get simulateMessageBody => 'Hello from the simulator';

  @override
  String get accountTitle => 'Account';

  @override
  String get legalSection => 'Legal';

  @override
  String get privacyPolicy => 'Privacy Policy';

  @override
  String get termsOfService => 'Terms of Service';

  @override
  String get logout => 'Log out';

  @override
  String get facebookPageSection => 'Facebook Page';

  @override
  String get noPageConnected => 'No Page connected.';

  @override
  String get connectPageButton => 'Connect Facebook Page';

  @override
  String get connectWithFacebookButton => 'Connect with Facebook';

  @override
  String get facebookOAuthOpenedHint =>
      'Finish login in the browser, then tap Connect Facebook Page to choose your Page.';

  @override
  String get couldNotOpenBrowser => 'Could not open the browser.';

  @override
  String get selectPage => 'Select a Page';

  @override
  String get disconnect => 'Disconnect';

  @override
  String get pageDisconnected => 'Page disconnected';

  @override
  String connectedNamed(String name) {
    return 'Connected: $name';
  }

  @override
  String get languageSection => 'Language';

  @override
  String get themeSection => 'Theme';

  @override
  String get themeSystem => 'System';

  @override
  String get themeLight => 'Light';

  @override
  String get themeDark => 'Dark';

  @override
  String get statusDraft => 'Draft';

  @override
  String get statusScheduled => 'Scheduled';

  @override
  String get statusPublished => 'Published';

  @override
  String get statusFailed => 'Failed';

  @override
  String get conversationFallback => 'Conversation';

  @override
  String get replyHint => 'Write a reply';

  @override
  String get send => 'Send';

  @override
  String get archive => 'Archive';

  @override
  String get threadEmptyTitle => 'No messages';

  @override
  String get threadEmptyHint => 'Send the first message';

  @override
  String get editorTitleNew => 'New post';

  @override
  String get editorTitleEdit => 'Edit post';

  @override
  String get contentLabel => 'Content';

  @override
  String get saveDraft => 'Save';

  @override
  String get publish => 'Publish';

  @override
  String get addPhotos => 'Add photos';

  @override
  String get deletePost => 'Delete';

  @override
  String mediaCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count photos',
      one: '1 photo',
      zero: 'No photos',
    );
    return '$_temp0';
  }

  @override
  String unreadCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count unread',
      one: '1 unread',
      zero: 'No unread',
    );
    return '$_temp0';
  }

  @override
  String get loading => 'Loading…';

  @override
  String get errorGeneric => 'Something went wrong';

  @override
  String get videoPublishDisabled =>
      'Video publishing is temporarily unavailable.';

  @override
  String get videoProcessingTimeout =>
      'Video processing timed out. Try again or check Facebook.';

  @override
  String get videoTooLarge => 'This video is too large to upload.';

  @override
  String get unsupportedVideo => 'Use an MP4 or MOV video.';

  @override
  String get videoUploadTimeout =>
      'Video upload timed out. Check your connection and try again.';

  @override
  String get videoPublishFailed => 'Video publish failed. Try again.';

  @override
  String get mediaXorViolation =>
      'Choose either photos or one video, not both.';

  @override
  String get publishFailedGeneric => 'Publish failed. Try again.';

  @override
  String get liveUpdatesUnavailable =>
      'Live updates unavailable. Pull to refresh.';

  @override
  String get connectingRealtime => 'Connecting…';

  @override
  String get oauthReconnectCta => 'Reconnect Facebook';

  @override
  String get oauthSessionRequired => 'Sign in to finish connecting Facebook.';

  @override
  String get addVideo => 'Add video';

  @override
  String get clearMedia => 'Clear media';

  @override
  String get clearMediaConfirm =>
      'Replace current media? Photos and video cannot be combined.';

  @override
  String get connectPageBeforePublish => 'Connect a Page before publishing';

  @override
  String get publishedSuccess => 'Published';
}
