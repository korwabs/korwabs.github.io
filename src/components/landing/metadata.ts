import type { Metadata } from "next";

export const SITE_URL = "https://www.wabs.io";

/** 페이지마다 다른 제목과 설명, 주소, 공유 그림. 검색과 공유에는 한국어를 쓴다 */
export function pageMetadata(
  path: string,
  { title, description }: { title: string; description: string },
  image = "/og-image.jpg",
): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "WABS", images, locale: "ko_KR", type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
