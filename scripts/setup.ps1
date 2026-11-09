$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

Write-Host "Installing server..." -ForegroundColor Cyan
npm install --prefix server
Write-Host "Installing client..." -ForegroundColor Cyan
npm install --prefix client
Write-Host "Database setup..." -ForegroundColor Cyan
npm run db:push --prefix server
npm run db:seed --prefix server
Write-Host "Done. Run: npm run dev" -ForegroundColor Green
