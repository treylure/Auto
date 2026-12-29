// Agent marketing: viết bài từ dữ liệu thật của quán. Chủ quán tự đăng.
const tien = n => n.toLocaleString('vi-VN') + 'đ';
const chon = (ds, n) => ds[((n % ds.length) + ds.length) % ds.length];

export function vietBai(q, url, tuan) {
  const mon = q.nhom.flatMap(n => n.mon.filter(m => !m.het).map(m => ({ ...m, nhom: n.ten })));
  if (!mon.length) return [];
  const lich = q.loai === 'tiem';
  const a = chon(mon, tuan * 3), b = chon(mon, tuan * 3 + 1), c = chon(mon, tuan * 3 + 2);
  const cuoi = `${q.diaChi}\n${q.gio}\nXem ${lich ? 'dịch vụ và đặt lịch' : 'thực đơn'}: ${url}`;
  const chi = x => `${x.ten}, ${tien(x.gia)}.${x.moTa ? ` ${x.moTa}.` : ''}`;
  const mo = lich
    ? ['Tuần này bạn định làm gì cho mình?', 'Còn lịch trống trong tuần, nhắn quán để giữ chỗ.', 'Đặt lịch trước để không phải chờ.']
    : ['Hôm nay ăn uống gì?', 'Bạn hay gọi món nào ở quán?', 'Ghé quán một lát nhé.'];
  const nhom = chon(q.nhom, tuan);
  const ds = nhom.mon.filter(m => !m.het).slice(0, 6);
  return [
    { ten: 'Giới thiệu một món', chu: `${chon(mo, tuan)}\n\n${chi(a)}\n\n${q.ten}\n${cuoi}` },
    { ten: `Danh sách ${nhom.ten.toLowerCase()}`, chu: `${nhom.ten} tại ${q.ten}:\n${(ds.length ? ds : [b]).map(m => `- ${m.ten}: ${tien(m.gia)}`).join('\n')}\n\n${cuoi}` },
    { ten: 'Hỏi khách', chu: `${b.ten} hay ${c === b ? a.ten : c.ten}? Bạn chọn ${lich ? 'dịch vụ' : 'món'} nào, bình luận cho quán biết nhé.\n\n${q.ten}\n${cuoi}` }
  ];
}

// Bài cho chính dịch vụ, để chủ dịch vụ đăng.
export function baiDichVu(d, url, tuan) {
  const g = d.goi[0];
  return [
    `Quán nhỏ vẫn có web riêng: nhắn tên quán, dán menu, xem thử ngay, không mất phí khi xem thử. Đăng web từ ${tien(g.gia)} ${g.ky}.\nThử tại: ${url}`,
    `Mỗi lần đổi giá lại in menu mới? Với menu QR, bạn nhắn "đổi giá phở tái thành 55k", xem lại rồi bấm đăng.\nThử tại: ${url}`,
    `Khách quét mã ở bàn, xem món và gửi đơn qua Zalo của quán, không cần cài ứng dụng.\nXem quán mẫu: ${url}#mau`
  ].map((_, i, ds) => ds[(i + tuan) % ds.length]);
}
