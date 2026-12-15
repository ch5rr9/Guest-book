import type { Post } from "./posts";

// 첫 화면을 보기 위한 가짜 글. Supabase를 연결하면(2-2) 이 파일을 지운다.
export const fakePosts: Post[] = [
  { id: 1, name: "도토리", message: "체육대회 때 응원해 줘서 고마웠어", created_at: "2026-12-14T07:31:00Z" },
  { id: 2, name: "민들레", message: "시험 끝나면 다 같이 사진 찍자. 한 명도 빠지면 안 돼!", created_at: "2026-12-15T00:42:00Z" },
  { id: 3, name: "하늘", message: "오늘 급식 진짜 맛있었다. 내일도 같이 먹자!", created_at: "2026-12-15T04:20:00Z" },
];
