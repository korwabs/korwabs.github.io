"use client";

import Link from "next/link";
import { LanguageSwitch, useCopy } from "../language";
import Phrase from "../Phrase";
import { MENU } from "../TopBar";
import Surface from "./Surface";
import s from "./SiteFooter.module.css";

/** 모든 페이지의 바닥: 다섯 페이지와 언어, 회사 정보. 밝은 구역 바로 아래에서는 물(water)로 잇는다 */
export default function SiteFooter({ water = false }: { water?: boolean }) {
  const { nav, menu, footer } = useCopy();
  return (
    <footer className={`dk ${s.footer}`}>
      {water && <Surface kind="dark" />}
      <div className={s.links}>
        <nav aria-label={menu.name}>
          <ul>
            {MENU.map((id) => (
              <li key={id}>
                <Link href={`/${id}/`}>{nav[id]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch className={s.lang} />
      </div>
      <p className={s.company}>
        <b>{footer.company}</b>
        <span>{footer.ceo}</span>
        <span>{footer.since}</span>
        <span>{footer.registration}</span>
        <span>
          <Phrase text={footer.address} />
        </span>
      </p>
    </footer>
  );
}
