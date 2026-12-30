"use client";

import { useState } from "react";
import { useCopy } from "../language";
import Phrase from "../Phrase";
import s from "./Feedev.module.css";

/** FEEDEV 동작 방식을 설명하는 예시 화면: 화면 위 번호와 코멘트가 짝을 이루고, 확정한 것만 센다 */
export default function Feedev() {
  const { feedev } = useCopy();
  const { screen, comments } = feedev;
  const [picked, setPicked] = useState(0);
  const [confirmed, setConfirmed] = useState([true, false]);

  const pin = (i: number) => (
    <button
      className={s.pin}
      data-picked={picked === i || undefined}
      aria-label={String(i + 1)}
      onClick={() => setPicked(i)}
    >
      {i + 1}
    </button>
  );

  return (
    <figure>
      <div className={`frame ${s.window}`}>
        <header>
          <b>{feedev.project}</b>
          <span>{feedev.version}</span>
        </header>
        <div className={s.body}>
          <div className={s.screen}>
            <div className={s.dialog}>
              <b className="named">
                <Phrase text={screen.title} />
              </b>
              <p>
                <span>
                  <Phrase text={screen.body} />
                </span>
                {pin(0)}
              </p>
              <div className={s.answers}>
                <span>{screen.yes}</span>
                <span>
                  {screen.no}
                  {pin(1)}
                </span>
              </div>
            </div>
          </div>
          <div className={s.comments}>
            {comments.map(({ text, by }, i) => (
              <div key={i} className={s.comment}>
                <button className={s.words} aria-pressed={picked === i} onClick={() => setPicked(i)}>
                  <i>{i + 1}</i>
                  <span>
                    <Phrase text={text} />
                  </span>
                </button>
                <div>
                  <em>{by}</em>
                  <button
                    className={s.confirm}
                    role="switch"
                    aria-checked={confirmed[i]}
                    onClick={() => setConfirmed((all) => all.map((on, k) => (k === i ? !on : on)))}
                  >
                    <span>{confirmed[i] ? feedev.confirmed : feedev.held}</span>
                  </button>
                </div>
              </div>
            ))}
            <p className={s.count}>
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
