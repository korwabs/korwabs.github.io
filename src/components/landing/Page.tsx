"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startScenes } from "./engine/scenes";

/** 모든 페이지의 본문 자리. 그 안에 있는 물 장면과 수면을 움직이고, 탭 제목을 지금 언어로 맞춘다 */
export default function Page({ title, children }: { title: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => startScenes(root.current!), []);
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <main id="main" ref={root} tabIndex={-1}>
      {children}
    </main>
  );
}
