import { useEffect, useRef } from "react";
import styles from "./round-alert.module.css";

type Props = { id: string; lines: string[]; onClose: () => void };

// 쓰기 칸 바로 위에 뜨는 동그란 알림. 문장마다 사이렌을 붙인다.
export function RoundAlert({ id, lines, onClose }: Props) {
  const circle = useRef<HTMLDivElement>(null);

  // 화면을 내려 둔 상태에서도 알림이 보이게 한다.
  useEffect(() => {
    circle.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div ref={circle} className={styles.circle}>
      <div id={id} role="alert" className={styles.text}>
        {lines.map((line) => (
          <p key={line}>
            <span aria-hidden="true">🚨</span> {line}
          </p>
        ))}
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label="알림 닫기">
        ×
      </button>
    </div>
  );
}
