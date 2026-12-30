"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import BowlScene from "../parts/BowlScene";
import Door from "../parts/Door";
import SiteFooter from "../parts/SiteFooter";
import Surface from "../parts/Surface";
import WorkRow from "../parts/WorkRow";
import s from "./HomePage.module.css";

/** 첫 이야기: 한 방울이 모여 그릇이 된다. 무엇이 언제 켜지는지는 engine/story.ts가 정한다 */
function Story() {
  const { hero, loading } = useCopy();
  return (
    <section className={`dk ${s.story}`} data-scene="story">
      <div className="stage" data-stage>
        <div className={s.beat} data-beat data-on="">
          <h1 className={s.title}>
            <Phrase text={hero.title} />
          </h1>
          <p className="lead">
            <Phrase text={hero.lead} />
          </p>
        </div>
        <div className={s.beat} data-beat>
          <h2 className={s.mission}>
            {hero.mission.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line.map((piece, j) => (
                  <span key={j} data-line>
                    {piece}
                  </span>
                ))}
              </Fragment>
            ))}
          </h2>
        </div>
        <p className={s.loading} data-loading role="status">
          {loading}
        </p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { meta, home, wabstoa, novan, company } = useCopy();
  return (
    <Page title={meta.home.title}>
      <Story />
      <section className="cover">
        <Surface kind="light" />
        <div className={s.doors}>
          <Door scene="wabstoa" name={wabstoa.link.product} kind={home.product} line={wabstoa.line} />
          <Door scene="novan" name={novan.title} kind={home.research} line={novan.line} />
        </div>
        <WorkRow />
      </section>
      <section className={s.vision}>
        <h2 className="big">
          <Phrase text={company.vision} />
        </h2>
        <Link className="btn line" href="/company/">
          {home.about}
        </Link>
      </section>
      <section className={`dk ${s.closing}`} data-scene="closing">
        <Surface kind="dark" />
        <BowlScene as="h2" />
        <SiteFooter />
      </section>
    </Page>
  );
}
