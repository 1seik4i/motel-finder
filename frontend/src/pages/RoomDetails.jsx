import React from 'react';
import { ChevronLeft, Heart, MapPin, Users, BedDouble, Wifi, Coffee, Wind, Tv, Bath, Calendar, Shield, Star, CheckCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listings } from '../data/listings.js';
import DateRangePicker from '../components/DateRangePicker.jsx';

const toDateInput = (date) => date.toISOString().slice(0, 10);
const getNights = (checkIn, checkOut) => {
  const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
};

function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const today = toDateInput(new Date());
  const defaultCheckIn = new Date();
  defaultCheckIn.setDate(defaultCheckIn.getDate() + 7);
  const defaultCheckOut = new Date(defaultCheckIn);
  defaultCheckOut.setDate(defaultCheckOut.getDate() + 3);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [bookingData, setBookingData] = useState({
    checkIn: toDateInput(defaultCheckIn),
    checkOut: toDateInput(defaultCheckOut),
    guests: 2,
  });
  const [message, setMessage] = useState('');

  const room = listings[id ? parseInt(id) - 1 : 0] || listings[0];
  const roomUuid = room.uuid || 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const nights = useMemo(() => getNights(bookingData.checkIn, bookingData.checkOut), [bookingData.checkIn, bookingData.checkOut]);
  const serviceFee = Math.round(room.price * nights * 0.1);
  const cleaningFee = 45;
  const total = room.price * nights + serviceFee + cleaningFee;
  const galleryImages = room.images?.length ? room.images : [
    room.image,
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=900&q=80'
  ];

  const updateDateRange = (checkInDate, checkOutDate) => {
    setBookingData({
      ...bookingData,
      checkIn: toDateInput(checkInDate),
      checkOut: toDateInput(checkOutDate)
    });
  };

  const changeGuests = (amount) => {
    setBookingData((current) => ({
      ...current,
      guests: Math.max(1, Math.min(10, Number(current.guests) + amount))
    }));
  };

  const goToCheckout = () => {
    if (!nights) {
      setMessage('Ngày check-out phải sau ngày check-in ít nhất 1 ngày.');
      return;
    }
    const params = new URLSearchParams({
      roomId: roomUuid,
      roomTitle: room.title,
      image: room.image,
      price: String(room.price),
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: String(bookingData.guests)
    });
    navigate(`/checkout?${params.toString()}`);
  };

  return (
    <section className="room-details-page">
      <div className="details-header">
        <button onClick={() => navigate(-1)} className="back-btn" aria-label="Go back">
          <ChevronLeft size={24} />
          Back
        </button>
        <button
          onClick={() => setIsWishlisted(!isWishlisted)}
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          aria-label="Toggle wishlist"
        >
          <Heart size={24} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="room-details-container">
        <div className="room-main">
          <div className="image-gallery">
            <div className="main-image gallery-main-stage">
              <img src={galleryImages[selectedImageIndex]} alt={`${room.title} view ${selectedImageIndex + 1}`} />
              <span className="image-badge">{selectedImageIndex === 0 ? 'Ảnh chính' : `Ảnh phụ ${selectedImageIndex}`}</span>
              <button className="gallery-nav prev" type="button" onClick={() => setSelectedImageIndex((selectedImageIndex - 1 + galleryImages.length) % galleryImages.length)}>
                <ChevronLeft size={22} />
              </button>
              <button className="gallery-nav next" type="button" onClick={() => setSelectedImageIndex((selectedImageIndex + 1) % galleryImages.length)}>
                <ChevronLeft size={22} />
              </button>
            </div>
            <div className="thumbnail-row">
              {galleryImages.map((image, index) => (
                <button key={image + index} type="button" className={`thumbnail ${selectedImageIndex === index ? 'active' : ''}`} onClick={() => setSelectedImageIndex(index)}>
                  <img src={image} alt={`View ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="room-header">
            <div>
              <h1>{room.title}</h1>
              <p className="location"><MapPin size={18} /> {room.location}</p>
            </div>
            <div className="rating-badge">
              <Star size={20} fill="currentColor" />
              <strong>{room.rating}</strong>
              <span>(128 reviews)</span>
            </div>
          </div>

          <div className="features-grid">
            <div className="feature-item"><BedDouble size={24} /><div><strong>Bedrooms</strong><span>{room.features[0]}</span></div></div>
            <div className="feature-item"><Bath size={24} /><div><strong>Bathrooms</strong><span>{room.features[1] || 'Private'}</span></div></div>
            <div className="feature-item"><Users size={24} /><div><strong>Guests</strong><span>Up to 6 people</span></div></div>
            <div className="feature-item"><Wifi size={24} /><div><strong>WiFi</strong><span>High-speed included</span></div></div>
          </div>

          <div className="room-description">
            <h2>About this space</h2>
            <p>
              Experience the perfect getaway in this stunning {room.title}. Nestled in the heart of {room.location},
              this beautifully designed property offers modern amenities with natural charm. Whether you're seeking
              relaxation or adventure, this space provides the ideal base for your vacation.
            </p>
          </div>

          <div className="amenities-section">
            <h2>Amenities</h2>
            <div className="amenities-grid">
              <div className="amenity-item"><Wifi size={20} /><span>WiFi</span></div>
              <div className="amenity-item"><Coffee size={20} /><span>Kitchen</span></div>
              <div className="amenity-item"><Wind size={20} /><span>Air conditioning</span></div>
              <div className="amenity-item"><Tv size={20} /><span>Smart TV</span></div>
              <div className="amenity-item"><Bath size={20} /><span>Hot shower</span></div>
              <div className="amenity-item"><CheckCircle size={20} /><span>Cleaning service</span></div>
            </div>
          </div>

          <div className="safety-section">
            <h2>Safety & policies</h2>
            <div className="policy-grid">
              <div className="policy-item"><Shield size={20} /><div><strong>Free cancellation</strong><span>Cancel up to 48 hours before check-in</span></div></div>
              <div className="policy-item"><Calendar size={20} /><div><strong>Flexible check-in</strong><span>Check-in from 3:00 PM onwards</span></div></div>
            </div>
          </div>
        </div>

        <aside className="booking-card-fixed">
          <div className="booking-card">
            <div className="price-header">
              <div>
                <span className="price-label">Price per night</span>
                <div className="price-display"><strong>${room.price}</strong></div>
              </div>
            </div>

            <div className="booking-inputs premium-booking-inputs">
              <DateRangePicker
                checkIn={bookingData.checkIn}
                checkOut={bookingData.checkOut}
                onDateChange={updateDateRange}
              />
              <div className="guest-stepper-card">
                <div>
                  <label>Guests</label>
                  <strong>{bookingData.guests} khách</strong>
                  <span>Người lớn và trẻ em</span>
                </div>
                <div className="guest-stepper-actions">
                  <button type="button" onClick={() => changeGuests(-1)} disabled={Number(bookingData.guests) <= 1}>−</button>
                  <span>{bookingData.guests}</span>
                  <button type="button" onClick={() => changeGuests(1)} disabled={Number(bookingData.guests) >= 10}>+</button>
                </div>
              </div>
            </div>

            <div className="price-breakdown">
              <div className="breakdown-row"><span>${room.price} x {nights} nights</span><strong>${room.price * nights}</strong></div>
              <div className="breakdown-row"><span>Cleaning fee</span><strong>${cleaningFee}</strong></div>
              <div className="breakdown-row"><span>Service fee</span><strong>${serviceFee}</strong></div>
              <div className="breakdown-row total"><span>Total</span><strong>${total}</strong></div>
            </div>

            {message && <div className="form-message error">{message}</div>}

            <button className="reserve-btn" onClick={goToCheckout} disabled={!nights}>
              Reserve now
            </button>
            <p className="booking-note">Bạn sẽ xác nhận thanh toán ở bước tiếp theo</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default RoomDetails;
