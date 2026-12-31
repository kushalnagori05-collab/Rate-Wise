@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ then run this file again.
  start "" "https://nodejs.org/"
  pause
  exit /b 1
)
node.exe "%~dp0server.cjs"
if errorlevel 1 pause
