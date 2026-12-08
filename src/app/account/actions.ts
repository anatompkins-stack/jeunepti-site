"use server";
import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/supabase/server";

async function member() {
  const { supabase, user } = await getCurrentMember();
  if (!user) throw new Error("Please log in again.");
  return { supabase, user };
}

export async function logDose(form: FormData) {
  const { supabase, user } = await member();
  const itemId = Number(form.get("plan_item_id"));
  const { data: item } = await supabase.from("plan_items").select("id, compound").eq("id", itemId).eq("member_id", user.id).maybeSingle();
  if (!item) throw new Error("Item not found");
  const taken = String(form.get("taken_at") || "");
  const { error } = await supabase.from("dose_logs").insert({
    member_id: user.id,
    plan_item_id: item.id,
    compound: item.compound,
    taken_at: taken ? new Date(taken).toISOString() : new Date().toISOString(),
    amount: Number(form.get("amount")),
    unit: form.get("unit") === "mcg" ? "mcg" : "mg",
    site: String(form.get("site") || "") || null,
    notes: String(form.get("notes") || "") || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/account");
}

export async function deleteLog(form: FormData) {
  const { supabase, user } = await member();
  await supabase.from("dose_logs").delete().eq("id", Number(form.get("id"))).eq("member_id", user.id);
  revalidatePath("/account");
}

export async function startVial(form: FormData) {
  const { supabase } = await member();
  const date = String(form.get("date") || "") || new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const { error } = await supabase.rpc("member_start_vial", { p_item: Number(form.get("id")), p_date: date });
  if (error) throw new Error(error.message);
  revalidatePath("/account");
}
