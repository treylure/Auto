import test from 'node:test';
import assert from 'node:assert/strict';
import { docDong, docGio, docSdt, docNganHang, docMenu, docGia } from '../agents/hieu.mjs';
import { agentXay, conThieu } from '../agents/xay.mjs';
import { vietBai } from '../agents/marketing.mjs';
import { kiemTra } from '../tools/kiem-tra.mjs';

test('đọc giá theo nhiều cách viết', () => {
  for (const [s, g] of [['Phở tái 50k', 50000], ['Phở tái - 50.000đ', 50000], ['1. Phở tái: 50,000 VND', 50000], ['Trà đá 5', 5000], ['Úp móng gel 1tr2', 1200000], ['Lẩu bò 350 nghìn', 350000], ['Bia 333 20k', 20000], ['Cà phê 35k/ly', 35000], ['Phở tái......50k', 50000]]) assert.equal(docDong(s)?.gia, g, s);
  assert.equal(docDong('Bia 333 20k').ten, 'Bia 333');
  assert.deepEqual(docDong('Nước sấu 20k (thêm gừng)'), { ten: 'Nước sấu', gia: 20000, moTa: 'thêm gừng' });
  assert.equal(docDong('Đồ uống'), null);
  assert.equal(docGia('55k'), 55000);
});
test('đọc menu có nhóm và nhiều món một dòng', () => {
  const r = docMenu('PHỞ\nPhở tái 50k\nPhở chín 50k\nĐồ uống:\nTrà đá 5k, nước sấu 20k');
  assert.deepEqual(r.nhom.map(n => [n.ten, n.mon.length]), [['Phở', 2], ['Đồ uống', 2]]);
});
test('đọc giờ, số điện thoại, ngân hàng', () => {
  assert.equal(docGio('6h đến 21h30'), 'Mở cửa 6:00 đến 21:30, cả tuần');
  assert.equal(docGio('7 giờ sáng - 10 giờ tối nghỉ thứ Hai'), 'Mở cửa 7:00 đến 22:00, nghỉ thứ Hai');
  assert.equal(docSdt('0901 234.567'), '0901234567');
  assert.equal(docSdt('+84901234567'), '0901234567');
  assert.deepEqual(docNganHang('VCB 0123 456 789 Nguyễn Văn Á'), { ten: 'Vietcombank', bin: '970436', soTk: '0123456789', chuTk: 'NGUYEN VAN A' });
});
const noi = (q, ...cau) => cau.reduce((x, c) => agentXay(x, c).q, q);
const du = () => noi({}, 'Phở Lan', 'Phở\nPhở tái 50k\nPhở tái lăn 60k\nĐồ uống\nTrà đá 5k', '12 Lê Lợi, Huế', '6h đến 21h', '0901234567', 'bỏ qua');
test('trò chuyện từ đầu đến khi đủ thông tin', () => {
  const q = du();
  assert.equal(conThieu(q), undefined);
  assert.equal(q.ten, 'Phở Lan'); assert.equal(q.loai, 'quan-an');
  assert.deepEqual(kiemTra({ ...q, dongY: true }), []);
});
test('lệnh sửa', () => {
  let q = noi(du(), 'đổi giá phở tái thành 55k', 'hết trà đá', 'Phở gà 45k');
  const mon = t => q.nhom.flatMap(n => n.mon).find(m => m.ten === t);
  assert.equal(mon('Phở tái').gia, 55000); assert.equal(mon('Phở tái lăn').gia, 60000);
  assert.equal(mon('Trà đá').het, true); assert.equal(mon('Phở gà').gia, 45000);
  q = noi(q, 'có lại trà đá', 'xóa phở gà', 'tăng giá tất cả 10%', 'địa chỉ: 5 Hàng Bài');
  assert.equal(mon('Trà đá').het, undefined); assert.equal(mon('Phở gà'), undefined);
  assert.equal(mon('Phở tái lăn').gia, 66000); assert.equal(q.diaChi, '5 Hàng Bài');
});
test('mơ hồ thì hỏi lại, không đoán', () => {
  const q = du(), r = agentXay(q, 'xóa phở');
  assert.equal(r.doi, false); assert.match(r.tra, /2 món gần giống/); assert.equal(r.q, q);
  assert.equal(agentXay(q, 'trời hôm nay đẹp quá').doi, false);
});
test('từ chối quảng cáo tuyệt đối', () => assert.equal(agentXay(du(), 'khẩu hiệu: Phở ngon nhất Huế').doi, false));
test('bài marketing chỉ dùng dữ liệu thật, bỏ món hết', () => {
  const q = noi(du(), 'hết trà đá');
  for (let t = 0; t < 8; t++) { const b = vietBai(q, 'https://x.vn/w/a', t); assert.equal(b.length, 3); for (const x of b) assert.ok(!/undefined|Trà đá/.test(x.chu), x.chu); }
});
test('mô hình tự huấn luyện: câu chưa từng thấy', async () => {
  const { doanY } = await import('../agents/mo-hinh.mjs');
  const thu = [['anh đổi nem rán thành 40k giúp', 'gia'], ['nem rán bây giờ là 40 nghìn nhé', 'gia'], ['cho giá nem rán xuống 35k', 'gia'], ['nem rán hôm nay không có', 'het'], ['bữa nay hết nem rán rồi nha', 'het'], ['nem rán hết mất rồi', 'het'], ['nem rán hôm nay có lại rồi nha', 'con'], ['bán lại nem rán nhé', 'con'], ['bỏ nem rán khỏi menu giúp mình', 'xoa'], ['quán không làm nem rán nữa', 'xoa'], ['quán mở từ 8h đến 20h', 'gio'], ['làm cái web này bao nhiêu tiền thế', 'hoiGia'], ['có phải trả phí không', 'hoiGia'], ['đăng lên giúp mình với', 'dang'], ['hôm nay mệt quá', null], ['nem rán ngon không', null], ['bạn là ai', null], ['kể chuyện cười đi', null]];
  const sai = thu.filter(([c, y]) => (doanY(c)?.y ?? null) !== y).map(([c, y]) => [c, y, doanY(c)]);
  console.log('mô hình đúng', thu.length - sai.length, '/', thu.length, JSON.stringify(sai));
  assert.ok(sai.length <= 3);
});
test('câu tự nhiên sửa đúng món, xóa phải xác nhận', () => {
  let q = du();
  const mon = t => q.nhom.flatMap(n => n.mon).find(m => m.ten === t);
  q = noi(q, 'em ơi cho phở tái lăn lên 65k nhé'); assert.equal(mon('Phở tái lăn').gia, 65000); assert.equal(mon('Phở tái').gia, 50000);
  q = noi(q, 'trà đá hôm nay hết rồi'); assert.equal(mon('Trà đá').het, true);
  const r = agentXay(q, 'quán không bán trà đá nữa đâu'); assert.equal(r.doi, false); assert.match(r.tra, /xác nhận|tạm/);
});
