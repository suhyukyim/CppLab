# CppLab 커리큘럼 확장 1단계 (4~6장) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CppLab 커리큘럼에 4장(조건문)·5장(반복문)·6장(배열과 문자열) — 총 14개 항목(레슨 11개 + 도전 문제 3개)을 추가하고, 최소한의 자동 스키마 테스트를 신설한다.

**Architecture:** CppLab은 `data/curriculum.json`(챕터→레슨) 하나가 모든 문법 콘텐츠를 정의하는 순수 데이터 기반 구조다. 이번 작업은 JS/CSS 코드 변경 없이 이 JSON 파일에 챕터 3개를 추가하고, PyLab에 있던 `tests/curriculum-data.test.js` 패턴을 CppLab에 처음 도입하는 것으로 끝난다. 모든 신규 `exampleCode`와 `exercise` 정답은 실제 JSCPP 인터프리터로 이미 실행 검증을 마쳤다 (설계 문서 §2 참고).

**Tech Stack:** 순수 JSON 데이터, JSCPP(felixhao28/JSCPP, gh-pages 브랜치 커밋 `76e3534f04abf9c2547aa73ddca275e8935bed38` 고정, Node.js에서 `window`/`self`/`document` 전역만 흉내내면 그대로 실행 가능), `node --test`(신설)

## Global Constraints

- 스키마 변경 금지 — `data/curriculum.json`은 `version: 1` 유지, 필드 구조(`id`/`title`/`description`/`exampleCode`/`exercise`)는 기존 ch01~ch03과 완전히 동일해야 함
- 기존 ch01~ch03(13레슨) 내용은 변경하지 않음
- 도전 문제는 `chNN-p01` id, 제목은 `도전 ★~★★★★★ <이름>` 형식 (기존 ch01-p01·ch02-p01·ch03-p01과 동일한 패턴)
- 모든 신규 콘텐츠 텍스트는 한국어, 기존 레슨과 같은 어투(해요체)를 유지하고, 파이썬과 다른 문법 포인트는 기존 레슨들처럼 `⚠️` 표시로 짚어준다
- `checkType`이 `"output"`이면 `expectedOutput`은 실제 JSCPP 실행 결과(앞뒤 공백/개행 제거 후)와 정확히 일치해야 함 — 이 계획에 적힌 모든 `expectedOutput`은 이미 실제 JSCPP로 검증된 값이므로 그대로 옮기면 된다
- 프로젝트 시스템(`js/projects.js` 등)은 이번 범위 밖 (설계 문서 §4, 이후 별도 계획)

---

### Task 1: ch04 조건문 추가

**Files:**
- Modify: `data/curriculum.json` (ch03 챕터 뒤, `chapters` 배열 안에 ch04 챕터 전체 추가)

**Interfaces:**
- Produces: `data/curriculum.json`에 `id: "ch04"` 챕터, 레슨 4개(`ch04-l01`~`l03`, `ch04-p01`)

- [ ] **Step 1: JSCPP 로컬 검증 하네스 준비**

아래 스크립트로 CppLab이 실제로 쓰는 JSCPP 번들을 내려받아 Node에서 실행 가능하게 만든다 (브라우저의 `<script>` 로딩을 Node 전역 셈으로 흉내내는 것):

```bash
mkdir -p /tmp/jscpp-verify && cd /tmp/jscpp-verify
curl -s -o JSCPP.es5.min.js "https://cdn.jsdelivr.net/gh/felixhao28/JSCPP@76e3534f04abf9c2547aa73ddca275e8935bed38/dist/JSCPP.es5.min.js"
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

- [ ] **Step 2: ch04 챕터를 curriculum.json에 삽입**

`data/curriculum.json`에서 ch03 챕터가 끝나고 `chapters` 배열이 닫히는 지점을 찾는다:

```json
            "expectedOutput": "1시간 6분 40초",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

이 블록을 아래로 교체한다 (ch03 챕터 뒤에 `,`를 추가하고 ch04 챕터 전체를 삽입):

```json
            "expectedOutput": "1시간 6분 40초",
            "checkType": "output"
          }
        }
      ]
    },
    {
      "id": "ch04",
      "title": "4. 조건문",
      "lessons": [
        {
          "id": "ch04-l01",
          "title": "if/else",
          "description": "`if (조건) { ... } else { ... }` 는 조건이 참이면 if 블록을, 거짓이면 else 블록을 실행해요. 파이썬의 `if:`/`else:` 와 같은 역할이지만, 조건을 **괄호**로 감싸고 블록은 **중괄호**로 묶는다는 점이 달라요 (콜론과 들여쓰기가 아니에요).",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int score = 85;\n    if (score >= 60) {\n        cout << \"합격\" << endl;\n    } else {\n        cout << \"불합격\" << endl;\n    }\n    return 0;\n}",
          "exercise": {
            "prompt": "`int` 변수 `age`에 20을 담고, 18 이상이면 `성인`, 아니면 `미성년자`를 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    // if/else로 판정해 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "성인",
            "checkType": "output"
          }
        },
        {
          "id": "ch04-l02",
          "title": "else if 체인",
          "description": "조건을 여러 개 순서대로 검사하려면 `else if`를 이어 써요. 파이썬의 `elif` 와 같은 역할이에요.\n\n위에서부터 차례로 검사해서 **처음 참이 되는 조건**의 블록만 실행돼요 — 그래서 등급처럼 구간을 나눌 때는 큰 값부터 검사하는 게 안전해요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int score = 75;\n    if (score >= 90) {\n        cout << \"A\" << endl;\n    } else if (score >= 80) {\n        cout << \"B\" << endl;\n    } else if (score >= 70) {\n        cout << \"C\" << endl;\n    } else {\n        cout << \"F\" << endl;\n    }\n    return 0;\n}",
          "exercise": {
            "prompt": "`int` 변수 `temp`에 28을 담고, 30 이상이면 `더움`, 20 이상이면 `적당`, 그 미만이면 `추움`을 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int temp = 28;\n    // else if 체인으로 판정해 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "적당",
            "checkType": "output"
          }
        },
        {
          "id": "ch04-l03",
          "title": "switch",
          "description": "`switch (식) { case 값: ...; break; default: ...; }` 은 하나의 값을 여러 경우와 비교할 때 `else if` 체인보다 깔끔하게 쓸 수 있어요. 파이썬에는 없는 문법이에요.\n\n⚠️ **흔한 함정**: `case` 블록 끝에 `break`를 빠뜨리면, 다음 `case`로 실행이 그대로 흘러내려가요(fall-through)! 이 성질을 역이용하면 여러 `case`를 묶어서 같은 동작을 시킬 수도 있어요 (예제 참고).",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int day = 3;\n    switch (day) {\n        case 1:\n            cout << \"월요일\" << endl;\n            break;\n        case 2:\n            cout << \"화요일\" << endl;\n            break;\n        case 3:\n            cout << \"수요일\" << endl;\n            break;\n        default:\n            cout << \"잘 모르겠어요\" << endl;\n    }\n    return 0;\n}",
          "exercise": {
            "prompt": "`int` 변수 `month`에 1을 담고, switch로 계절을 출력하세요: 12·1·2월은 `겨울`, 그 외는 `다른 계절`. (`case`를 이어 써서 break 없이 묶으면 세 달을 한 번에 처리할 수 있어요)",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int month = 1;\n    // switch로 계절을 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "겨울",
            "checkType": "output"
          }
        },
        {
          "id": "ch04-p01",
          "title": "도전 ★★ BMI 등급 판정",
          "description": "`if`/`else if`를 실전 계산에 조합해 보는 도전이에요.\n\nBMI(체질량지수) = 몸무게(kg) ÷ (키(m) × 키(m))",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    double bmi = 26.0;\n    if (bmi >= 25) {\n        cout << \"비만\" << endl;\n    } else if (bmi >= 23) {\n        cout << \"과체중\" << endl;\n    } else {\n        cout << \"정상\" << endl;\n    }\n    return 0;\n}",
          "exercise": {
            "prompt": "`double` 변수 `weight = 70`, `height = 1.75` 로 BMI(`weight / (height * height)`)를 구하고, 25 이상이면 `비만`, 23 이상이면 `과체중`, 그 미만이면 `정상`을 출력하세요.\n\n**통과 기준**\n- BMI 계산식을 직접 사용할 것 (결과를 미리 계산해서 숫자로 쓰면 안 돼요)\n- 출력: `정상`",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    double weight = 70;\n    double height = 1.75;\n    // bmi를 계산하고 판정해 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "정상",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

- [ ] **Step 3: JSON 유효성 확인**

Run: `node -e "const c=require('./data/curriculum.json'); console.log('chapters:', c.chapters.length, 'ok')"`
Expected: 에러 없이 `chapters: 4 ok` 출력 (ch01~ch04)

- [ ] **Step 4: 신규 4개 항목을 JSCPP로 재검증**

`/tmp/jscpp-verify/run.js`로 아래 4개를 각각 실행해 `data/curriculum.json`에 적힌 `exampleCode`가 에러 없이 실행되는지, `exercise`의 기대 출력이 아래와 정확히 일치하는지 확인한다 (전부 이미 검증됐지만, 옮겨 적으며 오타가 없는지 재확인하는 단계):

| id | exercise 검증용 완성 프로그램 | 기대 출력 |
|---|---|---|
| ch04-l01 | `starterCode`의 주석 자리에 `if (age >= 18) { cout << "성인" << endl; } else { cout << "미성년자" << endl; }` 를 채운 것 | `성인` |
| ch04-l02 | `if (temp >= 30) { cout << "더움" << endl; } else if (temp >= 20) { cout << "적당" << endl; } else { cout << "추움" << endl; }` | `적당` |
| ch04-l03 | `switch (month) { case 12: case 1: case 2: cout << "겨울" << endl; break; default: cout << "다른 계절" << endl; }` | `겨울` |
| ch04-p01 | `double bmi = weight / (height * height); if (bmi >= 25) cout << "비만" << endl; else if (bmi >= 23) cout << "과체중" << endl; else cout << "정상" << endl;` | `정상` |

Run 예시(ch04-l01): `node run.js '#include <iostream>\nusing namespace std;\nint main() { int age = 20; if (age >= 18) { cout << "성인" << endl; } else { cout << "미성년자" << endl; } return 0; }'`
Expected: `OK stdout:\n성인`

나머지 3개도 같은 방식으로 실행해 표의 기대 출력과 일치하는지 확인한다.

- [ ] **Step 5: Commit**

```bash
git add data/curriculum.json
git commit -m "feat: 4장 조건문 추가 (if/else·else if·switch, 도전 문제 1개)"
```

---

### Task 2: ch05 반복문 추가

**Files:**
- Modify: `data/curriculum.json` (ch04 챕터 뒤, `chapters` 배열 안에 ch05 챕터 전체 추가)

**Interfaces:**
- Consumes: Task 1에서 추가된 ch04 (챕터 순서상 선행)
- Produces: `data/curriculum.json`에 `id: "ch05"` 챕터, 레슨 5개(`ch05-l01`~`l04`, `ch05-p01`)

- [ ] **Step 1: JSCPP 로컬 검증 하네스 준비 (Task 1과 동일 — 이미 있으면 건너뜀)**

```bash
mkdir -p /tmp/jscpp-verify && cd /tmp/jscpp-verify
[ -f JSCPP.es5.min.js ] || curl -s -o JSCPP.es5.min.js "https://cdn.jsdelivr.net/gh/felixhao28/JSCPP@76e3534f04abf9c2547aa73ddca275e8935bed38/dist/JSCPP.es5.min.js"
[ -f run.js ] || cat > run.js << 'EOF'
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
```

- [ ] **Step 2: ch05 챕터를 curriculum.json에 삽입**

Task 1에서 ch04 챕터를 추가한 뒤 파일 끝은 이렇게 끝난다 (ch04-p01의 마지막 부분):

```json
            "expectedOutput": "정상",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

이 블록을 아래로 교체한다 (ch04 챕터 뒤에 `,`를 추가하고 ch05 챕터 전체를 삽입):

```json
            "expectedOutput": "정상",
            "checkType": "output"
          }
        }
      ]
    },
    {
      "id": "ch05",
      "title": "5. 반복문",
      "lessons": [
        {
          "id": "ch05-l01",
          "title": "for문",
          "description": "`for (초기값; 조건; 증감) { ... }` 은 정해진 횟수만큼 반복해요. 파이썬의 `for i in range(n):` 과 같은 역할을 하지만, C++엔 `range()`가 없어서 초기값·조건·증감을 직접 다 써야 해요.\n\n예: `for (int i = 1; i <= 5; i++)` 는 파이썬의 `for i in range(1, 6):` 과 같아요 (5까지 포함하려면 `<=` 를 씀).",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << i << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "for문으로 1부터 10까지의 합을 `sum` 변수에 누적한 뒤 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int sum = 0;\n    // for문으로 1~10까지 더하세요\n\n    cout << sum << endl;\n    return 0;\n}",
            "expectedOutput": "55",
            "checkType": "output"
          }
        },
        {
          "id": "ch05-l02",
          "title": "while문",
          "description": "`while (조건) { ... }` 은 조건이 참인 동안 반복해요. 파이썬의 `while` 과 개념은 똑같지만, 조건을 괄호로 감싸야 해요.\n\nfor문과 달리 반복 횟수가 미리 정해지지 않은 경우(예: 조건을 만족할 때까지)에 자주 써요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int i = 1;\n    while (i <= 5) {\n        cout << i << \" \";\n        i++;\n    }\n    cout << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`int n = 5;` 에서 시작해, while문으로 n을 출력하고 1씩 줄이는 걸 n이 0보다 큰 동안 반복하세요 (카운트다운).",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    // while문으로 카운트다운하세요\n\n    cout << endl;\n    return 0;\n}",
            "expectedOutput": "5 4 3 2 1",
            "checkType": "output"
          }
        },
        {
          "id": "ch05-l03",
          "title": "do-while문",
          "description": "`do { ... } while (조건);` 은 몸통을 **먼저 한 번 실행한 뒤에** 조건을 검사해요. `while`과 반대 순서라, 조건이 처음부터 거짓이어도 몸통은 최소 한 번은 실행돼요. 파이썬에는 없는 문법이에요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int i = 1;\n    do {\n        cout << i << \" \";\n        i++;\n    } while (i <= 3);\n    cout << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`int n = 10;` 에서, do-while문으로 `n`을 출력하고 1을 더하는 걸 `n < 10` 인 동안 반복하세요. (n이 이미 10이라 조건은 처음부터 거짓이지만, do-while이라 몸통은 딱 한 번 실행돼야 해요)",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 10;\n    // do-while로 n을 출력하세요 (조건: n < 10)\n\n    return 0;\n}",
            "expectedOutput": "10",
            "checkType": "output"
          }
        },
        {
          "id": "ch05-l04",
          "title": "break와 continue",
          "description": "`break`는 반복문을 즉시 빠져나가고, `continue`는 이번 반복만 건너뛰고 다음 반복으로 넘어가요. 파이썬과 이름·동작이 완전히 같아요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 10; i++) {\n        if (i % 2 == 0) continue;\n        if (i > 7) break;\n        cout << i << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "1부터 20까지 숫자 중 3의 배수는 건너뛰고(continue), 15보다 크면 반복을 멈추도록(break) for문을 작성해 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // for문 + continue + break로 출력하세요\n\n    cout << endl;\n    return 0;\n}",
            "expectedOutput": "1 2 4 5 7 8 10 11 13 14",
            "checkType": "output"
          }
        },
        {
          "id": "ch05-p01",
          "title": "도전 ★★★ 구구단 한 단 출력",
          "description": "for문 안에 for문을 넣으면(중첩 반복) 표 같은 데이터를 만들 수 있어요. 이번엔 한 단만 뽑아서 연습해요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 2; i++) {\n        for (int j = 1; j <= 3; j++) {\n            cout << i * j << \" \";\n        }\n        cout << endl;\n    }\n    return 0;\n}",
          "exercise": {
            "prompt": "`int dan = 7;` 의 구구단을 1단부터 9까지 `7 x 1 = 7` 형식으로 한 줄씩 출력하세요.\n\n**통과 기준**\n- for문을 사용할 것\n- 9줄 출력, 형식: `7 x N = 결과`",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int dan = 7;\n    // for문으로 구구단을 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

- [ ] **Step 3: JSON 유효성 확인**

Run: `node -e "const c=require('./data/curriculum.json'); console.log('chapters:', c.chapters.length, 'ok')"`
Expected: `chapters: 5 ok`

- [ ] **Step 4: 신규 5개 항목을 JSCPP로 재검증**

| id | exercise 검증용 완성 프로그램 (starterCode 빈칸을 채운 것) | 기대 출력 |
|---|---|---|
| ch05-l01 | `for (int i = 1; i <= 10; i++) { sum += i; }` | `55` |
| ch05-l02 | `while (n > 0) { cout << n << " "; n--; }` | `5 4 3 2 1` |
| ch05-l03 | `do { cout << n << endl; n++; } while (n < 10);` | `10` |
| ch05-l04 | `for (int i = 1; i <= 20; i++) { if (i % 3 == 0) continue; if (i > 15) break; cout << i << " "; }` | `1 2 4 5 7 8 10 11 13 14` |
| ch05-p01 | `for (int i = 1; i <= 9; i++) { cout << dan << " x " << i << " = " << dan * i << endl; }` | `7 x 1 = 7`부터 `7 x 9 = 63`까지 9줄 |

`/tmp/jscpp-verify/run.js`로 5개 모두 실행해 위 표와 일치하는지 확인한다 (Task 1 Step 4와 같은 방식).

- [ ] **Step 5: Commit**

```bash
git add data/curriculum.json
git commit -m "feat: 5장 반복문 추가 (for·while·do-while·break/continue, 도전 문제 1개)"
```

---

### Task 3: ch06 배열과 문자열 추가

**Files:**
- Modify: `data/curriculum.json` (ch05 챕터 뒤, `chapters` 배열 안에 ch06 챕터 전체 추가)

**Interfaces:**
- Consumes: Task 2에서 추가된 ch05 (챕터 순서상 선행)
- Produces: `data/curriculum.json`에 `id: "ch06"` 챕터, 레슨 5개(`ch06-l01`~`l04`, `ch06-p01`)

- [ ] **Step 1: JSCPP 로컬 검증 하네스 준비 (Task 1과 동일 — 이미 있으면 건너뜀)**

```bash
mkdir -p /tmp/jscpp-verify && cd /tmp/jscpp-verify
[ -f JSCPP.es5.min.js ] || curl -s -o JSCPP.es5.min.js "https://cdn.jsdelivr.net/gh/felixhao28/JSCPP@76e3534f04abf9c2547aa73ddca275e8935bed38/dist/JSCPP.es5.min.js"
[ -f run.js ] || cat > run.js << 'EOF'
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
```

- [ ] **Step 2: ch06 챕터를 curriculum.json에 삽입**

Task 2에서 ch05 챕터를 추가한 뒤 파일 끝은 이렇게 끝난다 (ch05-p01의 마지막 부분):

```json
            "expectedOutput": "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63",
            "checkType": "output"
          }
        }
      ]
    }
  ]
}
```

이 블록을 아래로 교체한다 (ch05 챕터 뒤에 `,`를 추가하고 ch06 챕터 전체를 삽입):

```json
            "expectedOutput": "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63",
            "checkType": "output"
          }
        }
      ]
    },
    {
      "id": "ch06",
      "title": "6. 배열과 문자열",
      "lessons": [
        {
          "id": "ch06-l01",
          "title": "배열 기초",
          "description": "배열은 같은 자료형의 값을 여러 개 나란히 담는 상자예요. `int scores[5] = {90, 85, 100, 70, 95};` 처럼 크기와 초깃값을 함께 정해요. 파이썬 리스트와 비슷하지만, **크기가 고정**되고 **한 가지 자료형만** 담을 수 있어요.\n\n인덱스는 파이썬처럼 0부터 시작해요. `sizeof(배열) / sizeof(배열[0])` 으로 배열의 원소 개수를 구할 수 있어요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int scores[5] = {90, 85, 100, 70, 95};\n    cout << scores[0] << \" \" << scores[2] << endl;\n    scores[1] = 88;\n    cout << scores[1] << endl;\n    cout << sizeof(scores) / sizeof(scores[0]) << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`int nums[5] = {1, 2, 3, 4, 5};` 를 만들고, for문으로 모든 원소를 더해 `sum` 에 담아 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {1, 2, 3, 4, 5};\n    int sum = 0;\n    // for문으로 합을 구하세요\n\n    cout << sum << endl;\n    return 0;\n}",
            "expectedOutput": "15",
            "checkType": "output"
          }
        },
        {
          "id": "ch06-l02",
          "title": "char 배열로 문자열 만들기",
          "description": "CppLab이 쓰는 C++ 서브셋은 `std::string`을 지원하지 않아요. 대신 **char 배열**로 여러 글자를 담아요: `char name[20] = \"CppLab\";` 처럼 큰따옴표로 초기화하면 문자들이 배열에 순서대로 들어가요.\n\n`cout << name` 처럼 char 배열을 통째로 출력하면 담긴 글자가 전부 나와요. 배열이라서 `name[0]` 처럼 인덱스로 한 글자씩 꺼낼 수도 있어요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    char name[20] = \"CppLab\";\n    cout << name << endl;\n    cout << name[0] << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`char greeting[30] = \"hello cpp\";` 를 만들고 전체를 출력한 뒤, 7번째 글자(인덱스 6, `c`)를 따로 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    char greeting[30] = \"hello cpp\";\n    // 전체 출력 후 greeting[6]을 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "hello cpp\nc",
            "checkType": "output"
          }
        },
        {
          "id": "ch06-l03",
          "title": "<cstring> 문자열 함수",
          "description": "`<cstring>` 헤더는 char 배열(문자열)을 다루는 함수를 모아둔 표준 라이브러리예요.\n\n- `strlen(문자열)` — 길이를 구해요 (파이썬의 `len()`)\n- `strcat(문자열1, 문자열2)` — 문자열2를 문자열1 뒤에 이어 붙여요 (문자열1의 공간이 충분해야 해요)\n- `strcmp(문자열1, 문자열2)` — 같으면 `0`, 다르면 0이 아닌 값을 돌려줘요 (파이썬의 `==` 대신 씀 — char 배열은 `==`로 비교하면 안 돼요!)",
          "exampleCode": "#include <iostream>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    char name[20] = \"hello\";\n    cout << strlen(name) << endl;\n    strcat(name, \" world\");\n    cout << name << endl;\n    cout << strcmp(\"abc\", \"abc\") << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`char word[20] = \"cat\";` 의 길이를 출력하고, `strcmp` 로 `\"cat\"` 과 같은지 검사해 같으면 `일치`, 다르면 `불일치` 를 출력하세요.",
            "starterCode": "#include <iostream>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    char word[20] = \"cat\";\n    // strlen과 strcmp를 사용하세요\n\n    return 0;\n}",
            "expectedOutput": "3\n일치",
            "checkType": "output"
          }
        },
        {
          "id": "ch06-l04",
          "title": "배열 순회 응용 — 최댓값 찾기",
          "description": "배열을 처음부터 끝까지 훑으면서 값을 비교·누적하면 최댓값, 최솟값, 합계 같은 통계를 구할 수 있어요.\n\n요령: **첫 번째 원소를 정답 후보로 미리 정해두고**, 나머지 원소들과 하나씩 비교하며 후보를 갱신해요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {3, 7, 2, 9, 4};\n    int maxVal = nums[0];\n    for (int i = 1; i < 5; i++) {\n        if (nums[i] > maxVal) {\n            maxVal = nums[i];\n        }\n    }\n    cout << maxVal << endl;\n    return 0;\n}",
          "exercise": {
            "prompt": "`int nums[6] = {12, 45, 3, 89, 22, 67};` 에서 최솟값을 찾아 출력하세요.",
            "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[6] = {12, 45, 3, 89, 22, 67};\n    // 최솟값을 찾아 출력하세요\n\n    return 0;\n}",
            "expectedOutput": "3",
            "checkType": "output"
          }
        },
        {
          "id": "ch06-p01",
          "title": "도전 ★★★ 특정 값 개수 세기",
          "description": "배열 순회로 원하는 조건을 만족하는 원소의 **개수**를 세는 도전이에요. 최댓값 찾기와 패턴이 비슷해요 — 후보 변수 대신 카운터 변수를 0으로 시작해서 조건에 맞을 때마다 늘려요.",
          "exampleCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {4, 8, 15, 16, 23};\n    int target = 15;\n    int foundIndex = -1;\n    for (int i = 0; i < 5; i++) {\n        if (nums[i] == target) {\n            foundIndex = i;\n        }\n    }\n    cout << foundIndex << endl;\n    return 0;\n}",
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

- [ ] **Step 3: JSON 유효성 확인**

Run: `node -e "const c=require('./data/curriculum.json'); let n=0; for(const ch of c.chapters) n+=ch.lessons.length; console.log('chapters:', c.chapters.length, 'lessons:', n)"`
Expected: `chapters: 6 lessons: 27` (기존 13 + 신규 14)

- [ ] **Step 4: 신규 5개 항목을 JSCPP로 재검증**

| id | exercise 검증용 완성 프로그램 (starterCode 빈칸을 채운 것) | 기대 출력 |
|---|---|---|
| ch06-l01 | `for (int i = 0; i < 5; i++) { sum += nums[i]; }` | `15` |
| ch06-l02 | `cout << greeting << endl; cout << greeting[6] << endl;` | `hello cpp` / `c` (2줄) |
| ch06-l03 | `cout << strlen(word) << endl; if (strcmp(word, "cat") == 0) { cout << "일치" << endl; } else { cout << "불일치" << endl; }` | `3` / `일치` (2줄) |
| ch06-l04 | `int minVal = nums[0]; for (int i = 1; i < 6; i++) { if (nums[i] < minVal) { minVal = nums[i]; } }` | `3` |
| ch06-p01 | `for (int i = 0; i < 7; i++) { if (scores[i] == target) { count++; } }` | `2` |

`/tmp/jscpp-verify/run.js`로 5개 모두 실행해 위 표와 일치하는지 확인한다.

- [ ] **Step 5: Commit**

```bash
git add data/curriculum.json
git commit -m "feat: 6장 배열과 문자열 추가 (배열·char 배열·cstring·순회 응용, 도전 문제 1개)"
```

---

### Task 4: 자동 스키마 테스트 신설

**Files:**
- Create: `tests/curriculum-data.test.js`
- Modify: `package.json` (`scripts.test` 추가)

**Interfaces:**
- Consumes: Task 1~3에서 완성된 `data/curriculum.json` (6챕터, 27레슨)
- Produces: `node --test` 명령으로 실행 가능한 스키마 검증 테스트

CppLab은 현재 `tests/` 디렉터리도 `package.json`의 `test` 스크립트도 없다. PyLab의 `tests/curriculum-data.test.js`를 CppLab 스키마(레슨에 `starterCode`/`expectedOutput`/`checkType`이 `exercise` 하위에 있는 구조는 PyLab과 동일)에 맞게 그대로 가져온다.

- [ ] **Step 1: 실패하는 테스트 작성**

`tests/curriculum-data.test.js` 파일을 만든다:

```javascript
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = JSON.parse(
  readFileSync(new URL("../data/curriculum.json", import.meta.url), "utf8")
);

test("커리큘럼: version 1, 챕터 6개 이상, 총 레슨 20개 이상", () => {
  assert.equal(data.version, 1);
  assert.ok(data.chapters.length >= 6, `챕터 수: ${data.chapters.length}`);
  const total = data.chapters.reduce((n, ch) => n + ch.lessons.length, 0);
  assert.ok(total >= 20, `총 레슨 수: ${total}`);
  for (const ch of data.chapters) {
    assert.ok(ch.id && ch.title, `챕터 필수 필드: ${ch.id}`);
    assert.ok(ch.lessons.length >= 3, `${ch.id} 레슨 수`);
  }
});

test("레슨: 필수 필드, id 규칙, 중복 없음, 연습 문제 스키마", () => {
  const seen = new Set();
  for (const ch of data.chapters) {
    for (const l of ch.lessons) {
      assert.ok(l.id.startsWith(ch.id + "-"), `${l.id}는 ${ch.id}- 로 시작`);
      assert.ok(!seen.has(l.id), `중복 id: ${l.id}`);
      seen.add(l.id);
      assert.equal(typeof l.title, "string");
      assert.ok(l.description.length > 0, `${l.id} 설명 없음`);
      assert.equal(typeof l.exampleCode, "string");
      const ex = l.exercise;
      assert.ok(ex.prompt.length > 0, `${l.id} 문제 없음`);
      assert.equal(typeof ex.starterCode, "string");
      assert.ok(["ran", "output"].includes(ex.checkType), `${l.id} checkType`);
      if (ex.checkType === "output") {
        assert.ok(typeof ex.expectedOutput === "string" && ex.expectedOutput.length > 0);
      } else {
        assert.equal(ex.expectedOutput, null);
      }
    }
  }
});
```

이 파일이 CppLab의 실제 `data/curriculum.json`을 읽으므로, 파일을 만든 시점에 이미 테스트는 통과 상태다 (PyLab 때와 달리 "실패 확인" 단계가 의미 없음 — 데이터는 Task 1~3에서 이미 올바르게 채워져 있다). 대신 다음 단계에서 통과를 확인한다.

- [ ] **Step 2: package.json에 test 스크립트 추가**

`package.json`을 찾는다:

```json
{
  "name": "cpplab",
  "private": true,
  "type": "module"
}
```

아래로 교체한다:

```json
{
  "name": "cpplab",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test"
  }
}
```

- [ ] **Step 3: 테스트 실행 확인**

Run: `npm test`
Expected: 2개 테스트 모두 통과 (`✔ 커리큘럼: version 1...`, `✔ 레슨: 필수 필드...`), `tests 2`, `pass 2`, `fail 0`

- [ ] **Step 4: Commit**

```bash
git add tests/curriculum-data.test.js package.json
git commit -m "test: 커리큘럼 데이터 스키마 검증 테스트 신설"
```

---

### Task 5: 브라우저 수동 스모크 테스트

**Files:** 없음 (검증 전용 태스크)

**Interfaces:**
- Consumes: Task 1~4에서 완성된 전체 콘텐츠

- [ ] **Step 1: 로컬 서버 실행**

Run: `cd CppLab && python -m http.server 8000` (백그라운드 실행 권장)

- [ ] **Step 2: 브라우저에서 http://localhost:8000 접속 후 확인**

- 사이드바 커리큘럼 트리에 4장 조건문(3레슨+도전), 5장 반복문(4레슨+도전), 6장 배열과 문자열(4레슨+도전)이 순서대로 보이는지 확인
- ch04-l01("if/else") 클릭 → [예제 코드] 로드 → [▶ 실행] → "합격" 출력 확인
- ch04-l01 → 연습문제 정답(`if (age >= 18) { cout << "성인" << endl; } else { cout << "미성년자" << endl; }`)을 채워 넣고 [정답 확인] → 통과(✓)로 바뀌는지 확인
- ch05-p01("도전 ★★★ 구구단 한 단 출력")까지 사이드바에서 스크롤해 6장 끝까지 항목이 다 보이는지 확인
- ch06-l03("<cstring> 문자열 함수")의 예제 코드를 실행해 `5` / `hello world` / `0` 세 줄이 출력되는지 확인

- [ ] **Step 3: 브라우저 콘솔 에러 확인**

개발자 도구(F12) 콘솔에 빨간 에러가 없는지 확인 (JSCPP 로드 에러, JSON 파싱 에러 등)

- [ ] **Step 4: 로컬 서버 종료**

터미널에서 `Ctrl+C`

이 태스크는 코드/데이터 변경이 없으므로 커밋하지 않는다. 문제를 발견하면 해당 Task로 돌아가 수정 후 다시 커밋한다.

---

## 완료 기준 (spec §6 그대로)

1. `data/curriculum.json`에 4~6챕터(11레슨 + 도전 문제 3개 = 14개 항목)가 추가되고, 기존 1~3챕터·스키마는 변경되지 않는다.
2. 모든 신규 레슨의 `exampleCode`와 `exercise` 정답이 실제 JSCPP 실행 결과와 정확히 일치한다 (이 계획 문서 작성 시점에 이미 검증 완료, 각 태스크에서 재확인).
3. `tests/curriculum-data.test.js`(`node --test`)가 전부 통과한다.
4. 브라우저에서 4~6챕터 레슨과 도전 문제가 정상적으로 로드·채점된다 (Task 5 수동 스모크 테스트).
