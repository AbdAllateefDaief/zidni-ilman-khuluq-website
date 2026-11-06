$ErrorActionPreference = "Continue"
$Root = Split-Path $PSScriptRoot -Parent
Set-Location $Root

$SharePort = 4001

function Test-SiteHome {
  param([int]$Port)
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 3
    return ($r.StatusCode -eq 200) -and ($r.Content -match 'id="root"')
  } catch {
    return $false
  }
}

function Stop-ListenersOnPort {
  param([int]$Port)
  $listenLines = netstat -ano | Select-String ":$Port\s" | Select-String "LISTENING"
  foreach ($line in $listenLines) {
    $pidText = ($line.ToString().Trim() -split "\s+")[-1]
    if ($pidText -match "^\d+$" -and [int]$pidText -gt 0) {
      Stop-Process -Id ([int]$pidText) -Force -ErrorAction SilentlyContinue
    }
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
  Write-Host "Downloading cloudflared (one time)..." -ForegroundColor Cyan
  try {
    Invoke-WebRequest -Uri $url -OutFile $local -UseBasicParsing
  } catch {
    Write-Host "Could not download cloudflared. Check internet or install cloudflared globally." -ForegroundColor Red
    exit 1
  }
  return $local
}

function Wait-TunnelUrl {
  param([string]$LogPath, [int]$Seconds = 90)
  $deadline = (Get-Date).AddSeconds($Seconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-Path $LogPath) {
      $found = Select-String -Path $LogPath -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" -AllMatches |
        ForEach-Object { $_.Matches } |
        Select-Object -First 1
      if ($found) { return $found.Value }
    }
    Start-Sleep -Milliseconds 400
  }
  return $null
}

function Ensure-ShareServer {
  param([int]$Port)

  $distIndex = Join-Path $Root "client\dist\index.html"
  if (-not (Test-Path $distIndex)) {
    Write-Host "Building site for preview..." -ForegroundColor Cyan
    & npm run build
    if ($LASTEXITCODE -ne 0) {
      Write-Host "Build failed." -ForegroundColor Red
      exit 1
    }
  }

  if (Test-SiteHome -Port $Port) {
    Write-Host "Share server already running on port $Port" -ForegroundColor Green
    return
  }

  Write-Host "Starting share server on port $Port (keep server window open)." -ForegroundColor Cyan
  Stop-ListenersOnPort -Port $Port
  Start-Sleep -Seconds 1

  $serverCmd = 'title Zidni Share (' + $Port + ') & set NODE_ENV=production& set TRUST_PROXY=1& set PORT=' + $Port + '& npm run start --prefix server'
  Start-Process -FilePath "cmd.exe" -ArgumentList @("/k", $serverCmd) -WorkingDirectory $Root -WindowStyle Normal | Out-Null

  $deadline = (Get-Date).AddSeconds(60)
  while (-not (Test-SiteHome -Port $Port)) {
    if ((Get-Date) -gt $deadline) {
      Write-Host "Timeout: site did not start on http://localhost:$Port" -ForegroundColor Red
      exit 1
    }
    Start-Sleep -Milliseconds 500
  }
}

foreach ($p in @(Get-Process -Name cloudflared -ErrorAction SilentlyContinue)) {
  Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
}

Ensure-ShareServer -Port $SharePort

$cf = Get-CloudflaredPath
$log = Join-Path $Root "tools\cf-tunnel.log"
Remove-Item $log -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "Creating public HTTPS link for port $SharePort ..." -ForegroundColor Cyan

$proc = Start-Process -FilePath $cf -ArgumentList @("tunnel", "--url", "http://127.0.0.1:$SharePort") `
  -RedirectStandardError $log -PassThru -WorkingDirectory $Root

$url = Wait-TunnelUrl -LogPath $log
if (-not $url) {
  Write-Host "Could not get tunnel URL. See tools\cf-tunnel.log" -ForegroundColor Red
  if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
  exit 1
}

$url | Set-Content -Path (Join-Path $Root "tools\LAST-SHARE-URL.txt") -Encoding UTF8

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Send this link to your client:" -ForegroundColor Green
Write-Host "  $url" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Admin: $url/admin/login" -ForegroundColor DarkGray
Write-Host ""
Write-Host "Keep THIS window open while the client uses the site." -ForegroundColor Yellow
Write-Host "Each run creates a NEW link. Closing this window stops sharing." -ForegroundColor Yellow
Write-Host ""

try {
  Wait-Process -Id $proc.Id
} finally {
  if (-not $proc.HasExited) {
    Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
  }
}
