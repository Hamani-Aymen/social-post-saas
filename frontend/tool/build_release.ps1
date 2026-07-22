#Requires -Version 5.1
<#
.SYNOPSIS
  Builds the Dellali friend-test release APK.

.PARAMETER IncludeSimulator
  Pass --dart-define=SIMULATOR_ENABLED=true so the inbox simulate button is visible.
  Default: off (plain friend APK without simulator).

.EXAMPLE
  .\tool\build_release.ps1
  .\tool\build_release.ps1 -IncludeSimulator
#>
param(
  [switch]$IncludeSimulator,
  [string]$ApiBaseUrl = "http://10.20.13.9:3000/api/v1"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$defines = @(
  "--dart-define=API_BASE_URL=$ApiBaseUrl"
)

if ($IncludeSimulator) {
  Write-Host "Building with SIMULATOR_ENABLED=true (friend-demo receive loop)"
  $defines += "--dart-define=SIMULATOR_ENABLED=true"
} else {
  Write-Host "Building default release (simulator button hidden)"
}

$args = @("build", "apk", "--release") + $defines
Write-Host "flutter $($args -join ' ')"
& flutter @args
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "APK: build\app\outputs\flutter-apk\app-release.apk"
Write-Host "Note: applicationId is app.dellali.mobile — uninstall any old com.example.* install first."
