#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

PYTHON=""
if command -v python3 >/dev/null 2>&1; then
  PYTHON="python3"
elif command -v python >/dev/null 2>&1; then
  PYTHON="python"
else
  echo "Python이 설치되어 있지 않아요."
  echo "sudo apt install python3 명령으로 설치한 뒤 다시 실행해 주세요."
  read -n 1 -s -r -p "아무 키나 누르면 창이 닫혀요..."
  exit 1
fi

echo "============================================"
echo "  CppLab 실행 중 — 이 창을 닫으면 앱이 꺼져요"
echo "  브라우저가 안 열리면: http://localhost:8001"
echo "============================================"

(
  sleep 2
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:8001" >/dev/null 2>&1
  fi
) &

"$PYTHON" -m http.server 8001

echo
echo "서버가 종료되었어요. 8001 포트를 다른 프로그램이 쓰고 있다면"
echo "이미 실행 중인 CppLab 창이 있는지 확인해 주세요."
