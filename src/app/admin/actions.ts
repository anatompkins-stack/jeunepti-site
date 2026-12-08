"use server";
import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/supabase/server";

async function requireAdmin() {
  const { supabase, profile } = await getCurrentMember();
  if (profile?.role !== "admin") throw new Error("Not allowed");
  return supabase;
}

export async function setStatus(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("profiles").update({ status: String(form.get("status")) }).eq("id", String(form.get("id")));
  revalidatePath("/admin");
}

export async function setGroup(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("profiles").update({ pricing_group: String(form.get("pricing_group")) }).eq("id", String(form.get("id")));
  revalidatePath("/admin");
}

export async function saveNotes(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("profiles").update({ notes: String(form.get("notes")) }).eq("id", String(form.get("id")));
  revalidatePath("/admin");
}

export async function addCode(form: FormData) {
  const supabase = await requireAdmin();
  const max = String(form.get("max_uses") || "");
  const exp = String(form.get("expires_at") || "");
  await supabase.from("discount_codes").insert({
    code: String(form.get("code")).trim().toUpperCase(),
    percent: Number(form.get("percent") || 25),
    max_uses: max ? Number(max) : null,
    expires_at: exp || null,
  });
  revalidatePath("/admin");
}

export async function toggleCode(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("discount_codes").update({ active: form.get("active") === "true" }).eq("code", String(form.get("code")));
  revalidatePath("/admin");
}

export async function updateOrder(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("admin_update_order", {
    p_order: Number(form.get("id")),
    p_status: String(form.get("status")),
    p_tracking: String(form.get("tracking") ?? ""),
    p_admin_notes: String(form.get("admin_notes") ?? ""),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/orders");
}

export async function savePaymentInstructions(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("settings").upsert({ key: "payment_instructions", value: String(form.get("value") ?? "") });
  revalidatePath("/admin/orders");
}

function planFields(form: FormData) {
  const s = (k: string) => String(form.get(k) ?? "").trim();
  return {
    compound: s("compound"),
    vial_mg: Number(s("vial_mg")),
    water_ml: Number(s("water_ml")),
    dose: Number(s("dose")),
    dose_unit: s("dose_unit") === "mcg" ? "mcg" : "mg",
    frequency: s("frequency"),
    timing: s("timing") || null,
    vial_started: s("vial_started") || null,
    vials_on_hand: Number(s("vials_on_hand") || 0),
    active: form.get("active") === "on",
    notes: s("notes") || null,
    updated_at: new Date().toISOString(),
  };
}

export async function savePlanItem(form: FormData) {
  const supabase = await requireAdmin();
  const member = String(form.get("member_id"));
  const id = String(form.get("id") ?? "");
  const fields = planFields(form);
  const { error } = id
    ? await supabase.from("plan_items").update(fields).eq("id", Number(id))
    : await supabase.from("plan_items").insert({ ...fields, member_id: member });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/members/${member}`);
  revalidatePath("/admin/plans");
}

export async function deletePlanItem(form: FormData) {
  const supabase = await requireAdmin();
  const member = String(form.get("member_id"));
  await supabase.from("plan_items").delete().eq("id", Number(form.get("id")));
  revalidatePath(`/admin/members/${member}`);
  revalidatePath("/admin/plans");
}

export async function startNewVial(form: FormData) {
  const supabase = await requireAdmin();
  const member = String(form.get("member_id"));
  const id = Number(form.get("id"));
  const { data } = await supabase.from("plan_items").select("vials_on_hand").eq("id", id).single();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  await supabase.from("plan_items").update({
    vial_started: today,
    vials_on_hand: Math.max(0, (data?.vials_on_hand ?? 0) - 1),
    updated_at: new Date().toISOString(),
  }).eq("id", id);
  revalidatePath(`/admin/members/${member}`);
  revalidatePath("/admin/plans");
}
