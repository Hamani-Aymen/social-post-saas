/// Typed client-side failures mapped to ARB (publish, media, OAuth).
enum AppFailure {
  videoPublishDisabled,
  videoProcessingTimeout,
  videoTooLarge,
  unsupportedVideo,
  videoUploadTimeout,
  videoPublishFailed,
  mediaXorViolation,
  publishFailedGeneric,
}
