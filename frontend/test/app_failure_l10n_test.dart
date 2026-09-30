import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/core/errors/app_failure.dart';
import 'package:social_post_saas/core/presentation/app_failure_messages.dart';
import 'package:social_post_saas/l10n/app_localizations_en.dart';

DioException _dio({
  required String path,
  DioExceptionType type = DioExceptionType.badResponse,
  Object? data,
  int? statusCode = 400,
}) {
  final opts = RequestOptions(path: path);
  return DioException(
    requestOptions: opts,
    type: type,
    response: data == null
        ? null
        : Response(
            requestOptions: opts,
            statusCode: statusCode,
            data: data,
          ),
  );
}

void main() {
  final l10n = AppLocalizationsEn();

  test('maps VIDEO_PUBLISH_DISABLED code to ARB', () {
    final failure = appFailureFromDio(
      _dio(
        path: '/posts/x/publish',
        data: {
          'message': 'Video publishing disabled',
          'code': 'VIDEO_PUBLISH_DISABLED',
        },
      ),
    );
    expect(failure, AppFailure.videoPublishDisabled);
    expect(messageForAppFailure(failure!, l10n), l10n.videoPublishDisabled);
  });

  test('maps VIDEO_PROCESSING_TIMEOUT code', () {
    expect(
      appFailureFromDio(
        _dio(
          path: '/posts/x/publish',
          data: {'code': 'VIDEO_PROCESSING_TIMEOUT', 'message': 'timeout'},
        ),
      ),
      AppFailure.videoProcessingTimeout,
    );
  });

  test('maps Nest message literals independently of mapper constants', () {
    // Literals must match Nest throw sites (create/publish use-cases,
    // media-storage.service.ts) — do NOT import kBackend* here or drift is invisible.
    expect(
      appFailureFromDio(
        _dio(
          path: '/posts',
          data: {
            'message': 'Cannot mix photos and video on the same post',
          },
        ),
      ),
      AppFailure.mediaXorViolation,
    );
    expect(
      appFailureFromDio(
        _dio(
          path: '/media',
          data: {'message': 'Video exceeds 26214400 bytes'},
        ),
      ),
      AppFailure.videoTooLarge,
    );
    expect(
      appFailureFromDio(
        _dio(
          path: '/media',
          data: {
            'message':
                'File content is not a supported video (MP4 or MOV)',
          },
        ),
      ),
      AppFailure.unsupportedVideo,
    );
    // Constants must stay aligned with the same Nest literals.
    expect(kBackendMediaXorMessage,
        'Cannot mix photos and video on the same post');
    expect(kBackendVideoExceedsPrefix, 'Video exceeds');
    expect(
      kBackendUnsupportedVideoMessage,
      'File content is not a supported video (MP4 or MOV)',
    );
  });

  test('photo upload timeout on /media is not videoUploadTimeout', () {
    final e = _dio(
      path: '/media',
      type: DioExceptionType.receiveTimeout,
      data: null,
      statusCode: null,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.photoUpload),
      isNull,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.videoUpload),
      AppFailure.videoUploadTimeout,
    );
  });

  test('photo publish timeout on /publish is not videoPublishFailed', () {
    final e = _dio(
      path: '/posts/x/publish',
      type: DioExceptionType.receiveTimeout,
      data: null,
      statusCode: null,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.photoPublish),
      AppFailure.publishFailedGeneric,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.videoPublish),
      AppFailure.videoPublishFailed,
    );
  });

  test('videoPublish non-timeout without body maps to videoPublishFailed', () {
    final e = _dio(
      path: '/posts/x/publish',
      type: DioExceptionType.badResponse,
      data: null,
      statusCode: 500,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.videoPublish),
      AppFailure.videoPublishFailed,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.photoPublish),
      AppFailure.publishFailedGeneric,
    );
  });

  test('unmatched badResponse server message is preserved (null AppFailure)', () {
    final e = _dio(
      path: '/posts/x/publish',
      data: {'message': 'Meta said something specific'},
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.videoPublish),
      isNull,
    );
    expect(
      appFailureFromDio(e, context: DioFailureContext.photoPublish),
      isNull,
    );
  });

  test('URL alone never selects video-specific timeout failures', () {
    final mediaTimeout = _dio(
      path: '/api/v1/media',
      type: DioExceptionType.sendTimeout,
      data: null,
      statusCode: null,
    );
    final publishTimeout = _dio(
      path: '/api/v1/posts/abc/publish',
      type: DioExceptionType.receiveTimeout,
      data: null,
      statusCode: null,
    );
    expect(appFailureFromDio(mediaTimeout), isNull);
    expect(
      appFailureFromDio(publishTimeout),
      isNull,
    );
  });
}
