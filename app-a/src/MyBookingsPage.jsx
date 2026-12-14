import {useEffect, useState} from 'react';

/**
 * Màn "Lịch của tôi": xem danh sách lịch đã đặt theo người dùng và hủy lịch.
 */
export default function MyBookingsPage({owner, refreshKey, onBookingCancelled}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [status, setStatus] = useState({type: '', text: ''});

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/bookings?owner=${encodeURIComponent(owner)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) setBookings(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setStatus({type: 'error', text: 'Không tải được danh sách lịch'});
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [owner, refreshKey]);

  const cancelBooking = async (id) => {
    setCancellingId(id);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch(`/api/bookings/${id}`, {method: 'DELETE'});
      const result = await response.json();
      if (response.ok) {
        setBookings((prev) => prev.filter((item) => item.id !== id));
        setStatus({type: 'success', text: 'Đã hủy lịch'});
        onBookingCancelled?.();
      } else {
        setStatus({type: 'error', text: result.error || 'Hủy lịch thất bại'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="my-bookings">
      <div className="section-header">
        <h2>Lịch của tôi ({owner})</h2>
      </div>
      {status.text && <p className={`status-msg ${status.type}`}>{status.text}</p>}
      {loading ? (
        <p className="empty-text">Đang tải lịch...</p>
      ) : bookings.length === 0 ? (
        <p className="empty-text">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <ul className="booking-list">
          {bookings.map((booking) => (
            <li key={booking.id} className="booking-item">
              <div className="booking-info">
                <h3>{booking.title}</h3>
                <p className="booking-meta">
                  <strong>{booking.roomName}</strong> • {booking.date} • {booking.startTime}–{booking.endTime}
                </p>
              </div>
              <button
                type="button"
                className="btn-danger"
                disabled={cancellingId === booking.id}
                onClick={() => cancelBooking(booking.id)}
              >
                {cancellingId === booking.id ? 'Đang hủy...' : 'Hủy lịch'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
