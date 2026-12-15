import type { CSSProperties } from "react";
import styles from "./page-scene.module.css";

// 쪽마다 바뀌는 하루의 풍경. 종이를 오려 겹친 듯 네 겹으로 그린다.
// hills는 뒤쪽 언덕부터 앞쪽 언덕 순서다.
const SCENES = [
  { sky: ["#8d86c4", "#e6c3d6"], orb: "#fff3d6", hills: ["#8f86bd", "#746ca6", "#574f88", "#3d3768"], lit: true, stars: true },
  { sky: ["#bfe6ee", "#fdf3cf"], orb: "#ffd98a", hills: ["#b9dcb4", "#95c893", "#6eae74", "#4a8c5a"], lit: false, stars: false },
  { sky: ["#8fd0f2", "#e3f5fb"], orb: "#fff0a3", hills: ["#a9d8c8", "#86c48f", "#5fab63", "#3d8750"], lit: false, stars: false },
  { sky: ["#f7b267", "#fde3b0"], orb: "#fff1cf", hills: ["#f0a868", "#e08a50", "#c26b40", "#914a34"], lit: true, stars: false },
  { sky: ["#1c2747", "#4a5a8c"], orb: "#fbf2cf", hills: ["#3b4a78", "#2d3b64", "#212d50", "#161f3b"], lit: true, stars: true },
] as const;

const HILLS = [
  "M-40 360Q140 290 330 345T700 325T1010 350T1240 310V540H-40Z",
  "M-40 400Q170 345 390 395T800 375T1240 385V540H-40Z",
  "M-40 440Q220 395 480 432T900 420T1240 440V540H-40Z",
  "M-40 490Q200 450 430 480T840 474T1240 484V540H-40Z",
];

const STARS = [
  [60, 40], [150, 24], [238, 58], [330, 30], [402, 18], [560, 34], [640, 22], [700, 56],
  [790, 28], [880, 48], [960, 20], [1050, 44], [1140, 26], [20, 190], [592, 180], [610, 260], [1180, 170],
];

const ROUND_TREES = [[70, 412, 1], [112, 420, 0.7], [520, 420, 0.8], [880, 412, 0.75], [1130, 420, 1.05]];
const PINES = [[250, 474, 1], [284, 478, 0.75], [400, 480, 0.85], [960, 480, 0.95], [1000, 482, 0.7], [1176, 486, 0.9]];

type Props = {
  index: number;
  // 책을 양쪽으로 펼쳤을 때 한 장의 풍경을 왼쪽과 오른쪽이 반씩 나눠 보여 준다.
  side: "left" | "right" | "whole";
};

export function PageScene({ index, side }: Props) {
  const scene = SCENES[index % SCENES.length];
  const [back, middle, near, front] = scene.hills;
  const window = scene.lit ? "#ffe08a" : "#ffffff";
  const layer = (depth: number) => ({ "--depth": depth }) as CSSProperties;

  return (
    <div
      className={styles.scene}
      data-side={side}
      style={{ background: `linear-gradient(${scene.sky[0]}, ${scene.sky[1]} 78%)` }}
      aria-hidden="true"
    >
      <svg className={styles.drawing} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice">
        <g className={styles.layer} style={layer(-4)}>
          {scene.stars &&
            STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r={x % 4 ? 1.6 : 2.6} fill="#fff8dd" />)}
          <circle cx="486" cy="44" r="46" fill={scene.orb} opacity="0.28" />
          <circle cx="486" cy="44" r="29" fill={scene.orb} />
          {!scene.stars && (
            <g fill="#ffffff" opacity="0.75">
              <path d="M700 52a15 15 0 0 1 27-9 19 19 0 0 1 35 4 13 13 0 0 1 4 25h-62a11 11 0 0 1-4-20Z" />
              <path d="M214 40a12 12 0 0 1 22-7 15 15 0 0 1 28 3 10 10 0 0 1 3 20h-50a9 9 0 0 1-3-16Z" />
            </g>
          )}
        </g>
        {/* 겹마다 살짝 위에 어두운 모양을 한 번 더 깔아 종이 그림자처럼 보이게 한다 */}
        <g className={styles.layer} style={layer(3)}>
          <path d={HILLS[0]} className={styles.paperShadow} />
          <path d={HILLS[0]} fill={back} />
        </g>
        <g className={styles.layer} style={layer(6)}>
          <path d={HILLS[1]} className={styles.paperShadow} />
          <path d={HILLS[1]} fill={middle} />
        </g>
        <g className={styles.layer} style={layer(10)}>
          {ROUND_TREES.map(([x, y, size]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`} fill={front}>
              <path d="M-3 0H3V30H-3Z" />
              <circle cx="0" cy="-14" r="24" fill={near} stroke={front} strokeWidth="1.5" />
              <circle cx="-9" cy="-20" r="9" fill="#fff" opacity="0.14" />
            </g>
          ))}
          {/* 언덕 위 학교 */}
          <g transform="translate(638 376)">
            <path d="M0 26H112V66H0Z" fill="#fbf3e2" />
            <path d="M-5 27 6 14H106L117 27Z" fill={front} />
            <path d="M41 4H71V66H41Z" fill="#fffaf0" />
            <path d="M36 5 56-12 76 5Z" fill={front} />
            <circle cx="56" cy="16" r="7" fill="#fff" stroke={front} strokeWidth="2" />
            <path d="M56 12V16H59" fill="none" stroke={front} strokeWidth="1.6" />
            <path d="M51 66V48a5 5 0 0 1 10 0V66Z" fill={front} />
            <g fill={window} stroke={front} strokeWidth="1.2">
              <path d="M8 36H18V48H8ZM24 36H34V48H24ZM78 36H88V48H78ZM94 36H104V48H94Z" />
            </g>
          </g>
          <path d={HILLS[2]} className={styles.paperShadow} />
          <path d={HILLS[2]} fill={near} />
        </g>
        <g className={styles.layer} style={layer(16)}>
          {PINES.map(([x, y, size]) => (
            <path
              key={x}
              transform={`translate(${x} ${y}) scale(${size})`}
              d="M0-62 13-38H7L19-16H11L25 12H-25L-11-16H-19L-7-38H-13Z"
              fill={front}
            />
          ))}
          <path d={HILLS[3]} className={styles.paperShadow} />
          <path d={HILLS[3]} fill={front} />
        </g>
      </svg>
    </div>
  );
}
