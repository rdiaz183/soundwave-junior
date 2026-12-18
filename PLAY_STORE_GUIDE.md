# Building Soundwave Adult and Kids Android packages locally

The local Capacitor builder produces separate Adult (`com.soundwave.adult`) and Kids (`com.soundwave.junior`) packages from the bundled web assets. Complete and verify the corresponding Adult and child-account flows on local devices before creating a release build.

## Local debug packages

From the repository root, run:

```powershell
.\build_android_playstore.ps1
```

The script writes separate debug `.apk` and `.aab` files for both editions under `dist\android`. Debug bundles are for local testing and cannot be uploaded to Google Play.

## Signed Play Store packages

After live Adult/Kids account testing, set these values in the local PowerShell process environment; keep the keystore and passwords outside the repository:

```powershell
$env:SOUNDWAVE_ANDROID_KEYSTORE = "D:\private\soundwave-upload.jks"
$env:SOUNDWAVE_ANDROID_KEYSTORE_PASSWORD = "<local keystore password>"
$env:SOUNDWAVE_ANDROID_KEY_ALIAS = "<local alias>"
$env:SOUNDWAVE_ANDROID_KEY_PASSWORD = "<local key password>"
.\build_android_playstore.ps1 -BuildType Release -ConfirmChildAccountTests
```

Release APK/AAB files are written separately for Adult and Kids under `dist\android`. The script never writes signing secrets into the repository. It requires local Node.js, Java, Android SDK/Gradle prerequisites, and a locally held signing keystore.
