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

// PATCH: 이름과 한마디를 고치고, 고친 글을 돌려받는다.
export async function editPost(id: string, name: string, message: string): Promise<Post> {
  const { data, error } = await getSupabase()
    .from("posts")
    .update({ name: name.trim(), message: message.trim() })
    .eq("id", id)
    .select(COLUMNS)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS))
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new GoneError("이미 지워진 글");
  return data;
}

// DELETE: 글 하나를 지운다. 다른 친구가 먼저 지웠어도 성공으로 본다.
export async function deletePost(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from("posts")
    .delete()
    .eq("id", id)
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
  if (error) throw error;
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
