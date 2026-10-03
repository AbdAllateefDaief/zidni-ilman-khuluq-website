@echo off
chcp 65001 >nul
cd /d "%~dp0"
title رابط مؤقت للعميل — زدني علمًا وخلقًا

where node >nul 2>&1
if errorlevel 1 (
  echo يجب تثبيت Node.js من https://nodejs.org
  pause
  exit /b 1
)

if not exist "server\node_modules\" (
  echo جاري التثبيت لأول مرة...
  call npm run setup
  if errorlevel 1 exit /b 1
)

if not exist "client\dist\index.html" (
  echo جاري بناء الموقع للعرض ^(مرة واحدة^)...
  call npm run build
  if errorlevel 1 (
    echo فشل البناء.
    pause
    exit /b 1
  )
)

echo.
echo ═══════════════════════════════════════════════════════
echo   رابط مؤقت للعميل — اترك هذه النافذة مفتوحة
echo ═══════════════════════════════════════════════════════
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\share-tunnel.ps1"
if errorlevel 1 (
  echo.
  echo تعذّر فتح النفق. جرّب تشغيل الموقع محلياً ثم أعد المحاولة.
  pause
  exit /b 1
)

pause
