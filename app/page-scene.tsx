import type { CSSProperties } from "react";
import styles from "./page-scene.module.css";

// 쪽마다 바뀌는 하루의 풍경. 종이를 오려 겹친 듯 네 겹으로 그린다.
// hills는 뒤쪽 언덕부터 앞쪽 언덕 순서다. falling은 떨어지는 꽃잎이나 낙엽의 색이다.
const SCENES = [
  { sky: ["#8d86c4", "#e6c3d6"], orb: "#fff3d6", hills: ["#8f86bd", "#746ca6", "#574f88", "#3d3768"], lit: true, stars: true, birds: true, bus: true, falling: null, night: false },
  { sky: ["#bfe6ee", "#fdf3cf"], orb: "#ffd98a", hills: ["#b9dcb4", "#95c893", "#6eae74", "#4a8c5a"], lit: false, stars: false, birds: true, bus: true, falling: "#ffc4dc", night: false },
  { sky: ["#8fd0f2", "#e3f5fb"], orb: "#fff0a3", hills: ["#a9d8c8", "#86c48f", "#5fab63", "#3d8750"], lit: false, stars: false, birds: true, bus: true, falling: null, night: false },
  { sky: ["#f7b267", "#fde3b0"], orb: "#fff1cf", hills: ["#f0a868", "#e08a50", "#c26b40", "#914a34"], lit: true, stars: false, birds: true, bus: true, falling: "#d9572b", night: false },
  { sky: ["#1c2747", "#4a5a8c"], orb: "#fbf2cf", hills: ["#3b4a78", "#2d3b64", "#212d50", "#161f3b"], lit: true, stars: true, birds: false, bus: false, falling: null, night: true },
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

// 가로지르는 것들: 높이, 크기, 걸리는 시간(초), 먼저 가 있는 만큼(초)
const CLOUDS = [[78, 1, 80, 46], [100, 0.7, 104, 22], [64, 0.8, 92, 74]];
const BIRDS = [[66, 1, 27, 8], [82, 0.75, 27, 7], [58, 0.65, 27, 6.4], [338, 0.8, 34, 20], [352, 0.6, 34, 19]];
// 떨어지는 것: 가로 자리, 걸리는 시간, 먼저 가 있는 만큼
const FALLING = Array.from({ length: 16 }, (_, index) => [(index * 283) % 1180, 9 + (index % 5) * 1.4, index * 2.3]);
const FIREFLIES = Array.from({ length: 18 }, (_, index) => [30 + ((index * 211) % 1150), 372 + ((index * 67) % 120), 5 + (index % 4), index * 1.7]);

// 움직임의 길이와 시작 때. 때를 앞당겨(-) 처음부터 여기저기 흩어져 있게 한다.
const timing = (seconds: number, ahead: number) =>
  ({ animationDuration: `${seconds}s`, animationDelay: `${-ahead}s` }) as CSSProperties;

function Bus({ lit }: { lit: boolean }) {
  return (
    <g className={styles.bus}>
      <g className={styles.rattle}>
        {lit && <path d="M33-13 84-22V2L33-7Z" fill="#fff3b8" opacity="0.4" />}
        <path d="M-34-8V-30a6 6 0 0 1 6-6H22q9 0 11 12l1 16a3 3 0 0 1-3 3H-31a3 3 0 0 1-3-3Z" fill="#ffc933" stroke="#2b2417" strokeWidth="1.6" />
        <path d="M-28-30H-16V-19H-28ZM-12-30H0V-19H-12ZM4-30H16V-19H4ZM20-30H23q4 2 5 11H20Z" fill={lit ? "#fff4c4" : "#e8f7ff"} stroke="#2b2417" strokeWidth="1.2" />
        <path d="M-34-13H33" stroke="#2b2417" strokeWidth="1.6" />
      </g>
      {[-19, 18].map((x) => (
        <g key={x} transform={`translate(${x} -5)`}>
          <g className={styles.wheel}>
            <circle r="6.5" fill="#2b2417" />
            <circle r="2.6" fill="#f5f4f0" />
            <path d="M-5 0H5M0-5V5" stroke="#f5f4f0" strokeWidth="1" />
          </g>
        </g>
      ))}
    </g>
  );
}

type Props = {
  index: number;
  // 책을 양쪽으로 펼쳤을 때 한 장의 풍경을 왼쪽과 오른쪽이 반씩 나눠 보여 준다.
  side: "left" | "right" | "whole";
  // 휙 지나가는 빈 종이에 그릴 때. 버스나 구름처럼 움직이는 것을 빼고 멈춘 그림으로 가볍게 그린다.
  simple?: boolean;
};

export function PageScene({ index, side, simple = false }: Props) {
  // 빈 종이는 첫 풍경보다 앞선 번호(-1, -2)도 쓴다.
  const scene = SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
  const [back, middle, near, front] = scene.hills;
  const window = scene.lit ? "#ffe08a" : "#ffffff";
  const layer = (depth: number) => ({ "--depth": depth }) as CSSProperties;

  return (
    <div
      className={styles.scene}
      data-side={side}
      data-simple={simple}
      style={{ background: `linear-gradient(${scene.sky[0]}, ${scene.sky[1]} 78%)` }}
      aria-hidden="true"
    >
      <svg className={styles.drawing} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice">
        <g className={styles.layer} style={layer(-4)}>
          {scene.stars &&
            STARS.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={x % 4 ? 1.6 : 2.6} fill="#fff8dd" className={styles.star} style={timing(2 + (x % 5) * 0.5, x % 7)} />
            ))}
          {!simple && scene.night && <path d="M0 0-90-34" stroke="#fff8dd" strokeWidth="2.4" strokeLinecap="round" className={styles.shooting} />}
          <circle cx="486" cy="44" r="46" fill={scene.orb} className={styles.glow} />
          <circle cx="486" cy="44" r="29" fill={scene.orb} />
          {!simple &&
            !scene.stars &&
            CLOUDS.map(([y, size, seconds, ahead]) => (
              <g key={y} className={styles.cross} style={timing(seconds, ahead)}>
                <path
                  transform={`translate(0 ${y}) scale(${size})`}
                  d="M-33 0a15 15 0 0 1 27-9 19 19 0 0 1 35 4 13 13 0 0 1 4 25h-62a11 11 0 0 1-4-20Z"
                  fill="#ffffff"
                  opacity="0.8"
                />
              </g>
            ))}
          {!simple &&
            scene.birds &&
            BIRDS.map(([y, size, seconds, ahead]) => (
              <g key={y} className={styles.cross} style={timing(seconds, ahead)}>
                <g transform={`translate(0 ${y}) scale(${size})`}>
                  <path d="M-15-5Q-7-11 0 0 7-11 15-5" className={styles.wings} stroke={front} style={timing(0.7 + size * 0.2, ahead)} />
                </g>
              </g>
            ))}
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
              <g className={styles.treetop} style={timing(3.4 + (x % 3) * 0.6, x % 5)}>
                <circle cx="0" cy="-14" r="24" fill={near} stroke={front} strokeWidth="1.5" />
                <circle cx="-9" cy="-20" r="9" fill="#fff" opacity="0.14" />
              </g>
            </g>
          ))}
          {/* 언덕 위 학교 */}
          <g transform="translate(638 376)">
            <path d="M56-12V-36" stroke={front} strokeWidth="2" />
            <g transform="translate(57 -35)">
              <path d="M0 0Q6-3 11 0T22 0V12Q17 15 11 12T0 12Z" fill="#f2766b" className={styles.flag} />
            </g>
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
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <path
                d="M0-62 13-38H7L19-16H11L25 12H-25L-11-16H-19L-7-38H-13Z"
                fill={front}
                className={styles.pine}
                style={timing(3.8 + (x % 3) * 0.5, x % 5)}
              />
            </g>
          ))}
          {!simple && scene.bus && <Bus lit={scene.lit} />}
          <path d={HILLS[3]} className={styles.paperShadow} />
          <path d={HILLS[3]} fill={front} />
          {!simple &&
            scene.falling &&
            FALLING.map(([x, seconds, ahead]) => (
              <g key={x} transform={`translate(${x} 20)`}>
                <g className={styles.fall} style={timing(seconds, ahead)}>
                  <path d="M0-7Q8-2 0 8-8-2 0-7Z" fill={scene.falling} className={styles.flutter} style={timing(2.2 + (x % 4) * 0.4, ahead)} />
                </g>
              </g>
            ))}
          {!simple &&
            scene.night &&
            FIREFLIES.map(([x, y, seconds, ahead]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <g className={styles.firefly} style={timing(seconds, ahead)}>
                  <circle r="8" fill="#f6f08a" opacity="0.25" />
                  <circle r="2.6" fill="#fbf7b0" />
                </g>
              </g>
            ))}
        </g>
      </svg>
    </div>
  );
}
