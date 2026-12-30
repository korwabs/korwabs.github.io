import Phrase from "../Phrase";
import Status, { type State } from "./Status";
import s from "./States.module.css";

/** 지금 어디까지 왔는지를 세 기호로 알리는 목록 */
export default function States({ items }: { items: { state: State; when?: string; text: string }[] }) {
  return (
    <ul className={s.states}>
      {items.map(({ state, when, text }) => (
        <li key={text}>
          <Status state={state} />
          <div>
            {when && <span>{when}</span>}
            <p className="named">
              <Phrase text={text} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
