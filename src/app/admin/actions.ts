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
