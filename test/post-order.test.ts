// 약속: 목록이 최신순으로 보인다 (SPEC.md)
// 가짜 글만 쓴다. 실제 Supabase 표에는 연결하지 않는다.
import assert from "node:assert/strict";
import { test } from "node:test";
import { newestFirst } from "../lib/post-order.ts";
import { fetchPosts, type Post } from "../lib/posts.ts";

function note(id: string, created_at: string): Post {
  return { id, name: "친구", message: `${id} 글`, created_at };
}

const morning = note("아침", "2026-12-16T00:00:00+00:00");
const noon = note("점심", "2026-12-16T03:00:00+00:00");
const evening = note("저녁", "2026-12-16T09:00:00+00:00");

const ids = (posts: Post[]) => posts.map(({ id }) => id);

// 진짜 표처럼, 부탁받은 순서(order)와 개수(limit)대로만 글을 돌려주는 가짜 표
function fakeTable(rows: Post[]): typeof fetch {
  return async (input) => {
    const asked = new URL(input instanceof Request ? input.url : input).searchParams;
    const rules = (asked.get("order") ?? "").split(",").filter(Boolean);
    const sorted = [...rows].sort((a, b) => {
      for (const rule of rules) {
        const [column, direction] = rule.split(".") as [keyof Post, string];
        if (a[column] === b[column]) continue;
        return a[column] < b[column] === (direction === "desc") ? 1 : -1;
      }
      return 0;
    });
    return Response.json(sorted.slice(0, Number(asked.get("limit") ?? rows.length)));
  };
}

test("표에서 불러올 때: 가장 새 글부터 최근 200개를 받아 온다", async (t) => {
  // 진짜 주소와 키가 아닌 가짜 값
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://fake.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "fake";
  const old = Array.from({ length: 200 }, (_, i) =>
    note(`예전${i}`, new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString()),
  );
  t.mock.method(globalThis, "fetch", fakeTable([noon, ...old, evening, morning]));

  const loaded = await fetchPosts();

  assert.equal(loaded.length, 200);
  assert.deepEqual(ids(loaded).slice(0, 4), ["저녁", "점심", "아침", "예전199"]);
});

test("화면에 모을 때: 어떤 순서로 도착해도 새 글이 맨 앞에 온다", () => {
  assert.deepEqual(ids(newestFirst([noon, morning, evening])), ["저녁", "점심", "아침"]);
});

test("늦게 확인된 예전 글이 친구의 더 새 글 앞으로 끼어들지 않는다", () => {
  const lateButOld = morning;
  assert.deepEqual(ids(newestFirst([lateButOld, evening, noon])), ["저녁", "점심", "아침"]);
});

test("시각이 똑같은 글은 번호 순서로 고정된다", () => {
  const a = note("a", noon.created_at);
  const b = note("b", noon.created_at);
  assert.deepEqual(ids(newestFirst([a, b])), ["b", "a"]);
  assert.deepEqual(ids(newestFirst([b, a])), ["b", "a"]);
});
