import { Board } from "./board";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>우리 반 한마디 노트</h1>
      <Board />
    </main>
  );
}
