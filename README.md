# Soundwave Junior — Adult Android + Windows

**Soundwave Junior** provides the **Soundwave Adult Edition Android app** and the **Windows desktop app**, connecting to your private Home PC **Soundwave OS** server with zero Desktop Admin controls on client devices.

> **Which repo is which?**
> - **Soundwave Junior (`rdiaz183/soundwave-junior`, Public):** Adult Edition Android (`com.soundwave.adult`) and the Windows desktop app.
> - **Soundwave Kids (`rdiaz183/soundwave-kids`):** Kids Edition Android app and its kid-safe account experience.
> - **Soundwave OS (`rdiaz183/sound-waver`, Private):** Owner-only Home PC central server running your GPUs, 3D Studio backend, local Android APK compiler, and Parent Control Center.

---

## Direct 1-Click Standalone Native Downloads (Zero Browser Redirect)

| Device / OS | Direct Native Installer Download |
|---|---|
| **Adult Edition Android Phone / Tablet (`.apk`)** | **[Download `Soundwave-Adult-Android.apk`](https://github.com/rdiaz183/soundwave-junior/releases/download/latest-apk/Soundwave-Adult-Android.apk)** |
| **Windows 10 / 11 Standalone App (`.exe`)** | **[Download `Soundwave-Junior-Windows.exe`](https://github.com/rdiaz183/soundwave-junior/releases/download/latest-apk/Soundwave-Junior-Windows.exe)** (available after the Windows workflow publishes it) |
| **macOS Standalone App (`.zip`)** | **[Download `Soundwave-Junior-Mac.zip`](https://github.com/rdiaz183/soundwave-junior/releases/latest/download/Soundwave-Junior-Mac.zip)** |
| **Linux / Chromebook Package (`.tar.gz`)** | **[Download `Soundwave-Junior-Linux-Chromebook.tar.gz`](https://github.com/rdiaz183/soundwave-junior/releases/latest/download/Soundwave-Junior-Linux-Chromebook.tar.gz)** |
| **iPhone / iPad (iOS Web App)** | **[Open Soundwave Junior for iOS](https://rdiaz183.github.io/soundwave-junior/)** → Tap **Share → Add to Home Screen** |

Kids Edition Android builds are published from [rdiaz183/soundwave-kids](https://github.com/rdiaz183/soundwave-kids), not this repository.

### Windows desktop

The Windows app requires the Soundwave server running on the same PC at `http://127.0.0.1:4700`. Use the **Dashboard** menu or Ctrl+Shift+A / Ctrl+Shift+K to switch editions. Edition selection does not replace server-side authentication or Kids RBAC.

With Node.js 22.12 or newer installed, build locally in Windows PowerShell with `.\scripts\build_windows_installer.ps1`. The script installs Windows tooling separately from the Android dependencies. The unsigned x64 installer is written to `dist\Soundwave-Junior-Windows.exe`; Windows may display a SmartScreen warning. The Windows workflow attaches that exact filename to the existing `latest-apk` release after the Android release workflow succeeds, or can be run manually on `main` once the release exists.
