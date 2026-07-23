// 커리큘럼 로드·사이드바 트리·레슨 패널을 담당하는 모듈.
// 실행은 deps.runForExercise(main.js가 주입)만 사용한다.
import { progress, saveProgress } from "./store.js";
import { checkExercise, renderDescription } from "./curriculum-utils.js";

const treeEl = document.getElementById("curriculum-tree");
const summaryLabelEl = document.querySelector(".progress-label");
const barFillEl = document.getElementById("progress-bar-fill");
const panelEl = document.getElementById("lesson-panel");
const titleEl = document.getElementById("lesson-title");
const badgeEl = document.getElementById("lesson-done-badge");
const descEl = document.getElementById("lesson-description");
const promptEl = document.getElementById("exercise-prompt");

let deps = null; // { loadCode, getCode, runForExercise, notify }
let chapters = [];
let current = null; // { chapter, lesson }

export async function initCurriculum(d) {
  if (!treeEl) return; // 커리큘럼 DOM이 없는 페이지(일부 테스트)에서는 비활성
  deps = d;
  try {
    // import.meta.url 기준 경로 — tests/ 하위 페이지에서 로드해도 동작
    // cache: "no-cache" — 콘텐츠를 갱신해도 브라우저가 옛 JSON을 쓰지 않게 항상 재검증
    const res = await fetch(new URL("../data/curriculum.json", import.meta.url), { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    chapters = (await res.json()).chapters;
  } catch {
    treeEl.textContent = "커리큘럼을 불러오지 못했어요. 새로고침(F5) 해주세요.";
    return;
  }
  renderTree();
  document.getElementById("btn-load-example").addEventListener("click", () => {
    if (current) deps.loadCode(current.lesson.exampleCode);
  });
  document.getElementById("btn-load-starter").addEventListener("click", () => {
    if (current) deps.loadCode(current.lesson.exercise.starterCode);
  });
  document.getElementById("btn-check").addEventListener("click", onCheck);
  if (progress.lastLesson) selectLesson(progress.lastLesson);
}

function allLessonIds() {
  return chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
}

function findLesson(id) {
  for (const chapter of chapters) {
    const lesson = chapter.lessons.find((l) => l.id === id);
    if (lesson) return { chapter, lesson };
  }
  return null;
}

// CppLab은 (아직) 챕터를 별도 섹션으로 나누지 않는다 — 전부 "C++ 기초" 하나로 묶는다.
// 나중에 심화 챕터(예: STL 흉내 자료구조 등)를 추가하면 PyLab처럼 ID 목록으로 분리할 수 있다.
const EXTRA_CHAPTER_IDS = [];

function renderTree() {
  treeEl.innerHTML = "";
  const basics = chapters.filter((ch) => !EXTRA_CHAPTER_IDS.includes(ch.id));
  const extra = chapters.filter((ch) => EXTRA_CHAPTER_IDS.includes(ch.id));

  const basicsSection = makeSection("⚙️ C++ 기초", true);
  for (const ch of basics) basicsSection.appendChild(makeChapterTree(ch));
  treeEl.appendChild(basicsSection);

  if (extra.length > 0) {
    const extraSection = makeSection("🧩 심화", false);
    for (const ch of extra) extraSection.appendChild(makeChapterTree(ch));
    treeEl.appendChild(extraSection);
  }
  updateSummary();
}

function makeChapterTree(ch) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = ch.title;
  details.appendChild(summary);
  details.appendChild(makeLessonList(ch.lessons));
  return details;
}

function makeSection(label, open) {
  const section = document.createElement("details");
  section.className = "toc-section";
  section.open = open;
  const summary = document.createElement("summary");
  summary.textContent = label;
  section.appendChild(summary);
  return section;
}

function makeLessonList(lessons) {
  const ul = document.createElement("ul");
  ul.className = "lesson-list";
  for (const lesson of lessons) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lesson-item";
    btn.dataset.lessonId = lesson.id;
    btn.textContent = lesson.title;
    if (progress.isCompleted(lesson.id)) btn.classList.add("done");
    btn.addEventListener("click", () => selectLesson(lesson.id));
    li.appendChild(btn);
    ul.appendChild(li);
  }
  return ul;
}

function updateSummary() {
  const ids = allLessonIds();
  const done = progress.countCompleted(ids);
  const pct = ids.length === 0 ? 0 : Math.round((done / ids.length) * 100);
  summaryLabelEl.textContent = `진도율 ${done}/${ids.length} (${pct}%)`;
  barFillEl.style.width = `${pct}%`;
}

function selectLesson(id) {
  const found = findLesson(id);
  if (!found) return;
  current = found;
  progress.setLastLesson(id);
  saveProgress();

  treeEl.querySelectorAll(".lesson-item.selected").forEach((b) => b.classList.remove("selected"));
  const btn = treeEl.querySelector(`[data-lesson-id="${id}"]`);
  if (btn) {
    btn.classList.add("selected");
    // 챕터·섹션 등 감싸는 접이식 요소를 전부 펼친다
    let box = btn.closest("details");
    while (box) {
      box.open = true;
      box = box.parentElement?.closest("details") ?? null;
    }
  }

  // 프로젝트 패널과 상호 배타
  const projectPanel = document.getElementById("project-panel");
  if (projectPanel) projectPanel.hidden = true;
  document.querySelectorAll("#project-list .project-item.selected")
    .forEach((b) => b.classList.remove("selected"));

  panelEl.hidden = false;
  titleEl.textContent = found.lesson.title;
  badgeEl.hidden = !progress.isCompleted(id);
  descEl.innerHTML = renderDescription(found.lesson.description);
  promptEl.innerHTML = renderDescription(found.lesson.exercise.prompt);
  panelEl.scrollTop = 0;
  deps.loadCode(found.lesson.exampleCode);
}

async function onCheck() {
  if (!current) return;
  const result = await deps.runForExercise(deps.getCode());
  if (result.aborted) {
    if (result.aborted === "not-ready") {
      deps.notify("엔진이 아직 준비되지 않았어요. 잠시 후 다시 시도해주세요.", "system");
    }
    return;
  }
  const exercise = current.lesson.exercise;
  if (checkExercise(exercise, result)) {
    const first = !progress.isCompleted(current.lesson.id);
    progress.complete(current.lesson.id);
    saveProgress();
    markCompleted(current.lesson.id);
    badgeEl.hidden = false;
    deps.notify(first ? "✅ 통과! 레슨을 완료했어요." : "✅ 통과! (이미 완료한 레슨이에요)", "system");
  } else if (result.ok) {
    deps.notify("❌ 아직 기대한 출력과 달라요. 아래 출력과 비교해 보세요.", "system");
    deps.notify(`기대한 출력:\n${exercise.expectedOutput}`, "system");
  } else {
    deps.notify("❌ 코드에 에러가 있어요. 위의 빨간 메시지를 읽고 고쳐보세요.", "system");
  }
}

function markCompleted(id) {
  const btn = treeEl.querySelector(`[data-lesson-id="${id}"]`);
  if (btn) btn.classList.add("done");
  updateSummary();
}

