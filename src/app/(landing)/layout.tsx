import type { Metadata, Viewport } from "next";
import Analytics from "@/components/Analytics";
import { LANGUAGE_START } from "@/components/landing/language-start";
import { SITE_URL } from "@/components/landing/metadata";
import Shell from "@/components/landing/Shell";
import "./fonts.css";
import "./landing.css";

/* 새 사이트는 나머지 페이지((site))의 Tailwind 스타일과 섞이지 않도록 레이아웃을 따로 둔다 */
export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export const viewport: Viewport = { themeColor: "#0b2629" };

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_START }} />
        <link
          rel="preload"
          href="/landing/WantedSans-landing.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Shell>{children}</Shell>
        <Analytics />
      </body>
    </html>
  );
}
