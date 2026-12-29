// Mô hình nhận ý định tự huấn luyện: hồi quy softmax trên từ, cặp từ và cụm 3 ký tự.
// Huấn luyện khi khởi động (dưới một giây) từ các câu tự viết dưới đây. Không tải gì từ mạng.
import { thuong } from './hieu.mjs';

const M = ['phở tái', 'trà đá', 'bún chả', 'cà phê sữa', 'sơn gel', 'gà rán', 'bánh flan', 'cơm tấm'];
const MAU = {
  gia: ['cho {m} lên {g} nhé', '{m} giờ bán {g}', '{m} tính {g} thôi', 'từ nay {m} là {g}', 'sửa lại {m} còn {g}', 'để {m} giá {g} giúp mình', 'hạ {m} xuống {g}', '{m} tăng thành {g} rồi', 'em ơi {m} {g} nha', 'chỉnh giá {m} {g}'],
  het: ['{m} hôm nay hết rồi', 'nay không có {m}', 'quán tạm không bán {m}', '{m} hết hàng', 'hôm nay nghỉ bán {m}', 'chưa có {m} đâu', '{m} hết nguyên liệu', 'mai mới có {m}', 'ẩn {m} đi hôm nay', 'hết sạch {m} rồi em'],
  con: ['{m} có lại rồi', 'hôm nay có {m} rồi nhé', 'bán {m} trở lại', 'mở bán lại {m}', '{m} về hàng rồi', 'hiện lại {m} đi', 'nay lại bán {m}', '{m} đã có hàng'],
  xoa: ['không bán {m} nữa đâu', 'loại {m} khỏi menu', 'bỏ hẳn {m}', 'cắt {m} khỏi thực đơn', 'gỡ {m} ra khỏi web', '{m} thôi không làm nữa', 'xóa luôn {m} giùm', 'quán bỏ {m} rồi'],
  gio: ['quán đóng cửa lúc {h}', 'bán từ {h} tới {h}', 'nay mở {h} đến {h}', 'giờ làm việc {h} - {h}', 'mình bán {h} đến {h} thôi', 'đổi lịch mở cửa sang {h} tới {h}', 'cuối tuần mở {h} đến {h}'],
  hoiGia: ['web này tốn bao nhiêu', 'làm web hết nhiêu tiền', 'dùng có mất phí không', 'phí hàng năm thế nào', 'có miễn phí không em', 'thanh toán bao nhiêu vậy', 'gói nào rẻ hơn', 'web giá sao'],
  dang: ['đăng web lên đi', 'ok đưa lên mạng nhé', 'xuất bản giúp mình', 'xong rồi cho chạy đi', 'ưng rồi đăng thôi', 'làm sao để đăng web', 'cho web hoạt động đi', 'mình muốn đăng luôn'],
  khac: ['trời hôm nay đẹp quá', 'bạn tên gì', 'chào em', 'cảm ơn nhé', 'haha vui ghê', 'mai đi chơi không', 'viết cho tôi bài thơ', 'thủ đô nước pháp là gì', 'ai tạo ra bạn', 'ờ để mình xem đã', 'chờ mình chút', 'đẹp đấy', 'hôm qua quán đông khách lắm', '{m} quán mình ngon lắm', 'khách khen {m} hoài', '{m} làm thế nào']
};
const G = ['50k', '55.000đ', '30 nghìn', '45'], H = ['6h', '21h30', '7 giờ', '22:00'];

const dacTrung = s => {
  const t = thuong(s).replace(/\d+\s*(?:h\d*|:\d+|gio)/g, ' _h ').replace(/[\d.,]+\s*(?:k|d|dong|nghin|ngan)?(?![a-z])/g, ' _g ').replace(/[^a-z_ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const w = t.split(' '), f = new Set(w.map(x => 'w' + x));
  for (let i = 0; i + 1 < w.length; i++) f.add('b' + w[i] + ' ' + w[i + 1]);
  for (let i = 0; i + 2 < t.length; i++) f.add('c' + t.slice(i, i + 3));
  return [...f];
};
function huanLuyen() {
  const nhan = Object.keys(MAU), du = [];
  for (const y of nhan) for (const [i, c] of MAU[y].entries()) for (let j = 0; j < (c.includes('{') ? M.length : 3); j++) {
    let h = j;
    du.push([dacTrung(c.replace('{m}', M[j % M.length]).replace('{g}', G[(i + j) % G.length]).replace(/\{h\}/g, () => H[h++ % H.length])), nhan.indexOf(y)]);
  }
  const W = nhan.map(() => new Map());
  // Thứ tự xáo cố định để lần nào cũng ra cùng một mô hình.
  let hat = 7; const nn = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 25; v++) {
    for (let i = du.length - 1; i > 0; i--) { const j = Math.floor(nn() * (i + 1)); [du[i], du[j]] = [du[j], du[i]]; }
    for (const [f, y] of du) {
      const p = xacSuat(W, f), b = 0.5 / Math.sqrt(f.length);
      for (let c = 0; c < W.length; c++) { const d = (c === y ? 1 : 0) - p[c]; if (Math.abs(d) > 1e-3) for (const x of f) W[c].set(x, (W[c].get(x) ?? 0) + b * d / Math.sqrt(f.length)); }
    }
  }
  return { nhan, W };
}
function xacSuat(W, f) {
  const z = W.map(w => f.reduce((a, x) => a + (w.get(x) ?? 0), 0)), m = Math.max(...z), e = z.map(x => Math.exp(x - m)), t = e.reduce((a, b) => a + b);
  return e.map(x => x / t);
}
let mh;
// Trả về { y, tin } hoặc null khi không đủ chắc.
export function doanY(s, nguong = 0.55) {
  mh ??= huanLuyen();
  const p = xacSuat(mh.W, dacTrung(s)), i = p.indexOf(Math.max(...p));
  return p[i] >= nguong && mh.nhan[i] !== 'khac' ? { y: mh.nhan[i], tin: p[i] } : null;
}
