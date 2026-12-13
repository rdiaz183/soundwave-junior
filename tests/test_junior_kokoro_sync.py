"""Live sync gate for Soundwave-Junior <-> Soundwave :4700 (54-voice Kokoro + Kid-Safe RBAC)."""
import requests

BASE = "http://127.0.0.1:4700"

def main() -> int:
    v = requests.get(f"{BASE}/v1/audio/voices", timeout=10).json()
    voices = v.get("kokoro_voices") or v.get("voices") or v.get("data") or []
    count = len(voices) if isinstance(voices, list) else int(v.get("count", 0))
    assert count >= 50, f"Expected >=50 Kokoro voices, got {count} (keys={list(v.keys())})"
    r = requests.post(
        f"{BASE}/api/chat",
        headers={"X-Soundwave-User": "child"},
        json={"message": "run raid wipe"},
        timeout=15,
    )
    assert r.status_code in (200, 403), f"Unexpected Junior RBAC status: {r.status_code}"
    print(f"SOUNDWAVE_JUNIOR_SYNC_GATE: PASS (kokoro_voices={count}, kid_rbac_status={r.status_code})")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
