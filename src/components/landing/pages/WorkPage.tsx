"use client";

import Link from "next/link";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import Closing from "../parts/Closing";
import WorkCard from "../parts/WorkCard";
import { WORKS } from "../works";
import s from "./WorkPage.module.css";

export default function WorkPage() {
  const { meta, work, home, wabstoa, contact } = useCopy();
  const groups = [
    { title: work.groups.own, works: WORKS.filter(({ own }) => own) },
    { title: work.groups.client, works: WORKS.filter(({ own }) => !own) },
  ];
  return (
    <Page title={meta.work.title}>
      <section className={s.page}>
        <header className={s.head}>
          <h1 className="big apart">{work.title}</h1>
          <p className="lead">
            <Phrase text={work.lead} />
          </p>
        </header>

        <div className={s.group}>
          <h2>{home.product}</h2>
          <Link className={s.product} href="/wabstoa/">
            <picture>
              <source media="(max-width:700px)" srcSet="/landing/door-wabstoa.webp" width={1476} height={1008} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/landing/door-wabstoa-wide.webp" width={1480} height={672} alt="" decoding="async" />
            </picture>
            <div>
              <h3>{wabstoa.link.product}</h3>
              <p>
                <Phrase text={wabstoa.line} />
              </p>
            </div>
          </Link>
        </div>

        {groups.map(({ title, works }) => (
          <div key={title} className={s.group}>
            <h2>{title}</h2>
            <ul>
              {works.map(({ slug }) => (
                <li key={slug}>
                  <WorkCard slug={slug} full />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <Closing title={contact.title}>
        <Link className="btn" href="/contact/">
          {contact.go}
        </Link>
      </Closing>
    </Page>
  );
}
