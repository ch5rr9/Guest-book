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
import { BlankPage, BookPage, type Side } from "./book-page";
import type { NoteAction } from "./note-dialog";
import { SmileyRingBadge } from "./smiley-badge";
import styles from "./note-book.module.css";

// 넘어가는 종이를 세로로 나눈 조각 수. 조각마다 조금씩 꺾어서 종이가 휘어 보이게 한다.
const STRIPS = 6;
// 책장 하나가 넘어가는 시간(밀리초). CSS에도 같은 값을 넘겨준다.
const TURN_MS = 650;
// 책을 여닫을 때 표지와 쪽지가 붙은 종이가 넘어가는 시간
const COVER_TURN_MS = 560;
// 그 사이에 낀, 쪽지가 없는 종이가 넘어가는 시간과 장수
const BLANK_TURN_MS = 300;
const BLANK_SHEETS = 2;
// 종이가 잇따라 넘어가는 간격
const STAGGER_MS = 70;
// 덮인 책을 통째로 뒤집는 시간
const FLIP_MS = 900;
// 덮인 앞표지와 뒷면을 보여 주는 시간. 이만큼 기다렸다가 저절로 넘긴다.
const COVER_MS = 3000;
const SWIPE_PX = 45;

// 책에서 보고 있는 자리. 0부터는 펼친 쪽이고, 그 앞뒤에 덮인 앞표지와 뒷면이 있다.
const FRONT = -1;
const BACK = Infinity;
const isClosed = (spot: number) => spot === FRONT || spot === BACK;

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

// 저절로 넘어가기 전에 기다리는 시간(밀리초). 펼친 쪽의 글이 길수록 오래, 6초까지 기다린다.
function waitTime(posts: Post[]) {
  const letters = posts.reduce((sum, { message }) => sum + [...message].length, 0);
  return Math.min(6000, 2500 + letters * 25);
}

type Direction = "next" | "back";
type Turn = { id: number; to: number; direction: Direction };

// 종이 한 장이 넘어가기 전에 기다리는 시간과 넘어가는 시간
type Pace = { wait: number; time: number };

// 잇따라 넘어가는 종이들의 때를 정한다. 빠른 종이가 앞선 종이를 뚫고 나가지 않게,
// 앞 종이보다 STAGGER_MS만큼 늦게 시작하고 늦게 끝나게 한다.
function paceSheets(times: number[]) {
  const paces: Pace[] = [];
  for (const time of times) {
    const before = paces.at(-1);
    const wait = before ? Math.max(before.wait, before.wait + before.time - time) + STAGGER_MS : 0;
    paces.push({ wait, time });
  }
  return paces;
}

// 두 자리 사이를 어떻게 넘길지 정한다. flip은 덮인 책을 통째로 뒤집는 것이다.
// paces는 위에 놓인 종이부터 적은 때이고, time은 다 넘어갈 때까지 걸리는 시간이다.
function turnPlan(from: number, to: number, two: boolean) {
  if (isClosed(from) && isClosed(to)) return { kind: "flip", time: FLIP_MS, paces: [] } as const;
  const front = from === FRONT || to === FRONT;
  const back = from === BACK || to === BACK;
  if (!front && !back) return { kind: "page", time: TURN_MS, paces: paceSheets([TURN_MS]) } as const;
  const times = [COVER_TURN_MS, ...Array<number>(BLANK_SHEETS).fill(BLANK_TURN_MS)];
  // 한 쪽만 보일 때 뒤표지는 맨 밑에 깔려 있어 넘기지 않는다.
  if (front || two) times.push(COVER_TURN_MS);
  // 뒤로 넘길 때는 밑에 놓인 종이부터 넘어간다.
  const paces = to < from ? paceSheets(times.reverse()).reverse() : paceSheets(times);
  const time = Math.max(...paces.map((pace) => pace.wait + pace.time));
  return { kind: front ? "front" : "back", time, paces } as const;
}

// 바로 옆자리. 뒷면 다음은 앞표지, 앞표지 앞은 뒷면이다.
function neighbor(spot: number, direction: Direction, last: number) {
  if (direction === "next") return spot === BACK ? FRONT : spot === last ? BACK : spot + 1;
  return spot === FRONT ? BACK : spot === BACK ? last : spot - 1;
}

// 넘어가는 종이 한 장의 앞뒤 그림. stiff는 휘지 않는 두꺼운 표지다.
type Sheet = { front: ReactNode; back: ReactNode; stiff?: boolean };
type LeafProps = Sheet & { direction: Direction; style: CSSProperties };

// 앞뒤 그림을 조각 수만큼 잘라 이어 붙인다.
function Leaf({ direction, front, back, stiff = false, style }: LeafProps) {
  const strips = stiff ? 1 : STRIPS;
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
      data-stiff={stiff}
      style={{ ...style, "--strips": strips } as CSSProperties}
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

function BackCover() {
  return (
    <div className={styles.cover} data-face="back">
      <div className={styles.coverLine}>
        <p className={styles.thanks}>
          끝까지 읽어 줘서
          <br />
          고마워요
        </p>
      </div>
    </div>
  );
}

// freshId: 방금 남긴 글의 번호. 글이 하나 이상 있을 때만 쓴다.
// onAct: 쪽지의 수정, 삭제 버튼을 눌렀을 때. busy: 그 창이 떠 있어서 책장을 저절로 넘기지 않을 때.
type Props = {
  posts: Post[];
  freshId: string | null;
  onAct: (post: Post, action: NoteAction) => void;
  busy: boolean;
};

export function NoteBook({ posts, freshId, onAct, busy }: Props) {
  const { pages, cards } = useLayout();
  const perSpread = pages * cards;
  const last = Math.ceil(posts.length / perSpread) - 1;

  const book = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  // 처음에는 덮인 앞표지에서 시작한다. "움직임 줄이기"를 켰으면 바로 펼쳐 둔다.
  const [spot, setSpot] = useState(() => (prefersStill() ? 0 : FRONT));
  const [turn, setTurn] = useState<Turn | null>(null);
  const [moved, setMoved] = useState(false);

  // 새 글을 남기면 맨 앞쪽으로 돌아가 바로 보이게 한다.
  const newestId = posts[0].id;
  const [shownNewest, setShownNewest] = useState(newestId);
  if (shownNewest !== newestId) {
    setShownNewest(newestId);
    setSpot(0);
    setTurn(null);
    setMoved(false);
  }

  // 책을 보고 있는 동안에는 저절로 넘기지 않는다.
  const [holding, setHolding] = useState({ mouse: false, touch: false, keyboard: false });
  const hold = (by: keyof typeof holding, on: boolean) =>
    setHolding((current) => (current[by] === on ? current : { ...current, [by]: on }));
  const paused = holding.mouse || holding.touch || holding.keyboard;

  // 화면 너비가 바뀌어 쪽수가 줄어도 있는 쪽만 가리키게 한다.
  const inBook = (at: number) => (at === BACK ? BACK : Math.min(at, last));
  const from = inBook(spot);
  const to = turn ? inBook(turn.to) : from;
  const two = pages === 2;
  const plan = turn && turnPlan(from, to, two);
  const turnTime = plan?.time ?? 0;

  function go(direction: Direction) {
    // 넘어가는 중에 또 누르면 그 쪽은 바로 다 넘긴 것으로 본다.
    const next = neighbor(to, direction, last);
    setMoved(true);
    if (prefersStill()) {
      setSpot(next);
      setTurn(null);
      return;
    }
    setSpot(to);
    setTurn({ id: (turn?.id ?? 0) + 1, to: next, direction });
  }

  useEffect(() => {
    if (!turn) return;
    const timer = setTimeout(() => {
      setSpot(turn.to);
      setTurn(null);
    }, turnTime);
    return () => clearTimeout(timer);
  }, [turn, turnTime]);

  // 한 장씩 저절로 넘긴다. 처음 표지를 열 때만은 책에 마우스가 올라와 있어도 기다리지 않는다.
  const held = busy || (paused && !(from === FRONT && !moved));
  useEffect(() => {
    if (held || turn || prefersStill()) return;
    const wait = isClosed(from) ? COVER_MS : waitTime(posts.slice(from * perSpread, (from + 1) * perSpread));
    const timer = setInterval(() => {
      if (document.hidden) return;
      setMoved(true);
      setSpot(from);
      setTurn({ id: 0, to: neighbor(from, "next", last), direction: "next" });
    }, wait);
    return () => clearInterval(timer);
  }, [posts, from, last, perSpread, held, turn]);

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

  // 펼친 자리(index)의 한쪽 면. still은 넘어가는 종이에 그릴 때만 준다.
  function page(index: number, side: Side, still?: number) {
    return (
      <BookPage
        posts={posts}
        index={index}
        first={index * perSpread + (side === "right" ? cards : 0)}
        cards={cards}
        side={side}
        still={still}
        freshId={moved ? null : freshId}
        onAct={onAct}
      />
    );
  }

  const goingBack = turn?.direction === "back";
  // 넘어가는 종이의 앞면은 책에서 앞선 자리(lower)의 오른쪽, 뒷면은 뒤선 자리(upper)의 왼쪽이다.
  const lower = Math.min(from, to);
  const upper = Math.max(from, to);
  const rightSide = two ? "right" : "whole";
  // 들리는 면은 지금 모습으로, 내려앉는 면은 다 넘어간 때의 모습으로 멈춰 둔다.
  const frontFace = () => page(lower, rightSide, goingBack ? turnTime : 0);
  const backFace = () =>
    two ? page(upper, "left", goingBack ? 0 : turnTime) : <BlankPage index={lower} side="whole" />;

  // 쪽지가 없는 종이. 실제 책장처럼 앞면은 index 풍경의 오른쪽, 뒷면은 그다음 풍경의 왼쪽이다.
  const blankFront = (index: number) => <BlankPage index={index} side={rightSide} />;
  const blankBack = (index: number) => <BlankPage index={index + 1} side={two ? "left" : "whole"} />;
  const blanks = (first: number) =>
    Array.from({ length: BLANK_SHEETS }, (_, offset): Sheet => ({
      front: blankFront(first + offset),
      back: blankBack(first + offset),
    }));
  const inside = (side: "left" | "right", scene: ReactNode) => (
    <div className={styles.coverInside} data-side={side}>
      {scene}
    </div>
  );

  // 위에 놓인 종이부터 차례로 적는다.
  let sheets: Sheet[] = [];
  if (plan?.kind === "page") {
    sheets = [{ front: frontFace(), back: backFace() }];
  } else if (plan?.kind === "front") {
    // 마지막 종이의 뒷면이 첫 쪽(upper)이 되도록 거꾸로 세어 풍경을 잇는다.
    const first = upper - 1 - BLANK_SHEETS;
    sheets = [
      { front: <Cover />, back: inside("left", blankBack(first - 1)), stiff: true },
      ...blanks(first),
      { front: blankFront(upper - 1), back: two ? backFace() : blankBack(upper - 1) },
    ];
  } else if (plan?.kind === "back") {
    sheets = [
      { front: frontFace(), back: blankBack(lower) },
      ...blanks(lower + 1),
      ...(two
        ? [{ front: inside("right", blankFront(lower + 1 + BLANK_SHEETS)), back: <BackCover />, stiff: true }]
        : []),
    ];
  }

  const resting = !turn && isClosed(from);
  const backUnder = !two && plan?.kind === "back";

  const arrow = (direction: Direction, label: string, sign: string) => (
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
        className={styles.stage}
        onPointerEnter={(event) => event.pointerType === "mouse" && hold("mouse", true)}
        onPointerLeave={() => hold("mouse", false)}
        onPointerMove={look}
        onFocus={(event) => hold("keyboard", event.target.matches(":focus-visible"))}
        onBlur={() => hold("keyboard", false)}
      >
        {arrow("back", "앞 쪽 보기", "←")}
        <div
          ref={book}
          className={styles.book}
          data-pages={pages}
          data-kind={plan?.kind}
          data-direction={turn?.direction}
          style={{ "--total": `${turnTime}ms` } as CSSProperties}
          onTouchStart={startTouch}
          onTouchEnd={endTouch}
          onTouchCancel={() => hold("touch", false)}
        >
          {two && (
            <div className={styles.half} data-side="left" data-hidden={isClosed(lower)}>
              {!isClosed(lower) && page(lower, "left")}
            </div>
          )}
          <div className={styles.half} data-side={rightSide} data-hidden={isClosed(upper)}>
            {!isClosed(upper) && page(upper, rightSide)}
          </div>
          {(resting || backUnder) && (
            <div className={styles.closed}>{resting && from === FRONT ? <Cover /> : <BackCover />}</div>
          )}
          {plan?.kind === "flip" && (
            <div key={turn?.id} className={`${styles.closed} ${styles.flipper}`} data-direction={turn?.direction} aria-hidden="true">
              <div className={styles.flipFace}>
                <Cover />
              </div>
              <div className={styles.flipFace} data-face="back">
                <BackCover />
              </div>
            </div>
          )}
          {sheets.length > 0 && (
            <div key={`${turn?.id}-${turn?.to}`} className={styles.leaves} aria-hidden="true" inert>
              {sheets.map((sheet, index) => (
                <Leaf
                  key={index}
                  {...sheet}
                  direction={turn?.direction ?? "next"}
                  style={
                    {
                      "--turn": `${plan?.paces[index].time}ms`,
                      "--wait": `${plan?.paces[index].wait}ms`,
                      "--lift": `${sheets.length - 1 - index}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}
        </div>
        {arrow("next", "다음 쪽 보기", "→")}
      </div>
    </section>
  );
}
