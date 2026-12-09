#!/usr/bin/env bash
# Soundwave OS — Universal 1-Line Portable Installer for macOS, Linux & Chromebook (Crostini)
# Run in Terminal:
#   curl -fsSL https://raw.githubusercontent.com/rdiaz183/soundwave-junior/main/install_from_github.sh | bash
set -euo pipefail

REPO_URL="https://github.com/rdiaz183/sound-waver.git"
INSTALL_DIR="${HOME}/Soundwave"

echo "============================================================"
echo "  SOUNDWAVE OS — UNIVERSAL macOS / LINUX INSTALLER"
echo "============================================================"

OS_NAME="$(uname -s)"
echo "[OS] Detected: ${OS_NAME}"

# 1. Check / install git, python3, and node
need_cmd() { command -v "$1" >/dev/null 2>&1; }

if [[ "${OS_NAME}" == "Darwin" ]]; then
  if ! need_cmd brew; then
    echo "[INFO] Homebrew not found. Install git/python3/node via Homebrew or Xcode CLT if missing."
  else
    need_cmd git     || brew install git
    need_cmd python3 || brew install python@3.12
    need_cmd node    || brew install node
  fi
else
  if need_cmd apt-get; then
    if ! need_cmd git || ! need_cmd python3 || ! need_cmd node; then
      sudo apt-get update -y
      sudo apt-get install -y git python3 python3-pip python3-venv nodejs npm
    fi
  fi
fi

# 2. Clone or update Soundwave OS repository
if [[ -d "${INSTALL_DIR}/.git" ]]; then
  echo "[UPDATE] Updating existing Soundwave OS at ${INSTALL_DIR}..."
  cd "${INSTALL_DIR}"
  git pull --ff-only origin main
else
  echo "[CLONE] Cloning Soundwave OS into ${INSTALL_DIR}..."
  git clone "${REPO_URL}" "${INSTALL_DIR}"
  cd "${INSTALL_DIR}"
fi

# 3. Python virtualenv & dependencies
python3 -m venv "${INSTALL_DIR}/.venv" || true
# shellcheck disable=SC1091
source "${INSTALL_DIR}/.venv/bin/activate"
pip install --upgrade pip -q
if [[ -f "${INSTALL_DIR}/requirements.txt" ]]; then
  pip install -r "${INSTALL_DIR}/requirements.txt" -q || true
fi
pip install -q fastapi uvicorn requests psutil ddgs pillow imageio-ffmpeg numpy scipy qrcode chromadb websockets websocket-client cryptography pydantic python-multipart

# 4. Build React + Vite Command Deck UI
echo "[UI] Building Soundwave OS Command Deck frontend..."
cd "${INSTALL_DIR}/ui"
npm install --silent
npm run build
cd "${INSTALL_DIR}"

# 5. Create local data, sandbox & labs folders
mkdir -p "${INSTALL_DIR}/memory" "${INSTALL_DIR}/vault/captures" "${INSTALL_DIR}/tools/opensource_armory" "${INSTALL_DIR}/sandbox" "${INSTALL_DIR}/labs" "${HOME}/Soundwave_Generated"

# 6. Create macOS .command / Linux .desktop launcher
cat > "${INSTALL_DIR}/launch_soundwave.sh" <<'EOF'
#!/usr/bin/env bash
cd "$(dirname "$0")"
source .venv/bin/activate 2>/dev/null || true
python3 core/server.py &
sleep 3
if command -v open >/dev/null 2>&1; then
  open "http://127.0.0.1:4700"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://127.0.0.1:4700"
fi
wait
EOF
chmod +x "${INSTALL_DIR}/launch_soundwave.sh"

echo ""
echo "[DONE] Soundwave OS installed at ${INSTALL_DIR}!"
echo "Launch anytime with: ${INSTALL_DIR}/launch_soundwave.sh"
echo "Or connect any Windows/Mac/Chromebook/Phone instantly via: https://rdiaz183.github.io/soundwave-junior/"
