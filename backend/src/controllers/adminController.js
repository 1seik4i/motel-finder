const { query } = require('../config/db');
const { buildUpdate, cleanPayload, toBooking, toRoom, toRoomPayload, toUser } = require('../utils/mappers');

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

const bookingSelect = `
  select
    b.*,
    row_to_json(r.*) as room,
    json_build_object(
      'id', guest.id,
      'name', guest.name,
      'email', guest.email,
      'phone', guest.phone,
      'role', guest.role,
      'created_at', guest.created_at,
      'updated_at', guest.updated_at
    ) as guest,
    json_build_object(
      'id', host.id,
      'name', host.name,
      'email', host.email,
      'phone', host.phone,
      'role', host.role,
      'created_at', host.created_at,
      'updated_at', host.updated_at
    ) as host
  from bookings b
  join rooms r on r.id = b.room_id
  join app_users guest on guest.id = b.guest_id
  join app_users host on host.id = b.host_id
`;

exports.getStats = async (req, res, next) => {
  try {
    const result = await query(`
      select
        (select count(*)::int from app_users) as users,
        (select count(*)::int from rooms) as rooms,
        (select count(*)::int from bookings) as bookings,
        coalesce((
          select sum(total_price)
          from bookings
          where status in ('confirmed', 'completed')
        ), 0)::numeric as revenue
    `);

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const result = await query(
      `select id, name, email, phone, role, created_at, updated_at
       from app_users
       order by created_at desc`
    );

    const users = result.rows.map(toUser);
    res.json({ count: users.length, users });
  } catch (error) {
    next(error);
  }
};

exports.getRooms = async (req, res, next) => {
  try {
    const result = await query(`${roomSelect} order by r.created_at desc`);
    const rooms = result.rows.map(toRoom);
    res.json({ count: rooms.length, rooms });
  } catch (error) {
    next(error);
  }
};

exports.createRoom = async (req, res, next) => {
  try {
    const payload = cleanPayload(toRoomPayload({
      ...req.body,
      hostId: req.body.hostId || req.user.id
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

    res.status(201).json({ message: 'Room created by admin', room: toRoom(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.updateRoom = async (req, res, next) => {
  try {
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

    if (!result.rowCount) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ message: 'Room updated', room: toRoom(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.deleteRoom = async (req, res, next) => {
  try {
    const result = await query('delete from rooms where id = $1 returning id', [req.params.id]);

    if (!result.rowCount) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ message: 'Room and related bookings deleted' });
  } catch (error) {
    next(error);
  }
};

exports.updateRoomSchedule = async (req, res, next) => {
  try {
    const { blockedDates = [] } = req.body;
    const result = await query(
      `update rooms
       set blocked_dates = $1
       where id = $2
       returning *`,
      [JSON.stringify(blockedDates), req.params.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json({ message: 'Room schedule updated', room: toRoom(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.getBookings = async (req, res, next) => {
  try {
    const result = await query(`${bookingSelect} order by b.created_at desc`);
    const bookings = result.rows.map(toBooking);
    res.json({ count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

exports.updateBooking = async (req, res, next) => {
  try {
    const payload = cleanPayload({
      status: req.body.status,
      payment_status: req.body.paymentStatus,
      guest_note: req.body.guestNote
    });
    const { assignments, values } = buildUpdate(payload);

    if (!assignments.length) {
      return res.status(400).json({ message: 'No booking fields to update' });
    }

    values.push(req.params.id);
    const result = await query(
      `update bookings
       set ${assignments.join(', ')}
       where id = $${values.length}
       returning *`,
      values
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ message: 'Booking updated', booking: toBooking(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Prevent deleting yourself
    if (userId === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const result = await query(
      'delete from app_users where id = $1 returning id, name, email',
      [userId]
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully', user: toUser(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.updateUserPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const userId = req.params.id;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(newPassword, 12);

    const result = await query(
      'update app_users set password_hash = $1 where id = $2 returning id, name, email, role',
      [passwordHash, userId]
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User password updated successfully', user: toUser(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};
