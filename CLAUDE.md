# Web Quán Nhỏ

Trả lời chủ dự án bằng tiếng Việt, ngắn gọn. Xem kiến trúc trong README.md.

- `npm install`, `npm test` trước mỗi commit. `npm start` để chạy.
- Agent phải chạy tại chỗ. Không thêm API AI trả phí khi chủ dự án chưa yêu cầu.
- Dạy agent hiểu câu mới: thêm câu mẫu vào `MAU` trong `agents/mo-hinh.mjs`, hoặc luật vào `LUAT` trong `agents/xay.mjs`, kèm bài kiểm tra.
- Không chắc món nào thì agent hỏi lại, không đoán. Xóa món phải có câu lệnh rõ.
- Dữ liệu khách nhập luôn đi qua `esc()` hoặc `textContent`.
- Tiền: chỉ kích hoạt khi đúng mã đơn và đúng số tiền, một giao dịch chỉ tính một lần.
- Không gửi tin hàng loạt, không cào dữ liệu, không bịa đánh giá hay số khách.
- Repo có thể đang công khai: không commit `.env`, `du-lieu/`, số tài khoản, thông tin khách.
