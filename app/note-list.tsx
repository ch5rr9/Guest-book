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
    "--sticker": look.sticker,
    "--tilt": `var(--tilt-${look.tilt})`,
    "--stagger": `var(--stagger-${look.tilt})`,
    "--sticker-tilt": look.tilt % 2 === 0 ? "-2.5deg" : "2.5deg",
  } as CSSProperties;
}

// 저절로 넘어가기 전에 기다리는 시간(밀리초).
// 한 장씩 보는 화면에서는 긴 글을 다 읽을 수 있게 글자 수만큼 더 기다린다.
function waitTime(post: Post, visible: number) {
  const base = 4000;
  return visible > 1 ? base : base + [...post.message].length * 50;
}

type View = { first: number; visible: number };

type Props = { posts: Post[]; freshId: string | null };

// freshId: 방금 남긴 글의 번호. 그 카드만 톡 붙는 움직임을 보여 준다.
export function NoteList({ posts, freshId }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [view, setView] = useState<View>({ first: 0, visible: posts.length });
  // 카드를 보고 있는 동안에는 저절로 넘기지 않는다.
  const [holding, setHolding] = useState({ mouse: false, touch: false, keyboard: false });
  const hold = (by: keyof typeof holding, on: boolean) =>
    setHolding((current) => (current[by] === on ? current : { ...current, [by]: on }));
  const paused = holding.mouse || holding.touch || holding.keyboard;
  const turnable = posts.length > view.visible;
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

  function showFrom(index: number) {
    const list = track.current;
    if (!list) return;
    const [one, target] = [list.children[0], list.children[index]] as HTMLElement[];
    list.scrollTo({ left: target.offsetLeft - one.offsetLeft });
  }

  // 한 장씩 저절로 넘기고, 끝까지 가면 처음으로 돌아간다.
  // 화살표나 손으로 넘겨도 view가 바뀌어 기다리는 시간을 처음부터 다시 센다.
  useEffect(() => {
    if (!turnable || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const last = posts.length - view.visible;
    const current = posts[Math.min(view.first, posts.length - 1)];
    const timer = setInterval(() => {
      if (document.hidden) return;
      showFrom(view.first >= last ? 0 : view.first + 1);
    }, waitTime(current, view.visible));
    return () => clearInterval(timer);
  }, [posts, view, turnable, paused]);

  // 보이는 장수만큼 넘긴다. 끝에서 더 누르면 반대쪽 끝으로 돌아간다.
  function turn(direction: 1 | -1) {
    const last = posts.length - view.visible;
    let next = view.first + direction * view.visible;
    if (direction === 1) next = view.first >= last ? 0 : Math.min(next, last);
    else next = view.first <= 0 ? last : Math.max(next, 0);
    showFrom(next);
  }

  if (posts.length === 0) return null;

  return (
    <section className={styles.section} aria-label="한마디 목록">
      <div
        className={styles.row}
        onPointerEnter={(event) => event.pointerType === "mouse" && hold("mouse", true)}
        onPointerLeave={() => hold("mouse", false)}
        onTouchStart={() => hold("touch", true)}
        onTouchEnd={() => hold("touch", false)}
        onTouchCancel={() => hold("touch", false)}
        onFocus={(event) => hold("keyboard", event.target.matches(":focus-visible"))}
        onBlur={() => hold("keyboard", false)}
      >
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
            const look = noteLookFor(order);
            return (
              <li
                key={post.id}
                className={styles.item}
                data-variant={look.variant}
                data-framed={look.framed}
                data-fresh={post.id === freshId}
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
    </section>
  );
}
