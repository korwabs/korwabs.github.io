"use client";

import { useLanguage } from "./language";

const SECTIONS = ["wabstoa", "novan", "way", "work", "company", "contact"] as const;

export default function TopBar() {
  const { lang, copy, choose } = useLanguage();
  return (
    <header className="top">
      <a className="brand" href="#story">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/landing/logo.webp" width={36} height={36} alt="" />
        WABS
      </a>
      <nav>
        {SECTIONS.map((id) => (
          <a key={id} href={`#${id}`}>
            {copy.nav[id]}
          </a>
        ))}
      </nav>
      <div className="lang" role="group" aria-label="Language">
        <button aria-pressed={lang === "ko"} onClick={() => choose("ko")}>
          한국어
        </button>
        <button aria-pressed={lang === "en"} onClick={() => choose("en")}>
          English
        </button>
      </div>
    </header>
  );
}
