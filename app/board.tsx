"use client";

import { useEffect, useState } from "react";
import { addPost, fetchPosts, type Post } from "@/lib/posts";
import { NoteList } from "./note-list";
import { WriteForm } from "./write-form";
import styles from "./board.module.css";

export function Board() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    fetchPosts()
      .then((loaded) =>
        // 불러오는 사이에 남긴 글이 있으면 지우지 않고 위에 둔다.
        setPosts((current) => [
          ...current.filter((post) => !loaded.some(({ id }) => id === post.id)),
          ...loaded,
        ]),
      )
      .catch((error) => {
        console.error("글 불러오기 실패", error);
        setLoadFailed(true);
      });
  }, []);

  async function handleAdd(name: string, message: string) {
    const saved = await addPost(name, message);
    setPosts((current) => [saved, ...current.filter(({ id }) => id !== saved.id)]);
  }

  return (
    <>
      <WriteForm onAdd={handleAdd} />
      {loadFailed && (
        <p role="alert" className={styles.error}>
          노트를 불러오지 못했어요
        </p>
      )}
      <NoteList posts={posts} />
    </>
  );
}
