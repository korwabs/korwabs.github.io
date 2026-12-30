import type { Metadata } from "next";
import { COPY } from "@/components/landing/copy";
import LostPage from "@/components/landing/pages/LostPage";

/* 없는 주소에서 보일 화면. scripts/write-404.mjs가 이 결과를 404.html로 옮긴다 */
export const metadata: Metadata = { ...COPY.ko.meta.lost, robots: { index: false } };

export default function Lost() {
  return <LostPage />;
}
