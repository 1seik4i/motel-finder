import React from 'react';
import { Search, MapPin, Calendar, Users, Heart, Star, SlidersHorizontal, Map, Home as HomeIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { listings } from '../data/listings.js';

function SearchResults() {
  const [priceRange, setPriceRange] = useState('all');
  const [location, setLocation] = useState('');

  const filteredListings = listings.filter((listing) => {
    const matchesLocation = !location || listing.location.toLowerCase().includes(location.toLowerCase());
    const matchesPrice = priceRange === 'all' ||
      (priceRange === 'budget' && listing.price < 150) ||
      (priceRange === 'mid' && listing.price >= 150 && listing.price <= 220) ||
      (priceRange === 'premium' && listing.price > 220);
    return matchesLocation && matchesPrice;
  });

  return (
    <section className="search-page">
      <div className="search-hero">
        <div className="search-hero-content">
          <span className="eyebrow">Find your perfect stay</span>
          <h1>Discover unique places to stay across Vietnam</h1>
          <p>Curated homestays, villas, and retreats with verified hosts and transparent pricing.</p>
        </div>
        <div className="search-box-large">
          <div className="search-input-wrapper">
            <MapPin size={20} />
            <input
              type="text"
              placeholder="Where do you want to go?"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="search-input-wrapper">
            <Calendar size={20} />
            <input type="date" defaultValue="2026-06-12" />
          </div>
          <div className="search-input-wrapper">
            <Users size={20} />
            <select defaultValue="2">
              <option value="1">1 guest</option>
              <option value="2">2 guests</option>
              <option value="4">4 guests</option>
              <option value="6">6+ guests</option>
            </select>
          </div>
          <button className="search-submit" aria-label="Search">
            <Search size={22} />
          </button>
        </div>
      </div>

      <div className="search-layout">
        <aside className="filter-sidebar">
          <div className="filter-header">
            <SlidersHorizontal size={20} />
            <h2>Filters</h2>
          </div>

          <div className="filter-group">
            <label>Price range</label>
            <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
              <option value="all">All prices</option>
              <option value="budget">Budget: under $150</option>
              <option value="mid">Mid-range: $150 - $220</option>
              <option value="premium">Premium: over $220</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Property type</label>
            <div className="filter-chips">
              <button className="active">All</button>
              <button>Villa</button>
              <button>Cabin</button>
              <button>Apartment</button>
            </div>
          </div>

          <div className="filter-group">
            <label>Amenities</label>
            <div className="checkbox-list">
              <label><input type="checkbox" /> WiFi</label>
              <label><input type="checkbox" /> Pool</label>
              <label><input type="checkbox" /> Kitchen</label>
              <label><input type="checkbox" /> Free parking</label>
            </div>
          </div>
        </aside>

        <div className="results-content">
          <div className="results-toolbar">
            <div>
              <h2>{filteredListings.length} stays found</h2>
              <p>Showing high-quality verified properties</p>
            </div>
            <button className="map-view-btn">
              <Map size={18} />
              Map view
            </button>
          </div>

          <div className="search-listings">
            {filteredListings.map((listing) => (
              <article className="search-card" key={listing.id}>
                <div className="search-card-image">
                  <img src={listing.image} alt={listing.title} />
                  <button className="heart-btn" aria-label="Save listing">
                    <Heart size={20} />
                  </button>
                  <span className="property-tag">{listing.tag}</span>
                </div>
                <div className="search-card-content">
                  <div className="card-top">
                    <div>
                      <h3>{listing.title}</h3>
                      <p><MapPin size={16} /> {listing.location}</p>
                    </div>
                    <div className="rating-small">
                      <Star size={16} fill="currentColor" />
                      {listing.rating}
                    </div>
                  </div>

                  <div className="property-features">
                    {listing.features.map((feature) => (
                      <span key={feature}>{feature}</span>
                    ))}
                    <span>Verified host</span>
                  </div>

                  <p className="property-description">
                    Beautifully designed stay with premium amenities, peaceful surroundings,
                    and easy access to local attractions.
                  </p>

                  <div className="search-card-footer">
                    <div className="price-info">
                      <strong>${listing.price}</strong>
                      <span>/ night</span>
                    </div>
                    <Link to={`/rooms/${listing.id}`} className="details-link">
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SearchResults;
