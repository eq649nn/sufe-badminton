import React, { useState } from 'react';
import bookingData from './data/bookings.json';
import './styles/App.css';

function App() {
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(bookingData.timeSlots[0] || '');

  const { dates, timeSlots, bookings } = bookingData;

  // 检查场地是否被预约
  const isCourtBooked = (court, dayIndex, timeSlot) => {
    const dayBookings = bookings.filter(b => b.timeSlot === timeSlot && b.dayIndex === dayIndex);
    for (const dayBooking of dayBookings) {
      for (const booking of dayBooking.bookings) {
        if (court >= booking.startCourt && court <= booking.endCourt) {
          return booking.booker;
        }
      }
    }
    return null;
  };

  // 获取当前选中时段的场地状态
  const getCourtStatus = (court) => {
    const booker = isCourtBooked(court, selectedDateIndex, selectedTimeSlot);
    return {
      court,
      booked: !!booker,
      booker
    };
  };

  const formatDateLabel = (date) => {
    if (date.label) return date.label;
    return `${date.month}月${date.day}日 (${date.weekday})`;
  };

  const isCurrentTimeSlot = () => {
    if (selectedTimeSlot) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const match = selectedTimeSlot.match(/(\d+):(\d+)-(\d+):(\d+)/);
      if (match) {
        const startHour = parseInt(match[1], 10);
        const endHour = parseInt(match[3], 10);
        const timeValue = currentHour + currentMin / 60;
        return timeValue >= startHour && timeValue < endHour;
      }
    }
    return false;
  };

  const courtStatus = Array.from({ length: 11 }, (_, i) => getCourtStatus(i + 1));

  return (
    <div className="app">
      <header className="header">
        <h1>上海财经大学羽毛球场地查询</h1>
        <p className="subtitle">实时查看场地预约情况</p>
      </header>

      <div className="controls">
        <div className="control-group">
          <label>选择日期：</label>
          <select
            value={selectedDateIndex}
            onChange={(e) => setSelectedDateIndex(parseInt(e.target.value, 10))}
          >
            {dates.map((date, idx) => (
              <option key={idx} value={idx}>
                {formatDateLabel(date)}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>选择时段：</label>
          <select
            value={selectedTimeSlot}
            onChange={(e) => setSelectedTimeSlot(e.target.value)}
          >
            {timeSlots.map((slot, idx) => (
              <option key={idx} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        {isCurrentTimeSlot() && (
          <span className="current-badge">当前时段</span>
        )}
      </div>

      <div className="court-grid">
        <h2 className="grid-title">
          {formatDateLabel(dates[selectedDateIndex])} {selectedTimeSlot} 场地状态
        </h2>
        <div className="courts-container">
          {courtStatus.map(court => (
            <div
              key={court.court}
              className={`court-card ${court.booked ? 'occupied' : 'available'}`}
            >
              <div className="court-number">{court.court}</div>
              <div className="court-status">
                {court.booked ? (
                  <span className="booker">{court.booker}</span>
                ) : (
                  <span className="available-text">空闲</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="legend">
        <div className="legend-item">
          <span className="legend-color available"></span>
          <span>空闲</span>
        </div>
        <div className="legend-item">
          <span className="legend-color occupied"></span>
          <span>已预约</span>
        </div>
      </div>
    </div>
  );
}

export default App;
