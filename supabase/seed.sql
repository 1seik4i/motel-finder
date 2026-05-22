-- Optional demo data for Supabase SQL Editor.
-- Passwords are bcrypt hashes for:
-- admin@sanctuary.test / Admin123!
-- host@sanctuary.test, guest@sanctuary.test / Password123!

insert into app_users (id, name, email, password_hash, phone, role)
values
  ('11111111-1111-1111-1111-111111111111', 'Sanctuary Admin', 'admin@sanctuary.test', '$2a$12$IUgpK2slEPudCe6upJE2d.3XxtLAYn2OpEpJMrYUfFFQkjKv2A5X.', '+84 900 000 001', 'admin'),
  ('22222222-2222-2222-2222-222222222222', 'Minh Host', 'host@sanctuary.test', '$2a$12$9jQvLjpi.PW4unTsHTtxeuAaMFQWsZMefMZcBwNXa5sL3rHHY0gy6', '+84 900 000 002', 'host'),
  ('33333333-3333-3333-3333-333333333333', 'Guest User', 'guest@sanctuary.test', '$2a$12$9jQvLjpi.PW4unTsHTtxeuAaMFQWsZMefMZcBwNXa5sL3rHHY0gy6', '+84 900 000 003', 'guest')
on conflict (email) do update set
  name = excluded.name,
  password_hash = excluded.password_hash,
  phone = excluded.phone,
  role = excluded.role,
  updated_at = now();

insert into rooms (
  id,
  title,
  description,
  price_per_night,
  host_id,
  location,
  images,
  amenities,
  max_guests,
  bedrooms,
  beds,
  baths,
  blocked_dates
)
values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Emerald Forest Retreat',
    'A quiet glasshouse retreat surrounded by pine forest and mountain air.',
    240,
    '22222222-2222-2222-2222-222222222222',
    '{"city":"Da Lat","country":"Vietnam","address":"Lam Dong Province"}',
    array['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'],
    array['Wifi','Kitchen','Fireplace','Mountain view'],
    4,
    2,
    3,
    2,
    '[{"date":"2026-06-18","reason":"Maintenance"}]'
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Azure Bay Villa',
    'Ocean-facing villa with a pool, bright living spaces and private terrace.',
    185,
    '22222222-2222-2222-2222-222222222222',
    '{"city":"Nha Trang","country":"Vietnam","address":"Tran Phu Beach"}',
    array['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'],
    array['Wifi','Pool','Sea view','Breakfast'],
    3,
    2,
    2,
    2,
    '[]'
  )
on conflict (id) do nothing;

insert into bookings (
  room_id,
  guest_id,
  host_id,
  check_in,
  check_out,
  guests,
  total_price,
  status,
  payment_status,
  guest_note
)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '33333333-3333-3333-3333-333333333333',
  '22222222-2222-2222-2222-222222222222',
  '2026-06-12',
  '2026-06-16',
  2,
  960,
  'confirmed',
  'paid',
  'Late check-in around 8 PM.'
);
