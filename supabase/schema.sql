-- ============================================================
-- متجر لقطة — Supabase schema
-- الجداول + الصلاحيات (RLS) + دوال إنشاء الأوردر وتتبعه
-- شغّل الملف ده مرة واحدة في SQL Editor.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- الأنواع ----------
do $$ begin
  create type public.order_status as enum ('new', 'confirmed', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.user_role as enum ('admin', 'customer');
exception when duplicate_object then null; end $$;

-- ---------- الملفات الشخصية ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

-- ---------- المنتجات ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code integer not null unique,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  condition text default 'جديد',
  category text not null,
  image_url text,
  -- مين بيشحن: المتجر نفسه ولا شركة شحن
  ships_by text not null default 'store' check (ships_by in ('store', 'carrier')),
  stock integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_active_idx on public.products (is_active);

-- ---------- مناطق الشحن ----------
create table if not exists public.shipping_zones (
  id text primary key,
  label text not null,
  cost numeric(10, 2) not null check (cost >= 0),
  governorates text[] not null default '{}',
  sort_order integer not null default 0
);

-- ---------- الأوردرات ----------
create sequence if not exists public.order_number_seq start 1000;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  governorate text not null,
  address text not null,
  notes text,
  subtotal numeric(10, 2) not null default 0,
  shipping numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  status public.order_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_code integer not null,
  product_name text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------- إنشاء profile تلقائي لكل مستخدم جديد ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- هل المستخدم أدمن؟ ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- ---------- سعر الشحن ----------
create or replace function public.shipping_for(p_method text, p_governorate text)
returns numeric
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_cost numeric;
begin
  if coalesce(p_method, 'delivery') = 'pickup' then
    return 0;
  end if;

  select z.cost into v_cost
  from public.shipping_zones z
  where p_governorate = any (z.governorates)
  limit 1;

  if v_cost is null then
    select z.cost into v_cost from public.shipping_zones z where z.id = 'other';
  end if;

  return coalesce(v_cost, 400);
end;
$$;

-- ---------- إنشاء أوردر (الزائر بيستخدم الدالة دي بس) ----------
create or replace function public.create_order(p_customer jsonb, p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_number text;
  v_subtotal numeric := 0;
  v_shipping numeric := 0;
  v_total numeric := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_method text := coalesce(p_customer ->> 'method', 'delivery');
  v_gov text := coalesce(p_customer ->> 'governorate', '');
  v_phone text := regexp_replace(coalesce(p_customer ->> 'phone', ''), '\D', '', 'g');
  v_items_out jsonb := '[]'::jsonb;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'السلة فاضية';
  end if;

  if length(v_phone) < 10 then
    raise exception 'رقم الموبايل مش صح';
  end if;

  v_shipping := public.shipping_for(v_method, v_gov);

  v_number := 'LQ-' || to_char(now(), 'YYMM') || '-' ||
              lpad(nextval('public.order_number_seq')::text, 4, '0');

  insert into public.orders (
    order_number, customer_name, phone, governorate, address, notes,
    subtotal, shipping, total, status
  ) values (
    v_number,
    coalesce(nullif(trim(p_customer ->> 'name'), ''), 'عميل'),
    v_phone,
    coalesce(nullif(trim(v_gov), ''), 'استلام من الفرع'),
    coalesce(nullif(trim(p_customer ->> 'address'), ''), 'استلام من الفرع'),
    nullif(trim(coalesce(p_customer ->> 'notes', '')), ''),
    0, v_shipping, 0, 'new'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product
    from public.products
    where code = (v_item ->> 'code')::integer and is_active
    limit 1;

    if v_product.id is null then
      continue;
    end if;

    v_qty := greatest(1, least(99, coalesce((v_item ->> 'quantity')::integer, 1)));

    insert into public.order_items (
      order_id, product_id, product_code, product_name, unit_price, quantity, line_total
    ) values (
      v_order_id, v_product.id, v_product.code, v_product.name,
      v_product.price, v_qty, v_product.price * v_qty
    );

    v_subtotal := v_subtotal + (v_product.price * v_qty);
    v_items_out := v_items_out || jsonb_build_object(
      'product_name', v_product.name,
      'quantity', v_qty,
      'line_total', v_product.price * v_qty
    );
  end loop;

  if v_subtotal = 0 then
    delete from public.orders where id = v_order_id;
    raise exception 'مفيش منتجات متاحة في الأوردر';
  end if;

  v_total := v_subtotal + v_shipping;

  update public.orders
  set subtotal = v_subtotal, total = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'order_number', v_number,
    'status', 'new',
    'subtotal', v_subtotal,
    'shipping', v_shipping,
    'total', v_total,
    'items', v_items_out
  );
end;
$$;

-- ---------- تتبّع أوردر برقمه وموبايله ----------
create or replace function public.track_order(p_number text, p_phone text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'subtotal', o.subtotal,
    'shipping', o.shipping,
    'total', o.total,
    'created_at', o.created_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'product_name', i.product_name,
        'quantity', i.quantity,
        'line_total', i.line_total
      ))
      from public.order_items i
      where i.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  where o.order_number = trim(p_number)
    and o.phone = regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')
  limit 1;
$$;

grant execute on function public.create_order(jsonb, jsonb) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.shipping_for(text, text) to anon, authenticated;

-- ============================================================
-- الصلاحيات (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- profiles: كل واحد بيشوف بروفايله، والأدمن بيشوف الكل
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

-- products: الزائر بيقرأ المنتجات الظاهرة بس، والأدمن بيدير الكل
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products
  for select using (is_active or public.is_admin());

drop policy if exists "products admin insert" on public.products;
create policy "products admin insert" on public.products
  for insert with check (public.is_admin());

drop policy if exists "products admin update" on public.products;
create policy "products admin update" on public.products
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products admin delete" on public.products;
create policy "products admin delete" on public.products
  for delete using (public.is_admin());

-- shipping_zones: قراءة عامة، تعديل للأدمن
drop policy if exists "zones public read" on public.shipping_zones;
create policy "zones public read" on public.shipping_zones
  for select using (true);

drop policy if exists "zones admin write" on public.shipping_zones;
create policy "zones admin write" on public.shipping_zones
  for all using (public.is_admin()) with check (public.is_admin());

-- orders: مفيش قراءة للزائر خالص — الأدمن بس.
-- الإنشاء بيتم من خلال create_order (security definer) فمش محتاجين insert policy.
drop policy if exists "orders admin read" on public.orders;
create policy "orders admin read" on public.orders
  for select using (public.is_admin());

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders admin delete" on public.orders;
create policy "orders admin delete" on public.orders
  for delete using (public.is_admin());

drop policy if exists "order items admin read" on public.order_items;
create policy "order items admin read" on public.order_items
  for select using (public.is_admin());

-- ============================================================
-- بعد كده: اعمل مستخدم أدمن من Authentication، وبعدين
--   update public.profiles set role = 'admin' where id = '<user-id>';
-- ============================================================
