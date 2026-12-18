<#
  Build separate local Capacitor Android packages for Soundwave Adult and Kids.

  Debug builds:
    .\build_android_playstore.ps1

  Signed Play Store builds (only after live Adult/Kids account testing):
    Set SOUNDWAVE_ANDROID_KEYSTORE, SOUNDWAVE_ANDROID_KEYSTORE_PASSWORD,
        SOUNDWAVE_ANDROID_KEY_ALIAS, and SOUNDWAVE_ANDROID_KEY_PASSWORD
    .\build_android_playstore.ps1 -BuildType Release -ConfirmChildAccountTests
#>
[CmdletBinding()]
param(
    [ValidateSet("Debug", "Release")]
    [string]$BuildType = "Debug",
    [switch]$ConfirmChildAccountTests,
    [string]$OutputDirectory = (Join-Path $PSScriptRoot "dist\android")
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$RepoRoot = $PSScriptRoot
$AndroidNamespace = "http://schemas.android.com/apk/res/android"
$RequiredAssets = @(
    "index.html",
    "adult-dashboard.html",
    "junior-dashboard.html",
    "manifest.json",
    "sw.js",
    "version.json",
    "decepticon-logo.png",
    "game-anything-widget.js"
)

function Invoke-CheckedCommand {
    param(
        [Parameter(Mandatory = $true)][string]$Command,
        [Parameter(Mandatory = $true)][string[]]$Arguments
    )
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Command $($Arguments -join ' ') failed with exit code $LASTEXITCODE"
    }
}

function Update-AndroidManifest {
    param([Parameter(Mandatory = $true)][string]$ManifestPath)

    $document = New-Object System.Xml.XmlDocument
    $document.PreserveWhitespace = $true
    $document.Load($ManifestPath)
    $manifest = $document.DocumentElement
    $application = $manifest.SelectSingleNode("application")
    if ($null -eq $application) {
        throw "Android manifest has no application element: $ManifestPath"
    }
    $application.SetAttribute("usesCleartextTraffic", $AndroidNamespace, "true")

    foreach ($permissionName in @(
        "android.permission.RECORD_AUDIO",
        "android.permission.MODIFY_AUDIO_SETTINGS"
    )) {
        $found = $false
        foreach ($permission in $manifest.SelectNodes("uses-permission")) {
            if ($permission.GetAttribute("name", $AndroidNamespace) -eq $permissionName) {
                $found = $true
                break
            }
        }
        if (-not $found) {
            $permission = $document.CreateElement("uses-permission")
            $permission.SetAttribute("name", $AndroidNamespace, $permissionName)
            $manifest.InsertBefore($permission, $application) | Out-Null
        }
    }
    $document.Save($ManifestPath)
}

function Set-ReleaseSigning {
    param([Parameter(Mandatory = $true)][string]$GradleFile)

    $content = [System.IO.File]::ReadAllText($GradleFile)
    $signingBlock = [regex]::Match($content, '(?m)\bsigningConfigs\s*\{')
    if ($signingBlock.Success) {
        $openBrace = $content.IndexOf("{", $signingBlock.Index)
        $depth = 1
        $closeBrace = -1
        for ($index = $openBrace + 1; $index -lt $content.Length; $index++) {
            if ($content[$index] -eq [char]"{") {
                $depth++
            }
            elseif ($content[$index] -eq [char]"}") {
                $depth--
                if ($depth -eq 0) {
                    $closeBrace = $index
                    break
                }
            }
        }
        if ($closeBrace -lt 0) {
            throw "Could not find the end of signingConfigs in $GradleFile"
        }
        $signingContents = $content.Substring($openBrace + 1, $closeBrace - $openBrace - 1)
        if ($signingContents -notmatch '\brelease\s*\{') {
            $releaseSigning = @'
        release {
            storeFile file(System.getenv('SOUNDWAVE_ANDROID_KEYSTORE'))
            storePassword System.getenv('SOUNDWAVE_ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('SOUNDWAVE_ANDROID_KEY_ALIAS')
            keyPassword System.getenv('SOUNDWAVE_ANDROID_KEY_PASSWORD')
        }
'@
            $content = $content.Insert($closeBrace, "`r`n$releaseSigning`r`n    ")
        }
    }
    else {
        $androidBlock = [regex]::Match($content, '(?m)^android\s*\{')
        if (-not $androidBlock.Success) {
            throw "Could not find the Android Gradle configuration in $GradleFile"
        }
        $releaseSigningConfig = @'
    signingConfigs {
        release {
            storeFile file(System.getenv('SOUNDWAVE_ANDROID_KEYSTORE'))
            storePassword System.getenv('SOUNDWAVE_ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('SOUNDWAVE_ANDROID_KEY_ALIAS')
            keyPassword System.getenv('SOUNDWAVE_ANDROID_KEY_PASSWORD')
        }
    }
'@
        $content = $content.Insert($androidBlock.Index + $androidBlock.Length, "`r`n$releaseSigningConfig")
    }

    $releaseBlock = [regex]::Match($content, '(?s)buildTypes\s*\{\s*release\s*\{')
    if (-not $releaseBlock.Success) {
        throw "Could not find the release build type in $GradleFile"
    }
    $releaseStart = $releaseBlock.Index + $releaseBlock.Length
    $releaseBody = $content.Substring($releaseStart)
    if ($releaseBody -notmatch '^\s*signingConfig\s+signingConfigs\.release') {
        $content = $content.Insert($releaseStart, "`r`n            signingConfig signingConfigs.release")
    }
    $utf8NoBom = New-Object System.Text.UTF8Encoding -ArgumentList $false
    [System.IO.File]::WriteAllText($GradleFile, $content, $utf8NoBom)
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue) -or
    -not (Get-Command npx -ErrorAction SilentlyContinue)) {
    throw "Node.js with npm and npx is required."
}

if ($BuildType -eq "Release") {
    if (-not $ConfirmChildAccountTests) {
        throw "Run live Adult and Kids account checks first, then pass -ConfirmChildAccountTests."
    }
    $requiredSigningVariables = @(
        "SOUNDWAVE_ANDROID_KEYSTORE",
        "SOUNDWAVE_ANDROID_KEYSTORE_PASSWORD",
        "SOUNDWAVE_ANDROID_KEY_ALIAS",
        "SOUNDWAVE_ANDROID_KEY_PASSWORD"
    )
    foreach ($variableName in $requiredSigningVariables) {
        if ([string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($variableName))) {
            throw "Set $variableName in the local process environment for signed release builds."
        }
    }
    if (-not (Test-Path -LiteralPath $env:SOUNDWAVE_ANDROID_KEYSTORE -PathType Leaf)) {
        throw "The local Android keystore path does not exist."
    }
    $env:SOUNDWAVE_ANDROID_KEYSTORE = (Resolve-Path -LiteralPath $env:SOUNDWAVE_ANDROID_KEYSTORE).Path
}

$resolvedOutput = [System.IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Path $resolvedOutput -Force | Out-Null
$buildStamp = Get-Date -Format "yyyyMMdd-HHmmss"
$editions = @(
    @{ Name = "Adult"; Config = "capacitor.config.adult.json" },
    @{ Name = "Kids"; Config = "capacitor.config.kids.json" }
)

foreach ($edition in $editions) {
    $workRoot = Join-Path $resolvedOutput ("work-" + $edition.Name.ToLowerInvariant() + "-" + $buildStamp)
    $www = Join-Path $workRoot "www"
    New-Item -ItemType Directory -Path $www -Force | Out-Null

    foreach ($asset in $RequiredAssets) {
        $source = Join-Path $RepoRoot $asset
        if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
            throw "Required local asset is missing: $source"
        }
        Copy-Item -LiteralPath $source -Destination $www
    }
    foreach ($directory in @("fonts", "vendor")) {
        $source = Join-Path $RepoRoot $directory
        if (-not (Test-Path -LiteralPath $source -PathType Container)) {
            throw "Required local asset directory is missing: $source"
        }
        Copy-Item -LiteralPath $source -Destination $www -Recurse
    }
    $rootModelViewer = Join-Path $RepoRoot "model-viewer.min.js"
    if (Test-Path -LiteralPath $rootModelViewer -PathType Leaf) {
        Copy-Item -LiteralPath $rootModelViewer -Destination $www
    }
    Copy-Item -LiteralPath (Join-Path $RepoRoot "package.json") -Destination $workRoot
    Copy-Item -LiteralPath (Join-Path $RepoRoot "package-lock.json") -Destination $workRoot
    Copy-Item -LiteralPath (Join-Path $RepoRoot $edition.Config) -Destination (Join-Path $workRoot "capacitor.config.json")

    Push-Location $workRoot
    try {
        Write-Host "Preparing separate Soundwave $($edition.Name) Android project..." -ForegroundColor Cyan
        Invoke-CheckedCommand -Command "npm" -Arguments @("ci", "--no-audit", "--no-fund")
        Invoke-CheckedCommand -Command "npx" -Arguments @("cap", "add", "android")
        Invoke-CheckedCommand -Command "npx" -Arguments @("cap", "sync", "android")

        $manifestPath = Join-Path $workRoot "android\app\src\main\AndroidManifest.xml"
        Update-AndroidManifest -ManifestPath $manifestPath

        $resourceRoot = Join-Path $workRoot "android\app\src\main\res"
        foreach ($density in @("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi")) {
            $iconDirectory = Join-Path $resourceRoot ("mipmap-" + $density)
            New-Item -ItemType Directory -Path $iconDirectory -Force | Out-Null
            foreach ($iconName in @("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png")) {
                Copy-Item -LiteralPath (Join-Path $RepoRoot "decepticon-logo.png") -Destination (Join-Path $iconDirectory $iconName) -Force
            }
        }

        $gradleCommand = Join-Path $workRoot "android\gradlew.bat"
        if ($BuildType -eq "Release") {
            Set-ReleaseSigning -GradleFile (Join-Path $workRoot "android\app\build.gradle")
            Invoke-CheckedCommand -Command $gradleCommand -Arguments @("assembleRelease", "bundleRelease")
            $apkSource = Join-Path $workRoot "android\app\build\outputs\apk\release\app-release.apk"
            $aabSource = Join-Path $workRoot "android\app\build\outputs\bundle\release\app-release.aab"
            $nameSuffix = ""
        }
        else {
            Invoke-CheckedCommand -Command $gradleCommand -Arguments @("assembleDebug", "bundleDebug")
            $apkSource = Join-Path $workRoot "android\app\build\outputs\apk\debug\app-debug.apk"
            $aabSource = Join-Path $workRoot "android\app\build\outputs\bundle\debug\app-debug.aab"
            $nameSuffix = "-debug"
        }

        foreach ($output in @(
            @{ Source = $apkSource; Extension = "apk" },
            @{ Source = $aabSource; Extension = "aab" }
        )) {
            if (-not (Test-Path -LiteralPath $output.Source -PathType Leaf)) {
                throw "Expected Android build output was not created: $($output.Source)"
            }
            $destination = Join-Path $resolvedOutput ("Soundwave-" + $edition.Name + "-Android" + $nameSuffix + "." + $output.Extension)
            Copy-Item -LiteralPath $output.Source -Destination $destination -Force
            Write-Host "Created $destination" -ForegroundColor Green
        }
    }
    finally {
        Pop-Location
    }
}

if ($BuildType -eq "Debug") {
    Write-Host "Debug APK/AAB files are for local testing; Play Store uploads require a signed Release build." -ForegroundColor Yellow
}
