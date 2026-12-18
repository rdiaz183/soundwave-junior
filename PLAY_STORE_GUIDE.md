# Local Android bundle preparation

Run this after the local Adult and Kids account checks, from the repository root:

```powershell
.\build_android_playstore.ps1 -HostDomain "192.168.0.252:4700"
```

`HostDomain` must be a home-PC LAN/private address or a `.local` hostname. The script builds separate Adult (`com.soundwave.adult`, `/adult`) and Kids (`com.soundwave.junior`, `/kids`) APK/AAB files at version 2.3.0, then restores the checked-in `twa-manifest.json`.

The outputs are `Soundwave-Adult-Android.apk`, `Soundwave-Adult-Android.aab`, `Soundwave-Junior-Android.apk`, and `Soundwave-Junior-Android.aab`. Android bundles and `android.keystore` are ignored by Git; do not commit signing keys or credentials.
