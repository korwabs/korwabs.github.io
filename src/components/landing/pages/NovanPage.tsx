"use client";

import { useFilm } from "../Film";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import Closing from "../parts/Closing";
import LoopFilm from "../parts/LoopFilm";
import { MailButton } from "../parts/Mail";
import States from "../parts/States";
import Surface from "../parts/Surface";
import s from "./NovanPage.module.css";

const STATES = ["building", "planned"] as const;

export default function NovanPage() {
  const { meta, novan, contact } = useCopy();
  const openFilm = useFilm();
  return (
    <Page title={meta.novan.title}>
      <section className={`dk ${s.scene}`} data-scene="novan">
        <div className="stage" data-stage>
          <div className={s.words}>
            <h1>{novan.title}</h1>
            <p>
              <Phrase text={novan.subtitle} />
            </p>
          </div>
        </div>
      </section>

      <section className="cover">
        <Surface kind="light" />
        <div className="block split level">
          <div className="claim">
            <h2>
              <Phrase text={novan.difference} />
            </h2>
            <p className="lead">
              <Phrase text={novan.goals} />
            </p>
          </div>
          <ul className="items">
            {novan.kinds.map((text) => (
              <li key={text} className="named">
                {text}
              </li>
            ))}
          </ul>
        </div>

        <figure className={`block split ${s.film}`}>
          <LoopFilm />
          <figcaption className="claim">
            <button className="btn" onClick={() => openFilm("novan")}>
              {novan.film}
            </button>
            <p>
              <Phrase text={novan.filmNote} />
            </p>
          </figcaption>
        </figure>

        <div className="block split">
          <h2>
            <Phrase text={novan.statusTitle} />
          </h2>
          <States items={novan.status.map(({ when, what }, i) => ({ state: STATES[i], when, text: what }))} />
        </div>

        <div className={s.vision}>
          <div className="split level">
            <h2 className="big apart">
              <Phrase text={novan.vision} />
            </h2>
            <div className="claim">
              <p className="lead">
                <Phrase text={novan.visionLead} />
              </p>
              <p className={`named ${s.diary}`}>
                <span>
                  <Phrase text={novan.diary} />
                </span>
                <span>{novan.comingSoon}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <Closing title={contact.researchTitle} body={contact.researchBody}>
        <MailButton />
        <a className="btn line" href="/research/">
          {novan.more}
        </a>
      </Closing>
    </Page>
  );
}
