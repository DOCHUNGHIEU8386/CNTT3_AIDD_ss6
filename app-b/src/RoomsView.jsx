import {useEffect, useState} from 'react';
import {formatDateVN} from './utils.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((res) => {
        if (!res.ok) throw new Error('Không thể tải danh sách phòng');
        return res.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(date)}`).then((res) => {
        if (!res.ok) throw new Error('Không thể tải lịch đặt phòng');
        return res.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (!active) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <label className="date-filter">
          <span className="date-filter-text">Ngày: {formatDateVN(date)}</span>
          <input
            type="date"
            aria-label="Ngày"
            className="date-input"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </div>

      {error && <p className="status-message error">{error}</p>}
      {loading && <p className="muted-text">Đang tải dữ liệu...</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((b) => b.room_id === room.id);
            return (
              <article key={room.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  {roomBookings.length === 0 ? (
                    <p className="card-slot">Còn trống cả ngày</p>
                  ) : (
                    <div className="card-slots">
                      {roomBookings.map((booking) => (
                        <p key={booking.id} className="card-slot">
                          {booking.start_time}–{booking.end_time} đã đặt
                        </p>
                      ))}
                    </div>
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
