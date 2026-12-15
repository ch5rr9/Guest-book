"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import type { Post } from "@/lib/posts";
import { NoteCard } from "./note-card";
import { PageScene } from "./page-scene";
import { SmileyRingBadge } from "./smiley-badge";
import styles from "./note-book.module.css";

// 넘어가는 종이를 세로로 나눈 조각 수. 조각마다 조금씩 꺾어서 종이가 휘어 보이게 한다.
const STRIPS = 6;
// 책장 하나가 넘어가는 시간(밀리초). CSS에도 같은 값을 넘겨준다.
const TURN_MS = 1100;
const SWIPE_PX = 45;

// 화면 너비에 따라 책을 몇 쪽 펼치고(pages), 한 쪽에 쪽지를 몇 장 붙일지(cards) 정한다.
const LAYOUTS = [
  { query: "(min-width: 1100px)", pages: 2, cards: 2 },
  { query: "(min-width: 800px)", pages: 2, cards: 1 },
  { query: "(min-width: 560px)", pages: 1, cards: 2 },
  { query: "all", pages: 1, cards: 1 },
];

function watchLayout(onChange: () => void) {
  const queries = LAYOUTS.map(({ query }) => matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function useLayout() {
  const index = useSyncExternalStore(
    watchLayout,
    () => LAYOUTS.findIndex(({ query }) => matchMedia(query).matches),
    () => 0,
  );
  return LAYOUTS[index];
}

const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// 저절로 넘어가기 전에 기다리는 시간(밀리초). 펼친 쪽의 글이 길수록 오래, 12초까지 기다린다.
function waitTime(posts: Post[]) {
  const letters = posts.reduce((sum, { message }) => sum + [...message].length, 0);
  return Math.min(12_000, 4000 + letters * 50);
}

type Direction = "next" | "back";
type Turn = { id: number; to: number; direction: Direction; opening: boolean };
type Side = "left" | "right" | "whole";

type LeafProps = { direction: Direction; strips: number; front: ReactNode; back: ReactNode };

// 넘어가는 종이 한 장. 앞뒤 그림을 조각 수만큼 잘라 이어 붙인다.
function Leaf({ direction, strips, front, back }: LeafProps) {
  let strip: ReactNode = null;
  for (let index = strips - 1; index >= 0; index--) {
    strip = (
      <div className={index === 0 ? styles.root : styles.strip} style={{ "--index": index } as CSSProperties}>
        <div className={styles.front}>
          <div className={styles.slice}>{front}</div>
        </div>
        <div className={styles.back}>
          <div className={styles.slice}>{back}</div>
        </div>
        {strip}
      </div>
    );
  }
  return (
    <div
      className={styles.leaf}
      data-direction={direction}
      data-stiff={strips === 1}
      style={{ "--strips": strips } as CSSProperties}
      aria-hidden="true"
      inert
    >
      {strip}
    </div>
  );
}

function Cover() {
  return (
    <div className={styles.cover}>
      <div className={styles.coverLine}>
        <svg viewBox="0 0 120 80" className={styles.coverMark} aria-hidden="true">
          <path d="M14 66H106M26 74H94" />
          <path d="M34 66V38H86V66M46 38V24H74V38M42 25 60 10 78 25M55 66V54H65V66" />
          <path d="M60 2V7M30 14 34 19M90 14 86 19M16 34 22 36M104 34 98 36" />
        </svg>
        <p>
          우리 반<br />
          한마디 노트
        </p>
      </div>
    </div>
  );
}

// 나뭇잎 사이로 드는 햇빛. 흐릿한 잎 그림자를 책상 위에 깐다.
const LEAVES = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 197) % 1240 - 20,
  y: (index * 131) % 640 - 20,
  rx: 34 + ((index * 23) % 46),
  ry: 14 + ((index * 17) % 22),
  turn: (index * 47) % 180,
}));

function LeafShade() {
  return (
    <svg className={styles.shade} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {LEAVES.map(({ x, y, rx, ry, turn }, index) => (
        <ellipse key={index} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} />
      ))}
    </svg>
  );
}

// freshId: 방금 남긴 글의 번호. 글이 하나 이상 있을 때만 쓴다.
type Props = { posts: Post[]; freshId: string | null };

export function NoteBook({ posts, freshId }: Props) {
  const { pages, cards } = useLayout();
  const perSpread = pages * cards;
  const last = Math.ceil(posts.length / perSpread) - 1;

  const book = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [spread, setSpread] = useState(0);
  // 처음에는 표지가 열리면서 시작한다.
  const [turn, setTurn] = useState<Turn | null>(() =>
    prefersStill() ? null : { id: 0, to: 0, direction: "next", opening: true },
  );
  const [moved, setMoved] = useState(false);

  // 새 글을 남기면 맨 앞쪽으로 돌아가 바로 보이게 한다.
  const newestId = posts[0].id;
  const [shownNewest, setShownNewest] = useState(newestId);
  if (shownNewest !== newestId) {
    setShownNewest(newestId);
    setSpread(0);
    setTurn(null);
    setMoved(false);
  }

  // 책을 보고 있는 동안에는 저절로 넘기지 않는다.
  const [holding, setHolding] = useState({ mouse: false, touch: false, keyboard: false });
  const hold = (by: keyof typeof holding, on: boolean) =>
    setHolding((current) => (current[by] === on ? current : { ...current, [by]: on }));
  const paused = holding.mouse || holding.touch || holding.keyboard;

  // 화면 너비가 바뀌어 쪽수가 줄어도 있는 쪽만 가리키게 한다.
  const from = Math.min(spread, last);
  const to = turn ? Math.min(turn.to, last) : from;
  const turnable = last > 0;

  function go(direction: Direction) {
    if (!turnable) return;
    // 넘어가는 중에 또 누르면 그 쪽은 바로 다 넘긴 것으로 본다.
    const next = direction === "next" ? (to >= last ? 0 : to + 1) : to <= 0 ? last : to - 1;
    setMoved(true);
    if (prefersStill()) {
      setSpread(next);
      setTurn(null);
      return;
    }
    setSpread(to);
    setTurn({ id: (turn?.id ?? 0) + 1, to: next, direction, opening: false });
  }

  useEffect(() => {
    if (!turn) return;
    const timer = setTimeout(() => {
      setSpread(turn.to);
      setTurn(null);
    }, TURN_MS);
    return () => clearTimeout(timer);
  }, [turn]);

  // 한 장씩 저절로 넘기고, 끝까지 가면 처음으로 돌아간다.
  useEffect(() => {
    if (!turnable || paused || turn || prefersStill()) return;
    const open = posts.slice(from * perSpread, (from + 1) * perSpread);
    const timer = setInterval(() => {
      if (document.hidden) return;
      setMoved(true);
      setSpread(from);
      setTurn({ id: 0, to: from >= last ? 0 : from + 1, direction: "next", opening: false });
    }, waitTime(open));
    return () => clearInterval(timer);
  }, [posts, from, last, perSpread, turnable, paused, turn]);

  function look(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !book.current) return;
    const box = book.current.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    book.current.style.setProperty("--look", Math.max(-1, Math.min(1, x)).toFixed(2));
  }

  function startTouch(event: TouchEvent) {
    hold("touch", true);
    const { clientX: x, clientY: y } = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x, y } : null;
  }

  function endTouch(event: TouchEvent) {
    hold("touch", false);
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const x = event.changedTouches[0].clientX - start.x;
    const y = event.changedTouches[0].clientY - start.y;
    if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y) * 1.5) go(x < 0 ? "next" : "back");
  }

  // 펼친 자리(index)의 한쪽 면. 풍경 위에 쪽지를 붙인다.
  function page(index: number, side: Side) {
    const first = index * perSpread + (side === "right" ? cards : 0);
    const notes = posts.slice(first, first + cards);
    return (
      <div className={styles.page} data-side={side}>
        <PageScene index={index} side={side} />
        <ul className={styles.notes}>
          {notes.map((post, offset) => (
            <NoteCard
              key={post.id}
              post={post}
              order={posts.length - 1 - first - offset}
              fresh={post.id === freshId && !moved}
            />
          ))}
        </ul>
      </div>
    );
  }

  const plain = <div className={styles.plain} />;
  const two = pages === 2;
  const goingBack = turn?.direction === "back";
  // 넘어가는 종이 밑에 깔린 쪽: 앞으로 넘기면 오른쪽이, 뒤로 넘기면 왼쪽이 먼저 새 쪽이다.
  const leftIndex = goingBack ? to : from;
  const rightIndex = goingBack ? from : to;
  let front: ReactNode = null;
  let back: ReactNode = null;
  if (turn?.opening) {
    front = <Cover />;
    back = two ? <div className={styles.coverInside}>{page(to, "left")}</div> : plain;
  } else if (turn) {
    const side = two ? "right" : "whole";
    front = page(goingBack ? to : from, side);
    back = two ? page(goingBack ? from : to, "left") : plain;
  }

  const arrow = (direction: Direction, label: string, sign: string) =>
    turnable && (
      <button
        type="button"
        className={styles.arrow}
        data-direction={direction}
        onClick={() => go(direction)}
        aria-label={label}
      >
        {sign}
      </button>
    );

  return (
    <section className={styles.section} aria-label="한마디 목록">
      <SmileyRingBadge />
      <div
        className={styles.desk}
        onPointerEnter={(event) => event.pointerType === "mouse" && hold("mouse", true)}
        onPointerLeave={() => hold("mouse", false)}
        onPointerMove={look}
        onFocus={(event) => hold("keyboard", event.target.matches(":focus-visible"))}
        onBlur={() => hold("keyboard", false)}
      >
        <LeafShade />
        {arrow("back", "앞 쪽 보기", "←")}
        <div
          ref={book}
          className={styles.book}
          data-pages={pages}
          data-opening={turn?.opening ?? false}
          style={{ "--turn": `${TURN_MS}ms` } as CSSProperties}
          onTouchStart={startTouch}
          onTouchEnd={endTouch}
          onTouchCancel={() => hold("touch", false)}
        >
          {two && <div className={styles.half} data-side="left">{page(leftIndex, "left")}</div>}
          <div className={styles.half} data-side={two ? "right" : "whole"}>
            {page(two ? rightIndex : goingBack ? from : to, two ? "right" : "whole")}
          </div>
          {turn && (
            <Leaf
              key={`${turn.id}-${turn.to}`}
              direction={turn.direction}
              strips={turn.opening ? 1 : STRIPS}
              front={front}
              back={back}
            />
          )}
        </div>
        {arrow("next", "다음 쪽 보기", "→")}
      </div>
    </section>
  );
}
