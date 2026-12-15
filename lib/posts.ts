// posts 표의 글 하나 (SPEC.md의 데이터 표와 같은 칸)
export type Post = {
  id: number;
  name: string;
  message: string;
  created_at: string;
};

// 최신순. 시각이 같으면 번호가 큰 글이 먼저 온다.
export function sortNewestFirst(posts: Post[]): Post[] {
  return [...posts].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id,
  );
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
