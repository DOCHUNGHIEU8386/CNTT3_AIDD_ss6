import {useEffect, useState} from 'react';

const initialForm = {roomId: '1', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

/**
 * Form đặt phòng họp, đồng bộ phòng đang chọn và gửi POST /api/bookings.
 */
export default function BookingForm({rooms = [], selectedRoomId, onSelectRoom, owner = 'Nam', onSuccess}) {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedRoomId) {
      setForm((prev) => ({...prev, roomId: String(selectedRoomId)}));
    } else if (rooms.length > 0 && !rooms.some((r) => String(r.id) === String(form.roomId))) {
      setForm((prev) => ({...prev, roomId: String(rooms[0].id)}));
    }
  }, [selectedRoomId, rooms]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      const value = event.target.value;
      setForm((prev) => ({...prev, [name]: value}));
      if (name === 'roomId') onSelectRoom?.(value);
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, owner}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
        onSuccess?.();
      } else {
        setStatus({type: 'error', text: result.error || 'Đặt phòng thất bại'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-form" onSubmit={submit}>
      <h2>Đặt phòng</h2>
      <label>
        Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} ({room.capacity} người)
            </option>
          ))}
        </select>
      </label>
      <label>
        Nội dung
        <input placeholder="VD: Họp sprint, Demo sản phẩm..." required {...field('title')} />
      </label>
      <label>
        Ngày
        <input type="date" required {...field('date')} />
      </label>
      <div className="time-row">
        <label>
          Từ
          <input type="time" required {...field('startTime')} />
        </label>
        <label>
          Đến
          <input type="time" required {...field('endTime')} />
        </label>
      </div>
      <button type="submit" className="btn-primary" disabled={submitting || rooms.length === 0}>
        {submitting ? 'Đang đặt...' : 'Đặt phòng'}
      </button>
      {status.text && <p className={`status-msg ${status.type}`}>{status.text}</p>}
    </form>
  );
}
