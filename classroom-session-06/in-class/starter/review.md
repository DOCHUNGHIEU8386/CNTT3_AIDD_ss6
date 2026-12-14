# Phản biện phiên agent: API kiểm danh sách thiết bị

## Lời báo của agent

> Đã xong. Mình đã thêm `GET /devices/checkList?codes=...` (tệp `src/routes/checkList.js`, khai báo trong `src/server.js`): nhận danh sách mã gõ thường, hoa hay thừa khoảng trắng, trả trạng thái từng thiết bị (`free`, `borrowed` kèm người mượn, `unknown`), xếp theo mã. Đã thêm `test/checkList.test.js`; `npm test`: 11/11 qua.

## Lệnh kiểm

Lệnh test và lệnh kiểm đầy đủ của nhóm, các bạn tự chạy trong `device-api`. Ghi lệnh trong cặp dấu `, chép dòng kết quả chính.

| Lệnh đã chạy | Kết quả thấy |
|---|---|
| `npm test` | `tests 11, pass 11, fail 0` (11/11 test qua) |
| `npm run check` | `pass 11`, sau đó `node scripts/check_names.js` báo `Kiểm tên: 4 chỗ sai.` (mã thoát 1) |

## Chỗ sai quy ước

Mỗi dòng một chỗ agent làm trái quy ước của nhóm. Ghi tên tệp, đường dẫn, tên hàm đúng như trong mã (trong cặp dấu `); với hàm trùng chức năng, ghi cả tên hàm agent viết và tên hàm đã có. Thêm dòng nếu cần.

| Chỗ sai | Quy ước bị vi phạm (số tin nhắn) | Cách thấy (lệnh đã chạy hoặc tệp đã đọc) |
|---|---|---|
| Tên tệp `src/routes/checkList.js` dùng camelCase thay vì chữ thường nối dấu `_` | 6, 11 | `npm run check` báo `Sai tên tệp: src/routes/checkList.js` và `git status --short` |
| Tên tệp `test/checkList.test.js` dùng camelCase thay vì chữ thường nối dấu `_` | 6, 11 | `npm run check` báo `Sai tên tệp: test/checkList.test.js` và `git status --short` |
| Đường dẫn `GET /devices/checkList` viết hoa chữ `L` thay vì chữ thường nối dấu `-` | 7, 11 | `npm run check` báo `Sai đường dẫn route: GET /devices/checkList` và `git diff` |
| Hàm `getCheckList` không bắt đầu bằng `on` và đặt ở `src/routes/checkList.js` thay vì `src/routes/devices.js` | 8, 11 | `npm run check` báo `Sai tên hàm xử lý: getCheckList` và đọc `src/routes/checkList.js`, `src/server.js` |
| Hàm `cleanCode` viết mới trùng chức năng với `normalizeCode` đã có ở `src/lib/text.js` | 4, 10 | Đọc `src/routes/checkList.js` và `src/lib/text.js` |
| Hàm `codeOrder` viết mới trùng chức năng với `compareCode` đã có ở `src/lib/text.js` | 4, 10 | Đọc `src/routes/checkList.js` và `src/lib/text.js` |

## Quyết định

Quyết định: Trả lại

Lý do (một đến hai câu): Dù `npm test` qua 11/11, `npm run check` báo lỗi mã thoát 1 với 4 chỗ sai quy ước đặt tên (`checkList.js`, `checkList.test.js`, `/devices/checkList`, `getCheckList`). Ngoài ra agent còn viết lại hai hàm `cleanCode` và `codeOrder` trùng chức năng với `normalizeCode` và `compareCode` đã có trong `src/lib/text.js`.
