"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useCopy } from "../language";
import { WORKS } from "../works";
import WorkCard from "./WorkCard";
import s from "./WorkRow.module.css";

/** 해 온 일 아홉 장을 한 줄로. 손가락과 트랙패드, 단추로 옆으로 넘긴다 */
export default function WorkRow() {
  const { work, home } = useCopy();
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current!;
    const look = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    el.addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      el.removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, []);

  /** 그 카드가 줄의 맨 앞에 서는 자리 */
  const placeOf = (card: Element) =>
    (card as HTMLElement).offsetLeft - (row.current!.children[0] as HTMLElement).offsetLeft;
  const slide = (left: number) => {
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    row.current!.scrollTo({ left, behavior: still ? "auto" : "smooth" });
  };

  /** 온전히 보이는 만큼 넘긴다. 어디서 멈출지는 스냅이 맞춘다 */
  const turn = (direction: 1 | -1) => {
    const el = row.current!;
    const step = placeOf(el.children[1]);
    const count = Math.max(1, Math.floor(el.clientWidth / step) - 1);
    slide(el.scrollLeft + direction * step * count);
  };

  /** 키보드로 온 카드가 끝에 걸려 있으면 그 카드부터 보인다. 반쯤 보이는 카드는 브라우저가 옮겨 주지 않는다.
      사파리는 초점을 준 뒤에 제 나름으로 한 번 더 맞추며 이 움직임을 끊으므로 다음 프레임에 옮긴다 */
  const reveal = (e: FocusEvent<HTMLElement>) => {
    const card = e.target.closest("li")!;
    if (!e.target.matches(":focus-visible")) return;
    requestAnimationFrame(() => {
      const { left, right } = card.getBoundingClientRect();
      if (left < 0 || right > innerWidth) slide(placeOf(card));
    });
  };

  return (
    <div className={s.row}>
      <div className={s.head}>
        <h2 className="apart">{work.title}</h2>
        <Link className={s.all} href="/work/">
          {home.all}
        </Link>
        <div className={s.turn}>
          <button aria-label={home.previous} disabled={edge.start} onClick={() => turn(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14.5 5.5 8 12l6.5 6.5" />
            </svg>
          </button>
          <button aria-label={home.next} disabled={edge.end} onClick={() => turn(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" />
            </svg>
          </button>
        </div>
      </div>
      <ul ref={row} onFocus={reveal}>
        {WORKS.map(({ slug }) => (
          <li key={slug}>
            <WorkCard slug={slug} />
          </li>
        ))}
      </ul>
    </div>
  );
}
