import { useLayoutEffect, useRef } from "react";
import type { Post } from "@/lib/posts";
import { NoteCard } from "./note-card";
import type { NoteAction } from "./note-dialog";
import { PageScene } from "./page-scene";
import styles from "./book-page.module.css";

export type Side = "left" | "right" | "whole";

type Props = {
  posts: Post[];
  // 펼친 자리. 풍경을 정한다.
  index: number;
  // 이 쪽에 붙일 첫 쪽지와 장수
  first: number;
  cards: number;
  side: Side;
  // 넘어가는 종이처럼 잠깐만 보일 때, 지금부터 몇 밀리초 뒤의 모습으로 멈춰 둘지 정한다.
  still?: number;
  freshId: string | null;
  onAct: (post: Post, action: NoteAction) => void;
};

// 책을 여닫을 때 휙 지나가는, 쪽지가 없는 쪽. 풍경만 그린다.
export function BlankPage({ index, side }: Pick<Props, "index" | "side">) {
  return (
    <div className={styles.page} data-side={side}>
      <PageScene index={index} side={side} simple />
    </div>
  );
}

// 책의 한 쪽. 풍경 위에 쪽지를 붙인다.
export function BookPage({ posts, index, first, cards, side, still, freshId, onAct }: Props) {
  const page = useRef<HTMLDivElement>(null);

  // 되풀이되는 움직임을 모두 같은 시계에 맞춘다. 그래야 가운데를 지나는 버스가 끊기지 않고,
  // 책장이 넘어간 뒤에도 풍경과 쪽지가 튀지 않는다.
  useLayoutEffect(() => {
    const now = Number(document.timeline.currentTime ?? 0);
    for (const motion of page.current?.getAnimations({ subtree: true }) ?? []) {
      if (motion.effect?.getTiming().iterations !== Infinity) continue;
      if (still === undefined) {
        motion.startTime = 0;
      } else {
        motion.pause();
        motion.currentTime = now + still;
      }
    }
  }, [posts, index, first, cards, side, still]);

  return (
    <div ref={page} className={styles.page} data-side={side}>
      <PageScene index={index} side={side} />
      <ul className={styles.notes}>
        {posts.slice(first, first + cards).map((post, offset) => (
          <NoteCard
            key={post.id}
            post={post}
            order={posts.length - 1 - first - offset}
            fresh={post.id === freshId}
            onAct={onAct}
          />
        ))}
      </ul>
    </div>
  );
}
