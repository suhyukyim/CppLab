// 데이터 내보내기/가져오기 빌드·파싱 — DOM 무관 (Node 테스트 대상).

const objOrNull = (v) => (v && typeof v === "object" ? v : null);

export function buildExport({ progress, snippets, projectCode } = {}) {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: objOrNull(progress),
    snippets: objOrNull(snippets),
    projectCode: objOrNull(projectCode),
    settings: null,
  };
}

export function parseImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "invalid-json" };
  }
  if (!data || typeof data !== "object") return { ok: false, error: "invalid-json" };
  if (data.version !== 1) return { ok: false, error: "unsupported-version" };
  return {
    ok: true,
    data: {
      progress: objOrNull(data.progress),
      snippets: objOrNull(data.snippets),
      projectCode: objOrNull(data.projectCode),
    },
  };
}
