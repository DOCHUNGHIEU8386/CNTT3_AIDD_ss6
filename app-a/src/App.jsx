import {useCallback, useEffect, useState} from 'react';
import MyBookingsPage from './MyBookingsPage.jsx';
import RoomsPage from './RoomsPage.jsx';

/**
 * Ứng dụng đặt phòng họp với 2 màn: "Phòng họp" và "Lịch của tôi".
 */
export default function App() {
  const [tab, setTab] = useState('rooms');
  const [owner, setOwner] = useState('Nam');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadData = useCallback(() => {
    fetch('/api/rooms')
      .then((res) => res.json())
      .then((data) => setRooms(Array.isArray(data) ? data : []))
      .catch(() => {});
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => setBookings(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const handleChanged = () => setRefreshKey((k) => k + 1);
  const myCount = bookings.filter((b) => b.owner === owner.trim()).length;

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Đặt phòng họp</h1>
        </div>
        <label className="owner-picker">
          Người dùng
          <input
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            placeholder="Tên của bạn"
          />
        </label>
      </header>

      <nav className="app-tabs" aria-label="Điều hướng">
        <button
          type="button"
          className={`tab-btn ${tab === 'rooms' ? 'active' : ''}`}
          onClick={() => setTab('rooms')}
        >
          Phòng họp
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'my-bookings' ? 'active' : ''}`}
          onClick={() => setTab('my-bookings')}
        >
          Lịch của tôi ({myCount})
        </button>
      </nav>

      {tab === 'rooms' ? (
        <RoomsPage
          rooms={rooms}
          bookings={bookings}
          owner={owner.trim() || 'Nam'}
          onBookingCreated={handleChanged}
        />
      ) : (
        <MyBookingsPage
          owner={owner.trim() || 'Nam'}
          refreshKey={refreshKey}
          onBookingCancelled={handleChanged}
        />
      )}
    </main>
  );
}
