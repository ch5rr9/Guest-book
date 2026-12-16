// 약속: 빈칸이나 글자 수를 넘긴 글은 저장되지 않는다 (SPEC.md)
import assert from "node:assert/strict";
import { test } from "node:test";
import { validatePin, validatePost } from "../lib/validate.ts";

const ok = {};

test("알맞은 글은 막지 않는다", () => {
  assert.deepEqual(validatePost("별명", "반가워"), ok);
});

test("빈칸, 공백, 눈에 안 보이는 글자만 쓴 글은 막는다", () => {
  for (const blank of ["", "   ", "\n\t", "​", "ㅤ", "⠀"]) {
    assert.deepEqual(validatePost(blank, blank), {
      name: "이름을 적어 주세요.",
      message: "한마디를 적어 주세요.",
    });
  }
});

test("이름은 20자, 한마디는 100자까지 된다", () => {
  assert.deepEqual(validatePost("가".repeat(20), "나".repeat(100)), ok);
  assert.deepEqual(validatePost("가".repeat(21), "나".repeat(103)), {
    name: "이름이 1자 넘쳤어요.",
    message: "한마디가 3자 넘쳤어요.",
  });
});

test("아주 긴 글은 짧게 알린다", () => {
  assert.deepEqual(validatePost("가".repeat(200), "나".repeat(300)), {
    name: "이름이 너무 길어요.",
    message: "한마디가 너무 길어요.",
  });
});

test("앞뒤 공백은 글자 수에 넣지 않고, 이모지는 한 글자로 센다", () => {
  assert.deepEqual(validatePost(`  ${"가".repeat(20)}  `, ` ${"나".repeat(100)} `), ok);
  assert.deepEqual(validatePost("😀".repeat(20), "😀".repeat(100)), ok);
});

test("관리자 비밀번호는 숫자 4자리여야 한다", () => {
  assert.equal(validatePin("0123"), undefined);
  for (const bad of ["", "123", "12345", "12a4", "１２３４"]) {
    assert.equal(validatePin(bad), "숫자 4자리를 적어 주세요.");
  }
});
