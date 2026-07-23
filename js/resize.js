// 패널 크기 조절 — 드래그 핸들 2개(레슨 패널 높이, 에디터↔터미널 비율).
// 값은 CSS 변수로 반영하고 cpplab.settings에 저장한다.
const SETTINGS_KEY = "cpplab.settings";

const root = document.documentElement;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function loadSettings() {
  try {
    const d = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return d && typeof d === "object" ? d : {};
  } catch {
    return {};
  }
}

function saveSettings(patch) {
  const s = {
    version: 1,
    lessonPanelPx: null,
    terminalPct: null,
    sidebarPx: null,
    sidebarHidden: false,
    ...loadSettings(),
    ...patch,
  };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // 저장 실패는 무시 (다음 세션에 기본값 사용)
  }
}

function applyLessonPx(px) {
  if (px == null) {
    root.style.removeProperty("--lesson-panel-h");
    root.style.removeProperty("--lesson-panel-max");
  } else {
    root.style.setProperty("--lesson-panel-h", `${px}px`);
    root.style.setProperty("--lesson-panel-max", "none");
  }
}

function applyTerminalPct(pct) {
  if (pct == null) {
    root.style.removeProperty("--editor-flex");
    root.style.removeProperty("--terminal-flex");
  } else {
    root.style.setProperty("--editor-flex", String(100 - pct));
    root.style.setProperty("--terminal-flex", String(pct));
  }
}

function applySidebarPx(px) {
  if (px == null) root.style.removeProperty("--sidebar-w");
  else root.style.setProperty("--sidebar-w", `${px}px`);
}

export function initResize() {
  const lessonHandle = document.getElementById("resize-lesson");
  const splitHandle = document.getElementById("resize-split");
  const workspace = document.getElementById("workspace");
  if (!lessonHandle || !splitHandle || !workspace) return;

  const s = loadSettings();
  if (typeof s.lessonPanelPx === "number") applyLessonPx(s.lessonPanelPx);
  if (typeof s.terminalPct === "number") applyTerminalPct(s.terminalPct);
  if (typeof s.sidebarPx === "number") applySidebarPx(s.sidebarPx);

  // 사이드바(목차) 너비 핸들 + 햄버거 토글
  const sidebar = document.getElementById("sidebar");
  const sidebarHandle = document.getElementById("resize-sidebar");
  const sidebarBtn = document.getElementById("btn-sidebar");
  if (sidebar && sidebarHandle) {
    attachDrag(
      sidebarHandle,
      (e) => {
        const left = sidebar.getBoundingClientRect().left;
        const px = clamp(Math.round(e.clientX - left), 180, 500);
        applySidebarPx(px);
        return { sidebarPx: px };
      },
      () => {
        applySidebarPx(null);
        return { sidebarPx: null };
      }
    );
  }
  if (sidebar && sidebarBtn) {
    if (s.sidebarHidden === true) sidebar.hidden = true;
    sidebarBtn.addEventListener("click", () => {
      sidebar.hidden = !sidebar.hidden;
      saveSettings({ sidebarHidden: sidebar.hidden });
    });
  }

  attachDrag(
    lessonHandle,
    (e) => {
      const panel = document.querySelector(
        "#lesson-panel:not([hidden]), #project-panel:not([hidden])"
      );
      if (!panel) return null;
      const top = panel.getBoundingClientRect().top;
      const px = clamp(Math.round(e.clientY - top), 80, Math.round(workspace.clientHeight * 0.6));
      applyLessonPx(px);
      return { lessonPanelPx: px };
    },
    () => {
      applyLessonPx(null);
      return { lessonPanelPx: null };
    }
  );

  attachDrag(
    splitHandle,
    (e) => {
      const r = workspace.getBoundingClientRect();
      const pct = clamp(Math.round(((r.bottom - e.clientY) / r.height) * 100), 15, 85);
      applyTerminalPct(pct);
      return { terminalPct: pct };
    },
    () => {
      applyTerminalPct(null);
      return { terminalPct: null };
    }
  );
}

function attachDrag(handle, onMove, onReset) {
  let dragging = false;
  let lastPatch = null;

  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    dragging = true;
    handle.classList.add("dragging");
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      // 합성 이벤트(테스트) 등 캡처 불가 시에도 dragging 플래그로 동작
    }
  });

  handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const patch = onMove(e);
    if (patch) lastPatch = patch;
  });

  handle.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove("dragging");
    try {
      handle.releasePointerCapture(e.pointerId);
    } catch {
      // 캡처 안 된 경우 무시
    }
    if (lastPatch) {
      saveSettings(lastPatch);
      lastPatch = null;
    }
  });

  handle.addEventListener("dblclick", () => {
    saveSettings(onReset());
  });
}
