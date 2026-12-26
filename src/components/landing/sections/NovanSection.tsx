import { useEffect, useRef } from "react";
import { useFilm } from "../Film";
import { useCopy } from "../language";
import { Split, Surface } from "../layout-parts";
import Phrase from "../Phrase";

/** 소리 없는 짧은 영상. 화면에 보일 때만 돈다 */
function LoopFilm() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current!;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <video
      ref={video}
      src="/landing/novan-loop.mp4"
      poster="/landing/novan-loop.jpg"
      width={1280}
      height={548}
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

export default function NovanSection() {
  const { novan } = useCopy();
  const openFilm = useFilm();
  return (
    <section id="novan" className="dk">
      <Surface kind="dark" />
      <div className="nvs">
        <div className="stage">
          <canvas id="c-novan" aria-hidden="true" />
          <div className="nvt">
            <h2 className="n">{novan.title}</h2>
            <p className="sub">
              <Phrase text={novan.subtitle} />
            </p>
          </div>
        </div>
      </div>

      <div className="in">
        <Split
          title={
            <>
              <h2>
                <Phrase text={novan.difference} />
              </h2>
              <p className="lead">
                <Phrase text={novan.goals} />
              </p>
            </>
          }
        >
          <ul className="kd">
            {novan.kinds.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </Split>
      </div>

      <div className="in">
        <figure className="film">
          <LoopFilm />
          <figcaption>
            <div className="acts">
              <button className="btn" onClick={() => openFilm("novan")}>
                {novan.film}
              </button>
              <a className="btn line" href="/research/">
                {novan.more}
              </a>
            </div>
            <p className="small">
              <Phrase text={novan.filmNote} />
            </p>
          </figcaption>
        </figure>
      </div>

      <div className="in">
        <Split
          title={
            <h2>
              <Phrase text={novan.statusTitle} />
            </h2>
          }
        >
          {/* 연구의 지금: 멈추지 않는 물결 하나와 다음에 올 것 */}
          <ol className="now">
            {novan.status.map(({ when, what }) => (
              <li key={when}>
                <span className="now-c" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <div>
                  <b>{when}</b>
                  <p>
                    <Phrase text={what} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Split>
      </div>

      <div className="in last">
        <div className="hd">
          <h2 className="one">
            <Phrase text={novan.vision} />
          </h2>
          <p className="lead">
            <Phrase text={novan.visionLead} />
          </p>
        </div>
        <div className="dy">
          <div className="dy-c" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div>
            <h3>
              <Phrase text={novan.diary} />
            </h3>
            <p>{novan.comingSoon}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
