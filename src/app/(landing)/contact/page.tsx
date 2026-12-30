import { COPY } from "@/components/landing/copy";
import { pageMetadata } from "@/components/landing/metadata";
import ContactPage from "@/components/landing/pages/ContactPage";

export const metadata = pageMetadata("/contact/", COPY.ko.meta.contact, "/landing/og/contact.jpg");

export default function Contact() {
  return <ContactPage />;
}
