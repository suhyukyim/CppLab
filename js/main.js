import * as engine from "./engine.js";
import * as cppConsole from "./console.js";
import { initEditor, getCode, setCode } from "./editor.js";
import { initCurriculum } from "./curriculum.js";
import { initDataPanel } from "./data-panel.js";
import { initResize } from "./resize.js";
import * as backup from "./backup-utils.js";

const statusEl = document.getElementById("engine-status");
const btnRun = document.getElementById("btn-run");

function setStatus(text, cls) {
  statusEl.textContent = text;
  statusEl.className = "status " + cls;
}

function setEnabled(on) {
  btnRun.disabled = !on;
}

if (engine.isReady()) {
  setStatus("준비 완료", "status-ready");
  setEnabled(true);
  cppConsole.appendOutput("C++ (JSCPP) — CppLab에 오신 걸 환영해요!", "system");
} else {
  setStatus("로드 실패", "status-error");
  setEnabled(false);
  cppConsole.appendOutput(
    "C++ 실행 엔진을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 새로고침(F5) 해주세요.",
    "stderr"
  );
}

function runEditorCode() {
  if (!engine.isReady()) return;
  const code = getCode();
  if (code.trim() === "") return;
  cppConsole.appendOutput("── 실행 ──", "system");
  const result = engine.runCode(code, cppConsole.getStdin());
  if (result.stdout) cppConsole.appendOutput(result.stdout, "stdout");
  if (!result.ok) cppConsole.appendOutput(result.error, "stderr");
}

btnRun.addEventListener("click", runEditorCode);
initEditor({ onRun: runEditorCode });

document.getElementById("btn-clear").addEventListener("click", () => cppConsole.clearOutput());

async function runForExercise(code, banner = "── 정답 확인 ──") {
  if (!engine.isReady()) {
    return { ok: false, aborted: "not-ready", stdout: "" };
  }
  cppConsole.appendOutput(banner, "system");
  const result = engine.runCode(code, cppConsole.getStdin());
  if (result.stdout) cppConsole.appendOutput(result.stdout, "stdout");
  if (!result.ok) cppConsole.appendOutput(result.error, "stderr");
  return result;
}

initCurriculum({
  loadCode: setCode,
  getCode,
  runForExercise,
  notify: (text, kind) => cppConsole.appendOutput(text, kind),
});

initDataPanel({
  getCode,
  loadCode: setCode,
  notify: (text, kind) => cppConsole.appendOutput(text, kind),
});

initResize();

// DevTools 콘솔에서 수동 검증·디버깅용 (배포 대상이 로컬 앱이므로 유지)
window.__cpplab = { console: cppConsole, engine, backup };
