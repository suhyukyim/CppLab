# CppLab 7장(함수) 추가 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CppLab 커리큘럼에 7장(함수) — 레슨 5개(선언/정의·매개변수·반환값·재귀·오버로딩) + 도전 문제 1개(최대공약수) 총 6개 항목을 추가하고, README 로드맵 체크박스를 최신 상태로 맞춘다.

**Architecture:** `data/curriculum.json`(챕터→레슨) 하나가 모든 문법 콘텐츠를 정의하는 순수 데이터 기반 구조다. 이번 작업은 JS/CSS 코드 변경 없이 이 JSON 파일에 챕터 1개(ch07)를 추가하는 것으로 끝난다. 모든 신규 `exampleCode`와 `exercise` 정답은 실제 JSCPP 인터프리터로 이미 실행 검증을 마쳤다 (설계 문서 `docs/superpowers/specs/2026-07-29-ch07-functions-design.md` §2·§3 참고).

**Tech Stack:** 순수 JSON 데이터, JSCPP(felixhao28/JSCPP, gh-pages 브랜치 커밋 `76e3534f04abf9c2547aa73ddca275e8935bed38` 고정, Node.js에서 `window`/`self`/`document` 전역만 흉내내면 그대로 실행 가능), 기존 `node --test` 스키마 테스트(변경 없이 재사용)

## Global Constraints

- 스키마 변경 금지 — `data/curriculum.json`은 `version: 1` 유지, 필드 구조(`id`/`title`/`description`/`exampleCode`/`exercise`)는 기존 ch01~06과 완전히 동일해야 함
- 기존 ch01~06(27레슨) 내용은 변경하지 않음
- 도전 문제는 `ch07-p01` id, 제목은 `도전 ★~★★★★★ <이름>` 형식 (기존 `chNN-p01` 패턴과 동일)
- 모든 신규 콘텐츠 텍스트는 한국어, 기존 레슨과 같은 어투(해요체)를 유지하고, 파이썬과 다른 문법 포인트·JSCPP 함정은 `⚠️` 표시로 짚어준다
- `checkType`이 `"output"`이면 `expectedOutput`은 실제 JSCPP 실행 결과(앞뒤 공백/개행 제거 후)와 정확히 일치해야 함 — 이 계획에 적힌 모든 `expectedOutput`은 이미 실제 JSCPP로 검증된 값이므로 그대로 옮기면 된다
- ch07의 모든 `exercise.starterCode`는 함수 시그니처를 미리 주고 몸통만 빈칸으로 둔다 (설계 문서 §4)
- 함수 오버로딩 예제/연습문제는 반드시 **변수**로 오버로딩 함수를 호출한다 (리터럴 직접 호출 시 JSCPP가 `ambiguous method invoking` 에러를 냄 — 설계 문서 §2)
- 프로젝트 시스템(`js/projects.js` 등)은 이번 범위 밖

---

### Task 1: ch07 함수 챕터 추가

**Files:**
- Modify: `data/curriculum.json` (ch06 챕터 뒤, `chapters` 배열 안에 ch07 챕터 전체 추가)

**Interfaces:**
- Consumes: 기존 ch01~06 (챕터 순서상 선행, 내용은 변경하지 않음)
- Produces: `data/curriculum.json`에 `id: "ch07"` 챕터, 레슨 6개(`ch07-l01`~`l05`, `ch07-p01`)

- [ ] **Step 1: JSCPP 로컬 검증 하네스 준비**

아래 스크립트로 CppLab이 실제로 쓰는 JSCPP 번들을 내려받아 Node에서 실행 가능하게 만든다 (브라우저의 `<script>` 로딩을 Node 전역 셈으로 흉내내는 것):

```bash
mkdir -p /tmp/jscpp-verify && cd /tmp/jscpp-verify
[ -f JSCPP.es5.min.js ] || curl -s -o JSCPP.es5.min.js "https://cdn.jsdelivr.net/gh/felixhao28/JSCPP@76e3534f04abf9c2547aa73ddca275e8935bed38/dist/JSCPP.es5.min.js"
cat > run.js << 'EOF'
global.window = global;
global.self = global;
global.document = {};
require('./JSCPP.es5.min.js');

const code = process.argv[2];
const stdin = process.argv[3] || '';
let stdout = '';
try {
  global.JSCPP.run(code, stdin, { stdio: { write(s) { stdout += s; } }, unsigned_overflow: 'warn', maxTimeout: 5000 });
  console.log('OK stdout:\n' + stdout);
} catch (err) {
  console.log('ERROR:', err && err.message ? err.message : String(err));
  console.log('partial stdout:\n' + stdout);
}
EOF
node run.js '#include <iostream>
using namespace std;
int main() { cout << "smoke test" << endl; return 0; }'
```

Expected: `OK stdout:\nsmoke test` — 이게 나오면 하네스가 정상 동작하는 것이다.

- [ ] **Step 2: ch07 챕터를 curriculum.json에 삽입**

`data/curriculum.json`에서 ch06 챕터가 끝나고 `chapters` 배열이 닫히는 지점을 찾는다:

```json
          "exercise": {
            "prompt": "`int scores[7] = {88, 92, 76, 100, 65, 92, 81};` 에서 92점을 받은 학생이 몇 명인지 세어 출력하세요.\n\n**통과 기준**\n- for문으로 배열을 순회하며 셀 것\n- 출력: `2`",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int scores[7] = {88, 92, 76, 100, 65, 92, 81};\n    int target = 92;\n    int count = 0;\n    // count를 세어 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "2",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

이 블록을 아래로 교체한다 (ch06 챕터 뒤에 `,`를 추가하고 ch07 챕터 전체를 삽입):

```json
          "exercise": {
            "prompt": "`int scores[7] = {88, 92, 76, 100, 65, 92, 81};` 에서 92점을 받은 학생이 몇 명인지 세어 출력하세요.\n\n**통과 기준**\n- for문으로 배열을 순회하며 셀 것\n- 출력: `2`",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int scores[7] = {88, 92, 76, 100, 65, 92, 81};\n    int target = 92;\n    int count = 0;\n    // count를 세어 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "2",
            "checkType": "output"
          }
        }
      ]
    },
    {
      "id": "ch07",
      "title": "7. 함수",
      "lessons": [
        {
          "id": "ch07-l01",
          "title": "함수 선언과 정의",
          "description": "함수는 자주 쓰는 코드를 이름 붙여 묶어두고 필요할 때마다 불러 쓰는 방법이에요. `반환타입 함수이름(매개변수) { ... }` 형태로 정의하고, `함수이름();` 으로 호출해요. 파이썬의 `def` 와 같은 역할이지만, **반환타입을 반드시 앞에 적어야** 해요 — 반환값이 없으면 `void` 를 써요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nvoid greet() {\n    cout << \"안녕하세요!\" << endl;\n}\n\nint main() {\n    greet();\n    greet();\n    return 0;\n}",
          "exercise": {
            "prompt": "매개변수도 반환값도 없는 `void` 함수 `printStar()`를 만들어 `*`를 출력하게 하고, main에서 3번 호출해 `***`을 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nvoid printStar() {\n    // 여기를 채우세요\n}\n\nint main() {\n    printStar();\n    printStar();\n    printStar();\n    return 0;\n}",
            "expectedOutput": "***",
            "checkType": "output"
          }
        },
        {
          "id": "ch07-l02",
          "title": "매개변수",
          "description": "매개변수는 함수 안으로 값을 전달하는 통로예요. 괄호 안에 `,`로 여러 개를 나열할 수 있어요 (`void printSum(int a, int b)`).\n\n⚠️ **흔한 함정**: C++ 함수는 기본적으로 **값을 복사해서** 전달해요(pass-by-value). 그래서 함수 안에서 매개변수를 바꿔도 호출한 쪽의 원래 변수는 전혀 영향을 받지 않아요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nvoid addOne(int n) {\n    n = n + 1;\n    cout << \"함수 안: \" << n << endl;\n}\n\nint main() {\n    int x = 5;\n    addOne(x);\n    cout << \"함수 밖: \" << x << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "매개변수 두 개(`int a`, `int b`)를 받아 합을 출력하는 `void` 함수 `printSum`을 만들고, main에서 `x = 4`, `y = 7`로 호출하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nvoid printSum(int a, int b) {\n    // 여기를 채우세요\n}\n\nint main() {\n    int x = 4;\n    int y = 7;\n    printSum(x, y);\n    return 0;\n}",
            "expectedOutput": "11",
            "checkType": "output"
          }
        },
        {
          "id": "ch07-l03",
          "title": "반환값",
          "description": "`return 값;` 은 함수를 끝내면서 값을 호출한 자리로 돌려줘요. 돌려받은 값은 변수에 담거나, 식 안에서 바로 계산에 쓸 수 있어요 (`cout << square(3) + 1`처럼). `void` 함수는 `return;`만 쓰거나 아예 안 써도 되지만, 값을 반환하는 함수는 모든 경로에서 반드시 값을 `return` 해야 해요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint square(int n) {\n    return n * n;\n}\n\nint main() {\n    cout << square(4) << endl;\n    cout << square(3) + 1 << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "매개변수 `int n`을 받아 세제곱(`n*n*n`)을 반환하는 함수 `cube`를 만들고, main에서 `cube(3)`의 결과를 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint cube(int n) {\n    // 여기를 채우세요\n}\n\nint main() {\n    cout << cube(3) << endl;\n    return 0;\n}",
            "expectedOutput": "27",
            "checkType": "output"
          }
        },
        {
          "id": "ch07-l04",
          "title": "재귀 함수",
          "description": "재귀 함수는 자기 자신을 다시 호출하는 함수예요. 반드시 **기저 조건**(더 이상 재귀하지 않고 바로 답을 내는 경우)이 있어야 무한히 반복되지 않아요.\n\n예: `factorial(n)`은 `n`이 1 이하면 바로 1을 반환하고(기저 조건), 그 외에는 `n * factorial(n - 1)`로 자기 자신을 더 작은 문제에 대해 호출해요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    cout << factorial(5) << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "재귀 함수 `sumTo(int n)`을 만들어 1부터 n까지의 합을 반환하게 하세요 (기저 조건: n이 0 이하이면 0을 반환). main에서 `sumTo(10)`의 결과를 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint sumTo(int n) {\n    // 여기를 채우세요 (기저 조건 + 재귀 호출)\n}\n\nint main() {\n    cout << sumTo(10) << endl;\n    return 0;\n}",
            "expectedOutput": "55",
            "checkType": "output"
          }
        },
        {
          "id": "ch07-l05",
          "title": "함수 오버로딩",
          "description": "함수 오버로딩은 **같은 이름의 함수를 매개변수 타입이나 개수만 다르게** 여러 개 정의하는 거예요. 호출할 때 넘긴 인자에 맞는 함수가 자동으로 선택돼요. 파이썬에는 없는 문법이에요 (파이썬은 같은 이름으로 다시 정의하면 이전 함수가 덮어써져요).\n\n⚠️ **흔한 함정**: JSCPP에서는 오버로딩된 함수를 `printValue(10)`처럼 **리터럴(숫자를 직접)** 로 호출하면 어떤 버전을 골라야 할지 모호하다는 에러(`ambiguous method invoking`)가 날 수 있어요. 항상 **타입이 정해진 변수**에 값을 담아서 호출하세요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nvoid printValue(int x) {\n    cout << \"정수: \" << x << endl;\n}\n\nvoid printValue(double x) {\n    cout << \"실수: \" << x << endl;\n}\n\nint main() {\n    int a = 10;\n    double b = 3.14;\n    printValue(a);\n    printValue(b);\n    return 0;\n}",
          "exercise": {
            "prompt": "매개변수 개수가 다른 오버로딩 함수 `sum`을 두 개 만드세요: `sum(int a, int b)`는 두 수의 합을, `sum(int a, int b, int c)`는 세 수의 합을 반환합니다. main에서 `p = 1`, `q = 2`, `r = 3` 변수로 각각 호출해 출력하세요.\n\n⚠️ 리터럴을 직접 넘기면 에러가 날 수 있으니 반드시 변수로 호출하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint sum(int a, int b) {\n    // 여기를 채우세요\n}\n\nint sum(int a, int b, int c) {\n    // 여기를 채우세요\n}\n\nint main() {\n    int p = 1, q = 2, r = 3;\n    cout << sum(p, q) << endl;\n    cout << sum(p, q, r) << endl;\n    return 0;\n}",
            "expectedOutput": "3\n6",
            "checkType": "output"
          }
        },
        {
          "id": "ch07-p01",
          "title": "도전 ★★★ 최대공약수(GCD)",
          "description": "재귀를 실전 알고리즘에 적용해 보는 도전이에요. **유클리드 호제법**: 두 수 `a`, `b`의 최대공약수는 `b`가 0이면 `a`이고, 그렇지 않으면 `gcd(b, a % b)`와 같아요 — 이 정의를 그대로 재귀 함수로 옮기면 돼요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\nint power(int base, int exp) {\n    if (exp == 0) return 1;\n    return base * power(base, exp - 1);\n}\nint main() {\n    cout << power(2, 5) << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "재귀 함수 `gcd(int a, int b)`를 만들어 유클리드 호제법으로 최대공약수를 구하세요 (기저 조건: `b`가 0이면 `a`를 반환, 아니면 `gcd(b, a % b)`를 재귀 호출). main에서 `gcd(48, 18)`의 결과를 출력하세요.\n\n**통과 기준**\n- 재귀 호출을 사용할 것 (반복문으로 풀면 안 돼요)\n- 출력: `6`",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint gcd(int a, int b) {\n    // 여기를 채우세요 (기저 조건 + 재귀 호출)\n}\n\nint main() {\n    cout << gcd(48, 18) << endl;\n    return 0;\n}",
            "expectedOutput": "6",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

- [ ] **Step 3: JSON 유효성 확인**

Run: `node -e "const c=require('./data/curriculum.json'); let n=0; for(const ch of c.chapters) n+=ch.lessons.length; console.log('chapters:', c.chapters.length, 'lessons:', n)"`
Expected: `chapters: 7 lessons: 33` (기존 27 + 신규 6)

- [ ] **Step 4: 신규 6개 항목을 JSCPP로 재검증**

`/tmp/jscpp-verify/run.js`로 아래 6개를 각각 실행해 `data/curriculum.json`에 적힌 `exampleCode`가 에러 없이 실행되는지, `exercise`의 기대 출력이 아래와 정확히 일치하는지 확인한다 (전부 이미 검증됐지만, 옮겨 적으며 오타가 없는지 재확인하는 단계):

| id | exercise 검증용 완성 프로그램 (starterCode 빈칸을 채운 것) | 기대 출력 |
|---|---|---|
| ch07-l01 | `void printStar() { cout << "*"; }` | `***` |
| ch07-l02 | `void printSum(int a, int b) { cout << a + b << endl; }` | `11` |
| ch07-l03 | `int cube(int n) { return n * n * n; }` | `27` |
| ch07-l04 | `int sumTo(int n) { if (n <= 0) return 0; return n + sumTo(n - 1); }` | `55` |
| ch07-l05 | `int sum(int a, int b) { return a + b; }` / `int sum(int a, int b, int c) { return a + b + c; }` | `3` / `6` (2줄) |
| ch07-p01 | `int gcd(int a, int b) { if (b == 0) return a; return gcd(b, a % b); }` | `6` |

Run 예시(ch07-l04): `node run.js '#include <iostream>
using namespace std;

int sumTo(int n) {
    if (n <= 0) return 0;
    return n + sumTo(n - 1);
}

int main() {
    cout << sumTo(10) << endl;
    return 0;
}'`
Expected: `OK stdout:\n55`

나머지 5개도 같은 방식으로 실행해 표의 기대 출력과 일치하는지 확인한다.

- [ ] **Step 5: 기존 스키마 테스트 통과 확인**

Run: `npm test`
Expected: 기존 2개 테스트 모두 통과 (`✔ 커리큘럼: version 1...`, `✔ 레슨: 필수 필드...`), `tests 2`, `pass 2`, `fail 0` — 새 테스트를 추가할 필요는 없다 (하한선만 검사하는 스키마라 챕터가 늘어도 그대로 통과함).

- [ ] **Step 6: Commit**

```bash
git add data/curriculum.json
git commit -m "feat: 7장 함수 추가 (선언/정의·매개변수·반환값·재귀·오버로딩, 도전 문제 1개)"
```

---

### Task 2: README 로드맵 체크박스 갱신

**Files:**
- Modify: `README.md:35-45` (커리큘럼 로드맵 체크리스트)

**Interfaces:**
- Consumes: Task 1에서 완성된 ch07 (및 이미 병합되어 있던 ch04~06)
- Produces: README 로드맵이 실제 구현 상태(1~7챕터 완료)를 정확히 반영

ch04~06은 이미 구현·병합됐지만 README 체크박스는 아직 `[ ]`(미완료)로 남아있다. ch07까지 이번에 끝나므로 한 번에 정정한다.

- [ ] **Step 1: README 로드맵 체크박스 수정**

`README.md`에서 아래 블록을 찾는다:

```markdown
- [x] 1. 시작하기 — cout, 여러 줄 출력, 주석
- [x] 2. 변수와 자료형 — int/double/char/bool, sizeof
- [x] 3. 연산자 — 산술/비교/논리/증감 연산자, 우선순위
- [ ] 4. 조건문 — if/else if/else, switch
- [ ] 5. 반복문 — for, while, do-while, break/continue
- [ ] 6. 배열과 문자열 — C 스타일 배열, char 배열로 문자열 다루기, `<cstring>`
- [ ] 7. 함수 — 선언/정의, 매개변수, 반환값, 재귀, 함수 오버로딩
- [ ] 8. 포인터 — 주소, 역참조, 함수에 포인터 전달, 포인터와 배열
```

아래로 교체한다 (4~7번만 `[x]`로 변경, 8번 이후는 그대로 유지):

```markdown
- [x] 1. 시작하기 — cout, 여러 줄 출력, 주석
- [x] 2. 변수와 자료형 — int/double/char/bool, sizeof
- [x] 3. 연산자 — 산술/비교/논리/증감 연산자, 우선순위
- [x] 4. 조건문 — if/else if/else, switch
- [x] 5. 반복문 — for, while, do-while, break/continue
- [x] 6. 배열과 문자열 — C 스타일 배열, char 배열로 문자열 다루기, `<cstring>`
- [x] 7. 함수 — 선언/정의, 매개변수, 반환값, 재귀, 함수 오버로딩
- [ ] 8. 포인터 — 주소, 역참조, 함수에 포인터 전달, 포인터와 배열
```

- [ ] **Step 2: 지금 구현된 챕터 수 안내 문구 수정**

`README.md`에서 아래 문장을 찾는다:

```markdown
지금 구현된 건 **1~3챕터**뿐입니다. 나머지는 아래 순서로 이어서 만들 계획이에요 (PyLab의 11개 문법 챕터 구성을 C++에 맞게 각색한 것 — AI 챕터는 JSCPP로는 불가능해서 제외).
```

아래로 교체한다:

```markdown
지금 구현된 건 **1~7챕터**입니다. 나머지는 아래 순서로 이어서 만들 계획이에요 (PyLab의 11개 문법 챕터 구성을 C++에 맞게 각색한 것 — AI 챕터는 JSCPP로는 불가능해서 제외).
```

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: README 로드맵 체크박스 4~7장 완료 표시"
```

---

### Task 3: 브라우저 수동 스모크 테스트

**Files:** 없음 (검증 전용 태스크)

**Interfaces:**
- Consumes: Task 1~2에서 완성된 전체 콘텐츠

- [ ] **Step 1: 로컬 서버 실행**

Run: `cd CppLab && python -m http.server 8000` (백그라운드 실행 권장)

- [ ] **Step 2: 브라우저에서 http://localhost:8000 접속 후 확인**

- 사이드바 커리큘럼 트리에 7장 함수(5레슨+도전)가 6장 뒤에 순서대로 보이는지 확인
- ch07-l01("함수 선언과 정의") 클릭 → [예제 코드] 로드 → [▶ 실행] → "안녕하세요!"가 두 줄 출력되는지 확인
- ch07-l01 → 연습문제 정답(`void printStar() { cout << "*"; }`)을 함수 몸통에 채워 넣고 [정답 확인] → 통과(✓)로 바뀌는지 확인
- ch07-l02("매개변수")의 예제 코드를 실행해 "함수 안: 6" / "함수 밖: 5" 두 줄이 출력되는지 확인 (pass-by-value 동작 시각적 확인)
- ch07-l05("함수 오버로딩")의 예제 코드를 실행해 "정수: 10" / "실수: 3.14" 두 줄이 출력되는지 확인
- ch07-p01("도전 ★★★ 최대공약수(GCD)")까지 사이드바에서 스크롤해 7장 끝까지 항목이 다 보이는지 확인

- [ ] **Step 3: 브라우저 콘솔 에러 확인**

개발자 도구(F12) 콘솔에 빨간 에러가 없는지 확인 (JSCPP 로드 에러, JSON 파싱 에러 등)

- [ ] **Step 4: 로컬 서버 종료**

터미널에서 `Ctrl+C`

이 태스크는 코드/데이터 변경이 없으므로 커밋하지 않는다. 문제를 발견하면 해당 Task로 돌아가 수정 후 다시 커밋한다.

---

## 완료 기준 (설계 문서 §7 그대로)

1. `data/curriculum.json`에 7챕터(레슨 5개 + 도전 문제 1개 = 6개 항목)가 추가되고, 기존 1~6챕터·스키마는 변경되지 않는다.
2. 모든 신규 레슨의 `exampleCode`와 `exercise` 정답이 실제 JSCPP 실행 결과와 정확히 일치한다 (이 계획 문서 작성 시점에 이미 검증 완료, Task 1에서 재확인).
3. 기존 `tests/curriculum-data.test.js`(`node --test`)가 전부 통과한다.
4. 브라우저에서 7챕터 레슨과 도전 문제가 정상적으로 로드·채점된다 (Task 3 수동 스모크 테스트).
5. README 로드맵이 1~7챕터 완료 상태를 정확히 반영한다.
