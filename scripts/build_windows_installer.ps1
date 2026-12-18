$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot

Push-Location $repoRoot
try {
    & npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE" }
    Push-Location (Join-Path $repoRoot 'tools\windows')
    try {
        & npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw "Windows build tool installation failed with exit code $LASTEXITCODE" }
    }
    finally {
        Pop-Location
    }
    & npm.cmd run build:windows
    if ($LASTEXITCODE -ne 0) { throw "Windows installer build failed with exit code $LASTEXITCODE" }
    $installer = Join-Path $repoRoot 'dist\Soundwave-Junior-Windows.exe'
    if (-not (Test-Path -LiteralPath $installer -PathType Leaf)) {
        throw "Expected installer not found: $installer"
    }
    Write-Host "Installer built: $installer"
}
finally {
    Pop-Location
}
