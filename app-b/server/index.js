import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');

    if (owner) {
      const rows = db
        .prepare(`
          SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
          FROM bookings b
          JOIN rooms r ON r.id = b.room_id
          WHERE b.owner = ?
          ORDER BY b.date ASC, b.start_time ASC, b.id ASC
        `)
        .all(owner);
      return send(response, 200, rows);
    }

    if (date) {
      const rows = db
        .prepare(`
          SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
          FROM bookings b
          JOIN rooms r ON r.id = b.room_id
          WHERE b.date = ? AND b.status != 'cancelled'
          ORDER BY b.start_time ASC, b.id ASC
        `)
        .all(date);
      return send(response, 200, rows);
    }

    const rows = db
      .prepare(`
        SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
        FROM bookings b
        JOIN rooms r ON r.id = b.room_id
        ORDER BY b.date ASC, b.start_time ASC, b.id ASC
      `)
      .all();
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    if (!roomId || !owner || !trimmedTitle || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 400, {error: 'Phòng không tồn tại'});
    }

    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    db.prepare("INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')").run(
      roomId,
      owner,
      trimmedTitle,
      date,
      startTime,
      endTime,
    );
    return send(response, 201, {ok: true});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
