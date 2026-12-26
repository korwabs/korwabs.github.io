"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COPY, type Copy, type Lang } from "./copy";

const STORE = "wabs-lang";

const Language = createContext<{ lang: Lang; copy: Copy; choose: (lang: Lang) => void }>({
  lang: "ko",
  copy: COPY.ko,
  choose: () => {},
});

export const useLanguage = () => useContext(Language);
export const useCopy = () => useContext(Language).copy;

/** 주소의 ?lang=이 먼저이고, 없으면 지난번에 고른 언어를 쓴다 */
function rememberedLanguage(): Lang {
  const asked = new URLSearchParams(location.search).get("lang");
  try {
    return (asked ?? localStorage.getItem(STORE)) === "en" ? "en" : "ko";
  } catch {
    return asked === "en" ? "en" : "ko";
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");

  const choose = useCallback((next: Lang) => {
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORE, next);
    } catch {
      /* 저장이 막힌 브라우저에서는 이번 방문에만 쓴다 */
    }
  }, []);

  useEffect(() => choose(rememberedLanguage()), [choose]);

  const value = useMemo(() => ({ lang, copy: COPY[lang], choose }), [lang, choose]);
  return <Language.Provider value={value}>{children}</Language.Provider>;
}
