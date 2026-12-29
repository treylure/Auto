#!/usr/bin/env node
// Lệnh: mau | quan <file.json> [số bàn] | bao-gia <file.json> <mã gói>
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kiemTra } from './kiem-tra.mjs';
import { trangQuan, toQr } from './trang-quan.mjs';
import { trangBanHang, trangBaoGia } from './trang-ban-hang.mjs';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const doc = f => JSON.parse(readFileSync(f, 'utf8'));
const dv = () => doc(join(goc, 'dich-vu.json'));
const ghi = (f, s) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); console.log('Đã tạo', f); };
const docQuan = f => {
  const q = doc(f), loi = kiemTra(q);
  if (loi.length) throw new Error(`${f} chưa đạt:\n- ${loi.join('\n- ')}`);
  return q;
};
const [lenh, file, thamSo] = process.argv.slice(2);
try {
  if (lenh === 'mau') {
    const nen = { 'quan-an': '#b3261e', 'ca-phe': '#0f5a55', tiem: '#a83f55' };
    const ds = readdirSync(join(goc, 'mau')).filter(f => f.endsWith('.json')).sort().map(f => {
      const q = docQuan(join(goc, 'mau', f)), ra = basename(f, '.json') + '.html';
      ghi(join(goc, 'dist/ban-hang', ra), trangQuan(q));
      return { file: ra, ten: q.ten, nen: nen[q.loai] };
    });
    const d = dv();
    ghi(join(goc, 'dist/ban-hang/index.html'), trangBanHang(d, ds));
    if (!d.zalo) console.warn('CHÚ Ý: chưa điền "zalo" trong dich-vu.json, trang bán hàng còn là bản nháp.');
  } else if (lenh === 'quan' && file) {
    const q = docQuan(file), ra = join(goc, 'dist', basename(file, '.json'));
    const soBan = thamSo === undefined ? 0 : Number(thamSo);
    if (!Number.isInteger(soBan) || soBan < 0 || soBan > 200) throw new Error('Số bàn phải từ 0 đến 200');
    ghi(join(ra, 'index.html'), trangQuan(q));
    if (q.url) {
      ghi(join(ra, 'in/qr.html'), toQr(q));
      for (let b = 1; b <= soBan; b++) ghi(join(ra, `in/ban-${b}.html`), toQr(q, String(b)));
    } else console.warn('Chưa có "url" nên chưa tạo mã QR để in.');
  } else if (lenh === 'bao-gia' && file) {
    const q = docQuan(file), d = dv(), g = d.goi.find(x => x.ma === thamSo);
    if (!g) throw new Error('Mã gói phải là: ' + d.goi.map(x => x.ma).join(', '));
    ghi(join(goc, 'dist', basename(file, '.json'), `bao-gia-${g.ma}.html`), trangBaoGia(d, q, g, new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })));
  } else throw new Error('Cách dùng:\n  node tools/auto.mjs mau\n  node tools/auto.mjs quan <file.json> [số bàn]\n  node tools/auto.mjs bao-gia <file.json> <menu|web|cham-soc>');
} catch (e) { console.error(e.message); process.exit(1); }
