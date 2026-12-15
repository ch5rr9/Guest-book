import { useEffect, useRef } from "react";
import styles from "./round-alert.module.css";

type Props = { id: string; lines: string[]; onClose: () => void };

const EDGE = 8;

// 고칠 칸 바로 위에 뜨는 동그란 알림. 문장마다 사이렌을 붙인다.
export function RoundAlert({ id, lines, onClose }: Props) {
  const anchor = useRef<HTMLDivElement>(null);

  // 알림과 고칠 칸이 함께 보이게 화면을 움직인다. 휴대폰 키보드가 올라오면 다시 맞춘다.
  useEffect(() => {
    function keepInView() {
      const circle = anchor.current;
      if (!circle) return;
      const top = circle.getBoundingClientRect().top;
      const field = circle.closest("[data-alert-field]");
      const bottom = (field ?? circle).getBoundingClientRect().bottom;
      const height = window.visualViewport?.height ?? window.innerHeight;
      if (top < 0 || bottom > height) window.scrollBy(0, top - EDGE);
    }

    keepInView();
    window.visualViewport?.addEventListener("resize", keepInView);
    return () => window.visualViewport?.removeEventListener("resize", keepInView);
  }, []);

  // 바깥 상자는 크기가 변하지 않아서, 나타나는 움직임 중에도 자리를 정확히 잴 수 있다.
  return (
    <div ref={anchor} className={styles.anchor}>
      <div className={styles.circle}>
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
    </div>
  );
}
