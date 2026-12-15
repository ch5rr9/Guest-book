"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { noteLookFor } from "@/lib/note-style";
import { formatKoreanTime, type Post } from "@/lib/posts";
import styles from "./note-list.module.css";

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
    "--tilt": `var(--tilt-${look.tilt})`,
  } as CSSProperties;
}

type View = { first: number; visible: number };

export function NoteList({ posts }: { posts: Post[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [view, setView] = useState<View>({ first: 0, visible: posts.length });
  const newestId = posts[0]?.id;

  // 지금 몇 번째 카드부터 몇 장이 보이는지 잰다.
  function measure() {
    const list = track.current;
    if (!list || list.children.length === 0) return;
    const [one, two] = list.children as unknown as HTMLElement[];
    const step = two ? two.offsetLeft - one.offsetLeft : list.clientWidth;
    // 한 번에 보이는 장수는 화면 너비에 따라 CSS의 --cards에서 정한다.
    const visible = Number(getComputedStyle(list).getPropertyValue("--cards")) || 1;
    const first = Math.round(list.scrollLeft / step);
    setView((current) =>
      current.first === first && current.visible === visible ? current : { first, visible },
    );
  }

  useEffect(() => {
    if (!track.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    return () => observer.disconnect();
  }, [posts.length]);

  // 새 글을 남기면 맨 앞으로 돌아가 바로 보이게 한다.
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
  }, [newestId]);

  // 보이는 장수만큼 넘긴다. 끝에서 더 누르면 반대쪽 끝으로 돌아간다.
  function turn(direction: 1 | -1) {
    const list = track.current;
    if (!list) return;
    const last = posts.length - view.visible;
    let next = view.first + direction * view.visible;
    if (direction === 1) next = view.first >= last ? 0 : Math.min(next, last);
    else next = view.first <= 0 ? last : Math.max(next, 0);
    const [one, target] = [list.children[0], list.children[next]] as HTMLElement[];
    list.scrollTo({ left: target.offsetLeft - one.offsetLeft });
  }

  if (posts.length === 0) return null;
  const turnable = posts.length > view.visible;

  return (
    <section aria-label="한마디 목록">
      <div className={styles.row}>
        {turnable && (
          <button
            type="button"
            className={styles.arrow}
            onClick={() => turn(-1)}
            aria-label="앞 카드 보기"
          >
            ←
          </button>
        )}
        <ul ref={track} className={styles.track} onScroll={measure}>
          {posts.map((post, index) => {
            const order = posts.length - 1 - index;
            return (
              <li
                key={post.id}
                className={styles.item}
                data-variant={noteLookFor(order).variant}
                style={noteStyle(post, order)}
              >
                <p className={styles.note}>{post.message}</p>
                <p className={styles.by}>
                  <span className={styles.name}>{post.name}</span>
                  <time className={styles.time} dateTime={post.created_at}>
                    {formatKoreanTime(post.created_at)}
                  </time>
                </p>
              </li>
            );
          })}
        </ul>
        {turnable && (
          <button
            type="button"
            className={styles.arrow}
            onClick={() => turn(1)}
            aria-label="다음 카드 보기"
          >
            →
          </button>
        )}
      </div>
      {turnable && (
        <p className={styles.count}>
          {view.visible > 1
            ? `${view.first + 1}~${Math.min(view.first + view.visible, posts.length)}`
            : view.first + 1}
          번째 / 모두 {posts.length}장
        </p>
      )}
    </section>
  );
}
