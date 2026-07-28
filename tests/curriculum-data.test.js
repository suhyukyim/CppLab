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
        assert.ok(
          typeof ex.expectedOutput === "string" && ex.expectedOutput.length > 0,
          `${l.id} 예상 출력 없음`
        );
      } else {
        assert.equal(ex.expectedOutput, null);
      }
    }
  }
});
