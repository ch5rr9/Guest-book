import styles from "./write-form.module.css";

// 아직 모양만 있다. 저장은 Supabase를 연결할 때(2-3) 붙인다.
export function WriteForm() {
  return (
    <form className={styles.form}>
      <label className={styles.label}>
        이름 (별명도 괜찮아요)
        <input className={styles.field} maxLength={20} autoComplete="off" />
      </label>
      <label className={styles.label}>
        한마디
        <textarea className={styles.field} rows={3} maxLength={100} />
      </label>
      <button type="button" className={styles.button}>
        남기기
      </button>
    </form>
  );
}
