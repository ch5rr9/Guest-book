import { Board } from "./board";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>
        우리 반 <span className={styles.highlight}>한마디 노트</span>{" "}
        <span aria-hidden="true">✏️</span>
      </h1>
      <Board />
    </main>
  );
}
