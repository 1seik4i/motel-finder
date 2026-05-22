import React from 'react';
import { ArrowRight, Heart, MapPin, Search, ShieldCheck, Sparkles, Star, Users, Wifi, Home as HomeIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { listings } from '../data/listings.js';
import DateRangePicker from '../components/DateRangePicker.jsx';

function Home() {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [searchData, setSearchData] = useState({
    checkIn: today,
    checkOut: new Date(new Date().getTime() + 3*24*60*60*1000).toISOString().slice(0, 10),
    guests: 2
  });

  const handleDateRange = (checkInDate, checkOutDate) => {
    setSearchData({
      ...searchData,
      checkIn: checkInDate.toISOString().slice(0, 10),
      checkOut: checkOutDate.toISOString().slice(0, 10)
    });
  };

  const changeGuests = (amount) => {
    setSearchData((current) => ({
      ...current,
      guests: Math.max(1, Math.min(10, Number(current.guests) + amount))
    }));
  };

  const handleSearch = () => {
    const params = new URLSearchParams({
      checkIn: searchData.checkIn,
      checkOut: searchData.checkOut,
      guests: searchData.guests
    });
    navigate(`/search?${params.toString()}`);
  };
  const featuredListings = listings.slice(0, 3);

  return (
    <section className="home-page">
      <div className="home-hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-kicker">
            <Sparkles size={18} /> Premium homestays in Vietnam
          </span>
          <h1>Find beautiful stays that feel like home.</h1>
          <p>
            Discover verified homestays, villas, and quiet retreats with transparent pricing,
            trusted hosts, and instant booking support.
          </p>

          <div className="hero-search-card">
            <div className="hero-search-field">
              <MapPin size={22} />
              <div>
                <label>Location</label>
                <input placeholder="Da Lat, Sapa, Nha Trang..." />
              </div>
            </div>
            <div className="hero-dates-field">
              <DateRangePicker
                checkIn={searchData.checkIn}
                checkOut={searchData.checkOut}
                onDateChange={handleDateRange}
              />
            </div>
            <div className="hero-guest-stepper">
              <Users size={22} />
              <div>
                <label>Guests</label>
                <strong>{searchData.guests} khách</strong>
              </div>
              <div className="guest-stepper-actions compact">
                <button type="button" onClick={() => changeGuests(-1)} disabled={Number(searchData.guests) <= 1}>−</button>
                <span>{searchData.guests}</span>
                <button type="button" onClick={() => changeGuests(1)} disabled={Number(searchData.guests) >= 10}>+</button>
              </div>
            </div>
            <button type="button" onClick={handleSearch} className="hero-search-button">
              <Search size={22} />
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="home-container">
        <section className="trust-strip" aria-label="Why choose Sanctuary">
          <article>
            <ShieldCheck size={28} />
            <div>
              <strong>Verified hosts</strong>
              <span>Every listing is reviewed for safety and quality.</span>
            </div>
          </article>
          <article>
            <Star size={28} />
            <div>
              <strong>4.9 average rating</strong>
              <span>Guest-loved spaces across top destinations.</span>
            </div>
          </article>
          <article>
            <Wifi size={28} />
            <div>
              <strong>Work-ready stays</strong>
              <span>Fast WiFi and comfortable long-stay amenities.</span>
            </div>
          </article>
        </section>

        <section className="section-header-row">
          <div>
            <span className="eyebrow">Featured stays</span>
            <h2>Handpicked places for your next escape</h2>
          </div>
          <Link to="/search" className="view-all-link">
            View all stays <ArrowRight size={18} />
          </Link>
        </section>

        <div className="featured-grid">
          {featuredListings.map((listing) => (
            <article className="featured-card" key={listing.id}>
              <Link to={`/rooms/${listing.id}`} className="featured-media">
                <img src={listing.image} alt={listing.title} />
                <span className="media-tag">{listing.tag}</span>
              </Link>
              <button className="heart-btn" aria-label="Save listing">
                <Heart size={20} />
              </button>
              <div className="featured-content">
                <div className="featured-title-row">
                  <h3>{listing.title}</h3>
                  <span><Star size={16} fill="currentColor" /> {listing.rating}</span>
                </div>
                <p><MapPin size={16} /> {listing.location}</p>
                <div className="feature-row">
                  {listing.features.map((feature) => <span key={feature}>{feature}</span>)}
                  <span>Verified</span>
                </div>
                <div className="featured-footer">
                  <div>
                    <strong>${listing.price}</strong>
                    <span>/ night</span>
                  </div>
                  <Link to={`/rooms/${listing.id}`}>Details</Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="destination-section">
          <div className="destination-copy">
            <span className="eyebrow">Popular destinations</span>
            <h2>Explore stays by travel mood</h2>
            <p>Whether you want misty mountains, sunny beaches, or calm forest cabins, Sanctuary helps you find the right place faster.</p>
          </div>
          <div className="destination-grid">
            <Link to="/search" className="destination-card mountain">
              <HomeIcon size={24} />
              <strong>Mountain cabins</strong>
              <span>Sapa · Da Lat</span>
            </Link>
            <Link to="/search" className="destination-card beach">
              <HomeIcon size={24} />
              <strong>Beach villas</strong>
              <span>Nha Trang · Phu Quoc</span>
            </Link>
            <Link to="/search" className="destination-card city">
              <HomeIcon size={24} />
              <strong>City apartments</strong>
              <span>Hanoi · Ho Chi Minh</span>
            </Link>
          </div>
        </section>
      </div>
    </section>
  );
}

export default Home;
