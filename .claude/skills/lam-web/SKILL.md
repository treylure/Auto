---
name: lam-web
description: Làm hoặc sửa web menu, đặt hàng, đặt lịch và tờ QR cho một quán hoặc tiệm. Dùng khi có khách mới, có ảnh menu cần nhập, hoặc cần đổi món, đổi giá.
---
1. Thu thập: tên quán, loại (`quan-an`, `ca-phe`, `tiem`), địa chỉ, giờ mở cửa, điện thoại, Zalo, menu có giá, gói đã mua. Có ảnh menu thì đọc ảnh và chép ra. Hỏi gộp một lần những gì còn thiếu, không đoán giá.
2. Hỏi: chủ quán đã đồng ý dùng tên và nội dung này chưa? Có thì mới ghi `"dongY": true`.
3. Viết `du-lieu/<ma>.json` theo dạng của `mau/1-pho-bep-lua.json`, bỏ `demo`. Trường thêm: `dongY`, `goi` (`menu` hoặc `web`), `dienThoai`, `zalo`, `url`, `gioiThieu`, `nganHang` gồm `bin` (6 số), `soTk`, `ten` (tên ngân hàng), `chuTk`. `gia` là số nguyên tính bằng đồng. Món hết ghi `"het": true`.
4. Chạy `node tools/auto.mjs quan du-lieu/<ma>.json [số bàn]`. Lỗi kiểm tra thì sửa nội dung, không sửa bộ kiểm tra.
5. Chụp màn hình khổ điện thoại và so từng món, từng giá với menu gốc. Đưa bảng món và giá để chủ quán xác nhận.
6. Có tài khoản ngân hàng thì nhờ chủ quán tự quét thử mã và xác nhận đúng tên người nhận.
7. Giao `dist/<ma>/index.html`. Đưa lên nơi lưu trữ đứng tên chủ quán. KHÔNG dùng GitHub Pages: điều khoản cấm dùng làm nơi chạy web kinh doanh. Với gói miễn phí của nhà cung cấp khác, đọc điều khoản dùng cho kinh doanh trước.
8. Có địa chỉ web rồi thì điền `url`, chạy lại lệnh để ra tờ QR trong `dist/<ma>/in/`, quét thử trước khi in.
9. Quán nhận đơn qua web thì nhắc chủ quán kiểm tra nghĩa vụ thông báo website thương mại điện tử với Bộ Công Thương (online.gov.vn).
