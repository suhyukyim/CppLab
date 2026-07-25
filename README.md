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
- 변수·연산자·조건문·반복문·배열·포인터·함수·구조체까지 초·중급 커리큘럼에 필요한 문법은 대부분 커버함

## ⚠️ 알아둘 한계 (v1)

JSCPP는 문법 서브셋 인터프리터라 실제 g++/clang과 다른 점이 있어요. 커리큘럼도 이 한계에 맞춰 설계했습니다.

- **`std::string`, STL 컨테이너(`vector`, `map`, `set` 등), 템플릿 — 지원 안 함.** 여러 글자 문자열은 C 스타일 `char` 배열 + `<cstring>` 함수(`strlen`, `strcmp`, `strcat` 등)로 다뤄요. (요즘 C++ 교재와는 다른 "옛날 스타일"이라 나중에 실제 컴파일러로 넘어갈 때 `std::string`을 새로 배워야 해요 — 이건 미리 알아두시라고 적어둡니다.)
- **`class`는 "실험적" 지원.** 기본적인 멤버 변수/함수는 되지만 복잡한 기능(상속, 연산자 오버로딩 등)은 문서화가 부실해서 커리큘럼에 넣기 전에 하나씩 실제로 테스트해봐야 해요.
- 표준 입출력은 `cin`, `cout`, `endl` 정도만 됨. `printf`/`scanf` 계열은 `<cstdio>`로 일부 지원.
- **REPL이 없어요.** 파이썬은 한 줄씩 즉석 실행이 되지만, C++은 항상 `#include` + `int main() { ... }` 틀을 갖춘 완전한 프로그램 단위로만 실행돼요. 그래서 터미널이 아니라 "출력 콘솔"이고, `cin`을 쓰는 프로그램을 위해 미리 값을 적어두는 "표준 입력" 상자를 따로 뒀어요 (프로그램 실행 중 실시간 입력은 지원하지 않음).
- 무한 루프는 5초 후 자동으로 에러를 던지며 멈춰요 (Pyodide처럼 워커를 강제 종료하는 방식이 아니라, JSCPP 자체의 시간 체크 기능을 씀).

## 커리큘럼 로드맵

지금 구현된 건 **1~3챕터**뿐입니다. 나머지는 아래 순서로 이어서 만들 계획이에요 (PyLab의 11개 문법 챕터 구성을 C++에 맞게 각색한 것 — AI 챕터는 JSCPP로는 불가능해서 제외).

- [x] 1. 시작하기 — cout, 여러 줄 출력, 주석
- [x] 2. 변수와 자료형 — int/double/char/bool, sizeof
- [x] 3. 연산자 — 산술/비교/논리/증감 연산자, 우선순위
- [ ] 4. 조건문 — if/else if/else, switch
- [ ] 5. 반복문 — for, while, do-while, break/continue
- [ ] 6. 배열과 문자열 — C 스타일 배열, char 배열로 문자열 다루기, `<cstring>`
- [ ] 7. 함수 — 선언/정의, 매개변수, 반환값, 재귀, 함수 오버로딩
- [ ] 8. 포인터 — 주소, 역참조, 함수에 포인터 전달, 포인터와 배열
- [ ] 9. 구조체 — struct로 여러 값 묶기, 구조체 배열
- [ ] 10. 클래스 기초 (실험적 지원 표시) — class, 생성자, public/private, 멤버 함수
- [ ] 11. 표준 입출력 심화 — cin으로 여러 값 읽기, 표준 입력 상자 활용 연습

각 챕터 끝에는 PyLab처럼 도전 문제(★~★★★)를 하나씩 넣을 예정입니다. "미니/대형 프로젝트" 같은 종합 실습 기능은 아직 없어요 (`js/projects.js`에 해당하는 코드를 CppLab에 아직 만들지 않음) — 문법 챕터가 어느 정도 쌓이면 추가하는 게 좋을 것 같습니다.

## PyLab과 공유하는 코드

`js/editor.js`, `js/curriculum.js`, `js/curriculum-utils.js`, `js/progress.js`, `js/snippets.js`, `js/backup-utils.js`, `js/data-panel.js`, `js/resize.js`는 PyLab 것을 그대로(또는 localStorage 키만 `cpplab.*`로 바꿔서) 가져왔어요. 언어별로 다른 부분(`js/engine.js`, `js/console.js`, `js/main.js`, `data/curriculum.json`)만 새로 짰습니다.
