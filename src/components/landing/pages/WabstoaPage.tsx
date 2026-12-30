"use client";

import { useFilm } from "../Film";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import Closing from "../parts/Closing";
import { MailButton } from "../parts/Mail";
import Replay from "../parts/Replay";
import States from "../parts/States";
import Surface from "../parts/Surface";
import SystemMap from "../parts/SystemMap";
import s from "./WabstoaPage.module.css";

const STEP_COLOR = [undefined, s.stop, s.wait, s.go];
const STATES = ["works", "building", "planned"] as const;

/** 첫 장면: 물길이 회사 규칙이라는 문을 지난다. 나아가는 때는 engine/gate.ts가 정한다 */
function Gate() {
  const { wabstoa, loading } = useCopy();
  return (
    <section className={`dk ${s.gate}`} data-scene="gate">
      <div className="stage" data-stage>
        <div className={s.script}>
          <h1 className={s.name}>
            <Phrase text={wabstoa.name} />
          </h1>
          <div className={s.beat} data-beat data-on="">
            <h2 className="big">
              <Phrase text={wabstoa.title} />
            </h2>
            <p className="lead">
              <Phrase text={wabstoa.opening} />
            </p>
          </div>
          <div className={s.beat} data-beat>
            <div className={s.steps} aria-live="polite">
              {wabstoa.steps.map((step, i) => (
                <div key={i} data-step>
                  {step.status && <p className={STEP_COLOR[i]}>{step.status}</p>}
                  <h3 className="call">
                    <Phrase text={step.title} />
                  </h3>
                  <p>
                    <Phrase text={step.body} />
                  </p>
                </div>
              ))}
            </div>
            <div className={s.buttons} data-buttons>
              <button className="btn" data-go="1">
                {wabstoa.refill}
              </button>
              <button className="btn" data-go="2" hidden>
                {wabstoa.approve}
              </button>
              <button className="btn line" data-go="0" hidden>
                {wabstoa.restart}
              </button>
            </div>
            <p className={`small ${s.source}`}>
              <Phrase text={wabstoa.source} />
            </p>
          </div>
        </div>
        <span className={s.tag} data-tag>
          {wabstoa.gate}
        </span>
        <p className={s.loading} data-loading role="status">
          {loading}
        </p>
      </div>
    </section>
  );
}

/** 증거 다섯: 막은 화면, 한 건의 기록, 부서의 말, 기준 바꿔 보기, 연결 */
function Proofs() {
  const { screen, timeline, departments, replay, link } = useCopy().wabstoa;
  return (
    <>
      <div className="block">
        <figure className="split">
          <div className="claim">
            <h2>
              <Phrase text={screen.title} />
            </h2>
            <figcaption>
              <Phrase text={screen.caption} />
            </figcaption>
          </div>
          <div className="mat">
            <picture className={s.screen}>
              <source media="(max-width:900px)" srcSet="/landing/wabstoa-reject-mobile.webp" width={790} height={412} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/landing/wabstoa-reject.webp" width={950} height={688} alt="" loading="lazy" />
            </picture>
          </div>
        </figure>
      </div>

      <div className="block">
        <h2>
          <Phrase text={timeline.title} />
        </h2>
        <ol className={s.timeline}>
          {timeline.items.map(({ time, event }) => (
            <li key={time}>
              <time>{time}</time>
              <p className="named">
                <Phrase text={event} />
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className={`block split ${s.pair}`}>
        <div className="claim">
          <h2>
            <Phrase text={departments.title} />
          </h2>
          <dl className={s.words}>
            {departments.items.map(({ team, words }) => (
              <div key={team}>
                <dt>{team}</dt>
                <dd className="named">
                  <Phrase text={words} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="claim">
          <h2>
            <Phrase text={replay.title} />
          </h2>
          <Replay />
        </div>
      </div>

      <div className="block split">
        <h2>
          <Phrase text={link.title} />
        </h2>
        <SystemMap from={[link.mes, link.plc]} name={link.product} to={[link.screens]} />
      </div>
    </>
  );
}

/** 지금 어디까지 왔는지 */
function Progress() {
  const { wabstoa } = useCopy();
  const openFilm = useFilm();
  return (
    <div className={s.band}>
      <div className="split">
        <div className="claim">
          <States items={wabstoa.status.map((text, i) => ({ state: STATES[i], text }))} />
          <div className="acts">
            <button className="btn" onClick={() => openFilm("wabstoa")}>
              {wabstoa.film}
            </button>
            <a className="btn line" href="/landing/WABSTOA_product_sheet.pdf" target="_blank" rel="noopener" download>
              {wabstoa.sheet}
            </a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="shot" src="/landing/wabstoa-floor.webp" width={1552} height={1136} alt="" loading="lazy" />
      </div>
    </div>
  );
}

function Ownership() {
  const { ownership } = useCopy();
  return (
    <>
      <div className="block split">
        <div className="claim">
          <h2>
            <Phrase text={ownership.title} />
          </h2>
          <p className="lead">
            <Phrase text={ownership.lead} />
          </p>
        </div>
        <div className={`dk ${s.bowls}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/bowls.jpg" width={2600} height={1092} alt="" loading="lazy" />
          {ownership.layers.map((layer) => (
            <span key={layer}>{layer}</span>
          ))}
        </div>
      </div>
      <div className="block last split level">
        <h2>
          <Phrase text={ownership.keepTitle} />
        </h2>
        <div className="items">
          {ownership.keep.map((text, i) => (
            <p key={i} className="named">
              <Phrase text={text} />
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

export default function WabstoaPage() {
  const { meta, wabstoa, contact } = useCopy();
  return (
    <Page title={meta.wabstoa.title}>
      <Gate />
      <section className="cover">
        <Surface kind="light" />
        <div className="block">
          <h2 className="big">
            <Phrase text={wabstoa.principle} />
          </h2>
        </div>
        <Proofs />
        <Progress />
        <Ownership />
      </section>
      <Closing title={contact.trialTitle} body={contact.trialBody}>
        <MailButton />
      </Closing>
    </Page>
  );
}
