"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { MAX_MESSAGE, MAX_NAME, validatePost, type FieldErrors } from "@/lib/validate";
import styles from "./write-form.module.css";

type Props = { onAdd: (name: string, message: string) => Promise<void> };

export function WriteForm({ onAdd }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  // 화면이 바뀌기 전에 또 눌러도 막을 수 있게, 바로 바뀌는 값으로도 기억한다.
  const savingNow = useRef(false);
  const nameField = useRef<HTMLInputElement>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingNow.current) return;

    const found = validatePost(name, message);
    setErrors(found);
    setFailed(false);
    if (found.name || found.message) {
      (found.name ? nameField : messageField).current?.focus();
      return;
    }

    savingNow.current = true;
    setSaving(true);
    try {
      await onAdd(name, message);
      setMessage("");
    } catch (error) {
      console.error("글 저장 실패", error);
      setFailed(true);
    } finally {
      savingNow.current = false;
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.group}>
        <label htmlFor="name">이름 (별명도 괜찮아요, {MAX_NAME}자까지)</label>
        <input
          id="name"
          ref={nameField}
          className={styles.field}
          value={name}
          onChange={(event) => setName(event.target.value)}
          readOnly={saving}
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby="name-error"
        />
        {errors.name && (
          <p id="name-error" className={styles.error}>
            {errors.name}
          </p>
        )}
      </div>
      <div className={styles.group}>
        <label htmlFor="message">한마디 ({MAX_MESSAGE}자까지)</label>
        <textarea
          id="message"
          ref={messageField}
          className={styles.field}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          readOnly={saving}
          rows={3}
          aria-invalid={Boolean(errors.message)}
          aria-describedby="message-error"
        />
        {errors.message && (
          <p id="message-error" className={styles.error}>
            {errors.message}
          </p>
        )}
      </div>
      <button type="submit" className={styles.button} disabled={saving}>
        {saving ? "남기는 중" : "남기기"}
      </button>
      {failed && (
        <p role="alert" className={styles.error}>
          저장하지 못했어요. 쓰던 글은 그대로 있으니 잠시 뒤 다시 눌러 주세요.
        </p>
      )}
    </form>
  );
}
