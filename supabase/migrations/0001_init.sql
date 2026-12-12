-- Restaurant platform: schema, helper functions, RLS.
-- Multi-tenant: one row per restaurant; staff are linked through members.

create extension if not exists pgcrypto;

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,40}$'),
  name text not null,
  tagline text,
  area text,
  address text,
  phone text,
  whatsapp text,
  map_url text,
  hero_url text,
  accent text not null default '#0e5c4a',
  hours jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','staff')),
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  name_ml text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null,
  name_ml text,
  description_en text,
  description_ml text,
  price numeric(10,2),
  is_veg boolean,
  available boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  url text not null,
  caption text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  phone text not null,
  party_size int not null check (party_size between 1 and 60),
  booking_date date not null,
  booking_time text not null,
  notes text,
  status text not null default 'new' check (status in ('new','confirmed','done','cancelled')),
  created_at timestamptz not null default now()
);

-- realtime: the owner's console hears a booking the moment it lands
alter publication supabase_realtime add table public.bookings;

create index if not exists bookings_restaurant_idx on public.bookings (restaurant_id, created_at desc);
create index if not exists menu_items_restaurant_idx on public.menu_items (restaurant_id, sort);
create index if not exists menu_categories_restaurant_idx on public.menu_categories (restaurant_id, sort);
create index if not exists members_user_idx on public.members (user_id);

-- Is the signed-in user staff of this restaurant?
create or replace function public.is_member(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.members m
    where m.restaurant_id = rid and m.user_id = auth.uid()
  );
$$;

-- Is this restaurant publicly visible?
create or replace function public.is_published(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.restaurants r where r.id = rid and r.published);
$$;

alter table public.restaurants enable row level security;
alter table public.members enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.photos enable row level security;
alter table public.bookings enable row level security;

-- restaurants
create policy "public reads published restaurants" on public.restaurants
  for select using (published or public.is_member(id));
create policy "members update their restaurant" on public.restaurants
  for update using (public.is_member(id)) with check (public.is_member(id));

-- members: a user may see only their own memberships; no client writes
create policy "members see own membership" on public.members
  for select using (user_id = auth.uid());

-- menu categories
create policy "read categories of visible restaurants" on public.menu_categories
  for select using (public.is_published(restaurant_id) or public.is_member(restaurant_id));
create policy "members write categories" on public.menu_categories
  for all using (public.is_member(restaurant_id)) with check (public.is_member(restaurant_id));

-- menu items
create policy "read items of visible restaurants" on public.menu_items
  for select using (public.is_published(restaurant_id) or public.is_member(restaurant_id));
create policy "members write items" on public.menu_items
  for all using (public.is_member(restaurant_id)) with check (public.is_member(restaurant_id));

-- photos
create policy "read photos of visible restaurants" on public.photos
  for select using (public.is_published(restaurant_id) or public.is_member(restaurant_id));
create policy "members write photos" on public.photos
  for all using (public.is_member(restaurant_id)) with check (public.is_member(restaurant_id));

-- bookings: anyone may create one for a published restaurant, only staff may read or change
create policy "anyone books a table" on public.bookings
  for insert with check (public.is_published(restaurant_id) and status = 'new');
create policy "members read bookings" on public.bookings
  for select using (public.is_member(restaurant_id));
create policy "members update bookings" on public.bookings
  for update using (public.is_member(restaurant_id)) with check (public.is_member(restaurant_id));
create policy "members delete bookings" on public.bookings
  for delete using (public.is_member(restaurant_id));

-- storage: public read of the photos bucket, staff write inside their own folder
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy "public reads photo files" on storage.objects
  for select using (bucket_id = 'photos');
create policy "staff upload into their folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));
create policy "staff update their files" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));
create policy "staff delete their files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));
