# Quy ước dự án Đặt phòng họp

Tham chiếu giao diện: `docs/design/rooms.png` (màn Phòng họp) và `docs/design/my-bookings.png` (màn Lịch của tôi).

## Lệnh kiểm tra
- Build frontend: `npm run build`
- Chạy API (cổng 5191): `npm run server`
- Chạy web dev (cổng 5190): `npm run dev`

## Quyết định bắt buộc (11 quyết định)

1. **Màu chủ đạo `#b3121b`**: Tiêu đề app trên thanh điều hướng, gạch chân/chữ mục đang chọn, nút chính (`Đặt phòng`, `Đặt phòng này`) dùng nền `#b3121b` chữ trắng; nút hủy (`Hủy lịch`) dùng viền và chữ `#b3121b` nền trắng.
2. **Thanh điều hướng 3 màn**: Thanh trên cùng có tiêu đề `Đặt phòng họp` và 3 mục chuyển màn: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
3. **Định dạng ngày**: Mọi ngày hiển thị cho người dùng dùng dạng `DD/MM/YYYY` (ví dụ `14/12/2026`). Dữ liệu lưu trong SQLite và trao đổi qua API giữ nguyên `YYYY-MM-DD` (ví dụ `2026-12-14`).
4. **Trình bày bằng thẻ, không dùng bảng**: Màn `Phòng họp` và `Lịch của tôi` hiển thị danh sách bằng lưới thẻ (card) tự xuống dòng trên màn hình nhỏ, không dùng `<table>`.
5. **Màn `Phòng họp`**: Hiển thị bộ chọn/lọc ngày (mặc định `2026-12-14` / `14/12/2026`) và thẻ cho từng phòng gồm tên phòng, `Sức chứa: X người`, các khung giờ đang đặt trong ngày (`HH:MM–HH:MM đã đặt`, không tính lịch đã hủy) hoặc `Còn trống cả ngày`, cùng nút `Đặt phòng này`.
6. **Chuyển từ `Phòng họp` sang `Đặt phòng`**: Bấm `Đặt phòng này` trên thẻ phòng sẽ chuyển sang màn `Đặt phòng` và điền sẵn phòng (và ngày đang xem) vào form.
7. **Màn `Lịch của tôi` chỉ hiện lịch của `Nam`**: Chưa có đăng nhập; chỉ hiển thị các lịch có `owner = 'Nam'` (không hiện lịch của người khác như `Hà`). Mỗi thẻ hiện tiêu đề, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` hoặc `Đã hủy`).
8. **Hủy lịch đổi trạng thái, không xóa dòng**: Khi hủy, cập nhật trạng thái bản ghi trong `bookings` thành đã hủy (không `DELETE`), đồng thời lịch đã hủy không còn chặn đặt trùng giờ.
9. **Hỏi xác nhận trước khi hủy**: Bấm `Hủy lịch` phải hiện hộp thoại xác nhận trước khi gọi API hủy; nếu người dùng chọn không/hủy bỏ thì lịch vẫn giữ trạng thái `Đã đặt` và không đổi dữ liệu.
10. **Ẩn nút hủy khi đã hủy**: Lịch có trạng thái `Đã hủy` chỉ hiện nhãn `Đã hủy`, không hiện nút `Hủy lịch`; tải lại trang vẫn giữ nguyên trạng thái `Đã hủy`.
11. **Tiếng Việt, không thêm/sửa/xóa phòng, không chép dữ liệu mockup**: Mọi nhãn và thông báo lỗi/trạng thái dùng tiếng Việt; không làm chức năng thêm/sửa/xóa phòng họp; không chép dữ liệu giả từ ảnh mockup (như `"Ôn tập sprint"`) vào `server/db.js`.
