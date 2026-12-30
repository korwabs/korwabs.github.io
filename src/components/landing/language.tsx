"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COPY, type Copy, type Lang } from "./copy";
import { LANGUAGE_STORE } from "./language-start";

const Language = createContext<{ lang: Lang; copy: Copy; choose: (lang: Lang) => void }>({
  lang: "ko",
  copy: COPY.ko,
  choose: () => {},
});

export const useLanguage = () => useContext(Language);
export const useCopy = () => useContext(Language).copy;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");

  useEffect(() => {
    if (document.documentElement.lang === "en") setLang("en");
  }, []);

  const choose = useCallback((next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(LANGUAGE_STORE, next);
    } catch {
      /* 저장이 막힌 브라우저에서는 이번 방문에만 쓴다 */
    }
  }, []);

  useEffect(() => {
    if (lang === document.documentElement.lang) delete document.documentElement.dataset.turning;
  }, [lang]);

  const value = useMemo(() => ({ lang, copy: COPY[lang], choose }), [lang, choose]);
  return <Language.Provider value={value}>{children}</Language.Provider>;
}

/** 한국어와 영어를 바꾸는 단추 둘 */
export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, choose } = useLanguage();
  return (
    <div className={className} role="group" aria-label="Language">
      <button aria-pressed={lang === "ko"} lang="ko" onClick={() => choose("ko")}>
        한국어
      </button>
      <button aria-pressed={lang === "en"} lang="en" onClick={() => choose("en")}>
        English
      </button>
    </div>
  );
}
