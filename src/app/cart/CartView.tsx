"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { useCart, quote, SHIPPING, FREE_STANDARD_OVER, type ShippingKey } from "@/lib/cart";
import { money } from "@/lib/brand";
import { placeOrder, type CheckoutState } from "./actions";

export default function CartView({ group, name, phone }: { group: string; name: string; phone: string }) {
  const { items, setQty } = useCart();
  const [ship, setShip] = useState<ShippingKey>("standard");
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const q = quote(items, group, ship);

  if (items.length === 0)
    return (
      <div className="card mt-6">
        <p>Your cart is empty.</p>
        <Link href="/catalog" className="btn mt-4">Browse the catalog</Link>
      </div>
    );

  return (
    <form action={action} className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ product_id: i.product_id, qty: i.qty })))} />
      <div className="space-y-8">
        <section>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {items.map((i) => (
              <li key={i.product_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <span><span className="font-medium">{i.name}</span> <span className="text-sm text-muted">{i.size}</span></span>
                <span className="flex items-center gap-3">
                  <button type="button" className="btn btn-ghost min-h-[36px] px-3" aria-label={`One less ${i.name}`} onClick={() => setQty(i.product_id, i.qty - 1)}>−</button>
                  <span className="w-6 text-center" aria-live="polite">{i.qty}</span>
                  <button type="button" className="btn btn-ghost min-h-[36px] px-3" aria-label={`One more ${i.name}`} onClick={() => setQty(i.product_id, i.qty + 1)}>+</button>
                  <span className="w-20 text-right font-semibold">{money(i.price * i.qty)}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href="/catalog" className="mt-3 inline-block text-sm text-violet underline">Keep shopping</Link>
        </section>

        <fieldset className="space-y-2">
          <legend className="font-serif text-2xl font-bold">Delivery</legend>
          {(Object.keys(SHIPPING) as ShippingKey[]).map((k) => (
            <label key={k} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
              <span className="flex items-center gap-3">
                <input type="radio" name="shipping" value={k} checked={ship === k} onChange={() => setShip(k)} />
                {SHIPPING[k].label}
              </span>
              <span className="font-semibold">
                {k === "standard" && q.subtotal - q.discount >= FREE_STANDARD_OVER ? "Free" : SHIPPING[k].price === 0 ? "Free" : money(SHIPPING[k].price)}
              </span>
            </label>
          ))}
          <p className="text-sm text-muted">Standard shipping is free on orders of {money(FREE_STANDARD_OVER)} or more.</p>
        </fieldset>

        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-serif text-2xl font-bold">{ship === "pickup" ? "Contact" : "Ship to"}</legend>
          <div><label htmlFor="name">Full name</label><input id="name" name="name" required defaultValue={name} className="input mt-1" autoComplete="name" /></div>
          <div><label htmlFor="phone">Phone</label><input id="phone" name="phone" defaultValue={phone} className="input mt-1" autoComplete="tel" /></div>
          {ship !== "pickup" && (
            <>
              <div className="sm:col-span-2"><label htmlFor="address1">Street address</label><input id="address1" name="address1" required className="input mt-1" autoComplete="address-line1" /></div>
              <div className="sm:col-span-2"><label htmlFor="address2">Apt, suite (optional)</label><input id="address2" name="address2" className="input mt-1" autoComplete="address-line2" /></div>
              <div><label htmlFor="city">City</label><input id="city" name="city" required className="input mt-1" autoComplete="address-level2" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor="state">State</label><input id="state" name="state" required maxLength={2} className="input mt-1 uppercase" autoComplete="address-level1" /></div>
                <div><label htmlFor="zip">ZIP</label><input id="zip" name="zip" required inputMode="numeric" className="input mt-1" autoComplete="postal-code" /></div>
              </div>
            </>
          )}
          <div className="sm:col-span-2"><label htmlFor="notes">Notes for Ana (optional)</label><textarea id="notes" name="notes" rows={2} className="input mt-1" /></div>
        </fieldset>
      </div>

      <aside className="card h-fit space-y-3 lg:sticky lg:top-6">
        <h2 className="font-serif text-2xl font-bold">Summary</h2>
        <dl className="space-y-1">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(q.subtotal)}</dd></div>
          {q.discount > 0 && <div className="flex justify-between text-violet"><dt>{q.label}</dt><dd>−{money(q.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{q.shipping === 0 ? "Free" : money(q.shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-bold"><dt>Total</dt><dd>{money(q.total)}</dd></div>
        </dl>
        {group !== "family" && q.pepQty > 0 && q.pepQty < 3 && (
          <p className="text-sm">Add {3 - q.pepQty} more peptide vial{3 - q.pepQty > 1 ? "s" : ""} to save 10%.</p>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="agree" required className="mt-1" />
          <span>I understand these products are for research use only and not for human consumption.</span>
        </label>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Placing order…" : "Place order"}</button>
        <p className="text-sm text-muted">No card needed. After you place the order, you&apos;ll see how to pay by Zelle.</p>
      </aside>
    </form>
  );
}
