@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Opening the quick preview. To install the app icon, install Node.js LTS from https://nodejs.org/ and run this launcher again.
  echo The preview and installed app use separate storage. Try sample data only.
  start "" "%~dp0app\index.html"
  pause
  exit /b
)
node.exe "%~dp0server.cjs"
if errorlevel 1 pause
