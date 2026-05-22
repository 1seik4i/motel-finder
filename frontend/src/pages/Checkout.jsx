import React from 'react';
import { Calendar, CreditCard, ShieldCheck, WalletCards } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient.js';

const DEMO_ROOM_ID = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const DEFAULT_PRICE_PER_NIGHT = 240;
const CLEANING_FEE = 45;
const SERVICE_RATE = 0.1;

const toDateInput = (date) => date.toISOString().slice(0, 10);
const addDays = (value, days) => {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return toDateInput(date);
};

const getNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
};

function Checkout() {
  const [searchParams] = useSearchParams();
  const today = toDateInput(new Date());
  const initialCheckIn = searchParams.get('checkIn') || addDays(today, 7);
  const initialCheckOut = searchParams.get('checkOut') || addDays(today, 10);
  const initialRoomId = searchParams.get('roomId') || DEMO_ROOM_ID;
  const roomTitle = searchParams.get('roomTitle') || 'Emerald Forest Retreat';
  const roomImage = searchParams.get('image') || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';
  const pricePerNight = Number(searchParams.get('price') || DEFAULT_PRICE_PER_NIGHT);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [bookingForm, setBookingForm] = useState({
    roomId: initialRoomId,
    checkIn: initialCheckIn,
    checkOut: initialCheckOut,
    guests: Number(searchParams.get('guests') || 2),
    guestNote: ''
  });

  const nights = useMemo(
    () => getNights(bookingForm.checkIn, bookingForm.checkOut),
    [bookingForm.checkIn, bookingForm.checkOut]
  );
  const roomSubtotal = nights * pricePerNight;
  const serviceFee = Math.round(roomSubtotal * SERVICE_RATE);
  const total = roomSubtotal + CLEANING_FEE + serviceFee;
  const minCheckout = bookingForm.checkIn ? addDays(bookingForm.checkIn, 1) : today;
  const hasInvalidDates = !nights;

  const updateCheckIn = (value) => {
    const nextCheckout = new Date(bookingForm.checkOut) <= new Date(value)
      ? addDays(value, 1)
      : bookingForm.checkOut;
    setBookingForm({ ...bookingForm, checkIn: value, checkOut: nextCheckout });
  };

  const createBooking = async () => {
    setMessage('');

    if (!bookingForm.roomId) {
      setMessage('Vui lòng nhập Room ID từ SQL/Supabase.');
      return;
    }

    if (hasInvalidDates) {
      setMessage('Ngày check-out phải sau ngày check-in ít nhất 1 ngày.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axiosClient.post('/bookings', {
        ...bookingForm,
        guests: Number(bookingForm.guests)
      });
      setMessage(`Đặt phòng thành công! Mã booking: ${data.booking?._id || data.booking?.id || 'created'}. Host sẽ nhận booking trong dashboard.`);
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage('Bạn cần đăng nhập guest trước khi đặt phòng. Tài khoản mẫu: guest@sanctuary.test / Password123!');
      } else {
        setMessage(error.response?.data?.message || 'Không tạo được booking.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-section checkout-page">
      <div>
        <span className="eyebrow">Secure checkout</span>
        <h1>Hoàn tất đặt phòng {roomTitle}</h1>
        <p>Chọn ngày ở thực tế, hệ thống tự tính số đêm, tổng tiền và gửi thông báo booking tới host.</p>

        <div className="checkout-stack">
          <div className="booking-form">
            <label>
              Room ID SQL
              <input
                value={bookingForm.roomId}
                onChange={(event) => setBookingForm({ ...bookingForm, roomId: event.target.value })}
                placeholder="aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
              />
            </label>
            <label>
              Check-in
              <input
                type="date"
                min={today}
                value={bookingForm.checkIn}
                onChange={(event) => updateCheckIn(event.target.value)}
              />
            </label>
            <label>
              Check-out
              <input
                type="date"
                min={minCheckout}
                value={bookingForm.checkOut}
                onChange={(event) => setBookingForm({ ...bookingForm, checkOut: event.target.value })}
              />
            </label>
            <label>
              Guests
              <input
                type="number"
                min="1"
                max="10"
                value={bookingForm.guests}
                onChange={(event) => setBookingForm({ ...bookingForm, guests: event.target.value })}
              />
            </label>
            <label className="wide-field">
              Ghi chú cho host
              <textarea
                value={bookingForm.guestNote}
                onChange={(event) => setBookingForm({ ...bookingForm, guestNote: event.target.value })}
                placeholder="Ví dụ: Tôi sẽ check-in lúc 20:00"
              />
            </label>
          </div>

          <div className="payment-methods">
            <button type="button" className={paymentMethod === 'card' ? 'active' : ''} onClick={() => setPaymentMethod('card')}>
              <CreditCard /> Thẻ ngân hàng
            </button>
            <button type="button" className={paymentMethod === 'wallet' ? 'active' : ''} onClick={() => setPaymentMethod('wallet')}>
              <WalletCards /> Ví điện tử
            </button>
          </div>

          <div className="checkout-row">
            <Calendar />
            <div>
              <strong>{bookingForm.checkIn} → {bookingForm.checkOut}</strong>
              <span>{nights} đêm</span>
            </div>
          </div>
          <div className="checkout-row">
            <ShieldCheck />
            <div>
              <strong>Thanh toán an toàn</strong>
              <span>Booking đang ở trạng thái chờ xác nhận; host thấy ngay trong dashboard.</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="booking-summary">
        <img src={roomImage} alt={roomTitle} />
        <h2>{roomTitle}</h2>
        <div><span>${pricePerNight} × {nights} đêm</span><strong>${roomSubtotal}</strong></div>
        <div><span>Phí dọn dẹp</span><strong>${CLEANING_FEE}</strong></div>
        <div><span>Phí dịch vụ</span><strong>${serviceFee}</strong></div>
        <hr />
        <div><span>Tổng thanh toán</span><strong>${total}</strong></div>
        <button type="button" disabled={loading || hasInvalidDates} onClick={createBooking}>
          {loading ? 'Đang giữ phòng...' : 'Thanh toán & đặt phòng'}
        </button>
        {message && <p className="form-message">{message}</p>}
        <p className="checkout-hint">Đăng nhập guest: guest@sanctuary.test / Password123!</p>
      </aside>
    </section>
  );
}

export default Checkout;
