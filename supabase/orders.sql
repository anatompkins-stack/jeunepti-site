-- Stage 2: orders, order items, settings
create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);
alter table public.settings enable row level security;
drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select to authenticated using (public.is_approved() or public.is_admin());
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.settings (key, value) values
  ('payment_instructions', 'Pay by Zelle to Ana — your Zelle details will be added here. Put your order number in the memo.')
on conflict (key) do nothing;

create table if not exists public.orders (
  id bigint generated always as identity (start with 1001) primary key,
  member_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment','paid','shipped','ready_for_pickup','completed','cancelled')),
  shipping_method text not null check (shipping_method in ('standard','priority','overnight','pickup')),
  ship_name text, ship_phone text, ship_address1 text, ship_address2 text,
  ship_city text, ship_state text, ship_zip text,
  notes text,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  discount_label text,
  shipping numeric(10,2) not null,
  total numeric(10,2) not null,
  tracking text,
  admin_notes text,
  stock_deducted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  product_id bigint references public.products(id),
  name text not null,
  size text,
  is_supply boolean not null default false,
  unit_price numeric(10,2) not null,
  qty int not null check (qty > 0),
  line_total numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists order_items_product_idx on public.order_items(product_id);
create index if not exists orders_member_idx on public.orders(member_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "orders own read" on public.orders;
create policy "orders own read" on public.orders for select to authenticated
  using (member_id = (select auth.uid()) or public.is_admin());
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "items own read" on public.order_items;
create policy "items own read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.member_id = (select auth.uid()) or public.is_admin())));

grant select on public.settings, public.orders, public.order_items to authenticated;
grant insert, update, delete on public.settings to authenticated;
grant update on public.orders to authenticated;

-- Places an order with prices computed on the server from the products table.
create or replace function public.place_order(
  p_items jsonb, p_shipping text,
  p_name text, p_phone text, p_address1 text, p_address2 text,
  p_city text, p_state text, p_zip text, p_notes text
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_group text;
  v_order bigint;
  v_sub numeric := 0;
  v_pep_sub numeric := 0;
  v_pep_qty int := 0;
  v_disc numeric := 0;
  v_label text := null;
  v_ship numeric;
  r record;
begin
  if v_uid is null or not (public.is_approved() or public.is_admin()) then
    raise exception 'Your membership must be approved before ordering';
  end if;
  if p_shipping not in ('standard','priority','overnight','pickup') then
    raise exception 'Choose a shipping option';
  end if;
  if p_shipping <> 'pickup' and (coalesce(trim(p_address1),'') = '' or coalesce(trim(p_city),'') = ''
      or coalesce(trim(p_state),'') = '' or coalesce(trim(p_zip),'') = '') then
    raise exception 'Shipping address is required';
  end if;
  select pricing_group into v_group from public.profiles where id = v_uid;

  for r in
    select p.id, p.name, p.size, p.is_supply, p.price, sum((i->>'qty')::int) as qty
    from jsonb_array_elements(p_items) i
    join public.products p on p.id = (i->>'product_id')::bigint and p.active
    where (i->>'qty')::int > 0
    group by p.id
  loop
    v_sub := v_sub + r.price * r.qty;
    if not r.is_supply then
      v_pep_sub := v_pep_sub + r.price * r.qty;
      v_pep_qty := v_pep_qty + r.qty;
    end if;
  end loop;
  if v_sub = 0 then raise exception 'Your cart is empty'; end if;

  if v_group = 'family' and v_pep_sub > 0 then
    v_disc := round(v_pep_sub * 0.25, 2); v_label := 'Family & Friends 25% off peptides';
  elsif v_pep_qty >= 3 then
    v_disc := round(v_pep_sub * 0.10, 2); v_label := '10% off 3+ peptide vials';
  end if;

  v_ship := case p_shipping
    when 'pickup' then 0
    when 'standard' then case when v_sub - v_disc >= 300 then 0 else 25 end
    when 'priority' then 35
    when 'overnight' then 60 end;

  insert into public.orders (member_id, shipping_method, ship_name, ship_phone, ship_address1, ship_address2,
    ship_city, ship_state, ship_zip, notes, subtotal, discount, discount_label, shipping, total)
  values (v_uid, p_shipping, p_name, p_phone, p_address1, p_address2, p_city, p_state, p_zip, p_notes,
    v_sub, v_disc, v_label, v_ship, v_sub - v_disc + v_ship)
  returning id into v_order;

  insert into public.order_items (order_id, product_id, name, size, is_supply, unit_price, qty, line_total)
  select v_order, p.id, p.name, p.size, p.is_supply, p.price, sum((i->>'qty')::int), p.price * sum((i->>'qty')::int)
  from jsonb_array_elements(p_items) i
  join public.products p on p.id = (i->>'product_id')::bigint and p.active
  where (i->>'qty')::int > 0
  group by p.id;

  return v_order;
end $$;

-- Admin changes order status; stock comes off when an order is first marked paid/shipped/ready/completed
-- and goes back if a deducted order is cancelled.
create or replace function public.admin_update_order(p_order bigint, p_status text, p_tracking text, p_admin_notes text)
returns void
language plpgsql security definer set search_path = public as $$
declare v_deducted boolean;
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  select stock_deducted into v_deducted from public.orders where id = p_order for update;
  if p_status in ('paid','shipped','ready_for_pickup','completed') and not v_deducted then
    update public.products p set stock = p.stock - oi.qty
      from public.order_items oi where oi.order_id = p_order and oi.product_id = p.id;
    v_deducted := true;
  elsif p_status = 'cancelled' and v_deducted then
    update public.products p set stock = p.stock + oi.qty
      from public.order_items oi where oi.order_id = p_order and oi.product_id = p.id;
    v_deducted := false;
  end if;
  update public.orders set status = p_status, tracking = nullif(trim(p_tracking),''),
    admin_notes = p_admin_notes, stock_deducted = v_deducted, updated_at = now()
  where id = p_order;
end $$;

revoke execute on function public.place_order(jsonb,text,text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.place_order(jsonb,text,text,text,text,text,text,text,text,text) to authenticated;
revoke execute on function public.admin_update_order(bigint,text,text,text) from public, anon;
grant execute on function public.admin_update_order(bigint,text,text,text) to authenticated;
