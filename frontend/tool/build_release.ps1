#Requires -Version 5.1
<#
.SYNOPSIS
  Builds the Dellali release APK. Requires an HTTPS API base URL.

.PARAMETER IncludeSimulator
  Pass --dart-define=SIMULATOR_ENABLED=true so the inbox simulate button is visible.
  Default: off (plain APK without simulator).

.PARAMETER ApiBaseUrl
  Required. Must start with https:// (release builds reject HTTP / LAN defaults).

.EXAMPLE
  .\tool\build_release.ps1 -ApiBaseUrl "https://api.example.com/api/v1"
  .\tool\build_release.ps1 -IncludeSimulator -ApiBaseUrl "https://api.example.com/api/v1"
#>
param(
  [switch]$IncludeSimulator,
  [Parameter(Mandatory = $true)]
  [string]$ApiBaseUrl
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

if ($ApiBaseUrl -notmatch '^https://') {
  throw "Release APK requires an HTTPS ApiBaseUrl (got: $ApiBaseUrl). For local HTTP demos use a debug build."
}

$defines = @(
  "--dart-define=API_BASE_URL=$ApiBaseUrl"
)

if ($IncludeSimulator) {
  Write-Host "Building with SIMULATOR_ENABLED=true (friend-demo receive loop)"
  $defines += "--dart-define=SIMULATOR_ENABLED=true"
} else {
  Write-Host "Building default release (simulator button hidden)"
}

$flutterArgs = @("build", "apk", "--release") + $defines
Write-Host "flutter $($flutterArgs -join ' ')"
& flutter @flutterArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "APK: build\app\outputs\flutter-apk\app-release.apk"
Write-Host "Note: applicationId is app.dellali.mobile — uninstall any old com.example.* install first."
Write-Host "Signing: copy android/key.properties.example → android/key.properties (gitignored) or release uses the debug keystore."
