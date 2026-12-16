// 약속: 글을 남길 수 있고, 관리자 비밀번호를 알아야 고치고 지울 수 있다. 시각은 한국 시각으로 보인다 (SPEC.md)
// 가짜 답만 쓴다. 실제 Supabase 표에는 연결하지 않는다.
import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import {
  addPost,
  checkPin,
  deletePost,
  editPost,
  fetchPosts,
  formatKoreanTime,
  GoneError,
  PinError,
} from "../lib/posts.ts";

// 진짜 주소와 키가 아닌 가짜 값
process.env.NEXT_PUBLIC_SUPABASE_URL = "http://fake.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "fake";

const saved = { id: "1", name: "하늘", message: "안녕", created_at: "2026-12-16T00:00:00+00:00" };
// 진짜 비밀번호가 아닌 시험용 숫자
const PIN = "0000";
const denied = () => Response.json({ code: "42501", message: "거절" }, { status: 401 });

// 정해 둔 답을 차례로 돌려주고, 무엇을 부탁받았는지 적어 두는 가짜 표
function fakeTable(t: TestContext, ...answers: Response[]) {
  const asked: { to: string; method: string; id: string | null; body: unknown }[] = [];
  t.mock.method(globalThis, "fetch", async (input: string | URL, init: RequestInit = {}) => {
    asked.push({
      to: new URL(input).pathname.replace("/rest/v1/", ""),
      method: init.method ?? "GET",
      id: new URL(input).searchParams.get("id"),
      body: init.body ? JSON.parse(String(init.body)) : null,
    });
    const answer = answers.shift();
    assert.ok(answer, "정해 둔 것보다 많이 부탁했다");
    return answer;
  });
  return asked;
}

test("남기기: 앞뒤 공백을 빼고 번호, 이름, 한마디만 보낸다", async (t) => {
  const asked = fakeTable(t, Response.json(saved, { status: 201 }));
  assert.deepEqual(await addPost("1", " 하늘 ", " 안녕\n"), saved);
  assert.deepEqual(asked, [
    { to: "posts", method: "POST", id: null, body: { id: "1", name: "하늘", message: "안녕" } },
  ]);
});

test("남기기: 이미 저장된 글을 다시 보내면 새로 만들지 않고 있던 글을 돌려준다", async (t) => {
  const duplicate = Response.json({ code: "23505", message: "겹침" }, { status: 409 });
  const asked = fakeTable(t, duplicate, Response.json(saved));
  assert.deepEqual(await addPost("1", "하늘", "안녕"), saved);
  assert.deepEqual(asked.map(({ method, id }) => [method, id]), [["POST", null], ["GET", "eq.1"]]);
});

test("비밀번호 확인: 맞으면 지나가고, 틀림, 잠김, 아직 안 정함은 이유를 알린다", async (t) => {
  const asked = fakeTable(
    t,
    Response.json({ status: "ok" }),
    Response.json({ status: "wrong", left: 3 }),
    Response.json({ status: "locked", minutes: 10 }),
    Response.json({ status: "unset" }),
  );
  await checkPin(PIN);
  assert.deepEqual(asked, [
    { to: "rpc/check_admin_pin", method: "POST", id: null, body: { pin: PIN } },
  ]);
  const lines = async () => {
    const error = await checkPin(PIN).catch((reason) => reason);
    assert.ok(error instanceof PinError);
    return error.lines;
  };
  assert.deepEqual(await lines(), ["비밀번호가 달라요.", "3번 더 틀리면 잠겨요."]);
  assert.deepEqual(await lines(), ["여러 번 틀려서 잠겼어요.", "10분 뒤에 해 주세요."]);
  assert.deepEqual(await lines(), ["아직 비밀번호를", "정하지 않았어요."]);
});

test("고치기: 비밀번호와 함께 고른 글의 이름과 한마디만 보낸다", async (t) => {
  const edited = { ...saved, message: "고친 글" };
  const asked = fakeTable(t, Response.json({ status: "ok", post: edited }));
  assert.deepEqual(await editPost(PIN, "1", " 하늘 ", " 고친 글 "), edited);
  assert.deepEqual(asked, [
    {
      to: "rpc/edit_post",
      method: "POST",
      id: null,
      body: { pin: PIN, post_id: "1", new_name: "하늘", new_message: "고친 글" },
    },
  ]);
});

test("고치기: 이미 지워진 글이면 그렇게 알린다", async (t) => {
  fakeTable(t, Response.json({ status: "gone" }));
  await assert.rejects(editPost(PIN, "1", "하늘", "안녕"), GoneError);
});

test("지우기: 비밀번호와 함께 고른 글 하나만 지운다", async (t) => {
  const asked = fakeTable(t, Response.json({ status: "ok" }));
  await deletePost(PIN, "1");
  assert.deepEqual(asked, [
    { to: "rpc/delete_post", method: "POST", id: null, body: { pin: PIN, post_id: "1" } },
  ]);
});

test("고치기, 지우기: 비밀번호가 틀리면 성공한 척하지 않는다", async (t) => {
  const wrong = () => Response.json({ status: "wrong", left: 4 });
  fakeTable(t, wrong(), wrong());
  await assert.rejects(editPost(PIN, "1", "하늘", "안녕"), PinError);
  await assert.rejects(deletePost(PIN, "1"), PinError);
});

test("표가 거절하면 성공한 척하지 않고 실패를 알린다", async (t) => {
  fakeTable(t, denied(), denied(), denied(), denied(), denied());
  const refused = { code: "42501" };
  await assert.rejects(fetchPosts(), refused);
  await assert.rejects(addPost("1", "하늘", "안녕"), refused);
  await assert.rejects(checkPin(PIN), refused);
  await assert.rejects(editPost(PIN, "1", "하늘", "안녕"), refused);
  await assert.rejects(deletePost(PIN, "1"), refused);
});

test("시각은 한국 시각으로 보인다", () => {
  assert.equal(formatKoreanTime("2026-12-15T04:20:00+00:00"), "12월 15일 오후 1:20");
  // 세계 표준시로는 15일이지만 한국은 이미 16일이다.
  assert.equal(formatKoreanTime("2026-12-15T15:05:00+00:00"), "12월 16일 오전 12:05");
});
