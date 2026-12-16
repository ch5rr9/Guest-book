"use client";

import { useEffect, useState } from "react";
import { newestFirst } from "@/lib/post-order";
import { addPost, deletePost, editPost, fetchPosts, type Post } from "@/lib/posts";
import { Confetti } from "./confetti";
import { NoteBook } from "./note-book";
import { NoteDialog, type NoteAction } from "./note-dialog";
import { WriteForm } from "./write-form";
import styles from "./board.module.css";

type LoadState = "loading" | "ready" | "failed";

export function Board() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [freshId, setFreshId] = useState<string | null>(null);
  // 지금 고치거나 지우려는 쪽지
  const [acting, setActing] = useState<{ post: Post; action: NoteAction } | null>(null);
  // "다시 시도"를 누를 때마다 1씩 늘고, 그때마다 다시 불러온다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchPosts()
      .then((loaded) => {
        if (ignore) return;
        // 불러오는 사이에 남긴 글이 있으면 지우지 않고 함께 둔다.
        setPosts((current) =>
          newestFirst([
            ...current.filter((post) => !loaded.some(({ id }) => id === post.id)),
            ...loaded,
          ]),
        );
        setLoadState("ready");
      })
      .catch((error) => {
        if (ignore) return;
        console.error("글 불러오기 실패", error);
        setLoadState("failed");
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setLoadState("loading");
    setAttempt((count) => count + 1);
  }

  async function handleAdd(id: string, name: string, message: string) {
    const saved = await addPost(id, name, message);
    setFreshId(saved.id);
    setPosts((current) => newestFirst([saved, ...current.filter(({ id }) => id !== saved.id)]));
  }

  async function handleEdit(pin: string, id: string, name: string, message: string) {
    const edited = await editPost(pin, id, name, message);
    setPosts((current) => current.map((post) => (post.id === id ? edited : post)));
  }

  async function handleDelete(pin: string, id: string) {
    await deletePost(pin, id);
    setPosts((current) => current.filter((post) => post.id !== id));
  }

  return (
    <>
      <WriteForm onAdd={handleAdd} nextOrder={loadState === "ready" ? posts.length : null} />
      {loadState === "loading" && (
        <p role="status" className={styles.notice}>
          노트를 펼치는 중이에요
        </p>
      )}
      {loadState === "failed" && (
        <div role="alert" className={styles.notice}>
          <p className={styles.error}>노트를 불러오지 못했어요</p>
          <button type="button" className={styles.retry} onClick={retry}>
            다시 시도
          </button>
        </div>
      )}
      {loadState === "ready" && posts.length === 0 && (
        <p className={`${styles.notice} ${styles.empty}`}>첫 한마디를 남겨 주세요</p>
      )}
      {posts.length > 0 && (
        <NoteBook
          posts={posts}
          freshId={freshId}
          onAct={(post, action) => setActing({ post, action })}
          busy={acting !== null}
        />
      )}
      {acting && (
        <NoteDialog
          {...acting}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onClose={() => setActing(null)}
        />
      )}
      {freshId && <Confetti key={freshId} />}
    </>
  );
}
