"use client";

import { useEffect, useRef } from "react";

/** 소리 없는 짧은 영상. 화면에 보일 때만 돈다 */
export default function LoopFilm() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current!;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <video
      ref={video}
      className="shot"
      src="/landing/novan-loop.mp4"
      poster="/landing/novan-loop.jpg"
      width={1280}
      height={548}
      muted
      loop
      playsInline
      preload="none"
    />
  );
}
