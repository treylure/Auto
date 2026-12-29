// Kiểm tra hồ sơ quán trước khi dựng web. Trả về danh sách lỗi (rỗng = đạt).
export const LOAI = ['quan-an', 'ca-phe', 'tiem'];
// Từ ngữ tuyệt đối trong quảng cáo cần tài liệu chứng minh theo Luật Quảng cáo.
const TUYET_DOI = /(nhất|duy nhất|tốt nhất|số một|số 1)(?![\p{L}\d])/iu;
const CHUA_BENH = /(chữa (khỏi|bệnh)|trị dứt|đặc trị|khỏi hẳn|cam kết khỏi)/iu;

export const kiemTraCau = c => TUYET_DOI.test(c) ? `Câu "${c}" dùng từ tuyệt đối, cần tài liệu chứng minh` : CHUA_BENH.test(c) ? `Câu "${c}" hứa hẹn chữa bệnh` : null;

export function kiemTra(q) {
  const loi = [];
  const can = (ok, m) => ok || loi.push(m);
  can(q.ten?.trim(), 'Thiếu "ten"');
  can(LOAI.includes(q.loai), `"loai" phải là một trong: ${LOAI.join(', ')}`);
  can(q.diaChi?.trim(), 'Thiếu "diaChi"');
  can(q.gio?.trim(), 'Thiếu "gio" (giờ mở cửa)');
  if (!q.demo) {
    can(/^0\d{9}$/.test(q.dienThoai ?? ''), '"dienThoai" phải gồm 10 chữ số, bắt đầu bằng 0');
    can(q.dongY === true, 'Chưa có "dongY": true (chủ quán đồng ý dùng tên, thông tin và ảnh)');
  }
  if (q.goi) can(['menu', 'web'].includes(q.goi), '"goi" phải là menu hoặc web');
  if (q.goi === 'menu') can((q.nhom ?? []).flatMap(n => n.mon ?? []).length <= 40, 'Gói Menu QR tối đa 40 món');
  if (q.zalo) can(/^0\d{9}$/.test(q.zalo), '"zalo" phải gồm 10 chữ số');
  if (q.url) can(/^https:\/\/[^\s"<>]+$/.test(q.url), '"url" phải bắt đầu bằng https://');
  can(Array.isArray(q.nhom) && q.nhom.length, 'Thiếu "nhom" (danh sách món)');
  for (const n of q.nhom ?? []) {
    can(n.ten?.trim(), 'Có nhóm món chưa đặt tên');
    can(n.mon?.length, `Nhóm "${n.ten}" chưa có món`);
    for (const m of n.mon ?? []) {
      can(m.ten?.trim(), `Có món chưa đặt tên trong nhóm "${n.ten}"`);
      can(Number.isInteger(m.gia) && m.gia > 0, `Giá của "${m.ten}" phải là số nguyên dương (đồng)`);
    }
  }
  const chu = [q.khauHieu, q.gioiThieu, ...(q.nhom ?? []).flatMap(n => (n.mon ?? []).map(m => m.moTa))].filter(Boolean);
  for (const c of chu) {
    if (TUYET_DOI.test(c) && !q.chungMinh) loi.push(`Câu "${c}" dùng từ tuyệt đối. Hãy viết lại, hoặc ghi tài liệu chứng minh vào "chungMinh"`);
    if (CHUA_BENH.test(c)) loi.push(`Câu "${c}" hứa hẹn chữa bệnh. Hãy viết lại`);
  }
  return loi;
}
