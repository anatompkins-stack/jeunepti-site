import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import { STATUS_LABEL, SHIP_LABEL, orderNo, type Order, type OrderItem } from "@/lib/orders";
import { updateOrder, savePaymentInstructions } from "../actions";

type Row = Order & { order_items: OrderItem[]; profiles: { full_name: string | null; email: string } | null };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show = "open" } = await searchParams;
  const { supabase, profile } = await getCurrentMember();
  if (profile?.role !== "admin") redirect("/");
  let query = supabase.from("orders").select("*, order_items(*), profiles(full_name, email)").order("created_at", { ascending: false });
  if (show === "open") query = query.in("status", ["awaiting_payment", "paid", "ready_for_pickup"]);
  const { data } = await query;
  const orders = (data ?? []) as Row[];
  const { data: pay } = await supabase.from("settings").select("value").eq("key", "payment_instructions").maybeSingle();
  const tabs: [string, string][] = [["open", "Open orders"], ["all", "All orders"]];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="caps text-violet"><Link href="/admin" className="underline">Admin</Link> / Orders</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Orders</h1>
      <nav className="mt-4 flex gap-2">
        {tabs.map(([k, l]) => <Link key={k} href={`/admin/orders?show=${k}`} className={k === show ? "btn" : "btn btn-ghost"}>{l}</Link>)}
      </nav>

      <div className="mt-6 space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="card">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold">{orderNo(o.id)} · {o.profiles?.full_name || o.ship_name} <span className="text-sm font-normal text-muted">{o.profiles?.email}</span></p>
                <p className="text-sm text-muted">{new Date(o.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" })} · {SHIP_LABEL[o.shipping_method]}{o.ship_phone ? ` · ${o.ship_phone}` : ""}</p>
                {o.shipping_method !== "pickup" && (
                  <p className="text-sm">{o.ship_name}, {o.ship_address1}{o.ship_address2 ? `, ${o.ship_address2}` : ""}, {o.ship_city}, {o.ship_state} {o.ship_zip}</p>
                )}
                {o.notes && <p className="text-sm">Note: {o.notes}</p>}
              </div>
              <p className="text-right"><span className="text-2xl font-bold">{money(Number(o.total))}</span><br /><span className="text-sm">{STATUS_LABEL[o.status]}</span></p>
            </div>
            <ul className="mt-3 text-sm">
              {o.order_items.map((i) => <li key={i.id}>{i.qty} × {i.name} {i.size} — {money(Number(i.line_total))}</li>)}
              {Number(o.discount) > 0 && <li className="text-violet">{o.discount_label}: −{money(Number(o.discount))}</li>}
              <li>Delivery: {Number(o.shipping) === 0 ? "Free" : money(Number(o.shipping))}</li>
            </ul>
            <form action={updateOrder} className="mt-3 grid gap-2 md:grid-cols-[200px_1fr_1fr_auto] md:items-end">
              <input type="hidden" name="id" value={o.id} />
              <div><label htmlFor={`s-${o.id}`} className="text-sm">Status</label>
                <select id={`s-${o.id}`} name="status" defaultValue={o.status} className="input mt-1">
                  {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select></div>
              <div><label htmlFor={`t-${o.id}`} className="text-sm">USPS tracking #</label><input id={`t-${o.id}`} name="tracking" defaultValue={o.tracking ?? ""} className="input mt-1" /></div>
              <div><label htmlFor={`a-${o.id}`} className="text-sm">Private note</label><input id={`a-${o.id}`} name="admin_notes" defaultValue={o.admin_notes ?? ""} className="input mt-1" /></div>
              <button className="btn">Save</button>
            </form>
          </div>
        ))}
        {orders.length === 0 && <p className="text-muted">No orders here yet.</p>}
      </div>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">Payment instructions</h2>
        <p className="text-sm text-muted">Members see this after they place an order. The order number is added as the memo automatically.</p>
        <form action={savePaymentInstructions} className="card mt-3 space-y-3">
          <label htmlFor="pay" className="sr-only">Payment instructions</label>
          <textarea id="pay" name="value" rows={4} defaultValue={pay?.value ?? ""} className="input" />
          <button className="btn">Save</button>
        </form>
      </section>
      <p className="mt-6 text-sm text-muted">Stock comes off automatically when you mark an order Paid, Shipped, Ready for pickup or Completed, and goes back if you cancel it.</p>
    </div>
  );
}
