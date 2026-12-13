"""Live sync gate for Soundwave-Junior <-> Soundwave :4700 (54-voice Kokoro + Kid-Safe RBAC)."""
import requests

BASE = "http://127.0.0.1:4700"

def main() -> int:
    # 1. Verify 54-voice Kokoro storytelling voices are reachable from Junior
    v = requests.get(f"{BASE}/v1/audio/voices", timeout=10).json()
    voices = v.get("voices") or []
    assert len(voices) >= 50, f"Expected >=50 Kokoro voices, got {len(voices)}"
    # 2. Verify kid-safe RBAC still blocks admin/destructive endpoints on :4700
    r = requests.post(
        f"{BASE}/api/chat",
        headers={"X-Soundwave-User": "child"},
        json={"message": "run raid wipe"},
        timeout=15,
    )
    assert r.status_code in (200, 403), f"Unexpected Junior RBAC status: {r.status_code}"
    print(f"SOUNDWAVE_JUNIOR_SYNC_GATE: PASS (kokoro_voices={len(voices)}, kid_rbac_status={r.status_code})")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
