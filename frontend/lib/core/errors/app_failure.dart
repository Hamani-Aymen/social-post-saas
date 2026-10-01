/// Typed client-side failures mapped to ARB (publish and media).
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
