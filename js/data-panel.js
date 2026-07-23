// 스니펫 저장소 UI + 데이터 내보내기/가져오기.
// 에디터와는 main.js가 주입하는 getCode/loadCode/notify로만 통신한다.
import { SnippetStore, MAX_SNIPPETS, MAX_CODE_BYTES } from "./snippets.js";
import { buildExport, parseImport } from "./backup-utils.js";

const SNIPPETS_KEY = "cpplab.snippets";
const PROGRESS_KEY = "cpplab.progress";
const PROJECT_CODE_KEY = "cpplab.projectCode"; // v1엔 프로젝트 기능이 없지만 백업 포맷 호환을 위해 자리만 유지

const listEl = document.getElementById("snippet-list");

let deps = null; // { getCode, loadCode, notify }
let store = null;

export function initDataPanel(d) {
  if (!listEl) return; // 스니펫 DOM이 없는 페이지(일부 테스트)에서는 비활성
  deps = d;
  store = new SnippetStore(readKey(SNIPPETS_KEY));
  renderList();
  document.getElementById("btn-save-snippet").addEventListener("click", onSave);

  document.getElementById("btn-export").addEventListener("click", onExport);
  const fileEl = document.getElementById("import-file");
  document.getElementById("btn-import").addEventListener("click", () => fileEl.click());
  fileEl.addEventListener("change", () => {
    const file = fileEl.files[0];
    fileEl.value = ""; // 같은 파일을 다시 선택할 수 있게 초기화
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyImport(String(reader.result));
    reader.readAsText(file);
  });
}

function onExport() {
  const data = buildExport({
    progress: readKey(PROGRESS_KEY),
    snippets: readKey(SNIPPETS_KEY),
    projectCode: readKey(PROJECT_CODE_KEY),
  });
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cpplab-backup-${data.exportedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  deps.notify("📤 백업 파일을 내려받았어요. 잘 보관해 주세요.", "system");
}

function applyImport(text) {
  const r = parseImport(text);
  if (!r.ok) {
    deps.notify(
      r.error === "unsupported-version"
        ? "❌ 지원하지 않는 백업 버전이에요."
        : "❌ 올바른 CppLab 백업 파일이 아니에요.",
      "system"
    );
    return;
  }
  if (!window.confirm("가져오면 현재 진도와 스니펫을 백업 내용으로 덮어씁니다. 계속할까요?")) {
    return;
  }
  try {
    // 병합이 아닌 덮어쓰기 (PRD §4.6) — 백업에 없는 항목은 비운다
    if (r.data.progress) localStorage.setItem(PROGRESS_KEY, JSON.stringify(r.data.progress));
    else localStorage.removeItem(PROGRESS_KEY);
    if (r.data.snippets) localStorage.setItem(SNIPPETS_KEY, JSON.stringify(r.data.snippets));
    else localStorage.removeItem(SNIPPETS_KEY);
    if (r.data.projectCode) localStorage.setItem(PROJECT_CODE_KEY, JSON.stringify(r.data.projectCode));
    else localStorage.removeItem(PROJECT_CODE_KEY);
  } catch {
    deps.notify("⚠ 저장 공간이 가득 차서 가져오지 못했어요.", "system");
    return;
  }
  location.reload(); // 전체 상태 재초기화
}

function readKey(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function onSave() {
  const code = deps.getCode();
  if (code.trim() === "") {
    deps.notify("빈 코드는 저장할 수 없어요. 에디터에 코드를 작성해 주세요.", "system");
    return;
  }
  const name = window.prompt("스니펫 이름을 입력하세요:");
  if (name === null) return; // 취소
  const r = store.add(name, code);
  if (!r.ok) {
    const msg = {
      "empty-name": "이름을 입력해야 저장할 수 있어요.",
      "limit-count": `스니펫은 최대 ${MAX_SNIPPETS}개까지 저장할 수 있어요. 안 쓰는 것을 삭제해 주세요.`,
      "limit-size": `코드가 너무 길어요 (최대 ${Math.floor(MAX_CODE_BYTES / 1024)}KB).`,
    }[r.reason];
    deps.notify(`❌ ${msg}`, "system");
    return;
  }
  saveData();
  renderList();
  deps.notify(`💾 스니펫 "${r.item.name}" 저장 완료`, "system");
}

function renderList() {
  listEl.innerHTML = "";
  if (store.items.length === 0) {
    const li = document.createElement("li");
    li.className = "snippet-empty";
    li.textContent = "저장된 스니펫이 없어요";
    listEl.appendChild(li);
    return;
  }
  for (const item of store.items) {
    const li = document.createElement("li");
    li.className = "snippet-item";

    const nameBtn = document.createElement("button");
    nameBtn.type = "button";
    nameBtn.className = "snippet-name";
    nameBtn.textContent = item.name;
    nameBtn.title = "클릭하면 에디터로 불러와요";
    nameBtn.addEventListener("click", () => {
      deps.loadCode(item.code);
      deps.notify(`📂 스니펫 "${item.name}" 불러옴`, "system");
    });

    const renameBtn = document.createElement("button");
    renameBtn.type = "button";
    renameBtn.className = "snippet-icon";
    renameBtn.textContent = "✎";
    renameBtn.title = "이름 변경";
    renameBtn.addEventListener("click", () => {
      const name = window.prompt("새 이름을 입력하세요:", item.name);
      if (name === null) return;
      if (store.rename(item.id, name)) {
        saveData();
        renderList();
      } else {
        deps.notify("❌ 이름을 입력해야 해요.", "system");
      }
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "snippet-icon";
    delBtn.textContent = "✕";
    delBtn.title = "삭제";
    delBtn.addEventListener("click", () => {
      if (!window.confirm(`스니펫 "${item.name}"을(를) 삭제할까요?`)) return;
      store.remove(item.id);
      saveData();
      renderList();
    });

    li.append(nameBtn, renameBtn, delBtn);
    listEl.appendChild(li);
  }
}

function saveData() {
  try {
    localStorage.setItem(SNIPPETS_KEY, JSON.stringify(store.toJSON()));
  } catch {
    deps.notify("⚠ 저장 공간이 가득 차서 스니펫을 저장하지 못했어요.", "system");
  }
}
