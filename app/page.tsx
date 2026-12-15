import { fakePosts } from "@/lib/fake-posts";
import { sortNewestFirst } from "@/lib/posts";
import { NoteList } from "./note-list";
import { WriteForm } from "./write-form";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>우리 반 한마디 노트</h1>
      <WriteForm />
      <NoteList posts={sortNewestFirst(fakePosts)} />
    </main>
  );
}
