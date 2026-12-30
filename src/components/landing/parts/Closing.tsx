import type { ReactNode } from "react";
import Phrase from "../Phrase";
import SiteFooter from "./SiteFooter";
import Surface from "./Surface";
import s from "./Closing.module.css";

/** 상세 페이지의 낮은 맺음: 어두운 물 위에 한 마디와 단추 하나, 그 아래 바닥 */
export default function Closing({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <section className={`dk ${s.end}`}>
      <Surface kind="dark" />
      <div className={`split level ${s.closing}`}>
        <h2 className="call">
          <Phrase text={title} />
        </h2>
        <div className={s.next}>
          {body && (
            <p className="lead">
              <Phrase text={body} />
            </p>
          )}
          <div className="acts">{children}</div>
        </div>
      </div>
      <SiteFooter />
    </section>
  );
}
