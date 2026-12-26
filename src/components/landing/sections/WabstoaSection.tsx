import { useFilm } from "../Film";
import { useCopy } from "../language";
import { Split, Surface } from "../layout-parts";
import Phrase from "../Phrase";
import Replay from "../Replay";

/** 동작함(찬 동그라미), 개발 중(반), 예정(빈) */
const STATUS_ICON = [
  <circle key="on" cx="12" cy="12" r="9" fill="currentColor" />,
  <g key="half">
    <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
  </g>,
  <circle key="off" cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />,
];

export default function WabstoaSection() {
  const { wabstoa, ownership } = useCopy();
  const openFilm = useFilm();
  const { screen, timeline, departments, replay, link } = wabstoa;
  return (
    <section className="lt cover">
      <Surface kind="light" />
      <div className="in">
        <h2 className="role">
          <Phrase text={wabstoa.principle} />
        </h2>
      </div>

      <div className="in">
        <figure className="pd">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pd-f" src="/landing/wabstoa-floor.webp" width={1552} height={1136} alt="" loading="lazy" />
          <div className="pd-r">
            <h2>
              <Phrase text={screen.title} />
            </h2>
            <div className="pd-p">
              <picture>
                <source media="(max-width:900px)" srcSet="/landing/wabstoa-reject-mobile.webp" width={790} height={412} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/landing/wabstoa-reject.webp" width={950} height={688} alt="" loading="lazy" />
              </picture>
            </div>
            <figcaption>
              <Phrase text={screen.caption} />
            </figcaption>
          </div>
        </figure>
      </div>

      <div className="in">
        <h2>
          <Phrase text={timeline.title} />
        </h2>
        <ol className="tl">
          {timeline.items.map(({ time, event }) => (
            <li key={time}>
              <time>{time}</time>
              <b>
                <Phrase text={event} />
              </b>
            </li>
          ))}
        </ol>
      </div>

      <div className="band">
        <Split
          title={
            <h2>
              <Phrase text={departments.title} />
            </h2>
          }
        >
          <dl className="dep">
            {departments.items.map(({ team, words }) => (
              <div key={team}>
                <dt>{team}</dt>
                <dd>
                  <Phrase text={words} />
                </dd>
              </div>
            ))}
          </dl>
        </Split>
      </div>

      <div className="in">
        <Split
          title={
            <h2>
              <Phrase text={replay.title} />
            </h2>
          }
        >
          <Replay />
        </Split>
      </div>

      <div className="in">
        <h2>
          <Phrase text={link.title} />
        </h2>
        <div className="lk">
          <div className="lk-a">
            <span>{link.mes}</span>
            <span>{link.plc}</span>
          </div>
          <svg viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 28C60 28 60 60 120 60M0 92C60 92 60 60 120 60" />
          </svg>
          <strong>{link.product}</strong>
          <svg viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 60H120" />
          </svg>
          <span className="lk-d">{link.screens}</span>
        </div>
        <ul className="st">
          {wabstoa.status.map((text, i) => (
            <li key={i}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {STATUS_ICON[i]}
              </svg>
              <p>
                <Phrase text={text} />
              </p>
            </li>
          ))}
        </ul>
        <div className="acts">
          <button className="btn" onClick={() => openFilm("wabstoa")}>
            {wabstoa.film}
          </button>
          <a className="btn line" href="/landing/WABSTOA_product_sheet.pdf" target="_blank" rel="noopener" download>
            {wabstoa.sheet}
          </a>
        </div>
      </div>

      <div className="in">
        <div className="hd">
          <h2>
            <Phrase text={ownership.title} />
          </h2>
          <p className="lead">
            <Phrase text={ownership.lead} />
          </p>
        </div>
        <div className="bowls">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/bowls.jpg" width={2600} height={1092} alt="" loading="lazy" />
          <div className="tri">
            {ownership.layers.map((layer) => (
              <span key={layer}>{layer}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="in last">
        <Split
          title={
            <h2>
              <Phrase text={ownership.keepTitle} />
            </h2>
          }
        >
          <div className="keep">
            {ownership.keep.map((text, i) => (
              <p key={i}>
                <Phrase text={text} />
              </p>
            ))}
          </div>
        </Split>
      </div>
    </section>
  );
}
