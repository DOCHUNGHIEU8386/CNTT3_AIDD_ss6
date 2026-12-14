## Lệnh
- Chạy API trên cổng 3000: `npm start`
- Chạy toàn bộ test: `npm test`
- Chạy test và kiểm tên theo quy ước: `npm run check`
- Chỉ chạy kiểm tra đặt tên: `node scripts/check_names.js`

## Cấu trúc thư mục
- `src/server.js`: khởi tạo HTTP server và bảng `routes` (route cố định đặt trước `:code`)
- `src/routes/devices.js`: các hàm xử lý route thiết bị (`onListDevices`, `onGetDevice`, `onBorrowDevice`, `onReturnDevice`)
- `src/store/device_store.js`: `readDevices`, `writeDevices` đọc ghi JSON qua biến môi trường `DEVICE_DATA`
- `src/lib/text.js`: hàm dùng chung `normalizeCode`, `compareCode`, `sameName`
- `src/lib/reply.js`: `reply`, `replyError`, `readBody` trả JSON chuẩn
- `scripts/check_names.js`: kiểm tra tên tệp, đường dẫn route và tên hàm xử lý
- `test/start_server.js`: `startServer` chép dữ liệu sang thư mục tạm khi chạy test
- `data/devices.json`: sổ mượn thiết bị thật của nhóm

## Quy ước code
- Tên tệp trong `src/` và `test/` dùng chữ thường nối dấu `_` (ví dụ `device_store.js`, `devices.test.js`)
- Đường dẫn route dùng chữ thường nối dấu `-` (ví dụ `/devices/:code/borrow`), không viết hoa giữa chừng
- Hàm xử lý route đặt tên bắt đầu bằng `on` (ví dụ `onListDevices`), viết trong `src/routes/devices.js` và khai báo trong `routes` ở `src/server.js`
- Dùng sẵn `normalizeCode`, `compareCode`, `sameName` trong `src/lib/text.js`, không viết lại hàm trùng chức năng
- Trả kết quả bằng `reply` (`{ "ok": true, "data": ... }`) và trả lỗi bằng `replyError` (`{ "ok": false, "code", "message" }`) từ `src/lib/reply.js`
- Test phải dùng `startServer` trong `test/start_server.js` để chạy trên bản sao dữ liệu tạm

## Không được làm
- Không sửa tay hoặc để code/test ghi vào `data/devices.json`: đây là sổ mượn thật của nhóm
- Không sửa `scripts/check_names.js` để lách lỗi (sai tên thì sửa tên theo luật chung của nhóm)
- Không cài thêm gói npm ngoài (dự án dùng Node thuần)
- Không tự `git commit` thay Nam: để Nam đọc diff rồi mới commit
