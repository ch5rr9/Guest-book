import { getSupabase } from "./supabase";

// posts 표의 글 하나 (SPEC.md의 데이터 표와 같은 칸)
export type Post = {
  id: number;
  name: string;
  message: string;
  created_at: string;
};

const COLUMNS = "id, name, message, created_at";
const MAX_POSTS = 200;

// GET: 최신순으로 최근 200개. 시각이 같으면 번호가 큰 글이 먼저 온다.
export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await getSupabase()
    .from("posts")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(MAX_POSTS);
  if (error) throw error;
  return data;
}

// POST: 이름과 한마디만 보내고, 저장된 글 하나를 돌려받는다.
export async function addPost(name: string, message: string): Promise<Post> {
  const { data, error } = await getSupabase()
    .from("posts")
    .insert({ name: name.trim(), message: message.trim() })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data;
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
