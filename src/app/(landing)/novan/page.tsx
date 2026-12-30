import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import NovanPage from "@/components/landing/pages/NovanPage";

export const metadata = pageMetadata("/novan/", COPY.ko.meta.novan, "/landing/og/novan.jpg");

export default function Novan() {
  return <NovanPage />;
}
