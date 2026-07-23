// 출력 콘솔 — PyLab의 REPL 터미널과 달리 CppLab은 REPL이 없다(C++은 컴파일 단위 실행).
// [▶ 실행]을 누르면 프로그램 전체가 한 번에 돌고 출력이 통째로 여기 찍힌다.
// cin을 쓰는 프로그램을 위한 표준 입력 상자도 함께 관리한다.

const MAX_LINES = 2000;

const consoleEl = document.getElementById("console");
const outputEl = document.getElementById("console-output");
const stdinEl = document.getElementById("stdin-box");

export function appendOutput(text, kind = "stdout") {
  const lines = String(text).split("\n");
  for (const line of lines) {
    const div = document.createElement("div");
    div.className = `term-line term-${kind}`;
    div.textContent = line === "" ? " " : line; // 빈 줄도 높이 유지
    outputEl.appendChild(div);
  }
  while (outputEl.childElementCount > MAX_LINES) {
    outputEl.removeChild(outputEl.firstElementChild);
  }
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

export function clearOutput() {
  outputEl.innerHTML = "";
}

export function getStdin() {
  return stdinEl.value;
}
