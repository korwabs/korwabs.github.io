import { useEffect, useRef, useState } from "react";
import { useCopy } from "../language";
import { Surface } from "../layout-parts";
import Phrase from "../Phrase";

const EMAIL = "wabs@wabs.io";

function CopyAddress() {
  const { contact } = useCopy();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* 복사가 막힌 브라우저에서는 메일 쓰기를 연다 */
      location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <button className="btn line" onClick={copy}>
      {copied ? contact.copied : contact.copy}
    </button>
  );
}

export default function ClosingSection() {
  const { contact, footer } = useCopy();
  return (
    <section id="contact" className="dk">
      <Surface kind="dark" />
      <div className="stage">
        <canvas id="c-end" aria-hidden="true" />
        <div className="et">
          <h2>
            <Phrase text={contact.title} />
          </h2>
          <div className="ml">
            <a className="addr" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <div className="acts">
              <a className="btn" href={`mailto:${EMAIL}`}>
                {contact.mail}
              </a>
              <CopyAddress />
            </div>
          </div>
        </div>
        <footer>
          <b>{footer.company}</b>
          <span>{footer.ceo}</span>
          <span>{footer.since}</span>
          <span>{footer.registration}</span>
          <span>
            <Phrase text={footer.address} />
          </span>
        </footer>
      </div>
    </section>
  );
}
