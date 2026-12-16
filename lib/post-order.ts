import type { Post } from "./posts.ts";

// 화면에 보일 글의 순서를 정한다: 최신순, 시각이 같으면 번호 순서로 고정 (표에서 불러올 때와 같은 순서).
// 시각은 표가 준 글자 그대로 비교한다. 날짜로 바꾸면 1000분의 1초보다 작은 차이가 사라진다.
export function newestFirst(posts: Post[]): Post[] {
  return [...posts].sort(
    (a, b) => descending(a.created_at, b.created_at) || descending(a.id, b.id),
  );
}

function descending(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? 1 : -1;
}
