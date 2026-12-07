"use client";
import { useState } from "react";
import { useCart, type CartItem } from "@/lib/cart";

export default function AddToCart({ item, stock }: { item: Omit<CartItem, "qty">; stock: number }) {
  const { add, items } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.product_id === item.product_id)?.qty ?? 0;
  const out = stock <= 0;
  return (
    <button
      type="button"
      className="btn btn-ghost min-h-[36px] px-3 text-sm"
      onClick={() => { add(item); setAdded(true); setTimeout(() => setAdded(false), 1200); }}
      aria-label={`Add ${item.name} ${item.size} to cart`}
    >
      {added ? "Added ✓" : out ? "Pre-order" : inCart ? `Add another (${inCart})` : "Add"}
    </button>
  );
}
