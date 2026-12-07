# Soundwave Junior (Cross-Device Mobile, Tablet, TV & SMS Companion)

Lightweight, auto-updating companion app that connects **any phone (Pixel 9, Android, iPhone), tablet, or Smart TV** directly to your home PC running **Soundwave OS** (`https://github.com/rdiaz183/sound-waver`).

It is the **exact same Soundwave AI** running on your home PC—whenever your home PC is powered on, every connected phone talks to it by **Voice, Text, PWA App, or 2-Way SMS Text Message**, and automatically pulls updates straight from Soundwave OS without reinstalling.

## Connect Any Phone in 10 Seconds

### Option 1 — Home Wi-Fi (Instant Zero-Setup)
1. Make sure Soundwave OS is running on your home PC (bound to `0.0.0.0:4700`).
2. Open Chrome (Pixel 9 / Android) or Safari (iPhone / iPad) and go to:
   `http://<YOUR_PC_LAN_IP>:4700/mobile` (or scan the QR code inside Soundwave OS Settings).
3. Tap **INSTALL APP** (or *Add to Home Screen*) to install the standalone **Soundwave Junior** icon with the Decepticon logo.

### Option 2 — Outside the House on 5G / Cellular (Multiple Family Phones)
- **Private Family VPN (Recommended, Free)**: Install [Tailscale](https://tailscale.com) on your home PC and each phone, then open `http://<PC_TAILSCALE_IP>:4700/mobile`.
- **Instant HTTPS Quick Tunnel**: Run `POST http://127.0.0.1:4700/api/mobile/remote` (with `cloudflared` installed) to get an instant `https://*.trycloudflare.com/mobile?token=...` link + QR code.

### Option 3 — 2-Way SMS Text Message Bridge
Send any SMS text straight to your home PC Soundwave AI via:
- `POST /api/sms/webhook` with JSON `{"from": "+1XXXXXXXXXX", "body": "<your command>"}`
- Works with **Twilio**, **Android Tasker / MacroDroid** (on Pixel 9), or **Apple Shortcuts** SMS automation—Soundwave executes the directive on your home PC and returns the reply to text right back.

## Auto-Update Architecture
Every time Soundwave Junior opens, it checks `GET /mobile/version.json` on your home PC Soundwave OS host and automatically refreshes its cached shell & service worker whenever Soundwave upgrades itself.
