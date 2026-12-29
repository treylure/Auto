---
name: tim-khach
description: Lập danh sách khách tiềm năng, soạn tin nhắn riêng cho từng quán, theo dõi ai cần nhắn lại và việc cần làm hôm nay.
---
Sổ khách là `du-lieu/so-khach.csv`, các cột: `ma,ten,loai,kenh,nguon,trang_thai,ngay_lien_he,hen_lai,gia_tri,da_thu,ghi_chu`. Trạng thái: `moi`, `da-nhan`, `quan-tam`, `da-coc`, `da-giao`, `tu-choi`.

Khi được hỏi "hôm nay làm gì": đọc sổ, liệt kê khách có `hen_lai` tới hạn, rồi đề xuất khách mới. Báo số đã nhắn, số trả lời, số tiền đã thu, lấy đúng từ sổ.

Thứ tự ưu tiên: quán quen của chủ dự án, quán đi bộ tới được, quán do khách cũ giới thiệu, nhóm Facebook cho phép đăng dịch vụ.

Soạn tin:
- Mỗi tin viết riêng cho một quán, nêu một điều có thật mà chủ dự án tự thấy (menu giấy cũ, khách hay hỏi giá).
- Dưới 60 từ, xưng tên thật, nói rõ đây là lời chào dịch vụ, kèm trang mẫu, kết bằng một câu hỏi dễ trả lời.
- Chủ dự án tự gửi. Khách từ chối thì ghi `tu-choi` và không nhắn nữa. Không trả lời thì nhắn lại tối đa một lần, sau 3 ngày.
- Không gửi tin SMS hay gọi quảng cáo khi chưa có đồng ý.

Mẫu để viết lại cho hợp từng quán:
> Chào anh/chị, em là [tên], ở gần quán mình. Em thấy [điều có thật]. Em nhận làm trang menu quét mã QR, khách xem món và gửi đơn qua Zalo, giá từ 490.000đ. Đây là trang mẫu: [link]. Anh/chị có muốn em làm thử với 5 món của quán không ạ?
