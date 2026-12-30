"use client";

import { useCopy } from "../language";
import SystemMap from "./SystemMap";

/** LUNA 구성도: 쓰던 메신저에서 묻고, 에이전트 다섯이 시스템 셋을 대신 살핀다 */
export default function LunaMap() {
  const { luna, work } = useCopy();
  return (
    <figure>
      <SystemMap from={[luna.place]} name={luna.name} to={luna.systems}>
        <ul>
          {luna.agents.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </SystemMap>
      <figcaption>{work.captions.diagram}</figcaption>
    </figure>
  );
}
