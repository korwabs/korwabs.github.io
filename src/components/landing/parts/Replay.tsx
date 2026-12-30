"use client";

import { useState, type CSSProperties } from "react";
import { useCopy } from "../language";
import Phrase from "../Phrase";
import s from "./Replay.module.css";

/** 농도 기준을 바꾸면 지난 판단 13건 가운데 무엇이 달라지는지 미리 보는 예시 */
export default function Replay() {
  const { replay } = useCopy().wabstoa;
  const [trial, setTrial] = useState(false);
  return (
    <div className={`frame ${s.replay}`} data-trial={trial || undefined}>
      <div className={s.head}>
        <span>{replay.label}</span>
        <div role="group" aria-label={replay.label}>
          <button aria-pressed={!trial} onClick={() => setTrial(false)}>
            {replay.current}
          </button>
          <button aria-pressed={trial} onClick={() => setTrial(true)}>
            {replay.trial}
          </button>
        </div>
      </div>
      <p className={s.past}>{replay.past}</p>
      <div className={s.dots} aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <p className={s.result} aria-live="polite">
        <b className="named">
          <Phrase text={trial ? replay.trialResult : replay.currentResult} />
        </b>
        <span>
          <Phrase text={trial ? replay.trialHint : replay.currentHint} />
        </span>
      </p>
    </div>
  );
}
