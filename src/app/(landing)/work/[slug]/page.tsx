import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import WorkDetailPage from "@/components/landing/pages/WorkDetailPage";
import { plain } from "@/components/landing/Phrase";
import { WORKS, type Slug } from "@/components/landing/works";

interface Props {
  params: { slug: Slug };
}

export const dynamicParams = false;

export const generateStaticParams = () => WORKS.map(({ slug }) => ({ slug }));

export function generateMetadata({ params: { slug } }: Props) {
  const { name, line } = COPY.ko.works[slug];
  return pageMetadata(`/work/${slug}/`, { title: `${name} | WABS`, description: plain(line) }, "/landing/og/work.jpg");
}

export default function WorkDetail({ params: { slug } }: Props) {
  return <WorkDetailPage slug={slug} />;
}
