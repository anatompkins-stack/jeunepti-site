import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import { STATUS_LABEL, SHIP_LABEL, orderNo, trackingUrl, type Order, type OrderItem } from "@/lib/orders";
import ClearCart from "@/components/ClearCart";

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params;
  const { placed } = await searchParams;
  const { supabase, user } = await getCurrentMember();
  if (!user) redirect("/login");
  const { data: o } = await supabase.from("orders").select("*").eq("id", Number(id)).maybeSingle();
  if (!o) notFound();
  const order = o as Order;
  const { data: it } = await supabase.from("order_items").select("*").eq("order_id", order.id).order("id");
  const items = (it ?? []) as OrderItem[];
  const { data: pay } = await supabase.from("settings").select("value").eq("key", "payment_instructions").maybeSingle();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {placed && <ClearCart />}
      <p className="caps text-violet">Order {orderNo(order.id)}</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">{placed ? "Thank you — order received" : STATUS_LABEL[order.status]}</h1>
      <p className="mt-2 text-muted">Placed {new Date(order.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" })} · Status: <strong className="text-ink">{STATUS_LABEL[order.status]}</strong></p>

      {order.status === "awaiting_payment" && (
        <div className="card mt-6 border-gold">
          <h2 className="font-serif text-2xl font-bold">How to pay — {money(Number(order.total))}</h2>
          <p className="mt-2 whitespace-pre-line">{pay?.value}</p>
          <p className="mt-2">Memo: <strong>{orderNo(order.id)}</strong></p>
          <p className="mt-2 text-sm text-muted">Your order ships (or is ready for pickup) once payment is confirmed.</p>
        </div>
      )}
      {order.tracking && (
        <p className="card mt-6">Tracking: <a className="text-violet underline" href={trackingUrl(order.tracking)} target="_blank" rel="noreferrer">{order.tracking}</a></p>
      )}

      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3 px-4 py-3">
            <span>{i.qty} × {i.name} <span className="text-sm text-muted">{i.size}</span></span>
            <span className="font-semibold">{money(Number(i.line_total))}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(Number(order.subtotal))}</dd></div>
        {Number(order.discount) > 0 && <div className="flex justify-between text-violet"><dt>{order.discount_label}</dt><dd>−{money(Number(order.discount))}</dd></div>}
        <div className="flex justify-between"><dt>{SHIP_LABEL[order.shipping_method]}</dt><dd>{Number(order.shipping) === 0 ? "Free" : money(Number(order.shipping))}</dd></div>
        <div className="flex justify-between border-t border-line pt-2 text-lg font-bold"><dt>Total</dt><dd>{money(Number(order.total))}</dd></div>
      </dl>
      {order.shipping_method !== "pickup" && (
        <p className="mt-4 text-sm text-muted">Ship to: {order.ship_name}, {order.ship_address1}{order.ship_address2 ? `, ${order.ship_address2}` : ""}, {order.ship_city}, {order.ship_state} {order.ship_zip}</p>
      )}
      <Link href="/account" className="btn btn-ghost mt-8">All my orders</Link>
    </div>
  );
}
