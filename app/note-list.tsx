import type { CSSProperties } from "react";
import { handwritingFor, noteTurnFor } from "@/lib/handwriting";
import { formatKoreanTime, type Post } from "@/lib/posts";
import styles from "./note-list.module.css";

// 글꼴과 잉크색은 이름으로, 쪽지 색과 기울기는 글 번호로 정한다.
function noteStyle(post: Post) {
  const { font, ink } = handwritingFor(post.name);
  const turn = noteTurnFor(post.id);
  return {
    "--hand": `var(--font-hand-${font})`,
    "--hand-size": `var(--hand-size-${font})`,
    "--ink": `var(--ink-${ink})`,
    "--paper": `var(--note-${turn})`,
    "--tilt": `var(--tilt-${turn})`,
  } as CSSProperties;
}

export function NoteList({ posts }: { posts: Post[] }) {
  return (
    <ul className={styles.list}>
      {posts.map((post) => (
        <li key={post.id} className={styles.item} style={noteStyle(post)}>
          <p className={styles.note}>{post.message}</p>
          <p className={styles.by}>
            <span className={styles.name}>{post.name}</span>
            <time className={styles.time} dateTime={post.created_at}>
              {formatKoreanTime(post.created_at)}
            </time>
          </p>
        </li>
      ))}
    </ul>
  );
}
