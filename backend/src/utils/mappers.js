const toUser = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    _id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const toRoom = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    _id: row.id,
    title: row.title,
    description: row.description,
    location: row.location || {},
    images: row.images || [],
    amenities: row.amenities || [],
    maxGuests: Number(row.max_guests),
    bedrooms: Number(row.bedrooms),
    beds: Number(row.beds),
    baths: Number(row.baths),
    pricePerNight: Number(row.price_per_night),
    status: row.status,
    blockedDates: row.blocked_dates || [],
    hostId: row.host ? toUser(row.host) : row.host_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const toBooking = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    _id: row.id,
    roomId: row.room ? toRoom(row.room) : row.room_id,
    guestId: row.guest ? toUser(row.guest) : row.guest_id,
    hostId: row.host ? toUser(row.host) : row.host_id,
    checkIn: row.check_in,
    checkOut: row.check_out,
    guests: Number(row.guests),
    totalPrice: Number(row.total_price),
    status: row.status,
    paymentStatus: row.payment_status,
    guestNote: row.guest_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const toJsonb = (value) => {
  if (value === undefined) return undefined;
  return typeof value === 'string' ? value : JSON.stringify(value);
};

const toRoomPayload = (payload) => ({
  title: payload.title,
  description: payload.description,
  location: toJsonb(payload.location),
  images: payload.images,
  amenities: payload.amenities,
  max_guests: payload.maxGuests,
  bedrooms: payload.bedrooms,
  beds: payload.beds,
  baths: payload.baths,
  price_per_night: payload.pricePerNight,
  status: payload.status,
  blocked_dates: toJsonb(payload.blockedDates),
  host_id: payload.hostId
});

const cleanPayload = (payload) => {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
};

const buildUpdate = (payload, startIndex = 1) => {
  const entries = Object.entries(cleanPayload(payload));
  const assignments = entries.map(([key], index) => `${key} = $${startIndex + index}`);
  const values = entries.map(([, value]) => value);

  return { assignments, values };
};

module.exports = {
  buildUpdate,
  cleanPayload,
  toBooking,
  toRoom,
  toRoomPayload,
  toUser
};
