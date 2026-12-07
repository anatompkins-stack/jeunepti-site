import Page from "@/components/Page";
import { CONTACT_EMAIL } from "@/lib/brand";
export default function Contact() {
  return (
    <Page eyebrow="Contact" title="We're here to help">
      <p>Email us at <a className="text-violet underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we&apos;ll reply within one business day.</p>
    </Page>
  );
}
