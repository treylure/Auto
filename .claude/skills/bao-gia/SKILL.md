---
name: bao-gia
description: Tạo báo giá có mã VietQR, trả lời khách mặc cả, nhắc cọc và nhắc thanh toán phần còn lại.
---
1. Kiểm tra `dich-vu.json` đã có `zalo` và `nganHang`. Thiếu thì hỏi chủ dự án, không điền thay.
2. Chạy `node tools/auto.mjs bao-gia du-lieu/<ma>.json <menu|web|cham-soc>` và nhờ chủ dự án quét thử mã, kiểm tra đúng tên mình trước khi gửi lần đầu.
3. Khách mặc cả: bớt hạng mục thay vì giảm giá suông. Mức giá khác bảng phải do chủ dự án quyết.
4. Chỉ ghi `da-coc` hoặc cộng `da_thu` khi chủ dự án xác nhận tiền đã vào tài khoản. Ảnh chụp màn hình chuyển khoản không đủ.
5. Nhắc thanh toán lịch sự, một lần khi giao và một lần sau 3 ngày.
6. Thuế: theo báo Tuổi Trẻ ngày 29/4/2026, Nghị định 141 nâng ngưỡng doanh thu chịu thuế của hộ và cá nhân kinh doanh lên 1 tỉ đồng một năm. Dưới ngưỡng vẫn có thể phải kê khai hoặc đăng ký kinh doanh, nên nhắc chủ dự án hỏi cơ quan thuế địa phương. Không tự kết luận thay.
