"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { MAX_MESSAGE, MAX_NAME, validatePost, type FieldErrors } from "@/lib/validate";
import { StickyAlert } from "./sticky-alert";
import styles from "./write-form.module.css";

type Props = { onAdd: (name: string, message: string) => Promise<void> };

export function WriteForm({ onAdd }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  // 포스트잇 알림. 같은 알림이 또 떠도 새로 붙는 것처럼 보이게 번호를 매긴다.
  const [notice, setNotice] = useState<{ key: number; lines: string[] } | null>(null);
  const noticeCount = useRef(0);
  const [saving, setSaving] = useState(false);
  // 화면이 바뀌기 전에 또 눌러도 막을 수 있게, 바로 바뀌는 값으로도 기억한다.
  const savingNow = useRef(false);
  const nameField = useRef<HTMLInputElement>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);

  function showNotice(lines: string[]) {
    noticeCount.current += 1;
    setNotice({ key: noticeCount.current, lines });
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingNow.current) return;

    const found = validatePost(name, message);
    setErrors(found);
    setNotice(null);
    const reasons = [found.name, found.message].filter((reason) => reason !== undefined);
    if (reasons.length > 0) {
      const field = (found.name ? nameField : messageField).current;
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
      showNotice(reasons);
      return;
    }

    savingNow.current = true;
    setSaving(true);
    try {
      await onAdd(name, message);
      setMessage("");
    } catch (error) {
      console.error("글 저장 실패", error);
      showNotice(["저장하지 못했어요.", "쓰던 글은 그대로 있어요. 잠시 뒤 다시 눌러 주세요."]);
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
          onChange={(event) => {
            setName(event.target.value);
            setErrors((current) => ({ ...current, name: undefined }));
            setNotice(null);
          }}
          readOnly={saving}
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name && "form-notice"}
        />
      </div>
      <div className={styles.group}>
        <label htmlFor="message">한마디 ({MAX_MESSAGE}자까지)</label>
        <textarea
          id="message"
          ref={messageField}
          className={styles.field}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setErrors((current) => ({ ...current, message: undefined }));
            setNotice(null);
          }}
          readOnly={saving}
          rows={3}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message && "form-notice"}
        />
      </div>
      <button type="submit" className={styles.button} disabled={saving}>
        {saving ? "남기는 중" : "남기기"}
      </button>
      {notice && (
        <StickyAlert
          key={notice.key}
          id="form-notice"
          lines={notice.lines}
          onClose={() => setNotice(null)}
        />
      )}
    </form>
  );
}
