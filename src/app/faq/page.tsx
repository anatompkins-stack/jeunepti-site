import Page from "@/components/Page";
const faqs = [
  ["How does membership work?", "Request access with your details. We review every request personally, and you'll get an email once you're approved. Then you can log in to see the catalog and order."],
  ["How long does approval take?", "Usually within 1–2 business days."],
  ["Do you have a Family & Friends code?", "If you were given a code, enter it when you request access. It unlocks Family & Friends pricing on your account."],
  ["How do I order and pay?", "Add items to your cart and send your order request. You'll receive a confirmation with payment instructions, and we'll ship once payment is received."],
  ["What are the shipping options?", "Local pickup (free), Standard 2–5 days ($25), Priority 1–3 days ($35) and Overnight 1–2 days ($60). Every shipment includes tracking."],
  ["How should vials be stored?", "Keep unopened vials in a cool, dark place or refrigerated, and follow the storage notes on each product page."],
  ["What is your return policy?", "Because of the nature of these products, we can't accept returns of opened items. If anything arrives damaged, contact us within 48 hours with a photo."],
];
export default function Faq() {
  return (
    <Page eyebrow="Questions" title="Frequently asked questions">
      {faqs.map(([q, a]) => (
        <details key={q} className="card">
          <summary className="cursor-pointer font-semibold">{q}</summary>
          <p className="mt-2 text-muted">{a}</p>
        </details>
      ))}
    </Page>
  );
}
