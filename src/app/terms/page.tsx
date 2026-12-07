import Page from "@/components/Page";
import { DISCLAIMER } from "@/lib/brand";
export default function Terms() {
  return (
    <Page eyebrow="Legal" title="Terms of use">
      <p>{DISCLAIMER}</p>
      <p>By requesting membership you confirm you are 21 or older, that the information you provide is accurate, and that you will use products only as described on this site and in line with all laws that apply to you.</p>
      <p>Membership is at our discretion and may be removed at any time. Prices and availability can change without notice.</p>
      <p>[Have a lawyer review these terms before launch.]</p>
    </Page>
  );
}
