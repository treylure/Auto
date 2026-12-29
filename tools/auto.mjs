#!/usr/bin/env node
// Lệnh: quan <file.json> [số bàn]. Xuất web của một quán ra file, không cần máy chủ.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kiemTra } from './kiem-tra.mjs';
import { trangQuan, toQr } from './trang-quan.mjs';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const doc = f => JSON.parse(readFileSync(f, 'utf8'));
const ghi = (f, s) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); console.log('Đã tạo', f); };
const docQuan = f => {
  const q = doc(f), loi = kiemTra(q);
  if (loi.length) throw new Error(`${f} chưa đạt:\n- ${loi.join('\n- ')}`);
  return q;
};
const [lenh, file, thamSo] = process.argv.slice(2);
try {
  if (lenh === 'quan' && file) {
    const q = docQuan(file), ra = join(goc, 'dist', basename(file, '.json'));
    const soBan = thamSo === undefined ? 0 : Number(thamSo);
    if (!Number.isInteger(soBan) || soBan < 0 || soBan > 200) throw new Error('Số bàn phải từ 0 đến 200');
    ghi(join(ra, 'index.html'), trangQuan(q));
    if (q.url) {
      ghi(join(ra, 'in/qr.html'), toQr(q));
      for (let b = 1; b <= soBan; b++) ghi(join(ra, `in/ban-${b}.html`), toQr(q, String(b)));
    } else console.warn('Chưa có "url" nên chưa tạo mã QR để in.');
  } else throw new Error('Cách dùng:\n  node tools/auto.mjs quan <file.json> [số bàn]');
} catch (e) { console.error(e.message); process.exit(1); }
