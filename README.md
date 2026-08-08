# ⚙️ CppLab — C++ 학습 터미널

PyLab의 C++ 버전. 설치 없이 브라우저 하나로 C++ 기초 문법을 배우고 실행하는 로컬 전용 학습 앱입니다.

## 실행 방법

PyLab과 동일하게, `index.html`을 더블클릭하면 동작하지 않아요 (`file://`에서 모듈 스크립트가 막힘).

- **VSCode Live Server**: 폴더를 열고 `index.html` 우클릭 → Open with Live Server
- **Python 내장 서버**: `cd CppLab && python -m http.server 8000` 후 http://localhost:8000 접속

## 왜 Pyodide가 아니라 JSCPP인가

PyLab은 Pyodide(WebAssembly로 컴파일된 진짜 CPython)를 씁니다. C++도 같은 방식(예: WASM Clang)을 쓸 수는 있지만, 다운로드가 수십 MB에 구축·유지보수 난이도가 훨씬 높아 첫 버전으로는 리스크가 컸어요.

대신 **[JSCPP](https://github.com/felixhao28/JSCPP)** — 순수 JavaScript로 짠 C++ *문법 서브셋* 인터프리터를 씁니다. 진짜 컴파일러는 아니지만:
- 다운로드/설치 없이 `<script>` 태그 하나로 즉시 실행됨 (약 600KB, Pyodide의 몇 MB~수십 MB에 비해 훨씬 가벼움)
- 워커/비동기 로딩이 필요 없어 구조가 PyLab보다 단순함
- 변수·연산자·조건문·반복문·배열·포인터·다차원 배열·함수·함수 포인터까지 초·중급 커리큘럼에 필요한 문법은 대부분 커버함

## ⚠️ 알아둘 한계 (v1)

JSCPP는 문법 서브셋 인터프리터라 실제 g++/clang과 다른 점이 있어요. 커리큘럼도 이 한계에 맞춰 설계했습니다.

- **`std::string`, STL 컨테이너(`vector`, `map`, `set` 등), 템플릿 — 지원 안 함.** 여러 글자 문자열은 C 스타일 `char` 배열 + `<cstring>` 함수(`strlen`, `strcmp`, `strcat` 등)로 다뤄요. (요즘 C++ 교재와는 다른 "옛날 스타일"이라 나중에 실제 컴파일러로 넘어갈 때 `std::string`을 새로 배워야 해요 — 이건 미리 알아두시라고 적어둡니다.)
- **`struct`, `class` — 실제로는 지원되지 않음(2026-08-08 실측).** `struct`는 문법(파서)은 통과하지만 인터프리터에 타입을 등록하는 로직이 없어 선언만 해도 `type struct X is not defined` 런타임 에러가 나요. `class`는 문법 자체가 정의돼 있지 않아 파싱 단계에서 바로 실패해요. 그래서 커리큘럼에서 여러 값을 묶어야 할 때는 다차원 배열이나 여러 변수를 나란히 쓰는 방식으로 대신합니다.
- 표준 입출력은 `cin`, `cout`, `endl` 정도만 됨. `printf`/`scanf` 계열은 `<cstdio>`로 일부 지원.
- **REPL이 없어요.** 파이썬은 한 줄씩 즉석 실행이 되지만, C++은 항상 `#include` + `int main() { ... }` 틀을 갖춘 완전한 프로그램 단위로만 실행돼요. 그래서 터미널이 아니라 "출력 콘솔"이고, `cin`을 쓰는 프로그램을 위해 미리 값을 적어두는 "표준 입력" 상자를 따로 뒀어요 (프로그램 실행 중 실시간 입력은 지원하지 않음).
- 무한 루프는 5초 후 자동으로 에러를 던지며 멈춰요 (Pyodide처럼 워커를 강제 종료하는 방식이 아니라, JSCPP 자체의 시간 체크 기능을 씀).

## 커리큘럼 로드맵

지금 구현된 건 **1~11챕터**로, PyLab의 11개 문법 챕터 구성을 C++에 맞게 각색한 문법 커리큘럼이 완성됐습니다 (AI 챕터는 JSCPP로는 불가능해서 제외). 원래 로드맵의 9·10장(구조체·클래스 기초)은 실제 JSCPP로 검증한 결과 두 문법 모두 지원되지 않아(위 "알아둘 한계" 참고) 다차원 배열·함수 포인터로 교체했습니다 — 자세한 검증 과정은 `docs/superpowers/specs/2026-08-08-ch08-11-content-design.md` §2 참고.

- [x] 1. 시작하기 — cout, 여러 줄 출력, 주석
- [x] 2. 변수와 자료형 — int/double/char/bool, sizeof
- [x] 3. 연산자 — 산술/비교/논리/증감 연산자, 우선순위
- [x] 4. 조건문 — if/else if/else, switch
- [x] 5. 반복문 — for, while, do-while, break/continue
- [x] 6. 배열과 문자열 — C 스타일 배열, char 배열로 문자열 다루기, `<cstring>`
- [x] 7. 함수 — 선언/정의, 매개변수, 반환값, 재귀, 함수 오버로딩
- [x] 8. 포인터 — 주소, 역참조, 함수에 포인터 전달, 포인터와 배열
- [x] 9. 다차원 배열 (원래 로드맵의 "구조체" 대체) — 2차원 배열 선언·순회, 행/열 합계, 값 채우기
- [x] 10. 함수 포인터 (원래 로드맵의 "클래스 기초" 대체) — 선언과 호출, 재대입, 콜백 패턴
- [x] 11. 표준 입출력 심화 — cin으로 여러 값 읽기, 표준 입력 상자 활용 연습

각 챕터 끝에는 PyLab처럼 도전 문제(★~★★★)를 하나씩 넣었습니다. "미니/대형 프로젝트" 같은 종합 실습 기능은 아직 없어요 (`js/projects.js`에 해당하는 코드를 CppLab에 아직 만들지 않음) — 다음 단계로 이 프로젝트 시스템을 별도 설계·구현할 계획입니다.

## PyLab과 공유하는 코드

`js/editor.js`, `js/curriculum.js`, `js/curriculum-utils.js`, `js/progress.js`, `js/snippets.js`, `js/backup-utils.js`, `js/data-panel.js`, `js/resize.js`는 PyLab 것을 그대로(또는 localStorage 키만 `cpplab.*`로 바꿔서) 가져왔어요. 언어별로 다른 부분(`js/engine.js`, `js/console.js`, `js/main.js`, `data/curriculum.json`)만 새로 짰습니다.
