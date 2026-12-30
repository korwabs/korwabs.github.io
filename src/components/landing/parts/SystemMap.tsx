import type { ReactNode } from "react";
import Phrase from "../Phrase";
import s from "./SystemMap.module.css";

/** 갈래의 한가운데 높이. 알약이 같은 간격으로 서 있으니 셈으로 맞는다 */
const middle = (i: number, count: number) => ((i + 0.5) / count) * 100;

function Ends({ names }: { names: string[] }) {
  return (
    <ul className={s.ends}>
      {names.map((name) => (
        <li key={name}>
          <Phrase text={name} />
        </li>
      ))}
    </ul>
  );
}

function Pipe({ from = 1, to = 1 }: { from?: number; to?: number }) {
  const count = Math.max(from, to);
  const lines = Array.from({ length: count }, (_, i) => {
    const start = from > 1 ? middle(i, from) : 50;
    const end = to > 1 ? middle(i, to) : 50;
    return `M0 ${start}C50 ${start} 50 ${end} 100 ${end}`;
  });
  return (
    <span className={s.pipe} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={lines.join("")} />
      </svg>
    </span>
  );
}

/** 구성도: 이미 쓰던 것(왼쪽)이 우리 것(가운데)을 거쳐 이어지는 곳(오른쪽)으로 간다 */
export default function SystemMap(props: { from: string[]; name: string; to: string[]; children?: ReactNode }) {
  const { from, name, to, children } = props;
  return (
    <div className={s.mat}>
      <div className={s.map}>
        <Ends names={from} />
        <Pipe from={from.length} />
        <div className={s.ours}>
          <strong>{name}</strong>
          {children}
        </div>
        <Pipe to={to.length} />
        <Ends names={to} />
      </div>
    </div>
  );
}
