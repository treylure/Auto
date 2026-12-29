// Agent xây web: hỏi từng bước, hiểu lệnh sửa, trả về hồ sơ mới. Không gọi mạng.
import { thuong, docGia, docMenu, docDong, timMon, docGio, docSdt, doanLoai, docNganHang } from './hieu.mjs';
import { doanY } from './mo-hinh.mjs';
import { kiemTraCau } from '../tools/kiem-tra.mjs';

const tien = n => n.toLocaleString('vi-VN') + 'đ';
const soMon = q => (q.nhom ?? []).reduce((a, n) => a + n.mon.length, 0);
const gon = (s, n) => s.replace(/\s+/g, ' ').trim().slice(0, n);
const LOAI = { 'quan-an': 'quán ăn', 'ca-phe': 'cà phê, đồ uống', tiem: 'tiệm làm đẹp' };
const HOI = {
  ten: 'Quán của bạn tên là gì?',
  loai: 'Quán bán gì: quán ăn, cà phê, hay tiệm làm đẹp?',
  nhom: 'Dán menu vào đây, mỗi dòng một món kèm giá. Ví dụ:\nĐồ uống\nTrà đá 5k\nNước sấu 20k (thêm gừng)',
  diaChi: 'Địa chỉ quán ở đâu?',
  gio: 'Quán mở cửa mấy giờ? Ví dụ: 6h đến 21h30, nghỉ thứ Hai.',
  dienThoai: 'Số điện thoại có Zalo để khách gọi và gửi đơn?',
  khauHieu: 'Một câu giới thiệu quán? Gõ "bỏ qua" nếu chưa cần.'
};
const THU_TU = Object.keys(HOI);
const thieu = q => THU_TU.find(k => k === 'nhom' ? !soMon(q) : q[k] === undefined);
const TRO_GIUP = `Tôi hiểu các câu như:
- Phở tái 50k (thêm món, hoặc đổi giá nếu đã có)
- Đổi giá phở tái thành 55k
- Tăng giá tất cả 10%
- Hết phở tái / Có lại phở tái
- Xóa phở tái
- Đổi tên quán thành Phở Lan
- Địa chỉ: 12 Lê Lợi / Giờ mở cửa: 6h đến 21h
- Tài khoản: Vietcombank 0123456789 NGUYEN VAN A
- Hoàn tác`;
export const loiChao = q => q && Object.keys(q).length ? tiep(q) : `Chào bạn, tôi là agent xây web. Trả lời vài câu là có web xem thử ngay.\n\n${HOI.ten}`;

function tiep(q) {
  const k = thieu(q);
  return k ? HOI[k] : `Web đã đủ thông tin, có ${soMon(q)} món. Xem thử bên cạnh, cần sửa gì cứ nhắn. Khi ưng ý, bấm "Đăng web".`;
}
function themMon(q, nhomMoi) {
  let them = 0, doi = 0;
  q.nhom ??= [];
  for (const g of nhomMoi) for (const m of g.mon) {
    const cu = q.nhom.flatMap(n => n.mon).find(x => x.ten.toLowerCase().normalize('NFC') === m.ten.toLowerCase().normalize('NFC'));
    if (cu) { Object.assign(cu, m); doi++; continue; }
    let n = q.nhom.find(x => thuong(x.ten) === thuong(g.ten));
    if (!n) q.nhom.push(n = { ten: g.ten, mon: [] });
    n.mon.push(m); them++;
  }
  return [them && `Đã thêm ${them} món.`, doi && `Đã cập nhật ${doi} món có sẵn.`].filter(Boolean).join(' ');
}
const motMon = (q, ten, lam) => {
  const ds = timMon(q, ten);
  if (!ds.length) return { loi: `Tôi không thấy món "${gon(ten, 40)}" trong menu.` };
  if (ds.length > 1) return { loi: `Có ${ds.length} món gần giống: ${ds.slice(0, 6).map(m => m.ten).join(', ')}. Bạn ghi đủ tên món giúp tôi.` };
  return { bao: lam(ds[0]) };
};
const datChu = (q, k, v, nhan) => {
  const s = gon(v, k === 'khauHieu' ? 140 : 120);
  if (!s) return { loi: `Bạn ghi thêm ${nhan} giúp tôi.` };
  const c = kiemTraCau(s);
  if (k === 'khauHieu' && c) return { loi: `${c}. Bạn viết lại câu khác giúp tôi.` };
  q[k] = s;
  return { bao: `Đã ghi ${nhan}: ${s}.` };
};

// Đoán kiểu web từ tên quán hoặc tên món, để đỡ phải hỏi.
const doanKieu = (q, s) => {
  const l = !q.loai && doanLoai(s);
  if (!l) return '';
  q.loai = l;
  return ` Tôi chọn kiểu web ${LOAI[l]}, muốn đổi thì nhắn "loại quán: ...".`;
};
const datTen = (q, v) => { const r = datChu(q, 'ten', v, 'tên quán'); return r.loi ? r : { bao: r.bao + doanKieu(q, v) }; };

// Mỗi luật: [mẫu trên câu gốc, hàm xử lý]. Luật đứng trước được ưu tiên.
const LUAT = [
  [/^(?:giúp|help|trợ giúp|hướng dẫn|làm được gì)/iu, () => ({ bao: TRO_GIUP, dung: true })],
  [/(?:bao nhiêu tiền|giá (?:dịch vụ|gói|web)|chi phí|phí bao nhiêu)/iu, (q, m, c) => ({ bao: c.gia, dung: true })],
  [/hoàn (?:lại )?tiền/iu, () => ({ bao: 'Web chưa đăng thì được hoàn 100%. Web đã đăng được hoàn trong 7 ngày đầu. Xem mục Điều khoản để gửi yêu cầu.', dung: true })],
  [/(?:gặp người|nhân viên|hỗ trợ viên|khiếu nại)/iu, (q, m, c) => ({ bao: c.lienHe, dung: true })],
  [/^(?:tăng|giảm) giá (?:tất cả|toàn bộ|hết|cả menu)\D*(\d{1,2})\s*%/iu, (q, m) => {
    if (!soMon(q)) return { loi: 'Menu chưa có món nào.' };
    const h = /^tăng/iu.test(m[0]) ? 1 + m[1] / 100 : 1 - m[1] / 100;
    for (const n of q.nhom) for (const x of n.mon) x.gia = Math.max(1000, Math.round(x.gia * h / 1000) * 1000);
    return { bao: `Đã ${m[0].toLowerCase().startsWith('t') ? 'tăng' : 'giảm'} giá ${soMon(q)} món ${m[1]}%, làm tròn đến nghìn đồng.` };
  }],
  [/^(?:đổi|sửa|đặt|cập nhật|tăng|giảm)?\s*giá\s+(?:món\s+|của\s+)?(.+?)\s+(?:thành|lên|xuống|còn|là|=)\s*(.+)$/iu, (q, m) => {
    const g = docGia(m[2]);
    if (!g || g < 1000) return { loi: 'Tôi chưa đọc được giá mới. Ví dụ: đổi giá phở tái thành 55k.' };
    return motMon(q, m[1], x => { const cu = x.gia; x.gia = g; return `${x.ten}: ${tien(cu)} thành ${tien(g)}.`; });
  }],
  [/^(?:xóa|xoá|bỏ món|bỏ|gỡ)\s+(?!qua)(?:món\s+|dịch vụ\s+)?(.+)$/iu, (q, m) => motMon(q, m[1], x => {
    q.nhom = q.nhom.map(n => ({ ...n, mon: n.mon.filter(y => y !== x) })).filter(n => n.mon.length);
    return `Đã xóa ${x.ten}.`;
  })],
  [/^(?:có lại|còn lại|còn|bán lại)\s+(?:món\s+)?(.+)$/iu, (q, m) => motMon(q, m[1], x => { delete x.het; return `${x.ten} đã bán lại.`; })],
  [/^(?:hết|tạm hết|hết món|ngừng bán)\s+(?:món\s+)?(.+)$/iu, (q, m) => motMon(q, m[1], x => { x.het = true; return `Đã ghi ${x.ten} tạm hết.`; })],
  [/^(?:đổi|sửa) tên (?:món\s+)(.+?)\s+thành\s+(.+)$/iu, (q, m) => motMon(q, m[1], x => { const cu = x.ten; x.ten = gon(m[2], 80); return `Đã đổi tên ${cu} thành ${x.ten}.`; })],
  [/^(?:(?:đổi|sửa)\s+)?tên (?:quán|tiệm)\s*(?:thành|là|:)\s*(.+)$/iu, (q, m) => datTen(q, m[1])],
  [/^(?:(?:đổi|sửa)\s+)?địa chỉ\s*(?:thành|là|:)?\s*(.+)$/iu, (q, m) => datChu(q, 'diaChi', m[1], 'địa chỉ')],
  [/^(?:(?:đổi|sửa)\s+)?(?:khẩu hiệu|câu giới thiệu)\s*(?:thành|là|:)?\s*(.+)$/iu, (q, m) => datChu(q, 'khauHieu', m[1], 'câu giới thiệu')],
  [/^(?:(?:đổi|sửa)\s+)?(?:giờ mở cửa|giờ|mở cửa)\s*(?:thành|là|từ|:)?\s*(.+)$/iu, (q, m) => {
    const g = docGio(m[1]);
    if (!g) return { loi: 'Tôi chưa đọc được giờ. Ví dụ: 6h đến 21h30.' };
    q.gio = g; return { bao: `Đã ghi giờ: ${g}.` };
  }],
  [/^(?:(?:đổi|sửa)\s+)?zalo\b\s*(?:thành|là|:)?\s*(.+)$/iu, (q, m) => {
    const s = docSdt(m[1]); if (!s) return { loi: 'Số Zalo cần đủ 10 chữ số.' };
    q.zalo = s; return { bao: `Đã ghi Zalo: ${s}.` };
  }],
  [/^(?:(?:đổi|sửa)\s+)?(?:số điện thoại|điện thoại|sđt|sdt)\s*(?:thành|là|:)?\s*(.+)$/iu, (q, m) => {
    const s = docSdt(m[1]); if (!s) return { loi: 'Số điện thoại cần đủ 10 chữ số.' };
    q.dienThoai = s; return { bao: `Đã ghi số điện thoại: ${s}.` };
  }],
  [/^(?:(?:đổi|sửa)\s+)?(?:tài khoản|stk|số tài khoản|ngân hàng|ck)\b\s*(?:thành|là|:)?\s*(.+)$/iu, (q, m) => {
    const n = docNganHang(m[1]);
    if (!n) return { loi: 'Bạn ghi theo mẫu: Tài khoản: Vietcombank 0123456789 NGUYEN VAN A' };
    if (!n.chuTk) return { loi: 'Bạn ghi thêm tên chủ tài khoản ở cuối giúp tôi.' };
    q.nganHang = n; return { bao: `Đã ghi tài khoản ${n.ten} ${n.soTk}, ${n.chuTk}. Hãy quét thử mã trên web và xem đúng tên người nhận chưa.` };
  }],
  [/^loại(?: quán)?\s*(?:là|:)?\s*(.+)$/iu, (q, m) => {
    const l = doanLoai(m[1]); if (!l) return { loi: HOI.loai };
    q.loai = l; return { bao: `Đã chọn kiểu web: ${LOAI[l]}.` };
  }]
];

// Các món có tên nằm trong câu, ưu tiên tên dài nhất ("phở tái lăn" hơn "phở tái").
function monTrongCau(q, s) {
  const co = x => ` ${thuong(s).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ')} `.includes(` ${thuong(x)} `);
  const ds = (q.nhom ?? []).flatMap(n => n.mon).filter(m => co(m.ten));
  return ds.filter(m => !ds.some(x => x !== m && thuong(x.ten).includes(thuong(m.ten)) && x.ten.length > m.ten.length));
}
function giaTrongCau(s, ten = '') {
  const conLai = thuong(s).replace(thuong(ten), ' ');
  const ds = [...conLai.matchAll(/(?<![\d.,])(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(k|nghin|ngan|dong|d)?(?![a-z0-9])/g)];
  if (ds.length !== 1) return null;
  const g = docGia(ds[0][0].replace(/nghin|ngan/, 'k').replace(/dong|d$/, '').trim());
  return g >= 1000 && g <= 1e8 ? g : null;
}

// q: hồ sơ hiện tại. Trả về { q, tra, doi }. Không sửa q gốc.
export function agentXay(goc, cau, canh = {}) {
  const q = structuredClone(goc), s = cau.trim(), k = thieu(q);
  const xong = (bao, doi = true) => ({ q: doi ? q : goc, tra: doi && k ? `${bao}\n\n${tiep(q)}` : bao, doi });
  if (!s) return xong('Bạn nhắn nội dung cần sửa giúp tôi.', false);
  if (!s.includes('\n')) for (const [mau, lam] of LUAT) {
    const m = s.match(mau);
    if (!m) continue;
    const r = lam(q, m, canh);
    if (r.loi || r.dung) return xong(r.loi ?? r.bao, false);
    return xong(r.bao);
  }
  // Đang hỏi thông tin nào thì hiểu câu trả lời theo thông tin đó.
  if (k === 'ten' && !s.includes('\n')) {
    const ten = s.replace(/^(?:quán|tiệm)?\s*(?:của )?(?:tôi|em|mình)?\s*(?:tên)?\s*(?:là|:)\s*/iu, '');
    const r = datTen(q, ten);
    return r.loi ? xong(r.loi, false) : xong(r.bao);
  }
  if (k === 'loai') { const l = doanLoai(s); if (l) { q.loai = l; return xong(`Đã chọn kiểu web: ${LOAI[l]}.`); } if (!docDong(s)) return xong(HOI.loai, false); }
  if (k === 'gio') { const g = docGio(s); if (g) { q.gio = g; return xong(`Đã ghi giờ: ${g}.`); } }
  if (k === 'dienThoai') { const d = docSdt(s); if (d) { q.dienThoai = d; return xong(`Đã ghi số điện thoại: ${d}.`); } }
  if (k === 'diaChi' && !s.includes('\n')) { const r = datChu(q, 'diaChi', s, 'địa chỉ'); return xong(r.bao); }
  if (k === 'khauHieu' && !s.includes('\n') && !docDong(s)) {
    if (/^(?:bỏ qua|không|chưa|thôi)/iu.test(s)) { q.khauHieu = ''; return xong('Được, bỏ qua câu giới thiệu.'); }
    const r = datChu(q, 'khauHieu', s, 'câu giới thiệu');
    return r.loi ? xong(r.loi, false) : xong(r.bao);
  }
  const { nhom, la } = docMenu(s, q.nhom?.at(-1)?.ten ?? (q.loai === 'tiem' ? 'Dịch vụ' : 'Thực đơn'));
  if (nhom.length) return xong(themMon(q, nhom) + doanKieu(q, nhom.flatMap(n => n.mon.map(m => m.ten)).join(' ')) + (la.length ? ` Tôi chưa hiểu: ${la.slice(0, 5).map(x => `"${gon(x, 40)}"`).join(', ')}.` : ''));
  // Câu nói tự nhiên: mô hình đoán ý, tên món và giá lấy từ chính câu nói.
  const y = doanY(s);
  if (y) {
    const mon = monTrongCau(q, s), gia = giaTrongCau(s, mon[0]?.ten);
    if (['gia', 'het', 'con', 'xoa'].includes(y.y) && mon.length > 1) return xong(`Bạn muốn nói món nào: ${mon.map(m => m.ten).join(', ')}?`, false);
    const m = mon[0];
    if (m && y.y === 'gia' && gia) { const cu = m.gia; m.gia = gia; return xong(`${m.ten}: ${tien(cu)} thành ${tien(gia)}.`); }
    if (m && y.y === 'het') { m.het = true; return xong(`Đã ghi ${m.ten} tạm hết.`); }
    if (m && y.y === 'con') { delete m.het; return xong(`${m.ten} đã bán lại.`); }
    if (m && y.y === 'xoa') return xong(`Bạn muốn xóa hẳn ${m.ten}? Nhắn "xóa ${m.ten}" để xác nhận.`, false);
    if (y.y === 'gio') { const g = docGio(s); if (g) { q.gio = g; return xong(`Đã ghi giờ: ${g}.`); } }
    if (y.y === 'hoiGia') return xong(canh.gia ?? '', false);
    if (y.y === 'dang') return xong(k ? `Còn thiếu một chút trước khi đăng. ${HOI[k]}` : 'Bấm nút "Đăng web" để chọn gói và lấy mã thanh toán.', false);
  }
  return xong(k ? `Tôi chưa hiểu câu này. ${HOI[k]}` : `Tôi chưa hiểu câu này.\n\n${TRO_GIUP}`, false);
}
export const conThieu = thieu;
