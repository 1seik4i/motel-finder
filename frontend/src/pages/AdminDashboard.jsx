import React from 'react';
import {
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Hotel,
  KeyRound,
  Save,
  Trash2,
  Users,
  Wallet
} from 'lucide-react';
import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient.js';

const emptyRoom = {
  title: '',
  description: '',
  pricePerNight: 120,
  status: 'published',
  maxGuests: 2,
  bedrooms: 1,
  beds: 1,
  baths: 1,
  location: { city: '', country: 'Vietnam', address: '' },
  amenities: 'Wifi, Kitchen',
  images: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
};

const normalizeRoomPayload = (form) => ({
  ...form,
  pricePerNight: Number(form.pricePerNight),
  maxGuests: Number(form.maxGuests),
  bedrooms: Number(form.bedrooms),
  beds: Number(form.beds),
  baths: Number(form.baths),
  amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean),
  images: form.images.split(',').map((item) => item.trim()).filter(Boolean)
});

function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, rooms: 0, bookings: 0, revenue: 0 });
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [passwordForm, setPasswordForm] = useState({ userId: '', newPassword: '' });
  const [notice, setNotice] = useState('');

  const loadAdminData = async () => {
    try {
      const [statsResponse, roomsResponse, bookingsResponse, usersResponse] = await Promise.all([
        axiosClient.get('/admin/stats'),
        axiosClient.get('/admin/rooms'),
        axiosClient.get('/admin/bookings'),
        axiosClient.get('/admin/users')
      ]);

      setStats(statsResponse.data);
      setRooms(roomsResponse.data.rooms || []);
      setBookings(bookingsResponse.data.bookings || []);
      setUsers(usersResponse.data.users || []);
      setNotice('Admin data loaded from SQL/Supabase API.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không tải được admin dashboard. Hãy đăng nhập admin@sanctuary.test / Admin123!');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const saveRoom = async (event) => {
    event.preventDefault();
    setNotice('');

    try {
      const { data } = await axiosClient.post('/admin/rooms', normalizeRoomPayload(roomForm));
      setRooms([data.room, ...rooms]);
      setRoomForm(emptyRoom);
      setNotice('Đã tạo phòng mới.');
      await loadAdminData();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không tạo được phòng.');
    }
  };

  const updateRoomStatus = async (room, status) => {
    try {
      const { data } = await axiosClient.patch(`/admin/rooms/${room._id}`, { status });
      setRooms(rooms.map((item) => (item._id === room._id ? data.room : item)));
      setNotice(`Đã đổi trạng thái phòng sang ${status}.`);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không cập nhật được phòng.');
    }
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm('Xóa phòng này và booking liên quan?')) return;
    try {
      await axiosClient.delete(`/admin/rooms/${roomId}`);
      setRooms(rooms.filter((room) => room._id !== roomId));
      setNotice('Đã xóa phòng.');
      await loadAdminData();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không xóa được phòng.');
    }
  };

  const updateBookingStatus = async (booking, status, paymentStatus = booking.paymentStatus) => {
    try {
      const { data } = await axiosClient.patch(`/admin/bookings/${booking._id}`, { status, paymentStatus });
      setBookings(bookings.map((item) => (item._id === booking._id ? { ...item, ...data.booking } : item)));
      setNotice(`Đã cập nhật booking: ${status}.`);
      await loadAdminData();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không cập nhật được booking.');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Xóa user này? Phòng/booking liên quan có thể bị xóa theo.')) return;
    try {
      await axiosClient.delete(`/admin/users/${userId}`);
      setUsers(users.filter((user) => user._id !== userId));
      setNotice('Đã xóa user.');
      await loadAdminData();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không xóa được user.');
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    try {
      await axiosClient.patch(`/admin/users/${passwordForm.userId}/password`, {
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({ userId: '', newPassword: '' });
      setNotice('Đã đổi mật khẩu user.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không đổi được mật khẩu.');
    }
  };

  return (
    <section className="page-section admin-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">Admin control center</span>
          <h1>Quản trị toàn hệ thống Homestays</h1>
          <p>Quản lý guest, host, mật khẩu, phòng, booking và doanh thu.</p>
        </div>
      </div>

      {notice && <div className="admin-notice">{notice}</div>}

      <div className="metric-grid admin-metrics">
        <article><Users /><span>Users</span><strong>{stats.users}</strong></article>
        <article><Hotel /><span>Rooms</span><strong>{stats.rooms}</strong></article>
        <article><ClipboardList /><span>Bookings</span><strong>{stats.bookings}</strong></article>
        <article><Wallet /><span>Revenue</span><strong>${stats.revenue}</strong></article>
      </div>

      <div className="admin-board">
        <section className="admin-panel">
          <div className="panel-title"><BedDouble /><h2>Tạo phòng mới</h2></div>
          <form className="admin-form" onSubmit={saveRoom}>
            <label>Tên phòng<input value={roomForm.title} onChange={(e) => setRoomForm({ ...roomForm, title: e.target.value })} required /></label>
            <label>Thành phố<input value={roomForm.location.city} onChange={(e) => setRoomForm({ ...roomForm, location: { ...roomForm.location, city: e.target.value } })} required /></label>
            <label>Giá/đêm<input type="number" value={roomForm.pricePerNight} onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: e.target.value })} /></label>
            <label>Số khách<input type="number" value={roomForm.maxGuests} onChange={(e) => setRoomForm({ ...roomForm, maxGuests: e.target.value })} /></label>
            <label className="wide-field">Ảnh URL<input value={roomForm.images} onChange={(e) => setRoomForm({ ...roomForm, images: e.target.value })} /></label>
            <label className="wide-field">Mô tả<textarea value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} required /></label>
            <button type="submit"><Save size={18} />Save room</button>
          </form>
        </section>

        <section className="admin-panel">
          <div className="panel-title"><KeyRound /><h2>Đổi mật khẩu user</h2></div>
          <form className="admin-form" onSubmit={resetPassword}>
            <label className="wide-field">Chọn user
              <select value={passwordForm.userId} onChange={(e) => setPasswordForm({ ...passwordForm, userId: e.target.value })} required>
                <option value="">-- Chọn guest/host --</option>
                {users.map((user) => <option value={user._id} key={user._id}>{user.name} - {user.email} ({user.role})</option>)}
              </select>
            </label>
            <label className="wide-field">Mật khẩu mới
              <input type="password" minLength="6" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
            </label>
            <button type="submit"><KeyRound size={18} />Cập nhật mật khẩu</button>
          </form>
        </section>
      </div>

      <section className="admin-panel">
        <div className="panel-title"><Users /><h2>Quản lý Guest / Host</h2></div>
        <div className="admin-table">
          <div className="table-row table-head"><span>User</span><span>Email</span><span>Role</span><span>Phone</span><span>Actions</span></div>
          {users.map((user) => (
            <div className="table-row admin-row" key={user._id}>
              <span>{user.name}</span>
              <span>{user.email}</span>
              <span className={`status-chip status-${user.role}`}>{user.role}</span>
              <span>{user.phone || 'N/A'}</span>
              <span className="row-actions"><button type="button" onClick={() => deleteUser(user._id)}><Trash2 size={16} /></button></span>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="panel-title"><Hotel /><h2>Quản lý phòng</h2></div>
        <div className="admin-table">
          <div className="table-row table-head"><span>Room</span><span>Location</span><span>Status</span><span>Price</span><span>Actions</span></div>
          {rooms.map((room) => (
            <div className="table-row admin-row" key={room._id}>
              <span>{room.title}</span>
              <span>{room.location?.city || 'N/A'}, {room.location?.country || 'N/A'}</span>
              <span className={`status-chip status-${room.status}`}>{room.status}</span>
              <span>${room.pricePerNight}</span>
              <span className="row-actions">
                <button type="button" onClick={() => updateRoomStatus(room, room.status === 'published' ? 'maintenance' : 'published')}><Edit3 size={16} /></button>
                <button type="button" onClick={() => deleteRoom(room._id)}><Trash2 size={16} /></button>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="panel-title"><ClipboardList /><h2>Phòng đã được đặt</h2></div>
        <div className="admin-table">
          <div className="table-row table-head"><span>Guest</span><span>Room</span><span>Dates</span><span>Total</span><span>Status</span></div>
          {bookings.map((booking) => (
            <div className="table-row admin-row" key={booking._id}>
              <span>{booking.guest?.name || booking.guestId?.name || 'Guest'}<small>{booking.guest?.email || booking.guestId?.email}</small></span>
              <span>{booking.room?.title || booking.roomId?.title || 'Room'}</span>
              <span>{String(booking.checkIn).slice(0, 10)} - {String(booking.checkOut).slice(0, 10)}</span>
              <span>${booking.totalPrice}</span>
              <span className="row-actions booking-actions">
                <button type="button" onClick={() => updateBookingStatus(booking, 'confirmed', 'paid')}><CheckCircle2 size={16} />{booking.status}</button>
              </span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

export default AdminDashboard;
