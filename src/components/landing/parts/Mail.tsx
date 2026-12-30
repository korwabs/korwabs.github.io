"use client";

import { useEffect, useRef, useState } from "react";
import { useCopy } from "../language";

export const EMAIL = "wabs@wabs.io";

/** 메일 쓰기. data-drop은 그릇에 물방울을 떨어뜨리는 신호다(engine/closing.ts) */
export function MailButton() {
  return (
    <a className="btn" href={`mailto:${EMAIL}`} data-drop>
      {useCopy().contact.mail}
    </a>
  );
}

export function CopyAddress() {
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
      <span aria-live="polite">{copied ? contact.copied : contact.copy}</span>
    </button>
  );
}
