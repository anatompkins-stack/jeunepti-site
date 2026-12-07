-- =========================================================
-- Jeunepti Peptide — database setup
-- Paste this whole file into Supabase > SQL Editor > New query > Run
-- =========================================================

-- 1. Member profiles ---------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  city_state text,
  referred_by text,
  signup_code text,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  role text not null default 'member' check (role in ('member','admin')),
  pricing_group text not null default 'standard' check (pricing_group in ('standard','family')),
  notes text,
  agreed_terms_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Discount codes (Family & Friends) ----------------------
create table if not exists public.discount_codes (
  code text primary key,
  percent numeric not null default 25,
  pricing_group text not null default 'family',
  max_uses int,                 -- null = unlimited
  uses int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Products ----------------------------------------------
create table if not exists public.products (
  id bigserial primary key,
  name text not null,
  size text not null,
  category text not null,
  price numeric not null,
  is_supply boolean not null default false,   -- supplies never get discounts
  sort int not null default 0,
  active boolean not null default true,
  stock int not null default 0,
  cost_per_kit numeric,
  description text,
  created_at timestamptz not null default now()
);

-- Helper: is the current user an admin?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- Helper: is the current user an approved member?
create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and status = 'approved');
$$;

-- Create a profile automatically when someone signs up,
-- and apply a valid Family & Friends code.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c record;
  entered text := upper(trim(coalesce(new.raw_user_meta_data->>'signup_code','')));
  grp text := 'standard';
begin
  if entered <> '' then
    select * into c from discount_codes
      where upper(code) = entered and active
        and (expires_at is null or expires_at > now())
        and (max_uses is null or uses < max_uses);
    if found then
      grp := c.pricing_group;
      update discount_codes set uses = uses + 1 where code = c.code;
    end if;
  end if;
  insert into profiles (id, email, full_name, phone, city_state, referred_by, signup_code, pricing_group, agreed_terms_at)
  values (new.id, new.email,
          new.raw_user_meta_data->>'full_name',
          new.raw_user_meta_data->>'phone',
          new.raw_user_meta_data->>'city_state',
          new.raw_user_meta_data->>'referred_by',
          nullif(entered,''), grp, now());
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Security rules ---------------------------------------------
alter table profiles enable row level security;
alter table discount_codes enable row level security;
alter table products enable row level security;

drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for select using (id = auth.uid() or is_admin());
drop policy if exists "admin edits profiles" on profiles;
create policy "admin edits profiles" on profiles for update using (is_admin());
drop policy if exists "admin deletes profiles" on profiles;
create policy "admin deletes profiles" on profiles for delete using (is_admin());

drop policy if exists "admin manages codes" on discount_codes;
create policy "admin manages codes" on discount_codes for all using (is_admin()) with check (is_admin());

drop policy if exists "approved members see products" on products;
create policy "approved members see products" on products for select using ((active and is_approved()) or is_admin());
drop policy if exists "admin manages products" on products;
create policy "admin manages products" on products for all using (is_admin()) with check (is_admin());

-- Starting Family & Friends code (change it in the dashboard later)
insert into discount_codes (code, percent, pricing_group) values ('FAMILY25', 25, 'family')
  on conflict (code) do nothing;

-- Starting product list (prices per vial, Dec 7, 2026)
insert into products (name, size, category, price, is_supply, sort)
select * from (values
  ('Retatrutide', '5mg', 'Metabolic & GLP-1', 50, false, 1),
  ('Retatrutide', '10mg', 'Metabolic & GLP-1', 80, false, 2),
  ('Retatrutide', '15mg', 'Metabolic & GLP-1', 110, false, 3),
  ('Retatrutide', '20mg', 'Metabolic & GLP-1', 130, false, 4),
  ('Retatrutide', '30mg', 'Metabolic & GLP-1', 165, false, 5),
  ('Retatrutide', '36mg', 'Metabolic & GLP-1', 180, false, 6),
  ('Retatrutide', '40mg', 'Metabolic & GLP-1', 195, false, 7),
  ('Retatrutide', '60mg', 'Metabolic & GLP-1', 260, false, 8),
  ('Tirzepatide', '5mg', 'Metabolic & GLP-1', 40, false, 9),
  ('Tirzepatide', '10mg', 'Metabolic & GLP-1', 60, false, 10),
  ('Tirzepatide', '15mg', 'Metabolic & GLP-1', 70, false, 11),
  ('Tirzepatide', '20mg', 'Metabolic & GLP-1', 90, false, 12),
  ('Tirzepatide', '30mg', 'Metabolic & GLP-1', 120, false, 13),
  ('Tirzepatide', '40mg', 'Metabolic & GLP-1', 140, false, 14),
  ('Tirzepatide', '60mg', 'Metabolic & GLP-1', 180, false, 15),
  ('Semaglutide', '10mg', 'Metabolic & GLP-1', 40, false, 16),
  ('Semaglutide', '20mg', 'Metabolic & GLP-1', 80, false, 17),
  ('Cagrilintide', '10mg', 'Metabolic & GLP-1', 100, false, 18),
  ('Survodutide', '10mg', 'Metabolic & GLP-1', 100, false, 19),
  ('AOD-9604', '5mg', 'Metabolic & GLP-1', 70, false, 20),
  ('5-Amino-1MQ', '10mg', 'Metabolic & GLP-1', 60, false, 21),
  ('Tesofensine', '500mcg', 'Metabolic & GLP-1', 130, false, 22),
  ('SLU-PP-332', '5mg', 'Metabolic & GLP-1', 50, false, 23),
  ('SLU-PP-332', '1000mcg', 'Metabolic & GLP-1', 160, false, 24),
  ('Tesamorelin', '5mg', 'Growth Signaling', 45, false, 25),
  ('Tesamorelin', '10mg', 'Growth Signaling', 70, false, 26),
  ('Tesamorelin', '20mg', 'Growth Signaling', 120, false, 27),
  ('SomatoPulse (Tesa + Ipa)', '13mg', 'Growth Signaling', 90, false, 28),
  ('CJC-1295 no DAC + Ipamorelin', '10mg', 'Growth Signaling', 60, false, 29),
  ('Ipamorelin', '5mg', 'Growth Signaling', 30, false, 30),
  ('Ipamorelin', '10mg', 'Growth Signaling', 50, false, 31),
  ('Sermorelin', '5mg', 'Growth Signaling', 35, false, 32),
  ('Sermorelin', '10mg', 'Growth Signaling', 70, false, 33),
  ('BPC-157', '5mg', 'Repair & Regeneration', 25, false, 34),
  ('BPC-157', '10mg', 'Repair & Regeneration', 45, false, 35),
  ('TB-500', '10mg', 'Repair & Regeneration', 50, false, 36),
  ('Wolverine (BPC + TB)', '10mg', 'Repair & Regeneration', 50, false, 37),
  ('Wolverine (BPC + TB)', '20mg', 'Repair & Regeneration', 90, false, 38),
  ('KPV', '5mg', 'Repair & Regeneration', 35, false, 39),
  ('KPV', '10mg', 'Repair & Regeneration', 60, false, 40),
  ('LL-37', '5mg', 'Repair & Regeneration', 45, false, 41),
  ('Thymosin Alpha-1', '10mg', 'Repair & Regeneration', 70, false, 42),
  ('GHK-Cu', '50mg', 'Skin, Hair & Aesthetics', 30, false, 43),
  ('GHK-Cu', '100mg', 'Skin, Hair & Aesthetics', 50, false, 44),
  ('AHK-Cu', '50mg', 'Skin, Hair & Aesthetics', 50, false, 45),
  ('GLOW 70', '70mg', 'Skin, Hair & Aesthetics', 120, false, 46),
  ('KLOW 80', '80mg', 'Skin, Hair & Aesthetics', 130, false, 47),
  ('Snap-8', '10mg', 'Skin, Hair & Aesthetics', 40, false, 48),
  ('Glutathione', '1500mg', 'Skin, Hair & Aesthetics', 60, false, 49),
  ('Melanotan-1', '10mg', 'Skin, Hair & Aesthetics', 40, false, 50),
  ('Melanotan-2', '10mg', 'Skin, Hair & Aesthetics', 40, false, 51),
  ('Epitalon', '10mg', 'Cellular Energy & Longevity', 40, false, 52),
  ('NAD+', '500mg', 'Cellular Energy & Longevity', 65, false, 53),
  ('NAD+', '1000mg', 'Cellular Energy & Longevity', 120, false, 54),
  ('MOTS-c', '10mg', 'Cellular Energy & Longevity', 50, false, 55),
  ('MOTS-c', '20mg', 'Cellular Energy & Longevity', 80, false, 56),
  ('MOTS-c', '40mg', 'Cellular Energy & Longevity', 120, false, 57),
  ('SS-31', '10mg', 'Cellular Energy & Longevity', 70, false, 58),
  ('SS-31', '50mg', 'Cellular Energy & Longevity', 170, false, 59),
  ('FOXO4-DRI', '10mg', 'Cellular Energy & Longevity', 200, false, 60),
  ('Vilon', '20mg', 'Cellular Energy & Longevity', 50, false, 61),
  ('Cartalax', '20mg', 'Cellular Energy & Longevity', 60, false, 62),
  ('Selank', '10mg', 'Wellness & Balance', 30, false, 63),
  ('Selank', '30mg', 'Wellness & Balance', 90, false, 64),
  ('Semax', '10mg', 'Wellness & Balance', 30, false, 65),
  ('Semax', '30mg', 'Wellness & Balance', 90, false, 66),
  ('DSIP', '10mg', 'Wellness & Balance', 40, false, 67),
  ('Oxytocin', '2mg', 'Wellness & Balance', 30, false, 68),
  ('PT-141', '10mg', 'Wellness & Balance', 40, false, 69),
  ('Kisspeptin-10', '10mg', 'Wellness & Balance', 60, false, 70),
  ('Adamax', '10mg', 'Wellness & Balance', 70, false, 71),
  ('VIP', '10mg', 'Wellness & Balance', 80, false, 72),
  ('Vitamin B12 (1mg/ml)', '10ml', 'Wellness & Balance', 25, false, 73),
  ('Bacteriostatic Water', '3ml', 'Supplies', 10, true, 74),
  ('Bacteriostatic Water', '10ml', 'Supplies', 20, true, 75)
) as v(name, size, category, price, is_supply, sort)
where not exists (select 1 from products);

-- Let signed-in users reach these tables through the website (security rules above still apply)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.discount_codes, public.products to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_approved() from public, anon;
grant execute on function public.is_admin(), public.is_approved() to authenticated;
