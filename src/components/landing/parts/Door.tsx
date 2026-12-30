"use client";

import Link from "next/link";
import { useRef, type SyntheticEvent } from "react";
import Phrase from "../Phrase";
import { warmRoll } from "../engine/frames";
import s from "./Door.module.css";

/** 문 뒤의 페이지가 여는 장면과, 문에 걸린 그림의 크기 */
const SCENES = {
  wabstoa: { roll: "/landing/gate.bin", width: 1476, height: 1008 },
  novan: { roll: "/landing/novan.bin", width: 1068, height: 1008 },
};

/** 홈의 문. 그림 전체가 링크이고, 손을 올리면 그 안의 물이 한 번 흐른 뒤 처음 그림으로 돌아온다 */
export default function Door(props: { scene: keyof typeof SCENES; name: string; kind: string; line: string }) {
  const { scene, name, kind, line } = props;
  const { roll, width, height } = SCENES[scene];
  const video = useRef<HTMLVideoElement>(null);

  const flow = () => {
    warmRoll(roll);
    const film = video.current!;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || !film.paused) return;
    if (!film.src) film.src = `/landing/door-${scene}.mp4`;
    film.currentTime = 0;
    film.play().catch(() => {});
  };
  /* 되감기가 끝난 뒤에 보인다. 지난번의 끝 장면이 번쩍이지 않는다 */
  const show = ({ currentTarget: film }: SyntheticEvent<HTMLVideoElement>) => {
    if (!film.paused && !film.seeking) film.toggleAttribute("data-on", true);
  };

  return (
    <Link className={s.door} href={`/${scene}/`} onPointerEnter={(e) => e.pointerType === "mouse" && flow()}>
      <div className={s.scene}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/landing/door-${scene}.webp`} width={width} height={height} alt="" loading="lazy" decoding="async" />
        <video
          ref={video}
          width={width}
          height={height}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={show}
          onSeeked={show}
          onEnded={(e) => e.currentTarget.toggleAttribute("data-on", false)}
        />
      </div>
      <h2 className={s.name}>
        {name} <small>{kind}</small>
      </h2>
      <p>
        <Phrase text={line} />
      </p>
    </Link>
  );
}
