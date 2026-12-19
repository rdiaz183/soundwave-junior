import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def read_json(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8-sig"))


def test_adult_and_kids_editions_remain_separate():
    versions = read_json("version.json")
    adult = read_json("capacitor.config.adult.json")
    kids = read_json("capacitor.config.kids.json")

    assert adult["appId"] == "com.soundwave.adult"
    assert kids["appId"] == "com.soundwave.junior"
    assert versions["default_kids_safe_mode"] is False
    assert versions["editions"]["adult"]["package_id"] == adult["appId"]
    assert versions["editions"]["adult"]["entry_html"] == "adult-dashboard.html"
    assert versions["editions"]["adult"]["kids_safe_mode"] is False
    assert versions["editions"]["kids"]["package_id"] == kids["appId"]
    assert versions["editions"]["kids"]["entry_html"] == "junior-dashboard.html"
    assert versions["editions"]["kids"]["kids_safe_mode"] is True
    assert (ROOT / "adult-dashboard.html").is_file()
    assert (ROOT / "junior-dashboard.html").is_file()
    assert adult != kids


def test_release_versions_are_consistent():
    version = read_json("version.json")["version"]
    twa = read_json("twa-manifest.json")
    manifest = read_json("manifest.json")
    package = read_json("package.json")
    lock = read_json("package-lock.json")

    assert version == "2.3.0"
    assert twa["appVersionName"] == version
    assert twa["appVersionCode"] == 230
    assert manifest["version"] == version
    assert package["version"] == version
    assert lock["version"] == version
    assert lock["packages"][""]["version"] == version
    assert "v2.3.0" in (ROOT / "sw.js").read_text(encoding="utf-8")


def test_release_workflows_match_and_stage_existing_local_assets():
    workflow = (ROOT / ".github" / "workflows" / "build-apk.yml").read_text(encoding="utf-8")
    ci_workflow = (ROOT / "ci" / "build-apk.yml").read_text(encoding="utf-8")
    assert workflow == ci_workflow
    windows_workflow = (ROOT / ".github" / "workflows" / "build-windows.yml").read_text(encoding="utf-8")

    required_assets = (
        "adult-dashboard.html",
        "manifest.json",
        "sw.js",
        "version.json",
        "decepticon-logo.png",
        "fonts",
        "vendor",
        "vendor/model-viewer.min.js",
        "capacitor.config.adult.json",
    )
    for asset in required_assets:
        assert (ROOT / asset).exists(), f"Missing local release asset: {asset}"
    for filename in required_assets[:6]:
        assert filename in workflow
    assert "game-anything-widget.js" not in workflow
    assert "cp -R fonts/. www/fonts/" in workflow
    assert "cp -R vendor/. www/vendor/" in workflow
    assert "if [ -f model-viewer.min.js ]" in workflow
    assert "cp capacitor.config.adult.json capacitor.config.json" in workflow
    assert "cp adult-dashboard.html www/index.html" in workflow
    assert "android:usesCleartextTraffic" in workflow or "usesCleartextTraffic" in workflow
    assert "RECORD_AUDIO" in workflow
    assert "MODIFY_AUDIO_SETTINGS" in workflow
    assert "Build Soundwave Adult Android APK" in workflow
    assert "Soundwave-Adult-Android.apk" in workflow
    assert "Soundwave-Junior-Android.apk" not in workflow
    assert "capacitor.config.kids.json" not in workflow
    assert "junior-dashboard.html" not in workflow
    assert "Soundwave-Adult-Android.apk" in workflow.split("files: |", 1)[1]
    assert "Soundwave-Junior-Android.apk" not in workflow.split("files: |", 1)[1]
    assert "workflows: [ Build Soundwave Adult Android APK ]" in windows_workflow
    assert "assembleDebug" in workflow
    assert "latest-apk" in workflow
    assert "v2.3.0" in workflow
    for release_workflow in (workflow, windows_workflow):
        assert "group: latest-apk-publication" in release_workflow
        assert "cancel-in-progress: false" in release_workflow
        assert "gh api \"repos/${GH_REPO}/git/ref/heads/main\" --jq .object.sha" in release_workflow
        assert 'if [ "$BUILD_SHA" != "$current_sha" ]; then' in release_workflow
        assert release_workflow.index("Verify build is current main") < release_workflow.index("latest-apk release" if release_workflow == workflow else "Attach installer to existing Android release")


def test_service_worker_never_falls_back_to_cached_route_html():
    source = (ROOT / "sw.js").read_text(encoding="utf-8")
    shell = source.split("const SHELL = [", 1)[1].split("];", 1)[0]
    assert "junior-dashboard.html" not in shell
    assert "game-anything-widget.js" not in shell
    for route in ("/mobile", "/adult", "/kids"):
        assert route in source
    assert "fetch(e.request, { cache: 'no-store' }).catch" in source
    assert "caches.match(e.request)" in source
    route_guard = source.split("freshDocumentPaths", 1)[1].split("e.respondWith(", 1)[1].split("return;", 1)[0]
    assert "caches.match" not in route_guard


def test_kids_studio_is_kid_profile_only_and_offline_guarded():
    source = (ROOT / "junior-dashboard.html").read_text(encoding="utf-8")
    for action in ("comic", "manga", "book", "cartoon"):
        assert f'data-studio-action="{action}"' in source
    assert "const STUDIO_ACTIONS" in source
    assert '"X-Soundwave-Profile": "kid"' in source
    assert '"X-Soundwave-Kids-Safe-Mode": "true"' in source
    assert "function isOfflineMode()" in source
    assert "navigator.onLine === false" in source
    assert "function isHomeHost(host)" in source
    assert "if (!isKidSafeMode())" in source
    assert "playUrl.origin !== API_ORIGIN" in source


def test_adult_dashboard_preserves_brand_and_voice_without_kids_prompts():
    source = (ROOT / "adult-dashboard.html").read_text(encoding="utf-8")
    lowered = source.lower()
    for kids_prompt in ("show homework", "play & practice", "keywords (49)"):
        assert kids_prompt not in lowered
    assert "decepticon-logo.png" in source
    assert 'id="voice-select"' in source
    assert 'id="voice-text"' in source
    assert "function testVoice()" in source


def test_manual_android_bundle_script_only_builds_adult_edition():
    script = (ROOT / "build_android_playstore.ps1").read_text(encoding="utf-8")
    guide = (ROOT / "PLAY_STORE_GUIDE.md").read_text(encoding="utf-8")
    assert 'PackageId = "com.soundwave.adult"' in script
    assert 'Apk = "Soundwave-Adult-Android.apk"' in script
    assert 'Aab = "Soundwave-Adult-Android.aab"' in script
    assert 'PackageId = "com.soundwave.junior"' not in script
    assert "Soundwave-Junior-Android.apk" not in guide
    assert "rdiaz183/soundwave-kids" in guide


def test_edition_dashboards_and_offline_runtime_have_no_embedded_cloud_sdk_or_credential():
    runtime_files = (
        "junior-dashboard.html",
        "adult-dashboard.html",
        "electron-main.js",
        "sw.js",
    )
    cloud_markers = (
        "accounts.google.com",
        "googleapis.com",
        "firebaseio.com",
        "trycloudflare.com",
        "api.openai.com",
        "api.anthropic.com",
    )
    secret_patterns = (
        re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}\b"),
        re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"),
        re.compile(r"\bsk-[A-Za-z0-9]{20,}\b"),
        re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b"),
        re.compile(r"\bBearer\s+[A-Za-z0-9._~-]{20,}\b", re.IGNORECASE),
    )

    for filename in runtime_files:
        source = (ROOT / filename).read_text(encoding="utf-8-sig")
        lowered = source.lower()
        for marker in cloud_markers:
            assert marker not in lowered, f"{filename} contains a cloud service reference: {marker}"
        for pattern in secret_patterns:
            assert not pattern.search(source), f"{filename} contains a credential-like literal"


def test_windows_release_asset_matches_installer_and_download():
    package = read_json("package.json")
    tools = read_json("tools/windows/package.json")
    root_lock = read_json("package-lock.json")
    tools_lock = read_json("tools/windows/package-lock.json")
    workflow = (ROOT / ".github" / "workflows" / "build-windows.yml").read_text(encoding="utf-8")
    script = (ROOT / "scripts" / "build_windows_installer.ps1").read_text(encoding="utf-8")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    asset = "Soundwave-Junior-Windows.exe"

    assert package["build"]["win"]["artifactName"] == "Soundwave-Junior-Windows.${ext}"
    assert package["build"]["win"]["target"] == [{"target": "nsis", "arch": ["x64"]}]
    assert "electron-builder/cli.js --win nsis --x64" in package["scripts"]["build:windows"]
    assert package["build"]["electronVersion"] == tools["devDependencies"]["electron"]
    assert "electron" not in package.get("devDependencies", {})
    assert "node_modules/electron" not in root_lock["packages"]
    assert tools_lock["packages"]["node_modules/electron"]["version"] == package["build"]["electronVersion"]
    assert f"releases/download/latest-apk/{asset}" in readme
    assert "runs-on: windows-latest" in workflow
    assert "path: dist/Soundwave-Junior-Windows.exe" in workflow
    assert f"gh release upload latest-apk release-artifacts/{asset} --clobber" in workflow
    assert "github.event.workflow_run.event == 'push'" in workflow
    assert asset in script
    assert "npm.cmd ci" in script
