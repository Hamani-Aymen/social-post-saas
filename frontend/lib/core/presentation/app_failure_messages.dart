import 'package:dio/dio.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';

import '../errors/app_failure.dart';
import '../networking/api_client.dart';

/// Caller-supplied operation context — never infer video vs photo from URL alone.
enum DioFailureContext {
  /// Unknown / non-media (default).
  generic,

  /// Uploading a video via `/media`.
  videoUpload,

  /// Uploading photo(s) via `/media`.
  photoUpload,

  /// Publishing a known-video post.
  videoPublish,

  /// Publishing a photo (or unknown-media) post.
  photoPublish,
}

/// Exact Nest message substrings / codes pinned so ARB mapping drift fails in CI.
/// Backend sources: create/publish use-cases, `media-storage.service.ts`.
const kBackendMediaXorMessage = 'Cannot mix photos and video on the same post';
const kBackendVideoExceedsPrefix = 'Video exceeds';
const kBackendUnsupportedVideoMessage =
    'File content is not a supported video (MP4 or MOV)';

AppFailure? appFailureFromDio(
  DioException e, {
  DioFailureContext context = DioFailureContext.generic,
}) {
  final data = e.response?.data;
  if (data is Map) {
    final code = data['code'];
    if (code is String) {
      switch (code) {
        case 'VIDEO_PUBLISH_DISABLED':
          return AppFailure.videoPublishDisabled;
        case 'VIDEO_PROCESSING_TIMEOUT':
          return AppFailure.videoProcessingTimeout;
      }
    }
    final message = _messageFromData(data);
    if (message != null) {
      if (message.contains(kBackendMediaXorMessage)) {
        return AppFailure.mediaXorViolation;
      }
      if (message.contains(kBackendVideoExceedsPrefix)) {
        return AppFailure.videoTooLarge;
      }
      if (message.contains(kBackendUnsupportedVideoMessage)) {
        return AppFailure.unsupportedVideo;
      }
    }
  }
  if (e.type == DioExceptionType.sendTimeout ||
      e.type == DioExceptionType.receiveTimeout) {
    switch (context) {
      case DioFailureContext.videoUpload:
        return AppFailure.videoUploadTimeout;
      case DioFailureContext.videoPublish:
        return AppFailure.videoPublishFailed;
      case DioFailureContext.photoUpload:
        return null;
      case DioFailureContext.photoPublish:
        return AppFailure.publishFailedGeneric;
      case DioFailureContext.generic:
        return null;
    }
  }
  if (isOfflineDioError(e)) return null;
  // Preserve unmatched badResponse server messages (messageFromDioError).
  if (e.type == DioExceptionType.badResponse) {
    final dataMap = data is Map ? data : null;
    final message = dataMap != null ? _messageFromData(dataMap) : null;
    if (message != null && message.isNotEmpty) {
      return null;
    }
  }
  switch (context) {
    case DioFailureContext.videoPublish:
      return AppFailure.videoPublishFailed;
    case DioFailureContext.photoPublish:
      return AppFailure.publishFailedGeneric;
    case DioFailureContext.videoUpload:
    case DioFailureContext.photoUpload:
    case DioFailureContext.generic:
      return null;
  }
}

String? _messageFromData(Map<dynamic, dynamic> data) {
  final msg = data['message'];
  if (msg is String) return msg;
  if (msg is List) return msg.join(', ');
  return null;
}

String messageForAppFailure(AppFailure failure, AppLocalizations l10n) {
  switch (failure) {
    case AppFailure.videoPublishDisabled:
      return l10n.videoPublishDisabled;
    case AppFailure.videoProcessingTimeout:
      return l10n.videoProcessingTimeout;
    case AppFailure.videoTooLarge:
      return l10n.videoTooLarge;
    case AppFailure.unsupportedVideo:
      return l10n.unsupportedVideo;
    case AppFailure.videoUploadTimeout:
      return l10n.videoUploadTimeout;
    case AppFailure.videoPublishFailed:
      return l10n.videoPublishFailed;
    case AppFailure.mediaXorViolation:
      return l10n.mediaXorViolation;
    case AppFailure.publishFailedGeneric:
      return l10n.publishFailedGeneric;
  }
}

String userMessageFromDio(
  DioException e,
  AppLocalizations l10n, {
  DioFailureContext context = DioFailureContext.generic,
}) {
  final failure = appFailureFromDio(e, context: context);
  if (failure != null) {
    return messageForAppFailure(failure, l10n);
  }
  return messageFromDioError(e);
}
