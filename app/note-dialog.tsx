"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { GoneError, type Post } from "@/lib/posts";
import { MAX_MESSAGE, MAX_NAME, validatePost, type FieldErrors } from "@/lib/validate";
import { RoundAlert } from "./round-alert";
import styles from "./note-dialog.module.css";

export type NoteAction = "edit" | "delete";

type Props = {
  post: Post;
  action: NoteAction;
  onEdit: (id: string, name: string, message: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
};

// 쪽지를 고치거나, 지울지 한 번 더 묻는 창
export function NoteDialog({ post, action, onEdit, onDelete, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(post.name);
  const [message, setMessage] = useState(post.message);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [working, setWorking] = useState(false);
  // 화면이 바뀌기 전에 또 눌러도 막을 수 있게, 바로 바뀌는 값으로도 기억한다.
  const workingNow = useRef(false);
  const editing = action === "edit";

  useEffect(() => {
    const box = dialog.current;
    box?.showModal();
    return () => box?.close();
  }, []);

  function closeAlert() {
    setErrors({});
    setFailed([]);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (workingNow.current) return;
    closeAlert();
    if (editing) {
      const found = validatePost(name, message);
      if (found.name || found.message) {
        setErrors(found);
        return;
      }
    }

    workingNow.current = true;
    setWorking(true);
    try {
      await (editing ? onEdit(post.id, name, message) : onDelete(post.id));
      onClose();
    } catch (error) {
      console.error(editing ? "글 고치기 실패" : "글 지우기 실패", error);
      setFailed(
        error instanceof GoneError
          ? ["이미 지워진 글이에요."]
          : [editing ? "고치지 못했어요." : "지우지 못했어요.", "다시 눌러 주세요."],
      );
    } finally {
      workingNow.current = false;
      setWorking(false);
    }
  }

  const lines = [errors.name, errors.message, ...failed].filter((line) => line !== undefined);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="note-dialog-title"
      onCancel={(event) => {
        // Esc 키. 저장하는 중에는 닫지 않는다.
        event.preventDefault();
        if (!workingNow.current) onClose();
      }}
    >
      {lines.length > 0 && (
        <div className={styles.alert}>
          <RoundAlert key={lines.join()} id="note-dialog-notice" lines={lines} onClose={closeAlert} />
        </div>
      )}
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <h2 id="note-dialog-title" className={styles.title}>
          {editing ? "쪽지 고치기" : "이 쪽지를 지울까요?"}
        </h2>
        {editing ? (
          <>
            <label className={styles.group}>
              이름 ({MAX_NAME}자까지)
              <input
                className={styles.field}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
                readOnly={working}
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
              />
            </label>
            <label className={styles.group}>
              한마디 ({MAX_MESSAGE}자까지)
              <textarea
                className={styles.field}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
                readOnly={working}
                rows={4}
                aria-invalid={Boolean(errors.message)}
              />
            </label>
          </>
        ) : (
          <>
            <p className={styles.quote}>
              <strong>{post.name}</strong>
              {"\n"}
              {post.message}
            </p>
            <p className={styles.warning}>지운 쪽지는 되돌릴 수 없어요.</p>
          </>
        )}
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={onClose} disabled={working}>
            취소
          </button>
          <button
            type="submit"
            className={styles.button}
            data-tone={editing ? "save" : "delete"}
            disabled={working}
          >
            {editing ? (working ? "고치는 중" : "고치기") : working ? "지우는 중" : "지우기"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
