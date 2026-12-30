"use client";

import Link from "next/link";
import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import SiteFooter from "../parts/SiteFooter";
import s from "./LostPage.module.css";

/** 없는 주소로 온 사람에게 보이는 화면 */
export default function LostPage() {
  const { meta, lost } = useCopy();
  return (
    <Page title={meta.lost.title}>
      <section className={`dk ${s.lost}`}>
        <h1 className="big">
          <Phrase text={lost.title} />
        </h1>
        <p className="lead">
          <Phrase text={lost.body} />
        </p>
        <Link className="btn" href="/">
          {lost.home}
        </Link>
      </section>
      <SiteFooter />
    </Page>
  );
}
