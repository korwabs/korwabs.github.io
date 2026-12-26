"use client";

import { useState } from "react";
import { useCopy } from "./language";
import Phrase from "./Phrase";

/** FEEDEV 동작 방식을 설명하는 예시 화면: 화면 위 번호와 코멘트가 짝을 이루고, 확정한 것만 센다 */
export default function Feedev() {
  const { feedev } = useCopy();
  const { screen, comments } = feedev;
  const [picked, setPicked] = useState(0);
  const [confirmed, setConfirmed] = useState([true, false]);

  const pin = (i: number) => (
    <button className={`pin${picked === i ? " on" : ""}`} aria-label={String(i + 1)} onClick={() => setPicked(i)}>
      {i + 1}
    </button>
  );

  return (
    <figure className="fd">
      <div className="fd-w">
        <header>
          <b>{feedev.project}</b>
          <span className="fd-v">{feedev.version}</span>
        </header>
        <div className="fd-b">
          <div className="fd-s">
            <div className="fd-m">
              <h4>
                <Phrase text={screen.title} />
              </h4>
              <p className="fd-to">
                <span>
                  <Phrase text={screen.body} />
                </span>
                {pin(0)}
              </p>
              <div className="fd-y">
                <span>{screen.yes}</span>
                <span>
                  {screen.no}
                  {pin(1)}
                </span>
              </div>
            </div>
          </div>
          <div className="fd-c">
            {comments.map(({ text, by }, i) => (
              <div key={i} className={`fd-i${picked === i ? " on" : ""}${confirmed[i] ? " ok" : ""}`}>
                <button className="fd-k" aria-pressed={picked === i} onClick={() => setPicked(i)}>
                  <i>{i + 1}</i>
                  <span>
                    <Phrase text={text} />
                  </span>
                </button>
                <div>
                  <em>{by}</em>
                  <button
                    className="fd-t"
                    role="switch"
                    aria-checked={confirmed[i]}
                    onClick={() => setConfirmed((all) => all.map((on, k) => (k === i ? !on : on)))}
                  >
                    {confirmed[i] ? feedev.confirmed : feedev.held}
                  </button>
                </div>
              </div>
            ))}
            <p className="fd-g">
              <span>{feedev.next}</span>
              <b>{`${confirmed.filter(Boolean).length}${feedev.unit}`}</b>
            </p>
          </div>
        </div>
      </div>
      <figcaption>
        <Phrase text={feedev.caption} />
      </figcaption>
    </figure>
  );
}
