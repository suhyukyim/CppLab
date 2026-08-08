// C++ 실행 엔진 — JSCPP(JS로 작성된 C++ 서브셋 인터프리터)를 감싼다.
// Pyodide(WASM)와 달리 JSCPP는 순수 JS라 워커/비동기 로딩이 필요 없다.
// index.html이 <script> 태그로 JSCPP 번들을 미리 불러와 window.JSCPP를 만들어 둔다.
//
// ⚠️ 알아둘 한계 (JSCPP는 "진짜 컴파일러"가 아니라 문법 서브셋 인터프리터):
// - std::string, std::vector, std::map 등 STL 컨테이너/템플릿은 지원하지 않는다.
//   문자열은 C 스타일 char 배열 + <cstring> 함수(strlen, strcmp 등)로 다룬다.
// - struct/class는 지원하지 않는다: struct는 파싱은 되지만 타입 등록 로직이 없어
//   런타임에 "type struct X is not defined" 에러가 나고, class는 문법 자체가
//   정의돼 있지 않아 파싱 단계에서 바로 실패한다.
// - 표준 입출력은 cin/cout/endl 정도만 지원한다.

const DEFAULT_TIMEOUT_MS = 5000;

export function isReady() {
  return typeof window.JSCPP !== "undefined";
}

/**
 * C++ 코드를 실행한다.
 * @param {string} code - #include/main()을 포함한 완전한 C++ 프로그램
 * @param {string} stdin - cin으로 읽어들일 표준 입력 (줄바꿈으로 구분)
 * @returns {{ok: true, stdout: string} | {ok: false, stdout: string, error: string}}
 */
export function runCode(code, stdin = "") {
  if (!isReady()) {
    return { ok: false, stdout: "", error: "not-ready" };
  }
  let stdout = "";
  const config = {
    stdio: {
      write(s) {
        stdout += s;
      },
    },
    unsigned_overflow: "warn",
    maxTimeout: DEFAULT_TIMEOUT_MS,
  };
  try {
    window.JSCPP.run(code, stdin, config);
    return { ok: true, stdout };
  } catch (err) {
    return { ok: false, stdout, error: formatError(err) };
  }
}

function formatError(err) {
  const msg = err && err.message ? err.message : String(err);
  if (/Time limit exceeded/i.test(msg)) {
    return `⏱ 실행 시간 초과(${DEFAULT_TIMEOUT_MS / 1000}초) — 무한 루프가 없는지 확인해 보세요.`;
  }
  if (/Parsing Failure/i.test(msg)) {
    return `문법 오류가 있어요:\n${msg.replace(/^ERROR: /, "")}`;
  }
  return msg;
}
