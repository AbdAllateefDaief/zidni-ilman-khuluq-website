@echo off
chcp 65001 >nul 2>&1
cd /d "%~dp0"
title Zidni - share link

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js required: https://nodejs.org
  pause
  exit /b 1
)

if not exist "server\node_modules\" (
  echo First run - installing...
  call npm run setup
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

if not exist "client\dist\index.html" (
  echo Building site once...
  call npm run build
  if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
  )
)

echo.
echo ========================================
echo   Temporary link for client
echo   Keep this window OPEN
echo ========================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\share-tunnel.ps1"
set SHARE_ERR=%ERRORLEVEL%
if not "%SHARE_ERR%"=="0" (
  echo.
  echo Tunnel failed. Check tools\cf-tunnel.log
  echo Close old "Zidni Share" windows and try again.
  pause
  exit /b 1
)

pause
