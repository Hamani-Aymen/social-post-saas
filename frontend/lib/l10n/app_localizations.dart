import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';
import 'app_localizations_en.dart';
import 'app_localizations_fr.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
      : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
    delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
  ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('fr'),
    Locale('ar'),
    Locale('en')
  ];

  /// Display name of the application
  ///
  /// In fr, this message translates to:
  /// **'Dellali'**
  String get appName;

  /// Bottom/rail nav label for posts
  ///
  /// In fr, this message translates to:
  /// **'Publications'**
  String get navPosts;

  /// Bottom/rail nav label for inbox
  ///
  /// In fr, this message translates to:
  /// **'Boîte de réception'**
  String get navInbox;

  /// Bottom/rail nav label for account
  ///
  /// In fr, this message translates to:
  /// **'Compte'**
  String get navAccount;

  /// Login screen title
  ///
  /// In fr, this message translates to:
  /// **'Connexion'**
  String get signInTitle;

  /// Email field label
  ///
  /// In fr, this message translates to:
  /// **'E-mail'**
  String get emailLabel;

  /// Password field label
  ///
  /// In fr, this message translates to:
  /// **'Mot de passe'**
  String get passwordLabel;

  /// Primary login button
  ///
  /// In fr, this message translates to:
  /// **'Se connecter'**
  String get loginButton;

  /// Register button
  ///
  /// In fr, this message translates to:
  /// **'Créer un compte'**
  String get createAccountButton;

  /// Login screen supporting sentence
  ///
  /// In fr, this message translates to:
  /// **'Publiez et répondez depuis un seul endroit'**
  String get loginTagline;

  /// Posts list title
  ///
  /// In fr, this message translates to:
  /// **'Publications'**
  String get postsTitle;

  /// Empty posts title
  ///
  /// In fr, this message translates to:
  /// **'Aucune publication'**
  String get postsEmptyTitle;

  /// Empty posts hint
  ///
  /// In fr, this message translates to:
  /// **'Créez votre première publication pour votre Page Facebook'**
  String get postsEmptyHint;

  /// FAB / create post
  ///
  /// In fr, this message translates to:
  /// **'Nouvelle publication'**
  String get postsNew;

  /// Generic retry button
  ///
  /// In fr, this message translates to:
  /// **'Réessayer'**
  String get retry;

  /// Offline error title
  ///
  /// In fr, this message translates to:
  /// **'Hors ligne'**
  String get offlineTitle;

  /// Offline error hint
  ///
  /// In fr, this message translates to:
  /// **'Vérifiez votre connexion, puis réessayez'**
  String get offlineHint;

  /// Inbox title
  ///
  /// In fr, this message translates to:
  /// **'Boîte de réception'**
  String get inboxTitle;

  /// Empty inbox title
  ///
  /// In fr, this message translates to:
  /// **'Aucune conversation'**
  String get inboxEmptyTitle;

  /// Empty inbox hint
  ///
  /// In fr, this message translates to:
  /// **'Les messages clients apparaîtront ici'**
  String get inboxEmptyHint;

  /// Inbox when no page connected
  ///
  /// In fr, this message translates to:
  /// **'Connectez une Page Facebook pour voir la boîte de réception'**
  String get inboxNeedPage;

  /// Dev/friend-demo simulate button tooltip
  ///
  /// In fr, this message translates to:
  /// **'Simuler un message'**
  String get simulateMessage;

  /// Simulate without page
  ///
  /// In fr, this message translates to:
  /// **'Connectez d\'abord une Page'**
  String get simulateNeedPage;

  /// Simulate success snackbar
  ///
  /// In fr, this message translates to:
  /// **'Message entrant simulé'**
  String get simulateSuccess;

  /// Simulated customer display name
  ///
  /// In fr, this message translates to:
  /// **'Client démo'**
  String get simulateCustomerName;

  /// Simulated inbound message text
  ///
  /// In fr, this message translates to:
  /// **'Bonjour depuis le simulateur'**
  String get simulateMessageBody;

  /// Account screen title
  ///
  /// In fr, this message translates to:
  /// **'Compte'**
  String get accountTitle;

  /// Account legal links section
  ///
  /// In fr, this message translates to:
  /// **'Mentions légales'**
  String get legalSection;

  /// Open Privacy Policy URL
  ///
  /// In fr, this message translates to:
  /// **'Politique de confidentialité'**
  String get privacyPolicy;

  /// Open Terms of Service URL
  ///
  /// In fr, this message translates to:
  /// **'Conditions d’utilisation'**
  String get termsOfService;

  /// Logout action
  ///
  /// In fr, this message translates to:
  /// **'Déconnexion'**
  String get logout;

  /// Connect section heading
  ///
  /// In fr, this message translates to:
  /// **'Page Facebook'**
  String get facebookPageSection;

  /// No page connected copy
  ///
  /// In fr, this message translates to:
  /// **'Aucune Page connectée.'**
  String get noPageConnected;

  /// Connect page CTA
  ///
  /// In fr, this message translates to:
  /// **'Connecter une Page Facebook'**
  String get connectPageButton;

  /// Open Facebook Login in browser
  ///
  /// In fr, this message translates to:
  /// **'Se connecter avec Facebook'**
  String get connectWithFacebookButton;

  /// Hint after opening OAuth browser
  ///
  /// In fr, this message translates to:
  /// **'Terminez la connexion dans le navigateur, puis appuyez sur Connecter une Page Facebook pour choisir votre Page.'**
  String get facebookOAuthOpenedHint;

  /// url_launcher failure
  ///
  /// In fr, this message translates to:
  /// **'Impossible d’ouvrir le navigateur.'**
  String get couldNotOpenBrowser;

  /// Page picker heading
  ///
  /// In fr, this message translates to:
  /// **'Choisir une Page'**
  String get selectPage;

  /// Disconnect page
  ///
  /// In fr, this message translates to:
  /// **'Déconnecter'**
  String get disconnect;

  /// Disconnect success
  ///
  /// In fr, this message translates to:
  /// **'Page déconnectée'**
  String get pageDisconnected;

  /// Connect success with page name
  ///
  /// In fr, this message translates to:
  /// **'Connecté : {name}'**
  String connectedNamed(String name);

  /// Language picker section
  ///
  /// In fr, this message translates to:
  /// **'Langue'**
  String get languageSection;

  /// Theme section
  ///
  /// In fr, this message translates to:
  /// **'Thème'**
  String get themeSection;

  /// Follow system theme
  ///
  /// In fr, this message translates to:
  /// **'Système'**
  String get themeSystem;

  /// Light theme
  ///
  /// In fr, this message translates to:
  /// **'Clair'**
  String get themeLight;

  /// Dark theme
  ///
  /// In fr, this message translates to:
  /// **'Sombre'**
  String get themeDark;

  /// Post status DRAFT
  ///
  /// In fr, this message translates to:
  /// **'Brouillon'**
  String get statusDraft;

  /// Post status SCHEDULED
  ///
  /// In fr, this message translates to:
  /// **'Planifié'**
  String get statusScheduled;

  /// Post status PUBLISHED
  ///
  /// In fr, this message translates to:
  /// **'Publié'**
  String get statusPublished;

  /// Post status FAILED
  ///
  /// In fr, this message translates to:
  /// **'Échec'**
  String get statusFailed;

  /// Thread title fallback
  ///
  /// In fr, this message translates to:
  /// **'Conversation'**
  String get conversationFallback;

  /// Reply field hint
  ///
  /// In fr, this message translates to:
  /// **'Écrire une réponse'**
  String get replyHint;

  /// Send reply
  ///
  /// In fr, this message translates to:
  /// **'Envoyer'**
  String get send;

  /// Archive conversation
  ///
  /// In fr, this message translates to:
  /// **'Archiver'**
  String get archive;

  /// Empty thread
  ///
  /// In fr, this message translates to:
  /// **'Aucun message'**
  String get threadEmptyTitle;

  /// Empty thread hint
  ///
  /// In fr, this message translates to:
  /// **'Envoyez le premier message'**
  String get threadEmptyHint;

  /// New post editor title
  ///
  /// In fr, this message translates to:
  /// **'Nouvelle publication'**
  String get editorTitleNew;

  /// Edit post editor title
  ///
  /// In fr, this message translates to:
  /// **'Modifier la publication'**
  String get editorTitleEdit;

  /// Post content field
  ///
  /// In fr, this message translates to:
  /// **'Contenu'**
  String get contentLabel;

  /// Save post
  ///
  /// In fr, this message translates to:
  /// **'Enregistrer'**
  String get saveDraft;

  /// Publish post
  ///
  /// In fr, this message translates to:
  /// **'Publier'**
  String get publish;

  /// Attach photos
  ///
  /// In fr, this message translates to:
  /// **'Ajouter des photos'**
  String get addPhotos;

  /// Delete post
  ///
  /// In fr, this message translates to:
  /// **'Supprimer'**
  String get deletePost;

  /// Photo count on a post
  ///
  /// In fr, this message translates to:
  /// **'{count, plural, =0{Aucune photo} =1{1 photo} other{{count} photos}}'**
  String mediaCount(int count);

  /// Unread badge accessibility / subtitle
  ///
  /// In fr, this message translates to:
  /// **'{count, plural, =0{Aucun non lu} =1{1 non lu} other{{count} non lus}}'**
  String unreadCount(int count);

  /// Generic loading
  ///
  /// In fr, this message translates to:
  /// **'Chargement…'**
  String get loading;

  /// Generic error title
  ///
  /// In fr, this message translates to:
  /// **'Une erreur est survenue'**
  String get errorGeneric;

  /// No description provided for @videoPublishDisabled.
  ///
  /// In fr, this message translates to:
  /// **'La publication vidéo est temporairement indisponible.'**
  String get videoPublishDisabled;

  /// No description provided for @videoProcessingTimeout.
  ///
  /// In fr, this message translates to:
  /// **'Le traitement vidéo a expiré. Réessayez ou vérifiez Facebook.'**
  String get videoProcessingTimeout;

  /// No description provided for @videoTooLarge.
  ///
  /// In fr, this message translates to:
  /// **'Cette vidéo est trop volumineuse pour l’envoi.'**
  String get videoTooLarge;

  /// No description provided for @unsupportedVideo.
  ///
  /// In fr, this message translates to:
  /// **'Utilisez une vidéo MP4 ou MOV.'**
  String get unsupportedVideo;

  /// No description provided for @videoUploadTimeout.
  ///
  /// In fr, this message translates to:
  /// **'L’envoi de la vidéo a expiré. Vérifiez votre connexion.'**
  String get videoUploadTimeout;

  /// No description provided for @videoPublishFailed.
  ///
  /// In fr, this message translates to:
  /// **'Échec de la publication vidéo. Réessayez.'**
  String get videoPublishFailed;

  /// No description provided for @mediaXorViolation.
  ///
  /// In fr, this message translates to:
  /// **'Choisissez des photos ou une vidéo, pas les deux.'**
  String get mediaXorViolation;

  /// No description provided for @publishFailedGeneric.
  ///
  /// In fr, this message translates to:
  /// **'Échec de la publication. Réessayez.'**
  String get publishFailedGeneric;

  /// No description provided for @liveUpdatesUnavailable.
  ///
  /// In fr, this message translates to:
  /// **'Mises à jour en direct indisponibles. Tirez pour actualiser.'**
  String get liveUpdatesUnavailable;

  /// No description provided for @connectingRealtime.
  ///
  /// In fr, this message translates to:
  /// **'Connexion…'**
  String get connectingRealtime;

  /// No description provided for @oauthReconnectCta.
  ///
  /// In fr, this message translates to:
  /// **'Reconnecter Facebook'**
  String get oauthReconnectCta;

  /// No description provided for @oauthSessionRequired.
  ///
  /// In fr, this message translates to:
  /// **'Connectez-vous pour terminer la liaison Facebook.'**
  String get oauthSessionRequired;

  /// No description provided for @addVideo.
  ///
  /// In fr, this message translates to:
  /// **'Ajouter une vidéo'**
  String get addVideo;

  /// No description provided for @clearMedia.
  ///
  /// In fr, this message translates to:
  /// **'Effacer le média'**
  String get clearMedia;

  /// No description provided for @clearMediaConfirm.
  ///
  /// In fr, this message translates to:
  /// **'Remplacer le média actuel ? Photos et vidéo ne peuvent pas être combinées.'**
  String get clearMediaConfirm;

  /// No description provided for @connectPageBeforePublish.
  ///
  /// In fr, this message translates to:
  /// **'Connectez une Page avant de publier'**
  String get connectPageBeforePublish;

  /// No description provided for @publishedSuccess.
  ///
  /// In fr, this message translates to:
  /// **'Publié'**
  String get publishedSuccess;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['ar', 'en', 'fr'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
    case 'en':
      return AppLocalizationsEn();
    case 'fr':
      return AppLocalizationsFr();
  }

  throw FlutterError(
      'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
      'an issue with the localizations generation tool. Please file an issue '
      'on GitHub with a reproducible sample app and the gen-l10n configuration '
      'that was used.');
}
