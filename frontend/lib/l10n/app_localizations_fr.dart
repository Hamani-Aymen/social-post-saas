// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get appName => 'Dellali';

  @override
  String get navPosts => 'Publications';

  @override
  String get navInbox => 'Boîte de réception';

  @override
  String get navAccount => 'Compte';

  @override
  String get signInTitle => 'Connexion';

  @override
  String get emailLabel => 'E-mail';

  @override
  String get passwordLabel => 'Mot de passe';

  @override
  String get loginButton => 'Se connecter';

  @override
  String get createAccountButton => 'Créer un compte';

  @override
  String get loginTagline => 'Publiez et répondez depuis un seul endroit';

  @override
  String get postsTitle => 'Publications';

  @override
  String get postsEmptyTitle => 'Aucune publication';

  @override
  String get postsEmptyHint =>
      'Créez votre première publication pour votre Page Facebook';

  @override
  String get postsNew => 'Nouvelle publication';

  @override
  String get retry => 'Réessayer';

  @override
  String get offlineTitle => 'Hors ligne';

  @override
  String get offlineHint => 'Vérifiez votre connexion, puis réessayez';

  @override
  String get inboxTitle => 'Boîte de réception';

  @override
  String get inboxEmptyTitle => 'Aucune conversation';

  @override
  String get inboxEmptyHint => 'Les messages clients apparaîtront ici';

  @override
  String get inboxNeedPage =>
      'Connectez une Page Facebook pour voir la boîte de réception';

  @override
  String get simulateMessage => 'Simuler un message';

  @override
  String get simulateNeedPage => 'Connectez d\'abord une Page';

  @override
  String get simulateSuccess => 'Message entrant simulé';

  @override
  String get simulateCustomerName => 'Client démo';

  @override
  String get simulateMessageBody => 'Bonjour depuis le simulateur';

  @override
  String get accountTitle => 'Compte';

  @override
  String get legalSection => 'Mentions légales';

  @override
  String get privacyPolicy => 'Politique de confidentialité';

  @override
  String get termsOfService => 'Conditions d’utilisation';

  @override
  String get logout => 'Déconnexion';

  @override
  String get facebookPageSection => 'Page Facebook';

  @override
  String get noPageConnected => 'Aucune Page connectée.';

  @override
  String get connectPageButton => 'Connecter une Page Facebook';

  @override
  String get connectWithFacebookButton => 'Se connecter avec Facebook';

  @override
  String get facebookOAuthOpenedHint =>
      'Terminez la connexion dans le navigateur, puis appuyez sur Connecter une Page Facebook pour choisir votre Page.';

  @override
  String get couldNotOpenBrowser => 'Impossible d’ouvrir le navigateur.';

  @override
  String get selectPage => 'Choisir une Page';

  @override
  String get disconnect => 'Déconnecter';

  @override
  String get pageDisconnected => 'Page déconnectée';

  @override
  String connectedNamed(String name) {
    return 'Connecté : $name';
  }

  @override
  String get languageSection => 'Langue';

  @override
  String get themeSection => 'Thème';

  @override
  String get themeSystem => 'Système';

  @override
  String get themeLight => 'Clair';

  @override
  String get themeDark => 'Sombre';

  @override
  String get statusDraft => 'Brouillon';

  @override
  String get statusScheduled => 'Planifié';

  @override
  String get statusPublished => 'Publié';

  @override
  String get statusFailed => 'Échec';

  @override
  String get conversationFallback => 'Conversation';

  @override
  String get replyHint => 'Écrire une réponse';

  @override
  String get send => 'Envoyer';

  @override
  String get archive => 'Archiver';

  @override
  String get threadEmptyTitle => 'Aucun message';

  @override
  String get threadEmptyHint => 'Envoyez le premier message';

  @override
  String get editorTitleNew => 'Nouvelle publication';

  @override
  String get editorTitleEdit => 'Modifier la publication';

  @override
  String get contentLabel => 'Contenu';

  @override
  String get saveDraft => 'Enregistrer';

  @override
  String get publish => 'Publier';

  @override
  String get addPhotos => 'Ajouter des photos';

  @override
  String get deletePost => 'Supprimer';

  @override
  String mediaCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count photos',
      one: '1 photo',
      zero: 'Aucune photo',
    );
    return '$_temp0';
  }

  @override
  String unreadCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count non lus',
      one: '1 non lu',
      zero: 'Aucun non lu',
    );
    return '$_temp0';
  }

  @override
  String get loading => 'Chargement…';

  @override
  String get errorGeneric => 'Une erreur est survenue';

  @override
  String get videoPublishDisabled =>
      'La publication vidéo est temporairement indisponible.';

  @override
  String get videoProcessingTimeout =>
      'Le traitement vidéo a expiré. Réessayez ou vérifiez Facebook.';

  @override
  String get videoTooLarge => 'Cette vidéo est trop volumineuse pour l’envoi.';

  @override
  String get unsupportedVideo => 'Utilisez une vidéo MP4 ou MOV.';

  @override
  String get videoUploadTimeout =>
      'L’envoi de la vidéo a expiré. Vérifiez votre connexion.';

  @override
  String get videoPublishFailed => 'Échec de la publication vidéo. Réessayez.';

  @override
  String get mediaXorViolation =>
      'Choisissez des photos ou une vidéo, pas les deux.';

  @override
  String get publishFailedGeneric => 'Échec de la publication. Réessayez.';

  @override
  String get liveUpdatesUnavailable =>
      'Mises à jour en direct indisponibles. Tirez pour actualiser.';

  @override
  String get connectingRealtime => 'Connexion…';

  @override
  String get oauthReconnectCta => 'Reconnecter Facebook';

  @override
  String get oauthSessionRequired =>
      'Connectez-vous pour terminer la liaison Facebook.';

  @override
  String get addVideo => 'Ajouter une vidéo';

  @override
  String get clearMedia => 'Effacer le média';

  @override
  String get clearMediaConfirm =>
      'Remplacer le média actuel ? Photos et vidéo ne peuvent pas être combinées.';

  @override
  String get connectPageBeforePublish => 'Connectez une Page avant de publier';

  @override
  String get publishedSuccess => 'Publié';
}
