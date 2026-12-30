"use client";

import Link from "next/link";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import Closing from "../parts/Closing";
import Feedev from "../parts/Feedev";
import LunaMap from "../parts/LunaMap";
import { WORKS, workOf, type Shot, type Slug } from "../works";
import s from "./WorkDetailPage.module.css";

/** 왼쪽에 붙어 있는 이름과 사실, 짧은 글 */
function About({ slug }: { slug: Slug }) {
  const { work, works, feedev } = useCopy();
  const { own, period, site } = workOf(slug);
  const { name, line, client, role, problem, answer } = works[slug];
  const state = slug === "feedev" ? feedev.release : slug === "dagen" ? work.onRequest : "";
  const facts = [
    { label: work.facts.kind, value: own ? work.kinds.own : work.kinds.client },
    { label: work.facts.client, value: client },
    { label: work.facts.role, value: role },
    { label: work.facts.period, value: period },
    { label: work.facts.state, value: state },
  ].filter(({ value }) => value);

  return (
    <div className={s.about}>
      <Link className={s.back} href="/work/">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
        {work.back}
      </Link>
      <h1 className="call">{name}</h1>
      <p className="lead">
        <Phrase text={line} />
      </p>
      <dl className={s.facts}>
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <Phrase text={value!} />
            </dd>
          </div>
        ))}
      </dl>
      {slug === "feedev" && (
        <p className={s.text}>
          <Phrase text={feedev.body} />
        </p>
      )}
      {problem && <p className={s.text}>{problem}</p>}
      {answer && <p className={s.text}>{answer}</p>}
      {site && (
        <a className="btn line" href={site} target="_blank" rel="noopener">
          {work.site}
        </a>
      )}
    </div>
  );
}

/** 화면을 늘리지 않는다. 고밀도 화면에서도 글자가 뭉개지지 않게 원본 폭의 1.25분의 1까지만 보인다 */
const clearWidth = (shots: Shot[]) => Math.round(Math.min(...shots.map(({ width, half }) => (half ? 2 * width : width))) / 1.25);

/** 오른쪽의 화면. 사진이 없는 두 작업은 직접 그린 부품이 대신한다 */
function Evidence({ slug }: { slug: Slug }) {
  const { work, works } = useCopy();
  const { shots, note } = workOf(slug);
  if (slug === "feedev") return <Feedev />;
  if (slug === "luna") return <LunaMap />;
  return (
    <figure>
      <div className="mat">
        <div className={s.shots} style={{ maxWidth: clearWidth(shots) }}>
          {shots.map(({ src, width, height, half }, i) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={src}
              className={half ? s.half : undefined}
              src={src}
              width={width}
              height={height}
              alt={works[slug].shots[i]}
              decoding="async"
            />
          ))}
        </div>
      </div>
      <figcaption>
        <Phrase text={work.captions[note!]} />
      </figcaption>
    </figure>
  );
}

export default function WorkDetailPage({ slug }: { slug: Slug }) {
  const { work, works, contact } = useCopy();
  const at = WORKS.findIndex((item) => item.slug === slug);
  const near = [
    { label: work.previous, item: WORKS[(at + WORKS.length - 1) % WORKS.length] },
    { label: work.next, item: WORKS[(at + 1) % WORKS.length] },
  ];
  return (
    <Page title={`${works[slug].name} | WABS`}>
      <section className={s.page}>
        <article className="split">
          <About slug={slug} />
          <Evidence slug={slug} />
        </article>
        <nav className={s.near} aria-label={work.title}>
          {near.map(({ label, item }) => (
            <Link key={label} href={`/work/${item.slug}/`}>
              <span>{label}</span>
              <b className="named">{works[item.slug].name}</b>
            </Link>
          ))}
        </nav>
      </section>
      <Closing title={contact.title}>
        <Link className="btn" href="/contact/">
          {work.services}
        </Link>
      </Closing>
    </Page>
  );
}
