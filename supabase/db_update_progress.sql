-- db_update_progress.sql
-- Purpose: cập nhật database sẵn có theo tiến trình hiện tại của dự án
-- Safe to run multiple times (idempotent where possible)

begin;

-- 1) Đồng bộ tài khoản demo + password hash chuẩn
insert into app_users (id, name, email, password_hash, phone, role)
values
  ('11111111-1111-1111-1111-111111111111', 'Sanctuary Admin', 'admin@sanctuary.test', '$2a$12$IUgpK2slEPudCe6upJE2d.3XxtLAYn2OpEpJMrYUfFFQkjKv2A5X.', '+84 900 000 001', 'admin'),
  ('22222222-2222-2222-2222-222222222222', 'Minh Host', 'host@sanctuary.test', '$2a$12$9jQvLjpi.PW4unTsHTtxeuAaMFQWsZMefMZcBwNXa5sL3rHHY0gy6', '+84 900 000 002', 'host'),
  ('33333333-3333-3333-3333-333333333333', 'Guest User', 'guest@sanctuary.test', '$2a$12$9jQvLjpi.PW4unTsHTtxeuAaMFQWsZMefMZcBwNXa5sL3rHHY0gy6', '+84 900 000 003', 'guest')
on conflict (email) do update set
  id = excluded.id,
  name = excluded.name,
  password_hash = excluded.password_hash,
  phone = excluded.phone,
  role = excluded.role,
  updated_at = now();

-- 2) Đồng bộ room demo (published để checkout test được)
insert into rooms (
  id, title, description, price_per_night, host_id, location, images,
  amenities, max_guests, bedrooms, beds, baths, status, blocked_dates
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
    2,
    1,
    'published',
    '[]'::jsonb
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Ocean Breeze Villa',
    'Spacious coastal villa with private pool and sunset balcony.',
    320,
    '22222222-2222-2222-2222-222222222222',
    '{"city":"Nha Trang","country":"Vietnam","address":"Khanh Hoa Province"}',
    array['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=900&q=80'],
    array['Wifi','Pool','Kitchen','Beachfront'],
    6,
    3,
    3,
    2,
    'published',
    '[]'::jsonb
  )
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  price_per_night = excluded.price_per_night,
  host_id = excluded.host_id,
  location = excluded.location,
  images = excluded.images,
  amenities = excluded.amenities,
  max_guests = excluded.max_guests,
  bedrooms = excluded.bedrooms,
  beds = excluded.beds,
  baths = excluded.baths,
  status = excluded.status,
  blocked_dates = excluded.blocked_dates,
  updated_at = now();

-- 3) Đảm bảo có booking mẫu cho host/admin dashboard
insert into bookings (
  id, room_id, guest_id, host_id, check_in, check_out,
  guests, total_price, status, payment_status, guest_note
)
values
  (
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '33333333-3333-3333-3333-333333333333',
    '22222222-2222-2222-2222-222222222222',
    current_date + interval '5 day',
    current_date + interval '9 day',
    2,
    960,
    'pending',
    'unpaid',
    'Please prepare late check-in around 9pm.'
  )
on conflict (id) do update set
  room_id = excluded.room_id,
  guest_id = excluded.guest_id,
  host_id = excluded.host_id,
  check_in = excluded.check_in,
  check_out = excluded.check_out,
  guests = excluded.guests,
  total_price = excluded.total_price,
  status = excluded.status,
  payment_status = excluded.payment_status,
  guest_note = excluded.guest_note,
  updated_at = now();

commit;

-- Login sau khi chạy file này:
-- admin@sanctuary.test / Admin123!
-- host@sanctuary.test / Password123!
-- guest@sanctuary.test / Password123!
