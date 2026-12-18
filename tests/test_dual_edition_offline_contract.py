import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_json(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def test_adult_and_kids_remain_separate_applications():
    versions = load_json("version.json")
    adult = load_json("capacitor.config.adult.json")
    kids = load_json("capacitor.config.kids.json")
    twa = load_json("twa-manifest.json")

    assert versions["default_kids_safe_mode"] is False
    assert versions["editions"]["adult"]["package_id"] == adult["appId"] == "com.soundwave.adult"
    assert versions["editions"]["kids"]["package_id"] == kids["appId"] == "com.soundwave.junior"
    assert versions["editions"]["kids"]["kids_safe_mode"] is True
    assert adult["appId"] != kids["appId"]
    assert twa["packageId"] == kids["appId"]
    assert (ROOT / "adult-dashboard.html").is_file()
    assert (ROOT / "junior-dashboard.html").is_file()

    junior = (ROOT / "junior-dashboard.html").read_text(encoding="utf-8")
    adult_html = (ROOT / "adult-dashboard.html").read_text(encoding="utf-8")
    for action_id in (
        "btn-create-comic",
        "btn-create-manga",
        "btn-create-book",
        "btn-create-cartoon",
        "btn-create-world",
        "btn-create-sound",
        "btn-vibe-game",
        "btn-voice-hi",
    ):
        assert f'id="{action_id}"' in junior
    assert "function isKidSafeSession()" in junior
    assert "function isOfflineMode()" in junior
    assert "isKidSafeSession" not in adult_html


def test_required_android_assets_exist_and_are_staged():
    required_files = (
        "index.html",
        "adult-dashboard.html",
        "junior-dashboard.html",
        "manifest.json",
        "sw.js",
        "version.json",
        "decepticon-logo.png",
        "game-anything-widget.js",
        "vendor/model-viewer.min.js",
    )
    for relative_path in required_files:
        assert (ROOT / relative_path).is_file(), relative_path
    assert any((ROOT / "fonts").iterdir())
    assert any((ROOT / "vendor").iterdir())

    for dashboard in ("adult-dashboard.html", "junior-dashboard.html"):
        html = (ROOT / dashboard).read_text(encoding="utf-8")
        for source in re.findall(r'\bsrc=["\']([^"\']+)["\']', html):
            if not source.startswith(("http://", "https://", "data:")):
                assert (ROOT / source.split("?", 1)[0].split("#", 1)[0]).is_file(), (dashboard, source)

    workflow = (ROOT / ".github" / "workflows" / "build-apk.yml").read_bytes()
    assert workflow == (ROOT / "ci" / "build-apk.yml").read_bytes()
    yaml = workflow.decode("utf-8")
    for asset in required_files[:-1]:
        assert asset in yaml
    assert "cp -R fonts vendor www/" in yaml
    assert "if [ -f model-viewer.min.js ]" in yaml
    assert "android.permission.RECORD_AUDIO" in yaml
    assert "android.permission.MODIFY_AUDIO_SETTINGS" in yaml
    assert 'usesCleartextTraffic", "true"' in yaml
    assert "./gradlew assembleDebug" in yaml
    assert "Soundwave-Junior-Android.apk" in yaml
    assert "tag_name: latest-apk" in yaml
    assert "v2.3.0" in yaml


def test_version_and_live_route_cache_contract():
    version = load_json("version.json")
    manifest = load_json("manifest.json")
    twa = load_json("twa-manifest.json")
    service_worker = (ROOT / "sw.js").read_text(encoding="utf-8")

    assert version["version"] == manifest["version"] == twa["appVersionName"] == "2.3.0"
    assert version["appVersionCode"] == twa["appVersionCode"] == 230
    assert "soundwave-junior-v2.3.0" in service_worker
    for route in ("/mobile", "/adult", "/kids"):
        assert f"'{route}'" in service_worker
    assert "LIVE_DOCUMENT_PATHS.has(requestUrl.pathname)" in service_worker
    assert "res.ok && !isLiveDocument" in service_worker
    assert "isLiveDocument ? Response.error() : caches.match(e.request)" in service_worker
    assert (ROOT / manifest["icons"][0]["src"]).is_file()


def test_runtime_has_no_cloud_service_or_credential_literals():
    runtime_files = (
        "adult-dashboard.html",
        "junior-dashboard.html",
        "electron-main.js",
        "sw.js",
        "manifest.json",
        "twa-manifest.json",
    )
    source = "\n".join((ROOT / name).read_text(encoding="utf-8") for name in runtime_files).lower()
    for forbidden in (
        "api.openai.com",
        "api.anthropic.com",
        "googleapis.com",
        "firebaseio.com",
        "segment.com",
        "mixpanel.com",
        "sentry.io",
        "adsbygoogle",
        "raw.githubusercontent.com",
    ):
        assert forbidden not in source, forbidden

    credential_literal = re.compile(
        r"""(?i)\b(?:api[_-]?key|client[_-]?secret|access[_-]?token)\b\s*[:=]\s*['"][A-Za-z0-9_./+=-]{16,}['"]"""
    )
    assert credential_literal.search(source) is None
    for pattern in (".env", "*.jks", "*.keystore"):
        assert not list(ROOT.glob(pattern)), pattern
