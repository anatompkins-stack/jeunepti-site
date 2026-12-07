"use server";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/supabase/server";

export type CheckoutState = { error?: string };

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const { supabase, user } = await getCurrentMember();
  if (!user) redirect("/login");
  const s = (k: string) => String(form.get(k) ?? "").trim();
  let items: { product_id: number; qty: number }[] = [];
  try {
    items = (JSON.parse(s("items")) as { product_id: number; qty: number }[])
      .map((i) => ({ product_id: Number(i.product_id), qty: Math.max(0, Math.floor(Number(i.qty))) }))
      .filter((i) => i.qty > 0);
  } catch {
    return { error: "Your cart could not be read. Please refresh and try again." };
  }
  if (items.length === 0) return { error: "Your cart is empty." };
  if (form.get("agree") !== "on") return { error: "Please confirm the research-use agreement." };

  const { data, error } = await supabase.rpc("place_order", {
    p_items: items, p_shipping: s("shipping"),
    p_name: s("name"), p_phone: s("phone"), p_address1: s("address1"), p_address2: s("address2"),
    p_city: s("city"), p_state: s("state"), p_zip: s("zip"), p_notes: s("notes"),
  });
  if (error) return { error: error.message };
  redirect(`/orders/${data}?placed=1`);
}
