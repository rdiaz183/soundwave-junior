<#
  Soundwave Junior — Google Play Store (.aab) & Pixel 9 Direct APK Builder (Official Google Bubblewrap TWA)
  Usage:
    .\build_android_playstore.ps1 -HostDomain "your-domain-or-tailscale-host"
  Generates a signed Google Play Store Android App Bundle (.aab) + direct Pixel 9 sideload .apk
  that auto-updates from your home PC Soundwave OS without ever republishing to Play Store!
#>
param(
    [string]$HostDomain = "192.168.0.252:4700"
)
$ErrorActionPreference = "Stop"
Write-Host "=== SOUNDWAVE JUNIOR ANDROID / PLAY STORE BUILDER ===" -ForegroundColor Cyan
if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
    throw "Node.js / npx is required. Install Node.js LTS first."
}
$manifest = Get-Content ".\twa-manifest.json" -Raw | ConvertFrom-Json
$manifest.host = $HostDomain
$manifest | ConvertTo-Json -Depth 5 | Set-Content ".\twa-manifest.json" -Encoding UTF8

Write-Host "Building signed Android App Bundle (.aab) & Pixel 9 APK via Google Bubblewrap TWA..." -ForegroundColor Green
npx --yes @bubblewrap/cli update
npx --yes @bubblewrap/cli build
Write-Host "DONE! Upload app-release-bundle.aab to Google Play Console (Internal Testing / Production) or install app-release-signed.apk directly on your Pixel 9." -ForegroundColor Cyan
