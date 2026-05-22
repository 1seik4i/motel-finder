const { query } = require('../config/db');
const { toBooking } = require('../utils/mappers');

const getNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
};

const hasDateOverlap = (startA, endA, startB, endB) => {
  return new Date(startA) < new Date(endB) && new Date(endA) > new Date(startB);
};

exports.createBooking = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut, guests = 1, guestNote } = req.body;
    const roomResult = await query('select * from rooms where id = $1 limit 1', [roomId]);
    const room = roomResult.rows[0];

    if (!room || room.status !== 'published') {
      return res.status(404).json({ message: 'Room is not available' });
    }

    const nights = getNights(checkIn, checkOut);
    if (!nights) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    if (Number(guests) > room.max_guests) {
      return res.status(400).json({ message: `This room allows up to ${room.max_guests} guests` });
    }

    const overlap = await query(
      `select id
       from bookings
       where room_id = $1
         and status = any($2::booking_status[])
         and check_in < $3
         and check_out > $4
       limit 1`,
      [roomId, ['pending', 'confirmed'], checkOut, checkIn]
    );

    if (overlap.rowCount) {
      return res.status(409).json({ message: 'Room already has a booking in this date range' });
    }

    const blocked = (room.blocked_dates || []).some((item) => {
      const date = new Date(item.date);
      return date >= new Date(checkIn) && date < new Date(checkOut);
    });

    if (blocked) {
      return res.status(409).json({ message: 'Room is blocked by host/admin in this date range' });
    }

    const result = await query(
      `insert into bookings (
        room_id, guest_id, host_id, check_in, check_out, guests, guest_note, total_price
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      returning *`,
      [
        roomId,
        req.user.id,
        room.host_id,
        checkIn,
        checkOut,
        Number(guests),
        guestNote || '',
        nights * Number(room.price_per_night)
      ]
    );

    res.status(201).json({ message: 'Booking created', booking: toBooking(result.rows[0]) });
  } catch (error) {
    next(error);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const result = await query(
      `select
        b.*,
        row_to_json(r.*) as room
       from bookings b
       join rooms r on r.id = b.room_id
       where b.guest_id = $1
       order by b.created_at desc`,
      [req.user.id]
    );

    const bookings = result.rows.map(toBooking);
    res.json({ count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

exports.getBookingCalendar = async (req, res, next) => {
  try {
    const roomResult = await query('select id, blocked_dates from rooms where id = $1 limit 1', [req.params.roomId]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const bookingsResult = await query(
      `select id, check_in, check_out, status
       from bookings
       where room_id = $1
         and status = any($2::booking_status[])`,
      [req.params.roomId, ['pending', 'confirmed']]
    );

    res.json({
      roomId: req.params.roomId,
      blockedDates: room.blocked_dates || [],
      bookings: bookingsResult.rows.map((booking) => ({
        id: booking.id,
        checkIn: booking.check_in,
        checkOut: booking.check_out,
        status: booking.status
      }))
    });
  } catch (error) {
    next(error);
  }
};

exports.hasDateOverlap = hasDateOverlap;
