import styles from "./smiley-badge.module.css";

// 메모장 오른쪽 위 모서리에 붙는 동그란 스마일 스티커. 꾸밈이라 화면 읽기 프로그램에는 숨긴다.
export function SmileyBadge() {
  return (
    <div className={styles.badge} aria-hidden="true">
      <svg className={styles.badgeRing} viewBox="0 0 120 120">
        <defs>
          <path
            id="daisy-ring-path"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text className={styles.badgeText}>
          <textPath href="#daisy-ring-path" startOffset="0%">
            우리 반 • 한마디 • 노트 • 오늘도 • 화이팅 •
          </textPath>
        </text>
      </svg>
      <svg className={styles.badgeFace} viewBox="0 0 72 72">
        <defs>
          <linearGradient id="daisy-aura" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9B4ED" />
            <stop offset="38%" stopColor="#FCE055" />
            <stop offset="72%" stopColor="#C3F584" />
            <stop offset="100%" stopColor="#D2B3FF" />
          </linearGradient>
        </defs>
        <circle
          cx="36"
          cy="36"
          r="33"
          fill="url(#daisy-aura)"
          stroke="#1E1E1C"
          strokeWidth="2"
        />
        <path
          d="M22 33c2.5-3.5 6.5-3.5 9 0"
          fill="none"
          stroke="#1E1E1C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M41 33c2.5-3.5 6.5-3.5 9 0"
          fill="none"
          stroke="#1E1E1C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M28 43.5c3.5 5 12.5 5 16 0"
          fill="none"
          stroke="#1E1E1C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
