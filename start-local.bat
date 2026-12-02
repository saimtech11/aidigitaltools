@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================
echo   AI Digital Tools - local server
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found.
  echo Install Node.js 20 or newer from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 20 (
  echo Node.js 20 or newer is required. Found:
  node -v
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing dependencies. This only happens the first time...
  call npm install
  if errorlevel 1 goto :failed
)

echo Preparing product data...
call npm run data
if errorlevel 1 goto :failed

echo.
echo Starting Next.js at http://localhost:4321
echo Press Ctrl+C to stop the server.
echo.

if /i not "%~1"=="--no-open" (
  start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 5; Start-Process 'http://localhost:4321'"
)

call npx next dev -p 4321
goto :end

:failed
echo.
echo The local server could not start. Check the error above.
echo.

:end
echo.
pause
endlocal
