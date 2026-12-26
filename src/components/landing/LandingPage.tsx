"use client";

import { useEffect, useRef } from "react";
import { startLanding } from "./engine/conductor";
import { FilmProvider } from "./Film";
import { LanguageProvider } from "./language";
import TopBar from "./TopBar";
import ClosingSection from "./sections/ClosingSection";
import NovanSection from "./sections/NovanSection";
import StorySection from "./sections/StorySection";
import WabstoaSection from "./sections/WabstoaSection";
import WorkSection from "./sections/WorkSection";

export default function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startLanding(root.current!), []);

  return (
    <LanguageProvider>
      <FilmProvider>
        <div ref={root}>
          <TopBar />
          <main>
            <StorySection />
            <WabstoaSection />
            <NovanSection />
            <WorkSection />
            <ClosingSection />
          </main>
        </div>
      </FilmProvider>
    </LanguageProvider>
  );
}
