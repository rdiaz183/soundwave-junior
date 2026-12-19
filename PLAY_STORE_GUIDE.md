# Local Adult Android bundle preparation

Run this after the local Adult account checks, from the repository root:

```powershell
.\build_android_playstore.ps1 -HostDomain "192.168.0.252:4700"
```

`HostDomain` must be a home-PC LAN/private address or a `.local` hostname. The script builds only the Adult (`com.soundwave.adult`, `/adult`) APK/AAB files at version 2.3.0, then restores the checked-in `twa-manifest.json`. Kids Edition Android is built in [rdiaz183/soundwave-kids](https://github.com/rdiaz183/soundwave-kids).

The outputs are `Soundwave-Adult-Android.apk` and `Soundwave-Adult-Android.aab`. Android bundles and `android.keystore` are ignored by Git; do not commit signing keys or credentials.
