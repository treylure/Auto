// Agent thu tiền: tạo đơn, đối chiếu tiền vào, kích hoạt web.
import { randomInt } from 'node:crypto';
import { kiemTra } from '../tools/kiem-tra.mjs';
import { thuong } from './hieu.mjs';
import { vietBai } from './marketing.mjs';

const NGAY = 864e5;
const CHU = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export class LoiKhach extends Error {}

export function taoDon(kho, d, w, maGoi) {
  const g = d.goi.find(x => x.ma === maGoi);
  if (!g) throw new LoiKhach('Không có gói này.');
  let duLieu = null;
  if (maGoi === 'marketing') {
    if (!w.dang || !(w.het_han > Date.now())) throw new LoiKhach('Hãy đăng web trước khi mua agent marketing.');
  } else {
    if (w.het_han > Date.now() && w.goi === 'web' && maGoi === 'menu') throw new LoiKhach('Web đang ở gói cao hơn. Khi hết hạn bạn có thể chuyển sang Menu QR.');
    const q = { ...JSON.parse(w.nhap), goi: maGoi, dongY: true };
    const loi = kiemTra(q);
    if (loi.length) throw new LoiKhach('Web chưa đăng được: ' + loi.join('; '));
    duLieu = JSON.stringify(q);
  }
  // Bấm lại cùng một gói thì dùng lại đơn đang chờ, cập nhật nội dung mới nhất.
  const cu = kho.mot("SELECT * FROM don WHERE web=? AND goi=? AND trang_thai='cho' AND tien=? AND luc>?", w.id, maGoi, g.gia, Date.now() - 7 * NGAY);
  if (cu) { kho.chay('UPDATE don SET du_lieu=? WHERE ma=?', duLieu, cu.ma); return { ...cu, du_lieu: duLieu }; }
  const ma = 'WQN' + Array.from({ length: 8 }, () => CHU[randomInt(CHU.length)]).join('');
  kho.chay('INSERT INTO don(ma,web,goi,tien,du_lieu,luc) VALUES(?,?,?,?,?,?)', ma, w.id, maGoi, g.gia, duLieu, Date.now());
  return kho.mot('SELECT * FROM don WHERE ma=?', ma);
}

function datSlug(kho, w, ten) {
  if (w.slug) return w.slug;
  const goc = thuong(ten).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quan';
  for (let i = 1; ; i++) { const s = i === 1 ? goc : `${goc}-${i}`; if (!kho.mot('SELECT 1 FROM web WHERE slug=?', s)) return s; }
}
// Gọi trong một giao dịch của kho.
function kichHoat(kho, d, don, goc) {
  const w = kho.mot('SELECT * FROM web WHERE id=?', don.web), g = d.goi.find(x => x.ma === don.goi), nay = Date.now();
  if (don.goi === 'marketing') {
    kho.chay('UPDATE web SET mkt_han=? WHERE id=?', Math.max(nay, w.mkt_han ?? 0) + g.ngay * NGAY, w.id);
    dangBai(kho, kho.mot('SELECT * FROM web WHERE id=?', w.id), goc);
  } else {
    const q = JSON.parse(don.du_lieu), slug = datSlug(kho, w, q.ten);
    // Gia hạn cùng gói thì cộng dồn. Đổi gói thì tính lại từ hôm nay.
    const tu = w.goi === don.goi ? Math.max(nay, w.het_han ?? 0) : nay;
    kho.chay('UPDATE web SET dang=?, goi=?, slug=?, het_han=? WHERE id=?', don.du_lieu, don.goi, slug, tu + g.ngay * NGAY, w.id);
    kho.chay('INSERT INTO ban_dang(web,du_lieu,luc) VALUES(?,?,?)', w.id, don.du_lieu, nay);
  }
  kho.chay("UPDATE don SET trang_thai='da-tra', tra_luc=? WHERE ma=?", nay, don.ma);
  kho.ghi(w.id, 'thu-tien', `Đã nhận ${don.tien.toLocaleString('vi-VN')}đ, kích hoạt gói ${g.ten}.`);
}
export function dangBai(kho, w, goc) {
  const tuan = Math.floor(Date.now() / (7 * NGAY));
  if (!w.dang || kho.mot('SELECT 1 FROM bai WHERE web=? AND tuan=?', w.id, tuan)) return 0;
  const ds = vietBai(JSON.parse(w.dang), `${goc}/w/${w.slug}`, tuan);
  for (const b of ds) kho.chay('INSERT INTO bai(web,tuan,ten,chu,luc) VALUES(?,?,?,?,?)', w.id, tuan, b.ten, b.chu, Date.now());
  if (ds.length) kho.ghi(w.id, 'marketing', `Đã viết ${ds.length} bài cho tuần này.`);
  return ds.length;
}

// gd: { id, tien, noiDung }. Gửi lại cùng một id không cộng tiền lần hai.
export function nhanTien(kho, d, gd, goc) {
  return kho.giaoDich(() => {
    const cu = kho.mot('SELECT ket_qua FROM giao_dich WHERE id=?', gd.id);
    if (cu) return cu.ket_qua;
    const ma = String(gd.noiDung ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/WQN[A-Z2-9]{8}/)?.[0];
    const don = ma && kho.mot('SELECT * FROM don WHERE ma=?', ma);
    const kq = !don ? 'khong-khop' : don.trang_thai !== 'cho' ? 'don-da-dong' : gd.tien !== don.tien ? 'sai-so-tien' : 'xong';
    kho.chay('INSERT INTO giao_dich(id,don,tien,noi_dung,ket_qua,luc) VALUES(?,?,?,?,?,?)', gd.id, don?.ma ?? null, gd.tien, String(gd.noiDung ?? '').slice(0, 300), kq, Date.now());
    if (kq === 'xong') kichHoat(kho, d, don, goc);
    else kho.ghi(don?.web ?? null, 'thu-tien', `Tiền vào ${gd.tien.toLocaleString('vi-VN')}đ cần người xem: ${kq}.`);
    return kq;
  });
}
