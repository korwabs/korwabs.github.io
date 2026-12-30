"use client";

import Link from "next/link";
import { useCopy } from "../language";
import Phrase from "../Phrase";
import { cardImage, type Slug } from "../works";
import s from "./WorkCard.module.css";

function Picture({ slug, className }: { slug: Slug; className?: string }) {
  const image = { src: cardImage(slug), width: 840, height: 630, loading: "lazy", decoding: "async" } as const;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} {...image} alt="" draggable={false} />;
}

/** 해 온 일 한 장. 홈에서는 이름만, 목록에서는 한 줄과 고객까지 보인다 */
export default function WorkCard({ slug, full = false }: { slug: Slug; full?: boolean }) {
  const work = useCopy().works[slug];
  return (
    <Link className={s.card} href={`/work/${slug}/`} draggable={false}>
      <span className={s.picture}>
        <Picture slug={slug} />
        <Picture slug={slug} className={s.water} />
      </span>
      <h3>{work.name}</h3>
      {full && (
        <p>
          <Phrase text={work.line} />
        </p>
      )}
      {full && work.client && <p className={s.client}>{work.client}</p>}
    </Link>
  );
}
