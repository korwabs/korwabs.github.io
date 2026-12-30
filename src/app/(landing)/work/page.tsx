import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import WorkPage from "@/components/landing/pages/WorkPage";

export const metadata = pageMetadata("/work/", COPY.ko.meta.work, "/landing/og/work.jpg");

export default function Work() {
  return <WorkPage />;
}
