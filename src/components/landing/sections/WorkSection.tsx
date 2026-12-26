import Feedev from "../Feedev";
import { useCopy } from "../language";
import { Split, Surface } from "../layout-parts";
import Phrase from "../Phrase";

/** copy.ts의 work.products와 같은 차례. DAGEN은 비공개로 바뀌어 링크가 없다 */
const PRODUCTS = [
  { image: "/landing/cxp.webp", width: 3222, height: 2048, url: "https://cxp.wabs.io" },
  { image: "/landing/dagen.webp", width: 2400, height: 1671, url: null },
];

/** 일하는 방식, 해 온 일, 회사, 맡길 수 있는 일 */
export default function WorkSection() {
  const { way, feedev, work, company, contact } = useCopy();
  const { ceo } = company;
  return (
    <section className="lt" id="way">
      <Surface kind="light" />
      <div className="in">
        <Split
          title={
            <>
              <h2>
                <Phrase text={way.title} />
              </h2>
              <p className="lead">
                <Phrase text={way.lead} />
              </p>
            </>
          }
        >
          <ol className="way">
            {way.items.map((text, i) => (
              <li key={i}>
                <Phrase text={text} />
              </li>
            ))}
          </ol>
        </Split>
      </div>

      <div className="in">
        <div className="hd">
          <div>
            <h2>{feedev.title}</h2>
            <p className="lead">{feedev.fullName}</p>
          </div>
          <div>
            <p className="big">
              <Phrase text={feedev.body} />
            </p>
            <p className="lead">
              <Phrase text={feedev.release} />
            </p>
          </div>
        </div>
        <Feedev />
        <p className="suite">
          <Phrase text={feedev.suite} />
        </p>
      </div>

      <div className="in" id="work">
        <div className="hd">
          <h2>{work.title}</h2>
          <p className="lead">
            <Phrase text={work.lead} />
          </p>
        </div>
        <div className="wo">
          {PRODUCTS.map(({ image, width, height, url }, i) => (
            <article key={image}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} width={width} height={height} alt="" loading="lazy" />
                <figcaption>{work.caption}</figcaption>
              </figure>
              <div>
                <h3>{work.products[i].name}</h3>
                <p>
                  <Phrase text={work.products[i].body} />
                </p>
                {url ? (
                  <a href={url} target="_blank" rel="noopener">
                    {work.site}
                  </a>
                ) : (
                  <p className="when">
                    <Phrase text={work.onRequest} />
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="in">
        <ul className="wr">
          {work.projects.map(({ name, body, client, role }) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>
                <Phrase text={body} />
              </p>
              <div className="when">
                {client && (
                  <p>
                    <Phrase text={client} />
                  </p>
                )}
                {role && (
                  <p>
                    <Phrase text={role} />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="acts">
          <a className="btn line" href="/portfolio/">
            {work.more}
          </a>
        </div>
      </div>

      <div className="band2" id="company">
        <h2 className="vis">
          <Phrase text={company.vision} />
        </h2>
      </div>
      <div className="in">
        <p className="lead">
          <Phrase text={company.good} />
        </p>
        <ol className="vl">
          {company.values.map(({ name, alias, body }) => (
            <li key={name}>
              <b>{name}</b>
              <span>{alias}</span>
              <p>
                <Phrase text={body} />
              </p>
            </li>
          ))}
        </ol>
      </div>
      <div className="in">
        <Split
          title={
            <h2>
              <Phrase text={company.nameTitle} />
            </h2>
          }
        >
          <dl className="nm">
            {company.names.map(({ name, meaning }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <Phrase text={meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </Split>
      </div>

      <div className="in">
        <div className="ceo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/ceo.jpg" width={900} height={900} alt="" loading="lazy" />
          <div className="ceo-t">
            <h3>
              <span>{ceo.name}</span>
              <span className="r">{ceo.role}</span>
            </h3>
            <p>
              <Phrase text={ceo.intro} />
            </p>
            <details>
              <summary>{ceo.more}</summary>
              <ul>
                {ceo.background.map((text) => (
                  <li key={text}>
                    <Phrase text={text} />
                  </li>
                ))}
              </ul>
              <dl>
                {ceo.teaching.map(({ when, where }) => (
                  <div key={when}>
                    <dt>{when}</dt>
                    <dd>
                      <Phrase text={where} />
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
          <div className="ceo-m">
            <h4>
              <Phrase text={company.joiningTitle} />
            </h4>
            <p>
              <Phrase text={company.joiningBody} />
            </p>
          </div>
        </div>
      </div>

      <div className="in">
        <Split
          title={
            <h2>
              <Phrase text={contact.servicesTitle} />
            </h2>
          }
        >
          <ul className="sv">
            {contact.services.map((text) => (
              <li key={text}>
                <Phrase text={text} />
              </li>
            ))}
          </ul>
        </Split>
      </div>
      <div className="in last">
        <div className="ak">
          <div>
            <h3>
              <Phrase text={contact.trialTitle} />
            </h3>
            <p>
              <Phrase text={contact.trialBody} />
            </p>
          </div>
          <div>
            <h3>
              <Phrase text={contact.researchTitle} />
            </h3>
            <p>
              <Phrase text={contact.researchBody} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
