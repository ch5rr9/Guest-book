import { Fragment, type CSSProperties } from "react";
import { Board } from "./board";
import styles from "./page.module.css";

function DaisyMark() {
  return (
    <svg className={styles.daisyIcon} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <g fill="currentColor">
        <ellipse cx="20" cy="7.5" rx="4.2" ry="7" />
        <ellipse cx="20" cy="32.5" rx="4.2" ry="7" />
        <ellipse cx="7.5" cy="20" rx="7" ry="4.2" />
        <ellipse cx="32.5" cy="20" rx="7" ry="4.2" />
        <ellipse cx="11.2" cy="11.2" rx="4.2" ry="7" transform="rotate(-45 11.2 11.2)" />
        <ellipse cx="28.8" cy="28.8" rx="4.2" ry="7" transform="rotate(-45 28.8 28.8)" />
        <ellipse cx="28.8" cy="11.2" rx="4.2" ry="7" transform="rotate(45 28.8 11.2)" />
        <ellipse cx="11.2" cy="28.8" rx="4.2" ry="7" transform="rotate(45 11.2 28.8)" />
      </g>
      <circle cx="20" cy="20" r="7.5" fill="currentColor" />
      <circle cx="17.3" cy="18.6" r="1.15" fill="var(--color-bg)" />
      <circle cx="22.7" cy="18.6" r="1.15" fill="var(--color-bg)" />
      <path
        d="M16.8 21.3c1 1.6 5.4 1.6 6.4 0"
        stroke="var(--color-bg)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const TITLE = "우리 반 한마디 노트";

// 연필이 한 글자씩 손으로 써 나가는 제목. 다 쓴 연필은 마지막 글자 옆에 남는다.
// 화면을 읽어 주는 기능은 한 글자씩이 아니라 제목 전체를 읽는다.
function HandwrittenTitle() {
  let order = 0;
  return TITLE.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span className={styles.word} aria-hidden="true">
        {[...word].map((letter, place) => (
          <span key={place} className={styles.letter} style={{ "--order": order++ } as CSSProperties}>
            <span className={styles.ink}>{letter}</span>
            <span className={styles.pencil}>✏️</span>
          </span>
        ))}
      </span>
    </Fragment>
  ));
}

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <DaisyMark />
          <span className={styles.brandName}>우리 반 노트</span>
        </div>
        <a href="#name" className={styles.topCta}>
          한마디 남기기
        </a>
      </header>

      <section className={styles.hero}>
        <h1 className={styles.title} aria-label={TITLE}>
          {/* 제목 뒤를 한 번에 그은 형광펜 자국 */}
          <svg
            className={styles.marker}
            viewBox="0 0 600 60"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M9 13C150 5 420 9 590 3c7 10-3 17 5 27-8 8-1 15-7 22-170 3-400-3-574 7-9-9 1-15-8-23 7-8-2-15 3-23Z" />
          </svg>
          <HandwrittenTitle />
        </h1>
        <p className={styles.subtitle}>
          오늘의 기분, 고마운 마음, 사소한 생각을 자유롭게 적어 보세요. <br />
          짧은 한마디가 모여 우리 반만의 이야기가 됩니다.
        </p>
      </section>

      <Board />
    </main>
  );
}
