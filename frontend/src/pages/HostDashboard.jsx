import React from 'react';
import { BedDouble, CalendarCheck, Edit3, Home, LayoutDashboard, ListChecks, Plus, Save, Trash2, Wallet } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
  images: ''
};

const normalizeRoomPayload = (form, uploadedImages) => ({
  ...form,
  pricePerNight: Number(form.pricePerNight),
  maxGuests: Number(form.maxGuests),
  bedrooms: Number(form.bedrooms),
  beds: Number(form.beds),
  baths: Number(form.baths),
  amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean),
  images: uploadedImages.length ? uploadedImages : form.images.split(',').map((item) => item.trim()).filter(Boolean)
});

function HostDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState('overview');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [editingId, setEditingId] = useState('');
  const [notice, setNotice] = useState('');

  const bookedRoomIds = useMemo(
    () => new Set(bookings.filter((booking) => ['pending', 'confirmed'].includes(booking.status)).map((booking) => booking.roomId)),
    [bookings]
  );
  const availableRooms = rooms.filter((room) => !bookedRoomIds.has(room._id));
  const bookedRooms = rooms.filter((room) => bookedRoomIds.has(room._id));
  const revenue = bookings
    .filter((booking) => ['confirmed', 'completed'].includes(booking.status))
    .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0);

  const loadDashboard = async () => {
    try {
      const [roomsResponse, bookingsResponse] = await Promise.all([
        axiosClient.get('/rooms/me/rooms'),
        axiosClient.get('/rooms/me/bookings')
      ]);
      setRooms(roomsResponse.data.rooms || []);
      setBookings(bookingsResponse.data.bookings || []);
      setNotice('Dữ liệu host đã được tải từ SQL.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không tải được dashboard. Hãy đăng nhập host@sanctuary.test / Password123!');
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const resetRoomForm = () => {
    setRoomForm(emptyRoom);
    setUploadedImages([]);
    setPreviewIndex(0);
    setEditingId('');
    setActiveTab('add-room');
  };

  const saveRoom = async (event) => {
    event.preventDefault();
    setNotice('');
    const payload = normalizeRoomPayload(roomForm, uploadedImages);

    try {
      if (editingId) {
        const { data } = await axiosClient.patch(`/rooms/${editingId}`, payload);
        setRooms(rooms.map((room) => (room._id === editingId ? data.room : room)));
        setNotice('Đã cập nhật phòng.');
      } else {
        const { data } = await axiosClient.post('/rooms', payload);
        setRooms([data.room, ...rooms]);
        setNotice('Đã thêm phòng mới.');
      }
      setRoomForm(emptyRoom);
      setUploadedImages([]);
      setPreviewIndex(0);
      setEditingId('');
      setActiveTab('rooms');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không lưu được phòng.');
    }
  };

  const editRoom = (room) => {
    setEditingId(room._id);
    setRoomForm({
      title: room.title || '',
      description: room.description || '',
      pricePerNight: room.pricePerNight || 120,
      status: room.status || 'published',
      maxGuests: room.maxGuests || 2,
      bedrooms: room.bedrooms || 1,
      beds: room.beds || 1,
      baths: room.baths || 1,
      location: room.location || { city: '', country: 'Vietnam', address: '' },
      amenities: (room.amenities || []).join(', '),
      images: (room.images || []).join(', ')
    });
    setUploadedImages(room.images || []);
    setPreviewIndex(0);
    setActiveTab('add-room');
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa phòng này? Booking liên quan cũng có thể bị xóa.')) return;
    try {
      await axiosClient.delete(`/rooms/${roomId}`);
      setRooms(rooms.filter((room) => room._id !== roomId));
      setNotice('Đã xóa phòng.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Không xóa được phòng.');
    }
  };

  const onUploadImages = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const readers = files.map(
      (file) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      })
    );
    Promise.all(readers).then((result) => {
      const nextImages = [...uploadedImages, ...result];
      setUploadedImages(nextImages);
      setPreviewIndex(0);
      setRoomForm({ ...roomForm, images: nextImages.join(', ') });
    });
  };

  const currentPreview = uploadedImages[previewIndex] || '';

  const menu = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'add-room', label: editingId ? 'Sửa phòng' : 'Thêm phòng mới', icon: Plus },
    { id: 'rooms', label: 'Quản lý phòng', icon: Home },
    { id: 'available', label: 'Phòng còn trống', icon: BedDouble },
    { id: 'bookings', label: 'Booking của khách', icon: CalendarCheck }
  ];

  const RoomTable = ({ rows, showActions = true }) => (
    <div className="admin-table">
      <div className="table-row table-head"><span>Phòng</span><span>Trạng thái</span><span>Giá</span><span>Tình trạng</span><span>Thao tác</span></div>
      {rows.map((room) => (
        <div className="table-row admin-row" key={room._id}>
          <span>{room.title}<small>{room.location?.city} · tối đa {room.maxGuests} khách</small></span>
          <span className={`status-chip status-${room.status}`}>{room.status}</span>
          <span>${room.pricePerNight}/đêm</span>
          <span>{bookedRoomIds.has(room._id) ? 'Đã được đặt' : 'Còn trống'}</span>
          <span className="row-actions">
            {showActions ? (
              <>
                <button type="button" onClick={() => editRoom(room)}><Edit3 size={16} /></button>
                <button type="button" onClick={() => deleteRoom(room._id)}><Trash2 size={16} /></button>
              </>
            ) : '—'}
          </span>
        </div>
      ))}
      {!rows.length && <div className="empty-state">Chưa có dữ liệu phù hợp.</div>}
    </div>
  );

  return (
    <section className="page-section dashboard-page host-workspace">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">Host workspace</span>
          <h1>Welcome, {user.name || 'Host'} 👋</h1>
          <p>Chọn chức năng ở menu bên trái để quản lý phòng, lịch đặt và booking mới.</p>
        </div>
        <button onClick={resetRoomForm}>
          <Plus size={20} /> Thêm phòng
        </button>
      </div>

      {notice && <div className="admin-notice">{notice}</div>}

      <div className="host-shell">
        <aside className="host-sidebar">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={activeTab === item.id ? 'active' : ''} onClick={() => setActiveTab(item.id)}>
                <Icon size={19} /> {item.label}
              </button>
            );
          })}
        </aside>

        <main className="host-content">
          {activeTab === 'overview' && (
            <>
              <div className="metric-grid host-metrics">
                <article><Home /><span>Tổng phòng</span><strong>{rooms.length}</strong></article>
                <article><BedDouble /><span>Phòng còn trống</span><strong>{availableRooms.length}</strong></article>
                <article><CalendarCheck /><span>Phòng đã đặt</span><strong>{bookedRooms.length}</strong></article>
                <article><Wallet /><span>Doanh thu</span><strong>${revenue}</strong></article>
              </div>
              <section className="admin-panel">
                <div className="panel-title"><ListChecks /><h2>Booking mới nhất</h2></div>
                <div className="admin-table">
                  <div className="table-row table-head"><span>Khách</span><span>Phòng</span><span>Ngày</span><span>Tổng</span><span>Trạng thái</span></div>
                  {bookings.slice(0, 5).map((booking) => (
                    <div className="table-row admin-row" key={booking._id}>
                      <span>{booking.guest?.name || 'Guest'}<small>{booking.guest?.email}</small></span>
                      <span>{booking.room?.title || 'Room'}</span>
                      <span>{String(booking.checkIn).slice(0, 10)} → {String(booking.checkOut).slice(0, 10)}</span>
                      <span>${booking.totalPrice}</span>
                      <span className={`status-chip status-${booking.status}`}>{booking.status}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'add-room' && (
            <section className="admin-panel">
              <div className="panel-title"><Plus /><h2>{editingId ? 'Chỉnh sửa phòng' : 'Thêm phòng mới'}</h2></div>
              <form className="admin-form host-room-form" onSubmit={saveRoom}>
                <label>Tên phòng<input value={roomForm.title} onChange={(e) => setRoomForm({ ...roomForm, title: e.target.value })} required /></label>
                <label>Thành phố<input value={roomForm.location.city} onChange={(e) => setRoomForm({ ...roomForm, location: { ...roomForm.location, city: e.target.value } })} required /></label>
                <label>Địa chỉ<input value={roomForm.location.address} onChange={(e) => setRoomForm({ ...roomForm, location: { ...roomForm.location, address: e.target.value } })} /></label>
                <label>Giá/đêm<input type="number" min="1" value={roomForm.pricePerNight} onChange={(e) => setRoomForm({ ...roomForm, pricePerNight: e.target.value })} required /></label>
                <label>Số khách<input type="number" min="1" value={roomForm.maxGuests} onChange={(e) => setRoomForm({ ...roomForm, maxGuests: e.target.value })} /></label>
                <label>Phòng ngủ<input type="number" min="1" value={roomForm.bedrooms} onChange={(e) => setRoomForm({ ...roomForm, bedrooms: e.target.value })} /></label>
                <label>Giường<input type="number" min="1" value={roomForm.beds} onChange={(e) => setRoomForm({ ...roomForm, beds: e.target.value })} /></label>
                <label>Phòng tắm<input type="number" min="1" value={roomForm.baths} onChange={(e) => setRoomForm({ ...roomForm, baths: e.target.value })} /></label>
                <label>Trạng thái<select value={roomForm.status} onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}><option value="published">published</option><option value="draft">draft</option><option value="maintenance">maintenance</option></select></label>
                <label className="wide-field">Tiện ích<input value={roomForm.amenities} onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })} placeholder="Wifi, Kitchen, Pool" /></label>
                <label className="wide-field">Upload ảnh từ PC (ảnh đầu là ảnh chính)
                  <input type="file" accept="image/*" multiple onChange={onUploadImages} />
                </label>
                {!!uploadedImages.length && (
                  <div className="image-uploader-preview wide-field">
                    <img src={currentPreview} alt="Room preview" />
                    <div className="image-preview-actions">
                      <button type="button" onClick={() => setPreviewIndex((previewIndex - 1 + uploadedImages.length) % uploadedImages.length)}>Previous</button>
                      <span>{previewIndex + 1}/{uploadedImages.length} · {previewIndex === 0 ? 'Ảnh chính' : 'Ảnh phụ'}</span>
                      <button type="button" onClick={() => setPreviewIndex((previewIndex + 1) % uploadedImages.length)}>Next</button>
                    </div>
                  </div>
                )}
                <label className="wide-field">Ảnh URL (fallback)<input value={roomForm.images} onChange={(e) => setRoomForm({ ...roomForm, images: e.target.value })} /></label>
                <label className="wide-field">Mô tả<textarea value={roomForm.description} onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })} required /></label>
                <button type="submit"><Save size={18} />{editingId ? 'Cập nhật phòng' : 'Lưu phòng mới'}</button>
              </form>
            </section>
          )}

          {activeTab === 'rooms' && (
            <section className="admin-panel">
              <div className="panel-title"><Home /><h2>Quản lý phòng</h2></div>
              <RoomTable rows={rooms} />
            </section>
          )}

          {activeTab === 'available' && (
            <section className="admin-panel">
              <div className="panel-title"><BedDouble /><h2>Danh sách phòng còn trống</h2></div>
              <RoomTable rows={availableRooms} showActions={false} />
            </section>
          )}

          {activeTab === 'bookings' && (
            <section className="admin-panel">
              <div className="panel-title"><CalendarCheck /><h2>Thông báo booking từ khách</h2></div>
              <div className="admin-table">
                <div className="table-row table-head"><span>Khách</span><span>Phòng</span><span>Ngày</span><span>Tổng</span><span>Trạng thái</span></div>
                {bookings.map((booking) => (
                  <div className="table-row admin-row" key={booking._id}>
                    <span>{booking.guest?.name || 'Guest'}<small>{booking.guest?.email}</small></span>
                    <span>{booking.room?.title || 'Room'}</span>
                    <span>{String(booking.checkIn).slice(0, 10)} → {String(booking.checkOut).slice(0, 10)}</span>
                    <span>${booking.totalPrice}</span>
                    <span className={`status-chip status-${booking.status}`}>{booking.status} / {booking.paymentStatus}</span>
                  </div>
                ))}
                {!bookings.length && <div className="empty-state">Chưa có booking nào.</div>}
              </div>
            </section>
          )}
        </main>
      </div>
    </section>
  );
}

export default HostDashboard;
