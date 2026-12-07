import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/supabase/server";
import { money } from "@/lib/brand";
import AddToCart from "@/components/AddToCart";
import Link from "next/link";

type Product = { id: number; name: string; size: string; category: string; price: number; is_supply: boolean; stock: number };

export default async function Catalog() {
  const { supabase, user, profile } = await getCurrentMember();
  if (!user) redirect("/login");
  if (profile?.status !== "approved" && profile?.role !== "admin") redirect("/pending");

  const { data } = await supabase.from("products").select("*").eq("active", true).order("sort");
  const products = (data ?? []) as Product[];
  const family = profile?.pricing_group === "family";
  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="caps text-violet">Members catalog</p>
      <h1 className="mt-2 font-serif text-4xl font-bold">Price list</h1>
      <div className="card mt-4">
        {family ? (
          <p><strong>Family &amp; Friends pricing:</strong> 25% off every peptide vial is already applied below. Bac water and supplies are full price.</p>
        ) : (
          <p><strong>Buy any 3+ peptide vials, save 10%.</strong> The discount is applied at checkout. Bac water and supplies don&apos;t count.</p>
        )}
      </div>
      {categories.map((cat) => (
        <section key={cat} className="mt-8">
          <h2 className="border-b border-[#D9B66A] pb-1 font-serif text-2xl font-bold">{cat}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {products.filter((p) => p.category === cat).map((p) => {
              const price = family && !p.is_supply ? p.price * 0.75 : p.price;
              return (
                <li key={p.id} className="flex items-baseline justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
                  <span><span className="font-medium">{p.name}</span> <span className="text-sm text-muted">{p.size}</span></span>
                  <span className="flex items-center gap-3">
                    <span className="whitespace-nowrap font-semibold text-violet">
                      {family && !p.is_supply && <s className="mr-2 text-sm font-normal text-muted">{money(p.price)}</s>}
                      {money(price)}
                    </span>
                    <AddToCart stock={p.stock} item={{ product_id: p.id, name: p.name, size: p.size, price: Number(p.price), is_supply: p.is_supply }} />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="mt-8"><Link href="/cart" className="btn">Go to cart</Link></div>
    </div>
  );
}
