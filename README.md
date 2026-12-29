# Web Quán Nhỏ

Dịch vụ tự phục vụ: chủ quán nhắn tên quán và menu, agent dựng web, thu tiền, bảo trì và viết bài marketing. Agent chạy tại chỗ trong máy chủ này, không gọi API AI nào.

| Agent | File | Việc |
|---|---|---|
| Xây web | `agents/xay.mjs`, `hieu.mjs`, `mo-hinh.mjs` | Hỏi thông tin, đọc menu, hiểu lệnh sửa. Mô hình nhận ý định tự huấn luyện khi khởi động |
| Thu tiền | `agents/thu-tien.mjs` | Tạo mã VietQR, đối chiếu tiền vào, mở web |
| Bảo trì | `agents/bao-tri.mjs` | Mỗi giờ kiểm tra và khôi phục web, sao lưu mỗi ngày, giữ 7 bản |
| Marketing | `agents/marketing.mjs` | Mỗi tuần viết 3 bài từ menu thật cho quán, và bài cho chính dịch vụ |

## Chạy thử trên máy
Cần Node.js 22.13 trở lên.

    npm install
    npm start

Mở http://localhost:3000. Chạy có cấu hình: `node --no-warnings --env-file=.env server.mjs`.

## Đưa lên mạng
1. Thuê một VPS và một tên miền, trỏ tên miền về VPS.
2. Chép `.env.example` thành `.env` và điền.
3. `docker build -t web-quan .` rồi `docker run -d --restart unless-stopped -p 127.0.0.1:3000:3000 --env-file .env -e THU_MUC=/du-lieu -v web-quan:/du-lieu web-quan`
4. Đặt Caddy hoặc Nginx phía trước để có HTTPS, và đặt `TIN_PROXY=1`.
5. Thu tiền tự động: tạo webhook SePay cho tiền vào, địa chỉ `https://ten-mien/api/sepay`, xác thực kiểu API Key, dán cùng khóa vào `SEPAY_KEY`. Chuyển thử một khoản nhỏ trước khi mở bán.
6. Chép thư mục `sao-luu` trong dữ liệu sang nơi khác định kỳ.

Trang quản trị ở `/quan-tri`. Giá và gói sửa trong `dich-vu.json`.

## Trước khi mở bán
- Đọc và sửa trang Điều khoản, Riêng tư trong `tools/trang-dich-vu.mjs`. Đây là bản nháp, chưa có luật sư xem.
- Hỏi cơ quan thuế về đăng ký kinh doanh và kê khai. Kiểm tra nghĩa vụ thông báo website với Bộ Công Thương (online.gov.vn).

## Bản quyền
Hình minh họa vẽ riêng. Phông chữ từ Google Fonts (OFL). Mã QR dùng `qrcode-generator` (MIT).
