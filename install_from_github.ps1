# Soundwave OS — 1-Line Portable Installer for Any Windows 10/11 PC or Hardware Upgrade
# Run in PowerShell:
#   irm https://raw.githubusercontent.com/rdiaz183/soundwave-junior/main/install_from_github.ps1 | iex
$ErrorActionPreference = "Stop"

$RepoUrl    = "https://github.com/rdiaz183/sound-waver.git"
$InstallDir = Join-Path $HOME "Documents\Soundwave"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  SOUNDWAVE OS — 1-CLICK PORTABLE WINDOWS INSTALLER"        -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Ensure Git, Python 3.12, and Node.js LTS are installed via winget
function Ensure-Tool($CmdName, $WingetId, $Label) {
    if (-not (Get-Command $CmdName -ErrorAction SilentlyContinue)) {
        Write-Host "[INSTALL] Installing $Label via winget..." -ForegroundColor Yellow
        winget install --id $WingetId -e --silent --accept-package-agreements --accept-source-agreements
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
    } else {
        Write-Host "[OK] $Label found." -ForegroundColor Green
    }
}

Ensure-Tool "git"    "Git.Git"                  "Git"
Ensure-Tool "python" "Python.Python.3.12"       "Python 3.12"
Ensure-Tool "node"   "OpenJS.NodeJS.LTS"        "Node.js LTS"

# 2. Clone or update Soundwave OS repository
if (Test-Path (Join-Path $InstallDir ".git")) {
    Write-Host "[UPDATE] Updating existing Soundwave OS at $InstallDir..." -ForegroundColor Cyan
    Set-Location $InstallDir
    git pull --ff-only origin main
} else {
    Write-Host "[CLONE] Cloning Soundwave OS into $InstallDir..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Force -Path (Split-Path $InstallDir -Parent) | Out-Null
    git clone $RepoUrl $InstallDir
    Set-Location $InstallDir
}

# 3. Install Python dependencies (FastAPI, Uvicorn, ddgs, diffusers, Pillow, ffmpeg, Whisper, Piper, PQC)
Write-Host "[DEPS] Installing Python dependencies..." -ForegroundColor Cyan
python -m pip install --upgrade pip -q
if (Test-Path "$InstallDir\requirements.txt") {
    python -m pip install -r "$InstallDir\requirements.txt" -q
}
python -m pip install -q fastapi uvicorn requests psutil ddgs pillow imageio-ffmpeg numpy scipy diffusers transformers huggingface-hub qrcode faster-whisper sounddevice pywebview chromadb websockets websocket-client cryptography pydantic python-multipart

# 4. Build React + Vite Command Deck UI
Write-Host "[UI] Building Soundwave OS Command Deck frontend..." -ForegroundColor Cyan
Set-Location (Join-Path $InstallDir "ui")
npm.cmd install --silent
npm.cmd run build
Set-Location $InstallDir

# 5. Initialize local memory, sandbox & labs folders, run existing bootstrap/models if present, and run Self-Heal
New-Item -ItemType Directory -Force -Path "$InstallDir\memory","$InstallDir\vault\captures","$InstallDir\tools\opensource_armory","$InstallDir\sandbox","$InstallDir\labs","$HOME\Documents\Soundwave_Generated" | Out-Null

# 5b. Compile native Soundwave OS.exe with Decepticon icon if missing
if (-not (Test-Path "$InstallDir\Soundwave OS.exe") -and (Test-Path "$InstallDir\desktop\SoundwaveLauncher.cs")) {
    $csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    if (Test-Path $csc) {
        Write-Host "[EXE] Compiling native Soundwave OS.exe with Decepticon icon..." -ForegroundColor Cyan
        & $csc /nologo /target:winexe /win32icon:"$InstallDir\desktop\decepticon.ico" /out:"$InstallDir\Soundwave OS.exe" "$InstallDir\desktop\SoundwaveLauncher.cs"
    }
}

# 5c. Create Desktop shortcut with Decepticon icon
try {
    $desk = [Environment]::GetFolderPath("Desktop")
    $ws = New-Object -ComObject WScript.Shell
    $sc = $ws.CreateShortcut((Join-Path $desk "Soundwave OS.lnk"))
    $sc.TargetPath = "$InstallDir\Soundwave OS.exe"
    $sc.WorkingDirectory = $InstallDir
    if (Test-Path "$InstallDir\desktop\decepticon.ico") { $sc.IconLocation = "$InstallDir\desktop\decepticon.ico,0" }
    $sc.Save()
} catch {}

if ((Test-Path "$InstallDir\models\download_models.ps1") -and -not (Get-ChildItem "$InstallDir\models\live\*.gguf" -ErrorAction SilentlyContinue)) {
    Write-Host "[MODELS] Provisioning core local AI models on fresh install..." -ForegroundColor Cyan
    try { & "$InstallDir\models\download_models.ps1" } catch { Write-Warning "Optional model script note: $_" }
} else {
    Write-Host "[OK] Local AI models already provisioned." -ForegroundColor Green
}

Write-Host "[HEAL] Running autonomous self-heal & dependency verification..." -ForegroundColor Cyan
python -c "from core import self_healer; print(self_healer.run_self_heal(auto_fix=True)['summary'])"

# 6. Start background daemons & launch Soundwave OS desktop app
if (Test-Path "$InstallDir\daemons\boot_supervisor.ps1") {
    Start-Process powershell.exe -ArgumentList "-NoProfile","-ExecutionPolicy","Bypass","-WindowStyle","Hidden","-File","$InstallDir\daemons\boot_supervisor.ps1"
    Start-Sleep -Seconds 4
}
if (Test-Path "$InstallDir\Soundwave OS.exe") {
    Start-Process "$InstallDir\Soundwave OS.exe"
} else {
    Start-Process pythonw.exe -ArgumentList "$InstallDir\desktop\soundwave_desktop.py"
}

Write-Host ""
Write-Host "[DONE] Soundwave OS is installed and launching at http://127.0.0.1:4700 !" -ForegroundColor Green
