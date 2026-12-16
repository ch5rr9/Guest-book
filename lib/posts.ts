import { getSupabase } from "./supabase.ts";

// posts 표의 글 하나 (SPEC.md의 데이터 표와 같은 칸)
export type Post = {
  id: string;
  name: string;
  message: string;
  created_at: string;
};

// 고치려는 글이 이미 지워졌을 때
export class GoneError extends Error {}

// 관리자 비밀번호 때문에 막혔을 때. lines는 화면에 보여 줄 이유
export class PinError extends Error {
  lines: string[];
  constructor(lines: string[]) {
    super(lines.join(" "));
    this.lines = lines;
  }
}

const COLUMNS = "id, name, message, created_at";
const MAX_POSTS = 200;

// 이만큼 기다려도 답이 없으면 실패로 본다.
const TIMEOUT_MS = 15_000;

// 같은 번호의 글이 이미 있을 때 표가 돌려주는 오류 번호
const DUPLICATE = "23505";

// GET: 최신순으로 최근 200개. 시각이 같으면 번호 순서로 고정한다.
export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await getSupabase()
    .from("posts")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(MAX_POSTS)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  if (error) throw error;
  return data;
}

// POST: 번호, 이름, 한마디를 보내고 저장된 글 하나를 돌려받는다.
// 저장됐는데 답만 끊긴 글을 같은 번호로 다시 보내면, 새로 만들지 않고 있던 글을 돌려준다.
export async function addPost(id: string, name: string, message: string): Promise<Post> {
  const posts = getSupabase().from("posts");
  const { data, error } = await posts
    .insert({ id, name: name.trim(), message: message.trim() })
    .select(COLUMNS)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS))
    .single();
  if (!error) return data;
  if (error.code !== DUPLICATE) throw error;

  const saved = await posts
    .select(COLUMNS)
    .eq("id", id)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS))
    .single();
  if (saved.error) throw saved.error;
  return saved.data;
}

// supabase/admin-pin.sql의 함수들이 돌려주는 답
type PinAnswer =
  | { status: "ok"; post?: Post }
  | { status: "gone" }
  | { status: "wrong"; left: number }
  | { status: "locked"; minutes: number }
  | { status: "unset" };

// 비밀번호가 필요한 일을 표에 부탁한다. 비밀번호는 표가 검사하고, 막히면 이유를 알린다.
async function askWithPin(work: string, values: Record<string, string>) {
  const { data, error } = await getSupabase()
    .rpc(work, values)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  if (error) throw error;
  const answer = data as PinAnswer;
  switch (answer.status) {
    case "ok":
      return answer;
    case "gone":
      throw new GoneError("이미 지워진 글");
    case "wrong":
      throw new PinError(["비밀번호가 달라요.", `${answer.left}번 더 틀리면 잠겨요.`]);
    case "locked":
      throw new PinError(["여러 번 틀려서 잠겼어요.", `${waitText(answer.minutes)} 뒤에 해 주세요.`]);
    case "unset":
      throw new PinError(["아직 비밀번호를", "정하지 않았어요."]);
    default:
      throw new Error("알 수 없는 답");
  }
}

function waitText(minutes: number): string {
  return minutes < 60 ? `${minutes}분` : `${Math.ceil(minutes / 60)}시간`;
}

// 관리자 비밀번호가 맞는지 확인한다. 틀리면 PinError
export async function checkPin(pin: string): Promise<void> {
  await askWithPin("check_admin_pin", { pin });
}

// PATCH: 이름과 한마디를 고치고, 고친 글을 돌려받는다.
export async function editPost(
  pin: string,
  id: string,
  name: string,
  message: string,
): Promise<Post> {
  const { post } = await askWithPin("edit_post", {
    pin,
    post_id: id,
    new_name: name.trim(),
    new_message: message.trim(),
  });
  if (!post) throw new Error("고친 글이 오지 않음");
  return post;
}

// DELETE: 글 하나를 지운다. 다른 사람이 먼저 지웠어도 성공으로 본다.
export async function deletePost(pin: string, id: string): Promise<void> {
  await askWithPin("delete_post", { pin, post_id: id });
}

const koreanTime = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

// 예: 12월 15일 오후 1:20
export function formatKoreanTime(createdAt: string): string {
  return koreanTime.format(new Date(createdAt));
}
