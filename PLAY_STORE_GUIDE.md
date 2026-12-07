# Publishing Soundwave Junior to Google Play Store (Pixel 9 & Android)

Soundwave Junior uses Google's official **Trusted Web Activity (TWA / Bubblewrap)** architecture so the Play Store Android app stays permanently synced and **auto-updates directly from your home PC Soundwave OS**.

## Step 1 — Instant Install Today on Pixel 9 (Zero Play Store Fee)
1. Open Chrome on your Pixel 9 and visit `http://192.168.0.252:4700/mobile` (on home Wi-Fi) or your Tailscale/Cloudflare tunnel URL (when outside the house).
2. Tap **INSTALL APP** (or Chrome menu -> *Add to Home screen*). It installs as a full-screen standalone Android app with the Soundwave Decepticon icon.

## Step 2 — Package as a Google Play Store `.aab` (or Pixel 9 `.apk`)
1. Point a public HTTPS domain (or Cloudflare Tunnel hostname) to your home PC port `4700`.
2. Run:
   ```powershell
   .\build_android_playstore.ps1 -HostDomain "your-https-host.com"
   ```
3. Upload the generated `app-release-bundle.aab` to [Google Play Console](https://play.google.com/console) (**Internal Testing** for instant private family access on up to 100 phones, or **Production**).
   - Requirements: Google Play Developer account ($25 one-time fee), HTTPS domain with `.well-known/assetlinks.json` (generated automatically by Bubblewrap), privacy policy URL, and app icon (`decepticon-logo.png`).
