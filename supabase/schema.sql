-- Homestay Booking Supabase schema
-- Import this file in Supabase SQL Editor.

create extension if not exists pgcrypto;

do $$
begin
  create type user_role as enum ('guest', 'host', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type room_status as enum ('draft', 'published', 'maintenance');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type payment_status as enum ('unpaid', 'paid', 'refunded');
exception
  when duplicate_object then null;
end $$;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  phone text,
  role user_role not null default 'guest',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  location jsonb not null default '{}'::jsonb,
  images text[] not null default '{}',
  amenities text[] not null default '{}',
  max_guests integer not null default 2 check (max_guests > 0),
  bedrooms integer not null default 1 check (bedrooms >= 0),
  beds integer not null default 1 check (beds >= 0),
  baths numeric(4, 1) not null default 1 check (baths >= 0),
  price_per_night numeric(12, 2) not null check (price_per_night >= 0),
  status room_status not null default 'published',
  blocked_dates jsonb not null default '[]'::jsonb,
  host_id uuid not null references app_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  guest_id uuid not null references app_users(id) on delete cascade,
  host_id uuid not null references app_users(id) on delete cascade,
  check_in date not null,
  check_out date not null,
  guests integer not null default 1 check (guests > 0),
  total_price numeric(12, 2) not null check (total_price >= 0),
  status booking_status not null default 'pending',
  payment_status payment_status not null default 'unpaid',
  guest_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_valid_dates check (check_out > check_in)
);

create index if not exists idx_rooms_status on rooms(status);
create index if not exists idx_rooms_host_id on rooms(host_id);
create index if not exists idx_rooms_location_city on rooms ((location->>'city'));
create index if not exists idx_bookings_room_dates on bookings(room_id, check_in, check_out);
create index if not exists idx_bookings_guest_id on bookings(guest_id);
create index if not exists idx_bookings_host_id on bookings(host_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_app_users_updated_at on app_users;
create trigger set_app_users_updated_at
before update on app_users
for each row execute function set_updated_at();

drop trigger if exists set_rooms_updated_at on rooms;
create trigger set_rooms_updated_at
before update on rooms
for each row execute function set_updated_at();

drop trigger if exists set_bookings_updated_at on bookings;
create trigger set_bookings_updated_at
before update on bookings
for each row execute function set_updated_at();

alter table app_users enable row level security;
alter table rooms enable row level security;
alter table bookings enable row level security;

-- Backend connects through the PostgreSQL pooler with DATABASE_URL.
-- These public read policies are useful if you later call Supabase directly from the frontend.
drop policy if exists "Public can read published rooms" on rooms;
create policy "Public can read published rooms"
on rooms for select
using (status = 'published');

drop policy if exists "Public cannot read app users" on app_users;
create policy "Public cannot read app users"
on app_users for select
using (false);

drop policy if exists "Public cannot read bookings" on bookings;
create policy "Public cannot read bookings"
on bookings for select
using (false);
