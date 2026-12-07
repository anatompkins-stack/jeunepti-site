"use client";
import { useSyncExternalStore } from "react";

export type CartItem = { product_id: number; name: string; size: string; price: number; is_supply: boolean; qty: number };

const KEY = "jeunepti-cart";
const EVENT = "jeunepti-cart-change";
const EMPTY: CartItem[] = [];
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function read(): CartItem[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { return EMPTY; }
  if (raw === cache.raw) return cache.items;
  let items: CartItem[] = EMPTY;
  try { items = raw ? (JSON.parse(raw) as CartItem[]) : EMPTY; } catch { items = EMPTY; }
  cache = { raw, items };
  return items;
}

function write(items: CartItem[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add(item: Omit<CartItem, "qty">, qty = 1) {
      const cur = read();
      const found = cur.find((i) => i.product_id === item.product_id);
      write(found ? cur.map((i) => (i.product_id === item.product_id ? { ...i, qty: i.qty + qty } : i)) : [...cur, { ...item, qty }]);
    },
    setQty(id: number, qty: number) {
      write(qty <= 0 ? read().filter((i) => i.product_id !== id) : read().map((i) => (i.product_id === id ? { ...i, qty } : i)));
    },
    clear() { write([]); },
  };
}

export const SHIPPING = {
  standard: { label: "Standard (USPS Ground Advantage)", price: 25 },
  priority: { label: "Priority Mail", price: 35 },
  overnight: { label: "Overnight (Priority Mail Express)", price: 60 },
  pickup: { label: "Local pickup", price: 0 },
} as const;
export type ShippingKey = keyof typeof SHIPPING;
export const FREE_STANDARD_OVER = 300;

export function quote(items: CartItem[], group: string, ship: ShippingKey) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const pepSub = items.filter((i) => !i.is_supply).reduce((s, i) => s + i.price * i.qty, 0);
  const pepQty = items.filter((i) => !i.is_supply).reduce((s, i) => s + i.qty, 0);
  let discount = 0, label = "";
  if (group === "family" && pepSub > 0) { discount = Math.round(pepSub * 25) / 100; label = "Family & Friends 25% off peptides"; }
  else if (pepQty >= 3) { discount = Math.round(pepSub * 10) / 100; label = "10% off 3+ peptide vials"; }
  const shipping = ship === "standard" && subtotal - discount >= FREE_STANDARD_OVER ? 0 : SHIPPING[ship].price;
  return { subtotal, discount, label, shipping, total: subtotal - discount + shipping, pepQty };
}
