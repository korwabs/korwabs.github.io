"use client";

import type { ReactNode } from "react";
import { FilmProvider } from "./Film";
import { LanguageProvider, useCopy } from "./language";
import TopBar from "./TopBar";

const SkipLink = () => (
  <a className="btn skip" href="#main">
    {useCopy().menu.skip}
  </a>
);

/** 페이지를 넘겨도 남는 껍데기: 언어, 영상 창, 머리 */
export default function Shell({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <FilmProvider>
        <SkipLink />
        <TopBar />
        {children}
      </FilmProvider>
    </LanguageProvider>
  );
}
