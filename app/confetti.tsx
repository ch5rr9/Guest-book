"use client";

import { useState, type CSSProperties } from "react";
import styles from "./confetti.module.css";

const COLORS = ["#fce055", "#c3f584", "#d4b4ff", "#f9b4ed", "#aed9fa", "#f2766b"];

// 양쪽 아래에서 쏘아 올린 색종이. 조각마다 날아가는 거리와 도는 정도가 다르다.
const PIECES = Array.from({ length: 70 }, (_, index) => {
  const left = index % 2 === 0;
  const across = 6 + ((index * 37) % 52);
  return {
    "--from": left ? "0vw" : "100vw",
    "--x": `${left ? across : -across}vw`,
    "--up": `${-(38 + ((index * 29) % 50))}vh`,
    "--turn": `${(left ? 1 : -1) * (360 + ((index * 83) % 720))}deg`,
    "--delay": `${(index * 13) % 260}ms`,
    "--color": COLORS[index % COLORS.length],
    "--round": index % 3 === 0 ? "50%" : "2px",
  } as CSSProperties;
});

// 글을 남겼을 때 한 번 터지고 스스로 사라진다.
export function Confetti() {
  const [done, setDone] = useState(false);
  if (done) return null;
  return (
    <div
      className={styles.confetti}
      onAnimationEnd={(event) => event.target === event.currentTarget && setDone(true)}
      aria-hidden="true"
    >
      {PIECES.map((style, index) => (
        <span key={index} className={styles.piece} style={style}>
          <i />
        </span>
      ))}
    </div>
  );
}
