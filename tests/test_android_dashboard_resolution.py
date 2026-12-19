import json
import re
import subprocess
from pathlib import Path

import pytest


ROOT = Path(__file__).resolve().parents[1]


def test_apk_workflows_build_only_the_adult_dashboard():
    workflows = (
        ROOT / ".github" / "workflows" / "build-apk.yml",
        ROOT / "ci" / "build-apk.yml",
    )
    for path in workflows:
        source = path.read_text(encoding="utf-8")
        assert not re.search(r"matrix:\s*[\s\S]*?edition:", source)
        assert "cp capacitor.config.adult.json capacitor.config.json" in source
        assert "cp adult-dashboard.html manifest.json sw.js version.json decepticon-logo.png www/" in source
        assert "game-anything-widget.js" not in source
        assert "junior-dashboard.html" not in source
        assert "capacitor.config.kids.json" not in source
        copy = source.index("cp adult-dashboard.html www/index.html")
        sync = source.index("npx cap sync android")
        assert copy < sync
        assert "Soundwave-Adult-Android.apk" in source
        assert "Soundwave-Junior-Android.apk" not in source


@pytest.mark.parametrize("edition", ["adult", "kids"])
@pytest.mark.parametrize(
    "page,saved,relay,storage_error,expected",
    [
        ("https://localhost/index.html", "http://192.168.1.42:4700/", "", False, "http://192.168.1.42:4700"),
        ("https://localhost/index.html", "https://localhost/", "", False, "https://localhost"),
        ("https://localhost/index.html", "", "https://localhost/", False, "https://localhost"),
        ("https://localhost/index.html", "http://soundwave.local:4700", "", False, "http://soundwave.local:4700"),
        ("https://localhost/index.html", "http://[fd00::1]:4700", "", False, "http://[fd00::1]:4700"),
        ("http://192.168.1.10:4700/adult", "http://192.168.1.42:4700", "", False, "http://192.168.1.10:4700"),
        ("http://localhost:4700/adult", "http://192.168.1.42:4700", "", False, "http://localhost:4700"),
        ("https://localhost/index.html", "http://192.168.1.42:4700", "http://192.168.1.7:4700/", False, "http://192.168.1.7:4700"),
        ("https://localhost/index.html", "http://192.168.1.42:4700", "https://tunnel.example.com", False, "http://192.168.1.42:4700"),
        ("https://localhost/index.html", "http://192.168.1.42:4700", "http://user:pass@192.168.1.7:4700", False, "http://192.168.1.42:4700"),
        ("http://192.168.1.10:4700/adult", "http://192.168.1.42:4700", "https://tunnel.example.com", False, "http://192.168.1.10:4700"),
        ("https://localhost/index.html", "", "", False, "https://localhost"),
        ("https://localhost/index.html", "https://example.com", "", False, "https://localhost"),
        ("https://localhost/index.html", "http://user:pass@192.168.1.42:4700", "", False, "https://localhost"),
        ("https://localhost/index.html", "http://192.168.1.42:4700", "", True, "https://localhost"),
        ("file:///app/index.html", "http://192.168.1.42:4700", "", False, "http://192.168.1.42:4700"),
        ("file:///app/index.html", "", "", False, "http://192.168.0.252:4700"),
    ],
)
def test_dashboard_host_resolution(edition, page, saved, relay, storage_error, expected):
    filename = "adult-dashboard.html" if edition == "adult" else "junior-dashboard.html"
    source = (ROOT / filename).read_text(encoding="utf-8")
    start = source.index("  function isHomeHost(host) {")
    end_marker = "  async function connectEngine()" if edition == "adult" else "  const API_ORIGIN ="
    functions = source[start:source.index(end_marker, start)]
    if edition == "adult":
        functions = 'let connectedEngineBase = "";\n' + functions
        if expected == "https://localhost":
            expected = "http://192.168.0.252:4700"
    resolver = "getEngineBase()" if edition == "adult" else "resolveApiOrigin()"

    script = """
const vm = require("node:vm");
const input = JSON.parse(process.argv[1]);
const location = new URL(input.page);
const context = {
  URL,
  location,
  window: { location, SOUNDWAVE_RELAY_URL: input.relay },
  localStorage: { getItem() {
    if (input.storageError) throw new Error("storage unavailable");
    return input.saved;
  } }
};
process.stdout.write(vm.runInNewContext(input.functions + "\\n" + input.resolver, context));
"""
    data = {
        "page": page,
        "saved": saved,
        "relay": relay,
        "storageError": storage_error,
        "functions": functions,
        "resolver": resolver,
    }
    result = subprocess.run(
        ["node", "-e", script, json.dumps(data)],
        check=True,
        capture_output=True,
        text=True,
    )
    assert result.stdout == expected


def test_adult_dashboard_has_no_manual_setup_or_host_saving():
    source = (ROOT / "adult-dashboard.html").read_text(encoding="utf-8")
    for removed in ("tab-setup", "host-input", "openAndroidApp", "saveHost", "<nav"):
        assert removed not in source
