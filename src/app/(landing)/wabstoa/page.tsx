import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import WabstoaPage from "@/components/landing/pages/WabstoaPage";

export const metadata = pageMetadata("/wabstoa/", COPY.ko.meta.wabstoa, "/landing/og/wabstoa.jpg");

export default function Wabstoa() {
  return <WabstoaPage />;
}
