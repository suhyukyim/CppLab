// 커리큘럼 순수 헬퍼 — DOM/런타임 의존 없음 (Node 테스트 대상).

const normalize = (s) => String(s ?? "").replace(/\r\n/g, "\n").trim();

export function checkExercise(exercise, runResult) {
  if (!runResult.ok) return false;
  if (exercise.checkType === "ran") return true;
  return normalize(runResult.stdout) === normalize(exercise.expectedOutput);
}

export function renderDescription(text) {
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return String(text ?? "")
    .split(/\n{2,}/)
    .filter((p) => p.trim() !== "")
    .map((p) =>
      `<p>${esc(p)
        .replace(
          /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
          '<a href="$2" target="_blank" rel="noopener">$1</a>'
        )
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>")}</p>`
    )
    .join("");
}
