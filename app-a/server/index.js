import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const roomId = url.searchParams.get('roomId');
    const conditions = [];
    const params = [];
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (roomId) {
      conditions.push('b.room_id = ?');
      params.push(Number(roomId));
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id AS roomId, r.name AS roomName, r.capacity, b.owner, b.title, b.date, b.start_time AS startTime, b.end_time AS endTime
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${where}
         ORDER BY b.date ASC, b.start_time ASC`,
      )
      .all(...params);
    return send(response, 200, rows);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return send(response, 400, {error: 'Dữ liệu không hợp lệ'});
    }
    const roomId = Number(payload.roomId);
    const owner = String(payload.owner ?? '').trim();
    const title = String(payload.title ?? '').trim();
    const {date, startTime, endTime} = payload;
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) return send(response, 404, {error: 'Không tìm thấy phòng'});
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    const info = db
      .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
      .run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(info.lastInsertRowid)});
  }
  if (request.method === 'DELETE' && /^\/api\/bookings\/\d+$/.test(url.pathname)) {
    const id = Number(url.pathname.split('/').pop());
    const result = db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
    if (result.changes === 0) return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    return send(response, 200, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
