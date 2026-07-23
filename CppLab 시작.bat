@echo off
chcp 65001 >nul
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python이 설치되어 있지 않아요.
  echo https://www.python.org/downloads/ 에서 설치한 뒤 다시 실행해 주세요.
  pause
  exit /b
)

echo ============================================
echo   CppLab 실행 중 — 이 창을 닫으면 앱이 꺼져요
echo   브라우저가 안 열리면: http://localhost:8001
echo ============================================
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8001"
python -m http.server 8001

echo.
echo 서버가 종료되었어요. 8001 포트를 다른 프로그램이 쓰고 있다면
echo 이미 실행 중인 CppLab 창이 있는지 확인해 주세요.
pause
