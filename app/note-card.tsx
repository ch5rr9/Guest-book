import type { CSSProperties } from "react";
import { noteLookFor } from "@/lib/note-style";
import { formatKoreanTime, type Post } from "@/lib/posts";
import type { NoteAction } from "./note-dialog";
import styles from "./note-card.module.css";

// 긴 글은 글씨를 줄여 카드 안에 들어가게 한다.
function textScale(message: string) {
  const length = [...message].length;
  if (length > 60) return 0.62;
  if (length > 30) return 0.8;
  return 1;
}

function noteStyle(post: Post, order: number) {
  const look = noteLookFor(order);
  return {
    "--hand": `var(--font-hand-${look.font})`,
    "--hand-size": `var(--hand-size-${look.font})`,
    "--text-scale": textScale(post.message),
    "--ink": look.ink,
    "--paper": look.paper,
    "--sticker": look.sticker,
    "--tilt": `var(--tilt-${look.tilt})`,
    "--stagger": `var(--stagger-${look.tilt})`,
    // 쪽지마다 다른 빠르기와 때로 흔들리게 한다.
    "--sway-time": `${4.2 + (order % 4) * 0.7}s`,
    "--sway-delay": `${-(order % 7) * 1.3}s`,
    "--sticker-tilt": look.tilt % 2 === 0 ? "-2.5deg" : "2.5deg",
  } as CSSProperties;
}

// order: 노트에 붙은 순서(가장 오래된 글이 0). fresh: 방금 남긴 글이면 톡 붙는 움직임을 보여 준다.
type Props = {
  post: Post;
  order: number;
  fresh: boolean;
  onAct: (post: Post, action: NoteAction) => void;
};

export function NoteCard({ post, order, fresh, onAct }: Props) {
  const look = noteLookFor(order);
  return (
    <li
      className={styles.item}
      data-variant={look.variant}
      data-framed={look.framed}
      data-fresh={fresh}
      data-sticker-side={order % 2 === 0 ? "left" : "right"}
      style={noteStyle(post, order)}
    >
      <div className={styles.card}>
        <div className={styles.inner}>
          <p className={styles.note}>{post.message}</p>
        </div>
      </div>
      <p className={styles.by}>
        <span className={styles.name}>{post.name}</span>
        <time className={styles.time} dateTime={post.created_at}>
          {formatKoreanTime(post.created_at)}
        </time>
      </p>
      <div className={styles.tools}>
        <button type="button" onClick={() => onAct(post, "edit")} aria-label={`${post.name}의 쪽지 수정`}>
          수정
        </button>
        <button type="button" onClick={() => onAct(post, "delete")} aria-label={`${post.name}의 쪽지 삭제`}>
          삭제
        </button>
      </div>
    </li>
  );
}
