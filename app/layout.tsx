import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "우리 반 한마디 노트",
  description: "우리 반 친구들이 한마디를 남기고 함께 보는 노트",
  // 우리 반만 보는 노트라서 검색 사이트에 나오지 않게 한다.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
