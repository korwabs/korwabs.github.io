"use client";

import { useCopy } from "../language";
import Page from "../Page";
import Phrase from "../Phrase";
import BowlScene from "../parts/BowlScene";
import SiteFooter from "../parts/SiteFooter";
import Surface from "../parts/Surface";
import s from "./ContactPage.module.css";

export default function ContactPage() {
  const { meta, contact } = useCopy();
  return (
    <Page title={meta.contact.title}>
      <section className={`dk ${s.first}`} data-scene="closing">
        <BowlScene as="h1" />
      </section>
      <section>
        <Surface kind="light" />
        <div className={s.ways}>
          <div className="split level">
            <h2>
              <Phrase text={contact.trialTitle} />
            </h2>
            <p className="lead">
              <Phrase text={contact.trialBody} />
            </p>
          </div>
          <div className="split level">
            <h2>
              <Phrase text={contact.researchTitle} />
            </h2>
            <p className="lead">
              <Phrase text={contact.researchBody} />
            </p>
          </div>
          <div className="split level">
            <h2>
              <Phrase text={contact.servicesTitle} />
            </h2>
            <ul className={`items ${s.services}`}>
              {contact.services.map((text) => (
                <li key={text} className="named">
                  <Phrase text={text} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <SiteFooter water />
    </Page>
  );
}
