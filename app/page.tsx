import { fakePosts } from "@/lib/fake-posts";
import { sortNewestFirst } from "@/lib/posts";
import { NoteList } from "./note-list";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <NoteList posts={sortNewestFirst(fakePosts)} />
    </main>
  );
}
