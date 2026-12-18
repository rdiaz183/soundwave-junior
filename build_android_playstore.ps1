<#
  Build separate Soundwave Adult and Kids Android bundles from the home-PC host.
  Run after local child-account testing:
    .\build_android_playstore.ps1 -HostDomain "192.168.0.252:4700"
#>
param(
    [string]$HostDomain = "192.168.0.252:4700"
)

$ErrorActionPreference = "Stop"
$manifestPath = Join-Path $PSScriptRoot "twa-manifest.json"
$versionPath = Join-Path $PSScriptRoot "version.json"
$originalManifestBytes = [System.IO.File]::ReadAllBytes($manifestPath)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Assert-LocalHost {
    param([System.Uri]$Uri)

    $hostName = $Uri.Host.ToLowerInvariant()
    if ($Uri.Scheme -notin @("http", "https") -or $Uri.AbsolutePath -ne "/" -or $Uri.Query -or $Uri.Fragment) {
        throw "HostDomain must be a local HTTP(S) host with an optional port and no path."
    }

    $isLocal = $hostName -eq "localhost" -or $hostName.EndsWith(".localhost") -or $hostName.EndsWith(".local")
    if ($Uri.HostNameType -eq [System.UriHostNameType]::IPv4) {
        $octets = $hostName.Split(".") | ForEach-Object { [int]$_ }
        $isLocal = $octets[0] -eq 10 -or $octets[0] -eq 127 -or
            ($octets[0] -eq 192 -and $octets[1] -eq 168) -or
            ($octets[0] -eq 172 -and $octets[1] -ge 16 -and $octets[1] -le 31) -or
            ($octets[0] -eq 169 -and $octets[1] -eq 254) -or
            ($octets[0] -eq 100 -and $octets[1] -ge 64 -and $octets[1] -le 127)
    }
    if ($Uri.HostNameType -eq [System.UriHostNameType]::IPv6) {
        $isLocal = $Uri.IsLoopback -or $hostName.StartsWith("fc") -or $hostName.StartsWith("fd") -or $hostName.StartsWith("fe80:")
    }
    if (-not $isLocal) {
        throw "HostDomain must resolve to localhost, a private LAN address, or a .local hostname."
    }
}

if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
    throw "Node.js / npx is required. Install Node.js LTS first."
}
if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    throw "Java is required to build Android bundles."
}

$hostValue = $HostDomain.Trim()
if ($hostValue -notmatch "^https?://") {
    $hostValue = "http://" + $hostValue
}
$hostUri = $null
if (-not [System.Uri]::TryCreate($hostValue, [System.UriKind]::Absolute, [ref]$hostUri)) {
    throw "HostDomain is not a valid local host address."
}
Assert-LocalHost -Uri $hostUri

$originalLocation = Get-Location
Push-Location $PSScriptRoot
try {
    $baseManifest = [System.IO.File]::ReadAllText($manifestPath) | ConvertFrom-Json
    $versionInfo = Get-Content $versionPath -Raw | ConvertFrom-Json
    $versionCode = [int]$baseManifest.appVersionCode
    $hostAuthority = $hostUri.Authority
    $logoUrl = $hostUri.GetLeftPart([System.UriPartial]::Authority) + "/decepticon-logo.png"
    $editions = @(
        @{ Name = "Adult"; PackageId = "com.soundwave.adult"; StartUrl = "/adult"; Apk = "Soundwave-Adult-Android.apk"; Aab = "Soundwave-Adult-Android.aab" },
        @{ Name = "Kids"; PackageId = "com.soundwave.junior"; StartUrl = "/kids"; Apk = "Soundwave-Junior-Android.apk"; Aab = "Soundwave-Junior-Android.aab" }
    )

    Write-Host "Building separate Adult and Kids Android APK/AAB bundles for v$($versionInfo.version)." -ForegroundColor Cyan
    foreach ($edition in $editions) {
        $editionManifest = ($baseManifest | ConvertTo-Json -Depth 10) | ConvertFrom-Json
        $editionManifest.packageId = $edition.PackageId
        $editionManifest.name = "Soundwave " + $edition.Name
        $editionManifest.launcherName = "Soundwave"
        $editionManifest.host = $hostAuthority
        $editionManifest.startUrl = $edition.StartUrl
        $editionManifest.appVersionName = [string]$versionInfo.version
        $editionManifest.appVersionCode = $versionCode
        $editionManifest.iconUrl = $logoUrl
        $editionManifest.maskableIconUrl = $logoUrl
        $json = $editionManifest | ConvertTo-Json -Depth 10
        [System.IO.File]::WriteAllText($manifestPath, $json, $utf8NoBom)

        Write-Host "Updating $($edition.Name) Bubblewrap project..." -ForegroundColor Green
        & npx --yes @bubblewrap/cli update
        if ($LASTEXITCODE -ne 0) {
            throw "Bubblewrap update failed for the $($edition.Name) edition (exit $LASTEXITCODE)."
        }

        & npx --yes @bubblewrap/cli build
        if ($LASTEXITCODE -ne 0) {
            throw "Bubblewrap build failed for the $($edition.Name) edition (exit $LASTEXITCODE)."
        }

        $apkSource = Join-Path $PSScriptRoot "app-release-signed.apk"
        $aabSource = Join-Path $PSScriptRoot "app-release-bundle.aab"
        if (-not (Test-Path -LiteralPath $apkSource -PathType Leaf) -or (Get-Item -LiteralPath $apkSource).Length -eq 0) {
            throw "Bubblewrap did not produce a non-empty signed APK for the $($edition.Name) edition."
        }
        if (-not (Test-Path -LiteralPath $aabSource -PathType Leaf) -or (Get-Item -LiteralPath $aabSource).Length -eq 0) {
            throw "Bubblewrap did not produce a non-empty AAB for the $($edition.Name) edition."
        }
        Copy-Item -LiteralPath $apkSource -Destination (Join-Path $PSScriptRoot $edition.Apk) -Force
        Copy-Item -LiteralPath $aabSource -Destination (Join-Path $PSScriptRoot $edition.Aab) -Force
        Write-Host "Created $($edition.Apk) and $($edition.Aab)." -ForegroundColor Green
    }
}
finally {
    [System.IO.File]::WriteAllBytes($manifestPath, $originalManifestBytes)
    Set-Location $originalLocation
    Pop-Location
}
