"use client";

import { useState } from "react";
import { useCopy } from "./language";
import Phrase from "./Phrase";

/** 농도 기준을 바꾸면 지난 판단 13건 가운데 무엇이 달라지는지 미리 보는 예시 */
export default function Replay() {
  const { replay } = useCopy().wabstoa;
  const [trial, setTrial] = useState(false);
  return (
    <div className="rp" data-on={trial ? 1 : 0}>
      <div className="rp-h">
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
      <p className="rp-l">{replay.past}</p>
      <div className="rp-d" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
      <p className="rp-r" aria-live="polite">
        <b>
          <Phrase text={trial ? replay.trialResult : replay.currentResult} />
        </b>
        <span>
          <Phrase text={trial ? replay.trialHint : replay.currentHint} />
        </span>
      </p>
    </div>
  );
}
