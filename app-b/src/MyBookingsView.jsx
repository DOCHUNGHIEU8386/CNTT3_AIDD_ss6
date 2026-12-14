import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './utils.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      if (!response.ok) throw new Error('Không thể tải lịch của tôi');
      const data = await response.json();
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (booking) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn hủy lịch "${booking.title}" (${formatDateVN(booking.date)} · ${booking.start_time}–${booking.end_time}) không?`,
    );
    if (!confirmed) return;

    setCancellingId(booking.id);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Không thể hủy lịch');
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? {...item, status: 'cancelled'} : item)),
      );
    } catch (err) {
      setError(err.message || 'Không thể hủy lịch');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="status-message error">{error}</p>}
      {loading && <p className="muted-text">Đang tải dữ liệu...</p>}

      {!loading && bookings.length === 0 && (
        <p className="muted-text">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.room_name}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.start_time}–{booking.end_time}
                  </p>
                  <div className="badge-row">
                    <span className={`badge ${isCancelled ? 'badge-cancelled' : 'badge-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
