"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useCopy } from "./language";
import { plain } from "./Phrase";
import s from "./Film.module.css";

type FilmName = "wabstoa" | "novan";

const SOURCE: Record<FilmName, { src: string; captions?: string }> = {
  wabstoa: { src: "/landing/wabstoa-demo.mp4", captions: "/landing/wabstoa-demo.ko.vtt" },
  novan: { src: "/research/novan-vision.mp4" },
};

const Film = createContext<(name: FilmName) => void>(() => {});

/** 누르면 영상을 여는 함수를 준다 */
export const useFilm = () => useContext(Film);

export function FilmProvider({ children }: { children: ReactNode }) {
  const copy = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState<FilmName | null>(null);

  useEffect(() => {
    if (!film || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    /* 사파리는 나중에 붙인 자막을 default만으로는 켜지 않는다 */
    const captions = video.current?.textTracks[0];
    if (captions) captions.mode = "showing";
    /* 자동 재생이 막힌 브라우저에서는 재생 단추가 그대로 남는다 */
    video.current?.play().catch(() => {});
  }, [film]);

  return (
    <Film.Provider value={setFilm}>
      {children}
      <dialog
        ref={dialog}
        className={s.film}
        onClose={() => setFilm(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <button className={s.close} aria-label={copy.wabstoa.close} onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        {film && (
          <>
            <video ref={video} src={SOURCE[film].src} controls playsInline preload="none">
              {SOURCE[film].captions && (
                <track kind="captions" srcLang="ko" label="한국어" src={SOURCE[film].captions} default />
              )}
            </video>
            <p>{plain(film === "wabstoa" ? copy.wabstoa.filmNote : copy.novan.filmNote)}</p>
          </>
        )}
      </dialog>
    </Film.Provider>
  );
}
