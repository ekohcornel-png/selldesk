-- SellDesk Supabase Schema
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

create extension if not exists "pgcrypto";

-- 1. Early vendor signups / waitlist (works even before auth is turned on)
create table if not exists public.vendor_signups (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  owner_name text not null,
  whatsapp text not null,
  email text,
  social_handle text,
  category text,
  plan_interest text not null default 'free' check (plan_interest in ('free', 'pro', 'business')),
  notes text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'onboarded')),
  created_at timestamptz not null default now()
);

alter table public.vendor_signups enable row level security;

-- Anyone can submit a signup form; only authenticated admins (service role) can read/update
create policy "Public can submit vendor signup"
  on public.vendor_signups for insert
  with check (true);

-- 2. Stores (one or more per authenticated vendor)
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text default '',
  whatsapp text not null,
  handle text default '',
  location text default '',
  hours text default 'Mon–Sat, 9am–7pm',
  base_currency text not null default 'NGN' check (base_currency in ('NGN', 'USD', 'GBP', 'EUR')),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  payment_link text default '',
  bank_details text default '',
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  plan_expires_at timestamptz,
  paystack_customer_code text,
  paystack_subscription_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.stores enable row level security;

create policy "Public can view stores"
  on public.stores for select using (true);

create policy "Owners manage own stores"
  on public.stores for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  category text not null default 'General',
  price numeric(12,2) not null check (price >= 0),
  compare_at numeric(12,2) check (compare_at is null or compare_at >= 0),
  stock integer not null default 0 check (stock >= 0),
  description text default '',
  image_url text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Public can view active products"
  on public.products for select using (is_active = true);

create policy "Owners manage own products"
  on public.products for all
  using (exists (
    select 1 from public.stores s
    where s.id = products.store_id and s.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.stores s
    where s.id = products.store_id and s.owner_id = auth.uid()
  ));

-- Enforce 10-product limit on Free plan at the database level
create or replace function public.enforce_product_quota()
returns trigger language plpgsql security definer as $$
declare
  v_plan text;
  v_count integer;
begin
  select plan into v_plan from public.stores where id = new.store_id;
  if v_plan = 'free' then
    select count(*) into v_count from public.products where store_id = new.store_id;
    if v_count >= 10 then
      raise exception 'Free plan allows up to 10 products. Upgrade to Pro for unlimited products.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_product_quota on public.products;
create trigger trg_enforce_product_quota
  before insert on public.products
  for each row execute function public.enforce_product_quota();

-- 4. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  order_code text not null,
  customer_name text not null,
  customer_phone text not null,
  method text not null default 'delivery' check (method in ('delivery', 'pickup')),
  address text default '',
  payment_method text not null default 'transfer',
  note text default '',
  status text not null default 'new' check (status in ('new', 'paid', 'dispatched', 'completed', 'cancelled')),
  currency text not null default 'NGN',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Customers can create orders from public storefronts
create policy "Public can place orders"
  on public.orders for insert with check (true);

-- Only store owners can read/update/delete orders
create policy "Owners manage own orders"
  on public.orders for select
  using (exists (
    select 1 from public.stores s
    where s.id = orders.store_id and s.owner_id = auth.uid()
  ));

create policy "Owners update own orders"
  on public.orders for update
  using (exists (
    select 1 from public.stores s
    where s.id = orders.store_id and s.owner_id = auth.uid()
  ));

-- 5. Storage bucket for vendor product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated users upload own product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
  );
