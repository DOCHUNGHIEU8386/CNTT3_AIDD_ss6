import {useState} from 'react';
import BookingForm from './BookingForm.jsx';

/**
 * Màn "Phòng họp": hiển thị danh sách phòng, lịch đã đặt của từng phòng và form đặt phòng.
 */
export default function RoomsPage({rooms, bookings, owner, onBookingCreated}) {
  const [selectedRoomId, setSelectedRoomId] = useState('1');

  const bookingsByRoom = bookings.reduce((acc, booking) => {
    const key = String(booking.roomId);
    if (!acc[key]) acc[key] = [];
    acc[key].push(booking);
    return acc;
  }, {});

  return (
    <section className="rooms-layout">
      <div className="rooms-list">
        <h2>Danh sách phòng họp</h2>
        {rooms.length === 0 ? (
          <p className="empty-text">Chưa có phòng họp nào.</p>
        ) : (
          <div className="room-grid">
            {rooms.map((room) => {
              const roomKey = String(room.id);
              const isSelected = selectedRoomId === roomKey;
              const roomBookings = bookingsByRoom[roomKey] || [];
              return (
                <article key={room.id} className={`room-card ${isSelected ? 'selected' : ''}`}>
                  <div className="room-card-header">
                    <div>
                      <h3>{room.name}</h3>
                      <p className="room-capacity">Sức chứa: {room.capacity} người</p>
                    </div>
                    <button
                      type="button"
                      className={isSelected ? 'btn-selected' : 'btn-secondary'}
                      onClick={() => setSelectedRoomId(roomKey)}
                    >
                      {isSelected ? 'Đang chọn' : 'Đặt phòng này'}
                    </button>
                  </div>
                  <div className="room-schedule">
                    <h4>Lịch đã đặt ({roomBookings.length})</h4>
                    {roomBookings.length === 0 ? (
                      <p className="empty-text">Phòng đang trống</p>
                    ) : (
                      <ul>
                        {roomBookings.map((b) => (
                          <li key={b.id}>
                            <span className="slot-time">
                              {b.date} • {b.startTime}–{b.endTime}
                            </span>
                            <span className="slot-title">
                              {b.title} ({b.owner})
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <aside className="booking-sidebar">
        <BookingForm
          rooms={rooms}
          selectedRoomId={selectedRoomId}
          onSelectRoom={setSelectedRoomId}
          owner={owner}
          onSuccess={onBookingCreated}
        />
      </aside>
    </section>
  );
}
