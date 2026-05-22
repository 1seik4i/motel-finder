require('dotenv').config();

const bcrypt = require('bcryptjs');
const { connectDB, pool, query } = require('./config/db');

const seed = async () => {
  await connectDB();

  await query('delete from bookings');
  await query('delete from rooms');
  await query('delete from app_users');

  const password = await bcrypt.hash('Password123!', 12);
  const adminPassword = await bcrypt.hash('Admin123!', 12);

  const usersResult = await query(
    `insert into app_users (name, email, password_hash, phone, role)
     values
      ($1, $2, $3, $4, 'admin'),
      ($5, $6, $7, $8, 'host'),
      ($9, $10, $11, $12, 'guest')
     returning *`,
    [
      'Sanctuary Admin',
      'admin@sanctuary.test',
      adminPassword,
      '+84 900 000 001',
      'Minh Host',
      'host@sanctuary.test',
      password,
      '+84 900 000 002',
      'Guest User',
      'guest@sanctuary.test',
      password,
      '+84 900 000 003'
    ]
  );

  const host = usersResult.rows.find((user) => user.role === 'host');
  const guest = usersResult.rows.find((user) => user.role === 'guest');

  const roomsResult = await query(
    `insert into rooms (
      title, description, price_per_night, host_id, location, images, amenities,
      max_guests, bedrooms, beds, baths, blocked_dates
    )
    values
      ($1, $2, $3, $4, $5, $6, $7, 4, 2, 3, 2, $8),
      ($9, $10, $11, $12, $13, $14, $15, 3, 2, 2, 2, '[]'::jsonb)
    returning *`,
    [
      'Emerald Forest Retreat',
      'A quiet glasshouse retreat surrounded by pine forest and mountain air.',
      240,
      host.id,
      JSON.stringify({ city: 'Da Lat', country: 'Vietnam', address: 'Lam Dong Province' }),
      ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'],
      ['Wifi', 'Kitchen', 'Fireplace', 'Mountain view'],
      JSON.stringify([{ date: '2026-06-18', reason: 'Maintenance' }]),
      'Azure Bay Villa',
      'Ocean-facing villa with a pool, bright living spaces and private terrace.',
      185,
      host.id,
      JSON.stringify({ city: 'Nha Trang', country: 'Vietnam', address: 'Tran Phu Beach' }),
      ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'],
      ['Wifi', 'Pool', 'Sea view', 'Breakfast']
    ]
  );

  await query(
    `insert into bookings (
      room_id, guest_id, host_id, check_in, check_out, guests,
      total_price, status, payment_status, guest_note
    )
    values ($1, $2, $3, '2026-06-12', '2026-06-16', 2, 960, 'confirmed', 'paid', $4)`,
    [roomsResult.rows[0].id, guest.id, host.id, 'Late check-in around 8 PM.']
  );

  console.log('Seed completed');
  console.log('Admin: admin@sanctuary.test / Admin123!');
  console.log('Host: host@sanctuary.test / Password123!');
  console.log('Guest: guest@sanctuary.test / Password123!');

  await pool.end();
};

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await pool.end();
  process.exit(1);
});
