"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { checkPin, GoneError, PinError, type Post } from "@/lib/posts";
import {
  MAX_MESSAGE,
  MAX_NAME,
  PIN_LENGTH,
  validatePin,
  validatePost,
  type FieldErrors,
} from "@/lib/validate";
import { RoundAlert } from "./round-alert";
import styles from "./note-dialog.module.css";

export type NoteAction = "edit" | "delete";

type Props = {
  post: Post;
  action: NoteAction;
  onEdit: (pin: string, id: string, name: string, message: string) => Promise<void>;
  onDelete: (pin: string, id: string) => Promise<void>;
  onClose: () => void;
};

// 관리자 비밀번호를 먼저 묻고, 맞으면 쪽지를 고치거나 지울지 한 번 더 묻는 창
export function NoteDialog({ post, action, onEdit, onDelete, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pin, setPin] = useState("");
  // 비밀번호가 맞아서 다음 창으로 넘어갔는지
  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState(post.name);
  const [message, setMessage] = useState(post.message);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [working, setWorking] = useState(false);
  // 화면이 바뀌기 전에 또 눌러도 막을 수 있게, 바로 바뀌는 값으로도 기억한다.
  const workingNow = useRef(false);
  const pinField = useRef<HTMLInputElement>(null);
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
    if (!unlocked) {
      const reason = validatePin(pin);
      if (reason) {
        setFailed([reason]);
        pinField.current?.focus();
        return;
      }
    } else if (editing) {
      const found = validatePost(name, message);
      if (found.name || found.message) {
        setErrors(found);
        return;
      }
    }

    workingNow.current = true;
    setWorking(true);
    try {
      if (!unlocked) {
        await checkPin(pin);
        setUnlocked(true);
        return;
      }
      await (editing ? onEdit(pin, post.id, name, message) : onDelete(pin, post.id));
      onClose();
    } catch (error) {
      if (error instanceof PinError) {
        // 그사이 비밀번호가 바뀌었거나 잠겼으면 처음 창으로 돌아간다. 고치던 글은 남아 있다.
        setUnlocked(false);
        setPin("");
        setFailed(error.lines);
        pinField.current?.focus();
        return;
      }
      if (!unlocked) {
        console.error("비밀번호 확인 실패", error);
        setFailed(["확인하지 못했어요.", "다시 눌러 주세요."]);
        return;
      }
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

  function submitText() {
    if (!unlocked) return working ? "확인하는 중" : "확인";
    if (editing) return working ? "고치는 중" : "고치기";
    return working ? "지우는 중" : "지우기";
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
      {/* 창이 바뀔 때 새로 그려서, 첫 칸에 바로 쓸 수 있게 한다 */}
      <form
        key={unlocked ? "work" : "pin"}
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
      >
        <h2 id="note-dialog-title" className={unlocked ? styles.title : styles.keepOut}>
          {!unlocked ? "관리자 외 출입금지" : editing ? "쪽지 고치기" : "이 쪽지를 지울까요?"}
        </h2>
        {!unlocked ? (
          <label className={styles.pin}>
            관리자 비밀번호를 입력하세요 (숫자 {PIN_LENGTH}자리)
            <input
              ref={pinField}
              className={styles.field}
              type="password"
              inputMode="numeric"
              maxLength={PIN_LENGTH}
              value={pin}
              onChange={(event) => {
                setPin(event.target.value.replace(/[^0-9]/g, ""));
                closeAlert();
              }}
              readOnly={working}
              autoComplete="off"
              autoFocus
              aria-invalid={failed.length > 0}
              aria-describedby={failed.length > 0 ? "note-dialog-notice" : undefined}
            />
          </label>
        ) : editing ? (
          <>
            <label className={styles.group}>
              이름 ({MAX_NAME}자까지)
              <input
                className={styles.field}
                value={name}
                autoFocus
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
          <button type="button" className={styles.button} onClick={onClose} disabled={working} autoFocus={unlocked && !editing}>
            취소
          </button>
          <button
            type="submit"
            className={styles.button}
            data-tone={!unlocked || editing ? "save" : "delete"}
            disabled={working}
          >
            {submitText()}
          </button>
        </div>
      </form>
    </dialog>
  );
}
