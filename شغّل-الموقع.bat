@echo off
chcp 65001 >nul
cd /d "%~dp0"
title سلسلة زدني علمًا وخلقًا

where node >nul 2>&1
if errorlevel 1 (
  echo يجب تثبيت Node.js من https://nodejs.org
  pause
  exit /b 1
)

if not exist "server\node_modules\" (
  echo أول مرة — جاري التثبيت...
  call npm run setup
  if errorlevel 1 (
    echo فشل التثبيت.
    pause
    exit /b 1
  )
)

echo.
echo الموقع: http://localhost:5173
echo الإدارة: http://localhost:5173/admin/login
echo.
echo اترك هذه النافذة مفتوحة. للإيقاف: Ctrl+C
echo.

call npm run dev
