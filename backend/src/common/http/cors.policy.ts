/**
 * Dev/web verification only. Production must never enable CORS via this gate.
 * Friend-test / LAN Flutter web uses Chrome; mobile APK does not need CORS.
 */
export function shouldEnableCors(appEnv: string | undefined): boolean {
  return appEnv !== 'production';
}
