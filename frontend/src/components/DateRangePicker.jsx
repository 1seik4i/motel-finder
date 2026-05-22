import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const toDateOnly = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

function DateRangePicker({ checkIn, checkOut, onDateChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date(checkIn || new Date()));
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const checkInDate = checkIn ? toDateOnly(new Date(checkIn)) : null;
  const checkOutDate = checkOut ? toDateOnly(new Date(checkOut)) : null;

  const handleDateClick = (day) => {
    if (!day) return;
    const newDate = toDateOnly(new Date(year, month, day));
    
    if (!checkInDate) {
      onDateChange(newDate, checkOutDate || new Date(newDate.getTime() + 24*60*60*1000));
    } else if (!checkOutDate) {
      if (newDate <= checkInDate) {
        onDateChange(newDate, new Date(newDate.getTime() + 24*60*60*1000));
      } else {
        onDateChange(checkInDate, newDate);
        setIsOpen(false);
      }
    } else {
      onDateChange(newDate, new Date(newDate.getTime() + 24*60*60*1000));
    }
  };

  const isDateInRange = (day) => {
    if (!day || !checkInDate || !checkOutDate) return false;
    const date = toDateOnly(new Date(year, month, day));
    return date > checkInDate && date < checkOutDate;
  };

  const isDateStart = (day) => {
    if (!day || !checkInDate) return false;
    const date = toDateOnly(new Date(year, month, day));
    return date.getTime() === checkInDate.getTime();
  };

  const isDateEnd = (day) => {
    if (!day || !checkOutDate) return false;
    const date = toDateOnly(new Date(year, month, day));
    return date.getTime() === checkOutDate.getTime();
  };

  const today = toDateOnly(new Date());
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const formatDate = (date) => date ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Select date';

  return (
    <div className="date-range-picker" ref={pickerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="dates-display-button"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <div className="dates-display-text">
          <div className="dates-label">Dates</div>
          <div className="dates-value">
            {checkInDate && checkOutDate ? (
              <>
                <span>{checkInDate.getDate()} {monthNames[checkInDate.getMonth()]}</span>
                <span className="dates-arrow">→</span>
                <span>{checkOutDate.getDate()} {monthNames[checkOutDate.getMonth()]}</span>
              </>
            ) : (
              'Select dates'
            )}
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="calendar-popup">
          <div className="calendar-container">
            {[0, 1].map((offset) => {
              const calMonth = new Date(year, month + offset);
              const calYear = calMonth.getFullYear();
              const calMonthNum = calMonth.getMonth();
              const calDaysInMonth = getDaysInMonth(calYear, calMonthNum);
              const calFirstDay = getFirstDayOfMonth(calYear, calMonthNum);
              const calDays = [];
              for (let i = 0; i < calFirstDay; i++) calDays.push(null);
              for (let i = 1; i <= calDaysInMonth; i++) calDays.push(i);

              return (
                <div key={offset} className="calendar-month">
                  <div className="calendar-header">
                    <h4>{monthNames[calMonthNum]} {calYear}</h4>
                  </div>
                  <div className="calendar-weekdays">
                    {dayNames.map((day) => <div key={day}>{day}</div>)}
                  </div>
                  <div className="calendar-days">
                    {calDays.map((day, idx) => {
                      const isDateInRangeCheck = day && checkInDate && checkOutDate ? (() => {
                        const date = toDateOnly(new Date(calYear, calMonthNum, day));
                        return date > checkInDate && date < checkOutDate;
                      })() : false;

                      const isDateStartCheck = day && checkInDate ? (() => {
                        const date = toDateOnly(new Date(calYear, calMonthNum, day));
                        return date.getTime() === checkInDate.getTime();
                      })() : false;

                      const isDateEndCheck = day && checkOutDate ? (() => {
                        const date = toDateOnly(new Date(calYear, calMonthNum, day));
                        return date.getTime() === checkOutDate.getTime();
                      })() : false;

                      const isPastDate = day ? (() => {
                        const date = toDateOnly(new Date(calYear, calMonthNum, day));
                        return date < today;
                      })() : false;

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!day || isPastDate}
                          className={`calendar-day ${isDateStartCheck ? 'date-start' : ''} ${isDateEndCheck ? 'date-end' : ''} ${isDateInRangeCheck ? 'date-range' : ''} ${isPastDate ? 'disabled' : ''}`}
                          onClick={() => handleDateClick(day)}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="calendar-footer">
            <button type="button" onClick={() => setIsOpen(false)} className="calendar-close-btn">
              Confirm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateRangePicker;
