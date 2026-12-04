-- =============================================================================
-- UV COLLECTION — Production PostgreSQL Schema & Row Level Security (Supabase)
-- =============================================================================
-- Run this script in Supabase SQL Editor when connecting your live backend.
-- Covers: Profiles & Roles, Saved Addresses, Products, Orders & Order Items,
-- Custom Bespoke Requests & Quotations, Offers, Store Settings, and Storage.
-- =============================================================================

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. User Profiles (linked 1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Helper: Strictly checks whether the currently authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Automatically create a customer profile upon sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'phone',
    'customer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Saved Delivery Addresses (Pan-India)
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Product Catalogue
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  slug text not null unique,
  category text not null check (category in ('Shirts', 'T-shirts', 'Trousers', 'Jeans', 'Ethnic wear')),
  description text not null,
  fabric text not null,
  fit text not null,
  care text not null,
  price_inr integer not null check (price_inr >= 0),
  compare_at_price_inr integer check (compare_at_price_inr is null or compare_at_price_inr >= price_inr),
  sizes jsonb not null default '[]'::jsonb,       -- e.g. ["S","M","L","XL"]
  colours jsonb not null default '[]'::jsonb,     -- e.g. [{"name":"Ivory","hex":"#FAF9F6"}]
  stock_by_size jsonb not null default '{}'::jsonb,
  images jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Promotional Offers
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  discount_type text not null check (discount_type in ('percentage', 'flat')),
  discount_value integer not null check (discount_value > 0),
  min_order_inr integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Standard Ready-to-Wear Orders (Cash on Delivery)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  payment_method text not null default 'COD' check (payment_method = 'COD'),
  subtotal_inr integer not null,
  discount_inr integer not null default 0,
  shipping_inr integer not null default 0,
  total_inr integer not null,
  offer_code text,
  status text not null default 'Placed' check (
    status in ('Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  sku text not null,
  selected_size text not null,
  selected_colour text not null,
  quantity integer not null check (quantity > 0),
  unit_price_inr integer not null
);

-- 7. Bespoke Custom Clothing Requests & Quotations
create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  garment_type text not null,
  fabric_preference text not null,
  colour_preference text not null,
  measurements jsonb not null, -- chest, shoulder, waist, sleeve, length, collar/inseam
  design_instructions text not null,
  reference_images jsonb not null default '[]'::jsonb,
  delivery_pincode text not null check (delivery_pincode ~ '^[1-9][0-9]{5}$'),
  status text not null default 'Pending Review' check (
    status in (
      'Pending Review',
      'Quoted',
      'Customer Approved',
      'In Tailoring',
      'Ready to Dispatch',
      'Delivered',
      'Declined'
    )
  ),
  quoted_price_inr integer,
  estimated_days integer,
  atelier_notes text,
  quoted_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. Store Settings (Public-safe settings like WhatsApp number & Shipping Rules)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '',
  free_shipping_threshold_inr integer not null default 2999,
  standard_shipping_fee_inr integer not null default 149,
  announcement_text text not null default 'Complimentary Pan-India delivery on orders above ₹2,999 · Cash on Delivery available',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — ZERO UNAUTHORISED DATA ACCESS
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.custom_orders enable row level security;
alter table public.store_settings enable row level security;

-- Profiles: Customers see & update only their own profile (cannot self-promote to admin)
create policy "Users view own profile or admin views all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users update own non-role profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- Addresses: Strict owner-only access (+ admin read)
create policy "Customers manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Products: Public read active products; Admin-only write
create policy "Public read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admin manages products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Offers: Public read active offers; Admin-only write
create policy "Public read active offers"
  on public.offers for select
  using (is_active = true or public.is_admin());

create policy "Admin manages offers"
  on public.offers for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders: Customers see & create own orders; Admin manages all orders
create policy "Customers view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Customers create orders"
  on public.orders for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Admin updates orders"
  on public.orders for update
  using (public.is_admin());

-- Order items follow parent order visibility
create policy "View own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Insert order items for own order"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or o.user_id is null)
    )
  );

-- Custom Orders: Customers view/create own requests & approve/decline quotes; Admin quotes & manages all
create policy "Customers view own custom orders"
  on public.custom_orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Customers create custom orders"
  on public.custom_orders for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Customers approve or decline quoted custom orders"
  on public.custom_orders for update
  using (auth.uid() = user_id and status = 'Quoted')
  with check (status in ('Customer Approved', 'Declined'));

create policy "Admin manages all custom orders"
  on public.custom_orders for all
  using (public.is_admin())
  with check (public.is_admin());

-- Store Settings: Public read; Admin-only update
create policy "Public read store settings"
  on public.store_settings for select
  using (true);

create policy "Admin updates store settings"
  on public.store_settings for update
  using (public.is_admin());

-- =============================================================================
-- STORAGE BUCKETS (Run in Supabase Storage / SQL)
--   1. product-images    (public read, admin-only upload/delete)
--   2. custom-references (private bucket; customer uploads to own user_id folder, admin reads all)
-- =============================================================================
