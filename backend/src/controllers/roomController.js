const { query } = require('../config/db');
const { buildUpdate, cleanPayload, toRoom, toRoomPayload } = require('../utils/mappers');

const roomSelect = `
  select
    r.*,
    json_build_object(
      'id', u.id,
      'name', u.name,
      'email', u.email,
      'phone', u.phone,
      'role', u.role,
      'created_at', u.created_at,
      'updated_at', u.updated_at
    ) as host
  from rooms r
  join app_users u on u.id = r.host_id
`;

exports.getRooms = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice, guests } = req.query;
    const where = ['r.status = $1'];
    const params = ['published'];

    if (city) {
      params.push(`%${city}%`);
      where.push(`r.location->>'city' ilike $${params.length}`);
    }

    if (guests) {
      params.push(Number(guests));
      where.push(`r.max_guests >= $${params.length}`);
    }

    if (minPrice) {
      params.push(Number(minPrice));
      where.push(`r.price_per_night >= $${params.length}`);
    }

    if (maxPrice) {
      params.push(Number(maxPrice));
      where.push(`r.price_per_night <= $${params.length}`);
    }

    const result = await query(
      `${roomSelect}
       where ${where.join(' and ')}
       order by r.created_at desc`,
      params
    );

    const rooms = result.rows.map(toRoom);
    res.json({ count: rooms.length, rooms });
  } catch (error) {
    next(error);
  }
};

exports.getRoomById = async (req, res, next) => {
  try {
    const result = await query(
      `${roomSelect}
       where r.id = $1
       limit 1`,
      [req.params.id]
    );

    const room = result.rows[0];
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ room: toRoom(room) });
  } catch (error) {
    next(error);
  }
};

exports.createRoom = async (req, res, next) => {
  try {
    const payload = cleanPayload(toRoomPayload({
      ...req.body,
      hostId: req.user.id
    }));

    const result = await query(
      `insert into rooms (
        title, description, location, images, amenities, max_guests,
        bedrooms, beds, baths, price_per_night, status, blocked_dates, host_id
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      returning *`,
      [
        payload.title,
        payload.description,
        payload.location || '{}',
        payload.images || [],
        payload.amenities || [],
        payload.max_guests || 2,
        payload.bedrooms || 1,
        payload.beds || 1,
        payload.baths || 1,
        payload.price_per_night,
        payload.status || 'published',
        payload.blocked_dates || '[]',
        payload.host_id
      ]
    );

    res.status(201).json({ message: 'Room created', room: toRoom(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
    const lookup = await query('select id, host_id from rooms where id = $1 limit 1', [req.params.id]);
    const room = lookup.rows[0];

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isOwner = room.host_id === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only update your own rooms' });
    }

    const payload = cleanPayload(toRoomPayload(req.body));
    const { assignments, values } = buildUpdate(payload);

    if (!assignments.length) {
      return res.status(400).json({ message: 'No room fields to update' });
    }

    values.push(req.params.id);
    const result = await query(
      `update rooms
       set ${assignments.join(', ')}
       where id = $${values.length}
       returning *`,
      values
    );

    res.json({ message: 'Room updated', room: toRoom(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    const lookup = await query('select id, host_id from rooms where id = $1 limit 1', [req.params.id]);
    const room = lookup.rows[0];

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isOwner = room.host_id === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own rooms' });
    }

    await query('delete from rooms where id = $1', [req.params.id]);
    res.json({ message: 'Room deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getMyRooms = async (req, res, next) => {
  try {
    const result = await query(
      `${roomSelect}
       where r.host_id = $1
       order by r.created_at desc`,
      [req.user.id]
    );

    const rooms = result.rows.map(toRoom);
    res.json({ count: rooms.length, rooms });
  } catch (error) {
    next(error);
  }
};

exports.getHostBookings = async (req, res, next) => {
  try {
    const result = await query(
      `select
        b.*,
        row_to_json(r.*) as room,
        json_build_object(
          'id', guest.id,
          'name', guest.name,
          'email', guest.email,
          'phone', guest.phone,
          'role', guest.role
        ) as guest
       from bookings b
       join rooms r on r.id = b.room_id
       join app_users guest on guest.id = b.guest_id
       where b.host_id = $1
       order by b.created_at desc`,
      [req.user.id]
    );

    const bookings = result.rows.map((booking) => ({
      _id: booking.id,
      id: booking.id,
      roomId: booking.room_id,
      guestId: booking.guest_id,
      hostId: booking.host_id,
      checkIn: booking.check_in,
      checkOut: booking.check_out,
      guests: booking.guests,
      totalPrice: Number(booking.total_price),
      status: booking.status,
      paymentStatus: booking.payment_status,
      guestNote: booking.guest_note,
      room: booking.room,
      guest: booking.guest
    }));

    res.json({ count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};
