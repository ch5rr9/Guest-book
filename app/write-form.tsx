"use client";

import { useRef, useState, type CSSProperties, type SubmitEvent } from "react";
import { noteLookFor } from "@/lib/note-style";
import { MAX_MESSAGE, MAX_NAME, validatePost, type FieldErrors } from "@/lib/validate";
import { RoundAlert } from "./round-alert";
import { SmileyBadge } from "./smiley-badge";
import styles from "./write-form.module.css";

type Props = {
  onAdd: (id: string, name: string, message: string) => Promise<void>;
  // 다음에 붙을 쪽지의 순서. 아직 글을 불러오지 못해 모르면 null.
  nextOrder: number | null;
};

// 다음에 붙을 쪽지의 색과 손글씨를 메모장에 미리 입힌다.
function padStyle(nextOrder: number | null) {
  if (nextOrder === null) return undefined;
  const look = noteLookFor(nextOrder);
  return {
    "--pad-paper": look.paper,
    "--pad-ink": look.ink,
    "--hand": `var(--font-hand-${look.font})`,
    "--hand-size": `var(--hand-size-${look.font})`,
  } as CSSProperties;
}

const SAVE_FAILED = ["저장하지 못했어요.", "글은 그대로 있어요.", "다시 눌러 주세요."];

// 알림이 뜨는 자리. 고칠 칸의 위, 저장 실패는 쓰기 칸 전체의 위.
type Place = "name" | "message" | "form";

export function WriteForm({ onAdd, nextOrder }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  // 같은 알림이 또 떠도 새로 나타나는 것처럼 보이게 번호를 매긴다.
  const [alert, setAlert] = useState<{ key: number; place: Place }>({ key: 0, place: "form" });
  // 화면이 바뀌기 전에 또 눌러도 막을 수 있게, 바로 바뀌는 값으로도 기억한다.
  const savingNow = useRef(false);
  // 마지막으로 보낸 글. 실패한 뒤 같은 글을 다시 보낼 때 같은 번호를 쓴다.
  const lastSent = useRef({ id: "", name: "", message: "" });
  const nameField = useRef<HTMLInputElement>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);

  const lines = saveFailed
    ? SAVE_FAILED
    : [errors.name, errors.message].filter((reason) => reason !== undefined);

  function showAlertAt(place: Place) {
    setAlert((current) => ({ key: current.key + 1, place }));
  }

  function closeAlert() {
    setErrors({});
    setSaveFailed(false);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingNow.current) return;

    const found = validatePost(name, message);
    setErrors(found);
    setSaveFailed(false);
    if (found.name || found.message) {
      // 화면은 알림이 직접 움직인다(RoundAlert).
      (found.name ? nameField : messageField).current?.focus({ preventScroll: true });
      showAlertAt(found.name ? "name" : "message");
      return;
    }

    const last = lastSent.current;
    const sameAsLast = last.id !== "" && last.name === name && last.message === message;
    const id = sameAsLast ? last.id : crypto.randomUUID();
    lastSent.current = { id, name, message };

    savingNow.current = true;
    setSaving(true);
    try {
      await onAdd(id, name, message);
      // 저장에 성공했으니, 다음에 같은 글을 써도 새 글로 보낸다.
      lastSent.current = { id: "", name: "", message: "" };
      setMessage("");
    } catch (error) {
      console.error("글 저장 실패", error);
      setSaveFailed(true);
      showAlertAt("form");
    } finally {
      savingNow.current = false;
      setSaving(false);
    }
  }

  function alertAt(place: Place) {
    if (lines.length === 0 || alert.place !== place) return null;
    return <RoundAlert key={alert.key} id="form-notice" lines={lines} onClose={closeAlert} />;
  }

  return (
    <form
      className={styles.form}
      style={padStyle(nextOrder)}
      onSubmit={handleSubmit}
      noValidate
    >
      <SmileyBadge />
      {alertAt("form")}
      <div className={styles.group} data-alert-field>
        {alertAt("name")}
        <label htmlFor="name">이름 (별명도 괜찮아요, {MAX_NAME}자까지)</label>
        <input
          id="name"
          ref={nameField}
          className={styles.field}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors((current) => ({ ...current, name: undefined }));
            setSaveFailed(false);
          }}
          readOnly={saving}
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name && "form-notice"}
        />
      </div>
      <div className={styles.group} data-alert-field>
        {alertAt("message")}
        <label htmlFor="message">한마디 ({MAX_MESSAGE}자까지)</label>
        <textarea
          id="message"
          ref={messageField}
          className={styles.field}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setErrors((current) => ({ ...current, message: undefined }));
            setSaveFailed(false);
          }}
          readOnly={saving}
          rows={2}
          placeholder="이 색, 이 글씨로 붙어요"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message && "form-notice"}
        />
      </div>
      <button type="submit" className={styles.button} disabled={saving}>
        {saving ? "남기는 중" : "남기기"}
      </button>
    </form>
  );
}
