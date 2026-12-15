"use client";

import { useState, type SubmitEvent } from "react";
import styles from "./write-form.module.css";

type Props = { onAdd: (name: string, message: string) => Promise<void> };

export function WriteForm({ onAdd }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailed(false);
    try {
      await onAdd(name, message);
      setMessage("");
    } catch (error) {
      console.error("글 저장 실패", error);
      setFailed(true);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label}>
        이름 (별명도 괜찮아요)
        <input
          className={styles.field}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={20}
          autoComplete="off"
        />
      </label>
      <label className={styles.label}>
        한마디
        <textarea
          className={styles.field}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          maxLength={100}
        />
      </label>
      <button type="submit" className={styles.button}>
        남기기
      </button>
      {failed && (
        <p role="alert" className={styles.error}>
          저장하지 못했어요. 쓰던 글은 그대로 있어요.
        </p>
      )}
    </form>
  );
}
