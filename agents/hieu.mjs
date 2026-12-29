// Bộ hiểu tiếng Việt chạy tại chỗ: bỏ dấu, đọc giá, tìm món gần đúng.
export const thuong = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();

// "50k", "50.000đ", "50,000 VND", "1tr2", "50 nghìn" -> số đồng
const SO = String.raw`(\d+)\s*(?:tr|triệu)\s*(\d)?(?!\d)|(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(k|nghìn|ngàn|ng)?\s*(?:đồng|vnđ|vnd|đ|₫)?(?![\p{L}\d])`;
const GIA_CUOI = new RegExp(String.raw`^(.*?)[\s:.\-–—=|…]*(?<!\d|\d[.,])(?:${SO})\s*(?:\/\s*[\p{L}]+)?\s*(\([^)]*\))?\s*$`, 'iu');
const quyDoi = (tr, le, so, k) => {
  if (tr) return Number(tr) * 1e6 + (le ? Number(le) * 1e5 : 0);
  const n = Number(so.replace(/[.,]/g, ''));
  return k || n < 1000 ? n * 1000 : n;
};
export function docGia(s) {
  const m = String(s).trim().match(new RegExp(`^(?:${SO})$`, 'iu'));
  return m ? quyDoi(m[1], m[2], m[3], m[4]) : null;
}

// Một dòng menu -> { ten, gia, moTa } hoặc null
export function docDong(dong) {
  const s = dong.replace(/^\s*(?:[-*•+]|\d{1,2}[.)](?=\s))\s*/, '').trim();
  const m = s.match(GIA_CUOI);
  if (!m) return null;
  let ten = m[1].trim(), moTa = m[6]?.slice(1, -1).trim();
  const ngoac = ten.match(/^(.*?)\s*\(([^)]+)\)$/);
  if (ngoac) { ten = ngoac[1].trim(); moTa ||= ngoac[2].trim(); }
  const gia = quyDoi(m[2], m[3], m[4], m[5]);
  if (!/\p{L}/u.test(ten) || ten.length > 80 || gia < 1000 || gia > 1e8) return null;
  return { ten: ten[0].toUpperCase() + ten.slice(1), gia, ...(moTa ? { moTa } : {}) };
}

// Đọc cả menu dán vào. Dòng không có giá được hiểu là tên nhóm.
export function docMenu(text, macDinh = 'Thực đơn') {
  const nhom = [], la = [];
  let cho = null;
  const dong = text.split(/\n|;/).map(d => d.trim()).filter(Boolean);
  // "Phở tái 50k, phở chín 50k" trên một dòng
  const ds = dong.flatMap(d => {
    const p = d.split(/,\s+/);
    return p.length > 1 && p.every(x => docDong(x)) ? p : [d];
  });
  for (const d of ds) {
    const mon = docDong(d);
    if (mon) {
      if (!nhom.length || cho) { nhom.push({ ten: cho ?? macDinh, mon: [] }); cho = null; }
      nhom.at(-1).mon.push(mon);
    } else {
      if (cho) la.push(cho);
      const t = d.replace(/[:：]\s*$/, '').trim();
      if (t.length <= 40) cho = t === t.toUpperCase() ? t[0] + t.slice(1).toLowerCase() : t[0].toUpperCase() + t.slice(1); else la.push(d);
    }
  }
  if (cho) la.push(cho);
  return { nhom, la };
}

const cach = (a, b) => {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = c;
  }
  return p.at(-1);
};
// Trả về danh sách món khớp. Một món: chắc chắn. Nhiều món: phải hỏi lại.
export function timMon(q, ten) {
  const t = thuong(ten).replace(/^(mon|dich vu)\s+/, ''), ds = (q.nhom ?? []).flatMap(n => n.mon);
  const cung = String(ten).toLowerCase().normalize('NFC').trim();
  const dung = ds.filter(m => m.ten.toLowerCase().normalize('NFC') === cung);
  if (dung.length) return dung;
  const bang = ds.filter(m => thuong(m.ten) === t);
  if (bang.length || t.length < 2) return bang;
  const chua = ds.filter(m => thuong(m.ten).includes(t));
  if (chua.length) return chua;
  return ds.filter(m => cach(thuong(m.ten), t) <= Math.floor(t.length / 5));
}

export function docGio(s) {
  const m = s.match(/(\d{1,2})\s*(?:giờ|[:hg])?\s*(\d{2})?\s*(sáng|chiều|tối)?\s*(?:-|–|đến|tới|->)\s*(\d{1,2})\s*(?:giờ|[:hg])?\s*(\d{2})?\s*(sáng|chiều|tối|đêm)?/iu);
  if (!m) return null;
  const g = (h, p, b) => { h = Number(h); if (/chiều|tối|đêm/i.test(b ?? '') && h < 12) h += 12; return h <= 24 && Number(p ?? 0) < 60 ? `${h}:${p ?? '00'}` : null; };
  const a = g(m[1], m[2], m[3]), b = g(m[4], m[5], m[6]);
  if (!a || !b) return null;
  const nghi = s.match(/nghỉ\s+(.+)$/iu)?.[1].trim();
  return `Mở cửa ${a} đến ${b}, ${nghi ? 'nghỉ ' + nghi : 'cả tuần'}`;
}
export const docSdt = s => {
  const m = s.replace(/(?<=\d)[ .\-](?=\d)/g, '').match(/(?<!\d)(?:\+?84|0)(\d{9})(?!\d)/);
  return m ? '0' + m[1] : null;
};
export function doanLoai(s) {
  const t = ` ${thuong(s)} `;
  if (/ (nail|mong|toc|spa|salon|barber|cat toc|lam dep|massage|goi dau) /.test(t)) return 'tiem';
  if (/ (ca phe|cafe|coffee|tra sua|tra|tra chanh|sinh to|nuoc ep) /.test(t)) return 'ca-phe';
  if (/ (pho|bun|com|chao|banh|lau|nuong|quan an|nha hang|mi|mien|oc|ga|vit|hu tieu|nem|xoi|an vat|do an) /.test(t)) return 'quan-an';
  return null;
}
export const NGAN_HANG = { Vietcombank: '970436', VietinBank: '970415', BIDV: '970418', Agribank: '970405', MB: '970422', Techcombank: '970407', ACB: '970416', VPBank: '970432', TPBank: '970423', Sacombank: '970403', VIB: '970441', SHB: '970443', HDBank: '970437', OCB: '970448', MSB: '970426' };
const GOI_KHAC = { vcb: 'Vietcombank', vietin: 'VietinBank', ctg: 'VietinBank', mbbank: 'MB', tcb: 'Techcombank', tech: 'Techcombank', stb: 'Sacombank' };
export function docNganHang(s) {
  const tu = thuong(s).split(/[^a-z0-9]+/);
  const ten = Object.keys(NGAN_HANG).find(k => tu.includes(k.toLowerCase())) ?? GOI_KHAC[tu.find(x => GOI_KHAC[x])];
  const so = s.replace(/(?<=\d)[ .\-](?=\d)/g, '').match(/\d{6,19}/)?.[0];
  if (!ten || !so) return null;
  const chu = s.replace(/(?<=\d)[ .\-](?=\d)/g, '').split(so)[1]?.replace(/^[\s,:\-]*(chủ tài khoản|chủ tk|tên)?[\s,:\-]*/iu, '').trim();
  return { ten, bin: NGAN_HANG[ten], soTk: so, chuTk: chu ? thuong(chu).toUpperCase() : '' };
}
