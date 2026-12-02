$ErrorActionPreference = 'SilentlyContinue'

function Write-Status($Level, $Name, $Detail) {
    switch ($Level) {
        'PASS' { Write-Host "[PASS] $Name - $Detail" -ForegroundColor Green }
        'WARN' { Write-Host "[WARN] $Name - $Detail" -ForegroundColor Yellow }
        'FAIL' { Write-Host "[FAIL] $Name - $Detail" -ForegroundColor Red }
    }
}

Write-Host "=== 1. 共用基礎工具 ===" -ForegroundColor Cyan

# Node.js 18+
$nodeCmd = Get-Command node
if ($nodeCmd) {
    $nodeVer = (node -v).Trim()
    $major = [int]($nodeVer -replace '^v(\d+)\..*', '$1')
    if ($major -ge 18) {
        Write-Status 'PASS' 'Node.js' "$nodeVer ($($nodeCmd.Source))"
    } else {
        Write-Status 'FAIL' 'Node.js' "$nodeVer (需要 v18+)"
    }
} else {
    Write-Status 'FAIL' 'Node.js' '未安裝，請至 nodejs.org 安裝 v18+'
}

# npm
$npmCmd = Get-Command npm
if ($npmCmd) {
    Write-Status 'PASS' 'npm' "$((npm -v).Trim())"
} else {
    Write-Status 'FAIL' 'npm' '未安裝'
}

# ffmpeg
$ffmpegCmd = Get-Command ffmpeg
if ($ffmpegCmd) {
    $ffLine = (ffmpeg -version | Select-Object -First 1)
    Write-Status 'PASS' 'ffmpeg' "$ffLine"
} else {
    Write-Status 'FAIL' 'ffmpeg' '未安裝或未加入 PATH（可用 winget install Gyan.FFmpeg）'
}

Write-Host "`n=== 2. Vertex AI TTS 環境 (tts/) ===" -ForegroundColor Cyan

$ttsDir = Join-Path $PSScriptRoot 'tts'
if (Test-Path (Join-Path $ttsDir 'node_modules\@google\genai')) {
    Write-Status 'PASS' 'tts/node_modules' '@google/genai 已安裝'
} else {
    Write-Status 'FAIL' 'tts/node_modules' '尚未安裝，請在 tts/ 執行 npm install'
}

$envPath = Join-Path $ttsDir '.env'
if (Test-Path $envPath) {
    $envLines = Get-Content $envPath -Encoding UTF8
    $proj = ($envLines | Where-Object { $_ -match '^\s*GOOGLE_CLOUD_PROJECT=' } | Select-Object -First 1) -replace '^\s*GOOGLE_CLOUD_PROJECT=', ''
    $cred = ($envLines | Where-Object { $_ -match '^\s*GOOGLE_APPLICATION_CREDENTIALS=' } | Select-Object -First 1) -replace '^\s*GOOGLE_APPLICATION_CREDENTIALS=', ''
    $proj = $proj.Trim().Trim('"').Trim("'")
    $cred = $cred.Trim().Trim('"').Trim("'")

    if ($proj -and $proj -ne 'your-gcp-project-id') {
        Write-Status 'PASS' 'GOOGLE_CLOUD_PROJECT' $proj
    } else {
        Write-Status 'FAIL' 'GOOGLE_CLOUD_PROJECT' '尚未在 tts/.env 填入有效 Project ID'
    }

    if ($cred -and (Test-Path $cred)) {
        Write-Status 'PASS' 'Service Account JSON' "檔案存在 ($cred)"
    } else {
        Write-Status 'FAIL' 'Service Account JSON' "找不到檔案: $cred"
    }
} else {
    Write-Status 'FAIL' 'tts/.env' '尚未建立，請複製 tts/.env.example 為 tts/.env 並填入設定'
}

Write-Host "`n=== 3. 動畫製作環境 (animate Skill) ===" -ForegroundColor Cyan

# Playwright
$pwCheck = npx --no-install playwright --version 2>$null
if (-not $pwCheck) {
    $globalRoot = (npm root -g 2>$null)
    if ($globalRoot -and (Test-Path (Join-Path $globalRoot 'playwright'))) {
        $pwCheck = 'installed globally'
    }
}
if ($pwCheck) {
    Write-Status 'PASS' 'Playwright' "$pwCheck（請確認已執行 npx playwright install chromium）"
} else {
    Write-Status 'WARN' 'Playwright' '尚未偵測到，請執行: npm i -g playwright && npx playwright install chromium'
}

# Python / uv / faster-whisper
$uvCmd = Get-Command uv
if ($uvCmd) {
    Write-Status 'PASS' 'uv' "$((uv --version).Trim())"
} else {
    Write-Status 'WARN' 'uv' '未安裝（選配，建議 winget install astral-sh.uv）'
}

$pyCmd = Get-Command python
$pyReal = $false
if ($pyCmd -and ($pyCmd.Source -notlike '*WindowsApps\python.exe')) {
    $pyVer = (python --version 2>&1)
    if ($LASTEXITCODE -eq 0) {
        $pyReal = $true
        Write-Status 'PASS' 'Python' "$pyVer ($($pyCmd.Source))"
    }
}
if (-not $pyReal) {
    Write-Status 'WARN' 'Python' '未安裝（選配；若要使用 faster-whisper 精準對齊旁白字詞時間軸才需要）'
} else {
    python -c "import faster_whisper" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Status 'PASS' 'faster-whisper' '已安裝'
    } else {
        Write-Status 'WARN' 'faster-whisper' '未安裝（選配，可執行 pip install faster-whisper）'
    }
}

Write-Host "`n檢查完成。" -ForegroundColor Cyan
