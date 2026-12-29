import test from 'node:test';
import assert from 'node:assert/strict';
import { taoMayChu } from '../server.mjs';
import { baoTri } from '../agents/bao-tri.mjs';

const ch = { goc: 'https://thu.vn', thuMuc: ':memory:', quanTri: 'khoa-quan-tri-rat-dai', sepay: 'bi-mat', zalo: '0900000000', chuDichVu: 'Người Bán', nganHang: { bin: '970403', soTk: '0011012345678', chuTk: 'NGUYEN VAN A' } };
const { s, kho } = taoMayChu(ch);
await new Promise(r => s.listen(0, r));
const g = `http://localhost:${s.address().port}`;
test.after(() => { s.close(); s.closeAllConnections(); });
const api = async (c, p, than, khoa) => { const r = await fetch(g + p, { method: c, headers: khoa ? { authorization: khoa } : {}, body: than && JSON.stringify(than) }); return { ma: r.status, ...(await r.json()) }; };
const taoQuan = async ten => {
  const b = 'Bearer ' + (await api('POST', '/api/web')).khoa; let t;
  for (const chu of [`Tên quán: ${ten}`, 'Phở tái 50k\nTrà đá 5k', '12 Lê Lợi', '6h-21h', '0901234567', 'bỏ qua']) t = await api('POST', '/api/chat', { chu }, b);
  if (!t.du) t = await api('POST', '/api/chat', { chu: 'loại quán: phở' }, b);
  assert.equal(t.du, true, t.chat.at(-1).chu); return b;
};
const tra = (id, tien, nd, khoa = 'Apikey bi-mat') => api('POST', '/api/sepay', { id, transferType: 'in', transferAmount: tien, content: nd, accountNumber: ch.nganHang.soTk }, khoa);

test('từ chat đến web chạy, tiền vào tự kích hoạt', async () => {
  const b = await taoQuan('Phở Lan');
  assert.equal((await api('POST', '/api/don', { goi: 'web' }, b)).ma, 400); // chưa đồng ý
  const don = await (await fetch(g + '/api/don', { method: 'POST', headers: { authorization: b }, body: JSON.stringify({ goi: 'web', dongY: true }) })).json();
  assert.equal(don.tien, 1290000);
  assert.equal((await fetch(g + '/w/pho-lan')).status, 404);
  assert.equal((await tra(1, 1290000, 'CK ' + don.ma, 'Apikey sai')).ma, 401);
  await tra(2, 1000, 'CK ' + don.ma); // thiếu tiền
  assert.equal((await api('GET', '/api/don?ma=' + don.ma, null, b)).trangThai, 'cho');
  await tra(3, 1290000, `MBVCB.123.${don.ma}.CT tu 01`); await tra(3, 1290000, don.ma);
  const t = await api('GET', '/api/web', null, b);
  assert.equal(t.chay, true); assert.ok(t.hetHan < Date.now() + 366 * 864e5);
  const h = await (await fetch(g + '/w/pho-lan')).text();
  assert.match(h, /Phở tái/); assert.match(h, /application\/ld\+json/); assert.doesNotMatch(h, /noindex/);
  assert.equal(kho.mot("SELECT SUM(tien) n FROM don WHERE trang_thai='da-tra'").n, 1290000);
  // sửa: chỉ lên web sau khi bấm đăng
  await api('POST', '/api/chat', { chu: 'đổi giá phở tái thành 55k' }, b);
  assert.doesNotMatch(await (await fetch(g + '/w/pho-lan')).text(), /55\.000/);
  await api('POST', '/api/dang', null, b);
  assert.match(await (await fetch(g + '/w/pho-lan')).text(), /55\.000/);
  // hoàn tác
  const ht = await api('POST', '/api/chat', { chu: 'hoàn tác' }, b); assert.equal(ht.khacBan, true);
  // marketing
  const m = await (await fetch(g + '/api/don', { method: 'POST', headers: { authorization: b }, body: JSON.stringify({ goi: 'marketing', dongY: true }) })).json();
  await tra(4, 99000, m.ma);
  assert.equal((await api('GET', '/api/web', null, b)).bai.length, 3);
  // bảo trì tự khôi phục web hỏng
  kho.chay("UPDATE web SET dang='{hong' WHERE slug='pho-lan'");
  assert.equal(baoTri(kho, ch).khoiPhuc, 1);
  assert.equal((await fetch(g + '/w/pho-lan')).status, 200);
  // hết hạn thì ngừng
  kho.chay("UPDATE web SET het_han=1 WHERE slug='pho-lan'");
  assert.equal((await fetch(g + '/w/pho-lan')).status, 503);
});
test('hai quán cùng tên có địa chỉ khác nhau; quán này không sửa được quán kia', async () => {
  const a = await taoQuan('Phở Lan');
  const d = await (await fetch(g + '/api/don', { method: 'POST', headers: { authorization: a }, body: JSON.stringify({ goi: 'menu', dongY: true }) })).json();
  assert.equal((await api('GET', '/api/quan-tri', null, 'Bearer sai')).ma, 401);
  assert.equal((await api('POST', '/api/quan-tri/da-nhan', { ma: d.ma }, 'Bearer ' + ch.quanTri)).ketQua, 'xong');
  const t = await api('GET', '/api/web', null, a);
  assert.equal(t.url, 'https://thu.vn/w/pho-lan-2');
  assert.doesNotMatch(await (await fetch(g + '/w/pho-lan-2')).text(), /data-i="0"/); // gói menu không đặt hàng
  assert.equal((await api('GET', '/api/web', null, a.slice(0, -3) + 'xxx')).ma, 401);
});
test('trang công khai mở được, dữ liệu rác bị từ chối', async () => {
  for (const p of ['/', '/xuong', '/quan-tri', '/dieu-khoan', '/rieng-tu', '/mau/1-pho-bep-lua', '/sitemap.xml', '/robots.txt', '/khoe', '/app.css']) assert.equal((await fetch(g + p)).status, 200, p);
  assert.equal((await fetch(g + '/w/../../package.json')).status, 404);
  assert.equal((await fetch(g + '/api/bao-cao', { method: 'POST', body: '[' })).status, 400);
});
test('trang quản trị trả đủ số liệu', async () => {
  const r = await api('GET', '/api/quan-tri', null, 'Bearer ' + ch.quanTri);
  assert.equal(r.ma, 200, r.loi); assert.equal(r.thuTong, 1290000 + 99000 + 490000);
  assert.equal(r.giaoDich.length, 1); assert.equal(r.bai.length, 3);
});
