// Agent bảo trì: chạy mỗi giờ. Kiểm tra web, khôi phục bản tốt, viết bài tuần mới, sao lưu.
import { join } from 'node:path';
import { existsSync, readdirSync, unlinkSync, mkdirSync } from 'node:fs';
import { kiemTra } from '../tools/kiem-tra.mjs';
import { trangQuan } from '../tools/trang-quan.mjs';
import { dangBai } from './thu-tien.mjs';

const NGAY = 864e5;
const tot = s => { try { const q = JSON.parse(s); return !kiemTra(q).length && trangQuan(q).includes('</html>'); } catch { return false; } };

export function baoTri(kho, { goc, thuMuc }) {
  const nay = Date.now(), kq = { kiemTra: 0, khoiPhuc: 0, bai: 0, don: 0 };
  for (const w of kho.ds('SELECT * FROM web WHERE dang IS NOT NULL')) {
    try {
      kq.kiemTra++;
      if (!tot(w.dang)) {
        const b = kho.ds('SELECT * FROM ban_dang WHERE web=? ORDER BY so DESC LIMIT 20', w.id).find(x => tot(x.du_lieu));
        if (b) { kho.chay('UPDATE web SET dang=? WHERE id=?', b.du_lieu, w.id); kho.ghi(w.id, 'bao-tri', 'Web lỗi, đã tự khôi phục bản tốt gần nhất.'); kq.khoiPhuc++; w.dang = b.du_lieu; }
        else kho.ghi(w.id, 'bao-tri', 'Web lỗi và không còn bản tốt, cần người xem.');
      }
      if (w.mkt_han > nay && w.het_han > nay && !w.khoa_boi) kq.bai += dangBai(kho, w, goc);
    } catch (e) { kho.ghi(w.id, 'bao-tri', 'Kiểm tra gặp lỗi: ' + e.message); }
  }
  kq.don = Number(kho.chay("UPDATE don SET trang_thai='huy' WHERE trang_thai='cho' AND luc<?", nay - 30 * NGAY).changes);
  // Bản nháp bỏ quên 90 ngày, chưa từng có đơn: xóa để không giữ dữ liệu thừa.
  for (const { id } of kho.ds('SELECT id FROM web WHERE dang IS NULL AND sua<? AND id NOT IN (SELECT web FROM don)', nay - 90 * NGAY)) kho.giaoDich(() => {
    for (const t of ['chat', 'ban_nhap', 'nhat_ky']) kho.chay(`DELETE FROM ${t} WHERE web=?`, id);
    kho.chay('DELETE FROM web WHERE id=?', id);
  });
  if (thuMuc !== ':memory:') {
    const tm = join(thuMuc, 'sao-luu'); mkdirSync(tm, { recursive: true });
    const f = join(tm, `kho-${new Date().toISOString().slice(0, 10)}.db`);
    if (!existsSync(f)) {
      kho.db.prepare('VACUUM INTO ?').run(f);
      for (const x of readdirSync(tm).filter(x => /^kho-\d{4}-\d\d-\d\d\.db$/.test(x)).sort().slice(0, -7)) unlinkSync(join(tm, x));
      kho.ghi(null, 'bao-tri', 'Đã sao lưu dữ liệu hôm nay.');
    }
  }
  return kq;
}
// Lời nhắc hiện trong trang quản lý của chủ quán.
export function nhac(w) {
  const r = [], nay = Date.now(), q = JSON.parse(w.dang ?? w.nhap);
  if (w.het_han) { const n = Math.ceil((w.het_han - nay) / NGAY); if (n <= 0) r.push('Web đã hết hạn và đang tạm ngừng. Gia hạn để mở lại, dữ liệu vẫn còn.'); else if (n <= 14) r.push(`Web còn ${n} ngày. Gia hạn sớm được cộng dồn.`); }
  const mon = (q.nhom ?? []).flatMap(n => n.mon);
  if (w.dang && mon.length && mon.every(m => m.het)) r.push('Tất cả món đang ghi tạm hết, khách không đặt được.');
  if (w.dang && nay - w.sua > 60 * NGAY) r.push('Menu chưa đổi 60 ngày. Bạn xem lại giá còn đúng không.');
  return r;
}
