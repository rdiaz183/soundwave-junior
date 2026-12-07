# Soundwave Junior — 1-Click Phone, Tablet & TV Install

## 1-Click Install on Your Phone (Pixel 9 / Android / iPhone / Tablet / Smart TV)

### **[CLICK HERE ON YOUR PHONE TO INSTALL SOUNDWAVE JUNIOR](https://rdiaz183.github.io/soundwave-junior/)**

1. Open **`https://rdiaz183.github.io/soundwave-junior/`** in Chrome (Pixel 9 / Android) or Safari (iPhone).
2. Tap the glowing **INSTALL APP** button (or browser menu -> *Add to Home Screen*).
3. Tap **HOST** inside the app to confirm your home PC Soundwave OS URL (Home Wi-Fi `http://192.168.0.252:4700`, Tailscale IP, or Cloudflare HTTPS Tunnel).
4. If Google Sign-In protection is enabled, sign in with your Google account and tap **Approve** in your desktop **Soundwave OS → `ACCESS`** tab!

---

### Alternative Connection Modes
- **Direct Home Wi-Fi (Instant)**: Open `http://192.168.0.252:4700/mobile` on any device on your home Wi-Fi and tap **INSTALL APP**.
- **Outside the House (5G / Cellular)**: Install free [Tailscale](https://tailscale.com) on your PC and phone, OR call `POST /api/mobile/remote` for an instant HTTPS Cloudflare Quick Tunnel.
- **2-Way SMS Text Message**: Point Twilio, Android MacroDroid/Tasker, or Apple Shortcuts to `POST /api/sms/webhook` (`{"from": "+1...", "body": "..."}`).
- **Google Play Store `.aab` / Pixel 9 `.apk` Builder**: Run `.\build_android_playstore.ps1` (see [PLAY_STORE_GUIDE.md](./PLAY_STORE_GUIDE.md)).

### Auto-Updates
Soundwave Junior automatically checks `GET /mobile/version.json` on your home PC Soundwave OS server and refreshes itself over the air whenever Soundwave updates.
