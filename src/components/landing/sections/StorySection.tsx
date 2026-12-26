import { useCopy } from "../language";
import Phrase from "../Phrase";

const STATUS_COLOR = ["", "stop", "wait", "go"];

/** 첫 이야기: 한 방울이 모여 그릇이 되고, 물길이 회사 규칙이라는 문을 지난다.
    무엇이 언제 켜지는지는 engine/conductor.ts가 정한다 */
export default function StorySection() {
  const { hero, wabstoa, loading } = useCopy();
  const [person, company, society, withAi, sustainable] = hero.mission;
  return (
    <section id="story" className="dk">
      {/* 고정된 장면 안에는 스크롤 자리가 없어, WABSTOA가 펼쳐지는 높이에 바로 가기 표지를 둔다 */}
      <span id="wabstoa" className="mark" />
      <div className="stage">
        <canvas id="c-hero" aria-hidden="true" />
        <canvas id="c-gate" aria-hidden="true" />

        <div className="bt b0 on">
          <h1>
            <Phrase text={hero.title} />
          </h1>
          <p className="lead">
            <Phrase text={hero.lead} />
          </p>
        </div>

        <div className="bt b1">
          <h2 className="say">
            <span data-lit>{person}</span>
            <br />
            <span data-lit>{company}</span>
            <span data-lit>{society}</span>
            <br />
            <span data-lit>{withAi}</span>
            <br />
            <span data-lit>{sustainable}</span>
          </h2>
        </div>

        <div className="bt b2">
          <h2>
            <Phrase text={wabstoa.title} />
          </h2>
          <p className="lead">
            <Phrase text={wabstoa.opening} />
          </p>
        </div>

        <div className="bt b3">
          <p className="nm0">
            <Phrase text={wabstoa.name} />
          </p>
          <div className="sts" aria-live="polite">
            {wabstoa.steps.map((step, i) => (
              <div key={i} className={i === 0 ? "on" : undefined}>
                {step.status && <p className={`k ${STATUS_COLOR[i]}`}>{step.status}</p>}
                <h3>
                  <Phrase text={step.title} />
                </h3>
                <p>
                  <Phrase text={step.body} />
                </p>
              </div>
            ))}
          </div>
          <div className="ctl">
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
          <p className="small">
            <Phrase text={wabstoa.source} />
          </p>
        </div>

        <span className="tag">{wabstoa.gate}</span>
        <p className="load" role="status">
          {loading}
        </p>
      </div>
    </section>
  );
}
