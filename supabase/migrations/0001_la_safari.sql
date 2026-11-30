-- La Safari Hotel: full schema, security and seed data.
-- Run once in a fresh Supabase project (SQL editor → paste → Run). Safe to re-run.

create extension if not exists btree_gist;

-- ───────────────────────── Profiles ─────────────────────────
-- One row per signed-up guest, created automatically from Supabase Auth.
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, full_name, phone)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone')
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- true when the person making the request is an admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

-- ───────────────────────── Rooms and packages ─────────────────────────
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(12, 2) not null check (price >= 0), -- KES per night
  capacity int not null default 2 check (capacity > 0),
  amenities jsonb not null default '[]'::jsonb,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price_addon numeric(12, 2) not null default 0 check (price_addon >= 0), -- KES per night
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Bookings ─────────────────────────
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete restrict,
  package_id uuid references public.packages (id) on delete set null,
  guest_name text not null,
  guest_email text not null,
  guest_phone text,
  check_in_date date not null,
  check_out_date date not null,
  adults int not null default 1 check (adults >= 1),
  children int not null default 0 check (children >= 0),
  nights int generated always as (check_out_date - check_in_date) stored,
  total_price numeric(12, 2) not null check (total_price >= 0),
  special_requests text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_method text check (payment_method in ('mpesa', 'card')),
  payment_id text,
  paid_at timestamptz,
  hold_expires_at timestamptz not null default (now() + interval '30 minutes'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stay_has_nights check (check_out_date > check_in_date),
  -- The database itself refuses two live bookings of one room on overlapping nights.
  -- [check-in, check-out) so one guest can leave the morning the next arrives.
  constraint no_double_booking exclude using gist (
    room_id with =,
    daterange(check_in_date, check_out_date, '[)') with &&
  ) where (status in ('pending', 'confirmed'))
);

create index if not exists bookings_user_idx on public.bookings (user_id, created_at desc);
create index if not exists bookings_room_dates_idx on public.bookings (room_id, check_in_date);

-- Unpaid holds older than their 30 minutes are released.
create or replace function public.release_expired_holds()
returns void language sql security definer set search_path = public as $$
  update public.bookings
     set status = 'cancelled', updated_at = now()
   where status = 'pending' and payment_status = 'unpaid' and hold_expires_at < now();
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists bookings_touch on public.bookings;
create trigger bookings_touch before update on public.bookings for each row execute function public.touch_updated_at();
drop trigger if exists packages_touch on public.packages;
create trigger packages_touch before update on public.packages for each row execute function public.touch_updated_at();

-- Public view of which nights are taken: dates only, never guest details.
create or replace view public.room_busy_dates with (security_invoker = false) as
  select room_id, check_in_date, check_out_date
    from public.bookings
   where status = 'confirmed'
      or (status = 'pending' and hold_expires_at > now());
grant select on public.room_busy_dates to anon, authenticated;

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.users enable row level security;
alter table public.rooms enable row level security;
alter table public.packages enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "read own profile or admin" on public.users;
create policy "read own profile or admin" on public.users for select using (id = auth.uid() or public.is_admin());
-- (profile and role changes go through server actions with the service key)

drop policy if exists "rooms are public" on public.rooms;
create policy "rooms are public" on public.rooms for select using (true);
drop policy if exists "admins manage rooms" on public.rooms;
create policy "admins manage rooms" on public.rooms for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "packages are public" on public.packages;
create policy "packages are public" on public.packages for select using (true);
drop policy if exists "admins manage packages" on public.packages;
create policy "admins manage packages" on public.packages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "guests read own bookings" on public.bookings;
create policy "guests read own bookings" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admins update bookings" on public.bookings;
create policy "admins update bookings" on public.bookings for update using (public.is_admin()) with check (public.is_admin());
-- Creating and paying for bookings happens only on the server (prices and availability are checked there).

-- ───────────────────────── Room photos ─────────────────────────
insert into storage.buckets (id, name, public) values ('rooms', 'rooms', true) on conflict (id) do nothing;
drop policy if exists "room photos are public" on storage.objects;
create policy "room photos are public" on storage.objects for select using (bucket_id = 'rooms');
drop policy if exists "admins upload room photos" on storage.objects;
create policy "admins upload room photos" on storage.objects for insert with check (bucket_id = 'rooms' and public.is_admin());
drop policy if exists "admins change room photos" on storage.objects;
create policy "admins change room photos" on storage.objects for update using (bucket_id = 'rooms' and public.is_admin());
drop policy if exists "admins delete room photos" on storage.objects;
create policy "admins delete room photos" on storage.objects for delete using (bucket_id = 'rooms' and public.is_admin());

-- ───────────────────────── Starter data (edit in the admin dashboard) ─────────────────────────
insert into public.rooms (name, description, price, capacity, amenities, image_url)
select * from (values
  ('Garden Deluxe', 'Calm and bright, opening onto the gardens. A king bed, soft linen and a rain shower.', 14500, 2, '["King bed","Garden view","Rain shower","Wi-Fi","Air conditioning"]'::jsonb, '/images/room-1.jpg'),
  ('Ocean Breeze Room', 'High ceilings and shutters that let the sea air in. Made for long sleeps.', 18500, 2, '["Queen bed","Sea breeze","Balcony","Wi-Fi","Mini bar"]'::jsonb, '/images/room-2.jpg'),
  ('Swahili Suite', 'Carved wood, a lounge corner and a deep bath. Old-coast style with every comfort.', 26000, 3, '["King bed","Lounge","Soaking tub","Wi-Fi","Room service"]'::jsonb, '/images/room-3.jpg'),
  ('Family Retreat', 'Two bedrooms around a shared living space, so everyone has room to unwind.', 32000, 5, '["Two bedrooms","Living room","Kids welcome","Wi-Fi","Air conditioning"]'::jsonb, '/images/room-4.jpg'),
  ('Pool Terrace Room', 'Step straight from your terrace to the water. Sun all afternoon.', 21000, 2, '["Pool access","Private terrace","Queen bed","Wi-Fi","Mini bar"]'::jsonb, '/images/room-5.jpg'),
  ('Villa Penthouse', 'The top floor, the widest views and a private terrace for sundowners.', 45000, 4, '["Panoramic views","Private terrace","King bed","Butler service","Wi-Fi"]'::jsonb, '/images/room-6.jpg')
) as v(name, description, price, capacity, amenities, image_url)
where not exists (select 1 from public.rooms);

insert into public.packages (name, description, price_addon)
select * from (values
  ('Room only', 'Just the room. Eat wherever the day takes you.', 0),
  ('Bed & breakfast', 'A full coastal breakfast every morning.', 2500),
  ('Half board', 'Breakfast and a three-course dinner each day.', 6000),
  ('Full board', 'Breakfast, lunch and dinner, all taken care of.', 9500)
) as v(name, description, price_addon)
where not exists (select 1 from public.packages);

-- To make yourself admin after signing up on the site, run:
--   update public.users set role = 'admin' where email = 'you@example.com';
