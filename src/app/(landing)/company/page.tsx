import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import CompanyPage from "@/components/landing/pages/CompanyPage";

export const metadata = pageMetadata("/company/", COPY.ko.meta.company, "/landing/og/company.jpg");

export default function Company() {
  return <CompanyPage />;
}
