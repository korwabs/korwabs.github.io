import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import HomePage from "@/components/landing/pages/HomePage";

export const metadata = pageMetadata("/", COPY.ko.meta.home);

/* 한 장이던 때의 주소(/#work 등)로 들어온 사람을 새 주소로 보낸다. 화면을 그리기 전에 옮긴다 */
const OLD_ADDRESS = `(function () {
  var to = { wabstoa: "wabstoa", novan: "novan", way: "company", work: "work", company: "company", contact: "contact" }[location.hash.slice(1)];
  if (to) location.replace("/" + to + "/" + location.search);
})()`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OLD_ADDRESS }} />
      <HomePage />
    </>
  );
}
