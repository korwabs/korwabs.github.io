"use client";

import Link from "next/link";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import Closing from "../parts/Closing";
import s from "./CompanyPage.module.css";

function People() {
  const { company } = useCopy();
  const { ceo } = company;
  return (
    <div className="block last split">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.photo} src="/landing/ceo.jpg" width={900} height={900} alt="" loading="lazy" />
      <div>
        <h2 className={s.name}>
          <span>{ceo.name}</span> <small>{ceo.role}</small>
        </h2>
        <p className={`lead ${s.intro}`}>
          <Phrase text={ceo.intro} />
        </p>
        <details className={s.more}>
          <summary>{ceo.more}</summary>
          <ul>
            {ceo.background.map((text) => (
              <li key={text}>
                <Phrase text={text} />
              </li>
            ))}
          </ul>
          <dl>
            {ceo.teaching.map(({ when, where }) => (
              <div key={when}>
                <dt>{when}</dt>
                <dd>
                  <Phrase text={where} />
                </dd>
              </div>
            ))}
          </dl>
        </details>
        <div className={s.joining}>
          <h3>
            <Phrase text={company.joiningTitle} />
          </h3>
          <p>
            <Phrase text={company.joiningBody} />
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CompanyPage() {
  const { meta, company, way, feedev, contact } = useCopy();
  return (
    <Page title={meta.company.title}>
      <section className={s.vision}>
        <h1>
          <Phrase text={company.vision} />
        </h1>
      </section>

      <section>
        <div className="block">
          <p className="lead">
            <Phrase text={company.good} />
          </p>
          <ul className={s.values}>
            {company.values.map(({ name, alias, body }) => (
              <li key={name}>
                <h3 className="call">{name}</h3>
                {alias && <span>{alias}</span>}
                <p>
                  <Phrase text={body} />
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="block split level">
          <h2>
            <Phrase text={company.nameTitle} />
          </h2>
          <dl className="items">
            {company.names.map(({ name, meaning }) => (
              <div key={name}>
                <dt className="named">{name}</dt>
                <dd>
                  <Phrase text={meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="block split level">
          <div className="claim">
            <h2>
              <Phrase text={way.title} />
            </h2>
            <p className="lead">
              <Phrase text={way.lead} />
            </p>
          </div>
          <div>
            <ul className="items">
              {way.items.map((text, i) => (
                <li key={i} className="named">
                  <Phrase text={text} />
                </li>
              ))}
            </ul>
            <p className={s.suite}>
              <Phrase text={feedev.suite} />
            </p>
          </div>
        </div>

        <People />
      </section>

      <Closing title={contact.title}>
        <Link className="btn" href="/contact/">
          {contact.go}
        </Link>
      </Closing>
    </Page>
  );
}
