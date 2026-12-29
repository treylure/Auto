import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crc16, vietqr } from '../tools/vietqr.mjs';
import { kiemTra } from '../tools/kiem-tra.mjs';
import { trangQuan } from '../tools/trang-quan.mjs';

const mau = () => JSON.parse(readFileSync(new URL('../mau/1-pho-bep-lua.json', import.meta.url)));

test('CRC16 đúng giá trị kiểm tra chuẩn CCITT-FALSE', () => assert.equal(crc16('123456789'), '29B1'));
test('VietQR có số tiền và nội dung không dấu', () => {
  const s = vietqr({ bin: '970403', soTk: '0011012345678', soTien: 245000, noiDung: 'Cọc Phở Đỏ' });
  assert.match(s, /^000201010212/);
  assert.match(s, /5406245000/);
  assert.match(s, /0810Coc Pho do/);
  assert.equal(crc16(s.slice(0, -4)), s.slice(-4));
});
test('VietQR từ chối dữ liệu sai', () => {
  assert.throws(() => vietqr({ bin: '97', soTk: '123456' }));
  assert.throws(() => vietqr({ bin: '970403', soTk: '123456', soTien: -1 }));
});
test('quán thật phải có đồng ý và số điện thoại', () => {
  const q = { ...mau(), demo: false };
  assert.equal(kiemTra(q).length, 2);
  assert.deepEqual(kiemTra({ ...q, dongY: true, dienThoai: '0900000000' }), []);
});
test('chặn quảng cáo tuyệt đối và hứa chữa bệnh', () => {
  assert.equal(kiemTra({ ...mau(), khauHieu: 'Phở ngon nhất Hà Nội' }).length, 1);
  assert.equal(kiemTra({ ...mau(), khauHieu: 'Trà chữa khỏi mất ngủ' }).length, 1);
});
test('không chèn được mã HTML qua tên món', () => {
  const q = mau();
  q.nhom[0].mon[0].ten = '</script><img src=x onerror=alert(1)>';
  const h = trangQuan(q);
  assert.ok(!h.includes('<img'));
  assert.equal(h.match(/<\/script>/g).length, 1);
});
test('gói Menu QR không có nút đặt hàng', () => {
  const h = trangQuan({ ...mau(), goi: 'menu' });
  assert.ok(!h.includes('data-i="0"') && !h.includes('id="don"') && !h.includes('<script'));
  assert.ok(h.includes('Phở tái'));
});
