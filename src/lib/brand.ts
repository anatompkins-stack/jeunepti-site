export const DISCLAIMER =
  "All products are sold for research use only and are not for human consumption. Information on this site is for educational purposes only and is not medical advice. It has not been evaluated by the FDA and is not intended to diagnose, treat, cure or prevent any disease. Always consult your doctor before starting anything new.";

export const CONTACT_EMAIL = "hello@jeunepti.com"; // change to your email

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
