@echo off
chcp 65001 >nul 2>&1
cd /d "%~dp0"
title Zidni share link

where node >nul 2>&1
if errorlevel 1 (
  echo يلزم تثبيت Node.js من https://nodejs.org
  pause
  exit /b 1
)

if not exist "server\node_modules\" (
  echo اول تشغيل - جاري التثبيت...
  call npm run setup
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

if not exist "client\dist\index.html" (
  echo جاري بناء الموقع...
  call npm run build
  if errorlevel 1 (
    echo فشل البناء.
    pause
    exit /b 1
  )
)

echo.
echo ========================================
echo   رابط مؤقت للعميل
echo   اترك هذه النافذة مفتوحة
echo ========================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\share-tunnel.ps1"
set SHARE_ERR=%ERRORLEVEL%
if not "%SHARE_ERR%"=="0" (
  echo.
  echo تعذر فتح النفق. راجع tools\cf-tunnel.log
  echo اغلق نوافذ Zidni Share القديمة ثم اعد المحاولة.
  pause
  exit /b 1
)

pause
