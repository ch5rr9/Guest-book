import styles from "./sticky-alert.module.css";

type Props = { id: string; lines: string[]; onClose: () => void };

// 테이프로 붙인 포스트잇 모양의 알림
export function StickyAlert({ id, lines, onClose }: Props) {
  return (
    <div className={styles.paper}>
      <div id={id} role="alert" className={styles.text}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label="알림 닫기">
        ×
      </button>
    </div>
  );
}
