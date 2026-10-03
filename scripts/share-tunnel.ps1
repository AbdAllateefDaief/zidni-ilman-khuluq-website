$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
Set-Location $Root

function Test-Health {
  param([int]$Port)
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/api/health" -UseBasicParsing -TimeoutSec 2
    return $r.StatusCode -eq 200
  } catch {
    return $false
  }
}

function Test-SiteHome {
  param([int]$Port)
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 3
    return ($r.StatusCode -eq 200) -and ($r.Content -match 'id="root"')
  } catch {
    return $false
  }
}

function Get-CloudflaredPath {
  $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }

  $local = Join-Path $Root "tools\cloudflared.exe"
  if (Test-Path $local) { return $local }

  $toolsDir = Join-Path $Root "tools"
  New-Item -ItemType Directory -Force -Path $toolsDir | Out-Null
  $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
  Write-Host "جاري تحميل Cloudflare Tunnel (مرة واحدة)..." -ForegroundColor Cyan
  Invoke-WebRequest -Uri $url -OutFile $local -UseBasicParsing
  return $local
}

function Wait-TunnelUrl {
  param([string]$LogPath, [int]$Seconds = 90)
  $deadline = (Get-Date).AddSeconds($Seconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-Path $LogPath) {
      $match = Select-String -Path $LogPath -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" -AllMatches |
        ForEach-Object { $_.Matches } |
        Select-Object -First 1
      if ($match) { return $match.Value }
    }
    Start-Sleep -Milliseconds 400
  }
  return $null
}

function Start-ProductionServer {
  param([int]$SharePort = 4001)

  $distIndex = Join-Path $Root "client\dist\index.html"
  if (-not (Test-Path $distIndex)) {
    Write-Host "جاري بناء الموقع للعرض (مرة واحدة)..." -ForegroundColor Cyan
    & npm run build
    if ($LASTEXITCODE -ne 0) {
      Write-Host "فشل البناء." -ForegroundColor Red
      exit 1
    }
  }

  if (Test-SiteHome -Port $SharePort) {
    Write-Host "نسخة العرض تعمل مسبقاً على المنفذ $SharePort" -ForegroundColor Green
    return $SharePort
  }

  Write-Host "تشغيل نسخة العرض على المنفذ $SharePort (لا تغلق نافذة الخادم)..." -ForegroundColor Cyan
  Start-Process -FilePath "cmd.exe" -ArgumentList @(
    "/k",
    "title Zidni Share ($SharePort) && set NODE_ENV=production&& set PORT=$SharePort&& npm run start --prefix server"
  ) -WorkingDirectory $Root -WindowStyle Normal | Out-Null

  $deadline = (Get-Date).AddSeconds(60)
  while (-not (Test-SiteHome -Port $SharePort)) {
    if ((Get-Date) -gt $deadline) {
      Write-Host "انتهت المهلة: لم يفتح الموقع على http://localhost:$SharePort" -ForegroundColor Red
      exit 1
    }
    Start-Sleep -Milliseconds 500
  }
  return $SharePort
}

Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force

$SharePort = 4001
if (Test-SiteHome -Port 4000) {
  $Port = 4000
  Write-Host "الموقع جاهز للعرض على المنفذ 4000" -ForegroundColor Green
} else {
  $Port = Start-ProductionServer -SharePort $SharePort
}

$cf = Get-CloudflaredPath
$log = Join-Path $Root "tools\cf-tunnel.log"
Remove-Item $log -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "جاري إنشاء رابط HTTPS عام للمنفذ $Port ..." -ForegroundColor Cyan

$proc = Start-Process -FilePath $cf -ArgumentList @("tunnel", "--url", "http://127.0.0.1:$Port") `
  -RedirectStandardError $log -PassThru -WorkingDirectory $Root

$url = Wait-TunnelUrl -LogPath $log
if (-not $url) {
  Write-Host "تعذّر الحصول على الرابط. راجع tools\cf-tunnel.log" -ForegroundColor Red
  if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
  exit 1
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  أرسل هذا الرابط للعميل:" -ForegroundColor Green
Write-Host "  $url" -ForegroundColor White
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "الإدارة: $url/admin/login" -ForegroundColor DarkGray
Write-Host ""
Write-Host "مهم: الرابط يعمل فقط ما دامت هذه النافذة مفتوحة." -ForegroundColor Yellow
Write-Host "لا تغلق نافذة شغّل-الموقع أو الخادم (4000) أثناء العرض." -ForegroundColor Yellow
Write-Host ""

$url | Set-Content -Path (Join-Path $Root "tools\LAST-SHARE-URL.txt") -Encoding UTF8

try {
  Wait-Process -Id $proc.Id
} finally {
  if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
  }
}
