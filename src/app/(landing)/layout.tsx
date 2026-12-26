import type { Metadata, Viewport } from "next";
import Analytics from "@/components/Analytics";
import "./landing.css";

/* 랜딩은 나머지 페이지((site))의 Tailwind 스타일과 섞이지 않도록 레이아웃을 따로 둔다 */
const siteUrl = "https://www.wabs.io";
const title = "WABS | With AI, Be Sustainable";
const description =
  "AX(AI 전환) 전문기업 왑스는 제조 현장의 AI를 만들고, 자라나는 지능을 연구합니다. 회사 규칙대로 일하는 AI, WABSTOA.";
const image = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "With AI, Be Sustainable",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: siteUrl, siteName: "WABS", images: [image], locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export const viewport: Viewport = { themeColor: "#0b2629" };

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="preload"
          href="/landing/WantedSans-landing.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
