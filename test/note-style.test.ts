// 약속: 카드마다 색과 글씨체가 다르다 (SPEC.md)
import assert from "node:assert/strict";
import { test } from "node:test";
import { noteLookFor } from "../lib/note-style.ts";

const looks = Array.from({ length: 200 }, (_, order) => noteLookFor(order));

test("카드 200장의 종이 색이 하나도 겹치지 않는다", () => {
  assert.equal(new Set(looks.map(({ paper }) => paper)).size, 200);
});

test("글씨체 16종을 차례로 쓰고, 48장까지는 글씨 모양이 겹치지 않는다", () => {
  assert.equal(new Set(looks.slice(0, 16).map(({ font }) => font)).size, 16);
  assert.equal(new Set(looks.slice(0, 48).map(({ font, variant }) => `${font} ${variant}`)).size, 48);
  assert.ok(looks.every(({ font }) => font >= 1 && font <= 16));
});

test("같은 순서의 카드는 언제나 같은 모습이다", () => {
  assert.deepEqual(noteLookFor(37), noteLookFor(37));
});
