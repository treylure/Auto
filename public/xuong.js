const $ = i => document.getElementById(i);
const nho = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const the = (t, chu, them = {}) => { const e = document.createElement(t); if (chu != null) e.textContent = chu; return Object.assign(e, them); };
let khoa = /^#[\w-]+\.[\w-]+$/.test(location.hash) ? location.hash.slice(1) : nho.get('khoa'), tt, hen;
if (location.hash) history.replaceState(null, '', location.pathname);
const goi = async (cach, url, than) => {
  let r;
  try { r = await fetch(url, { method: cach, headers: khoa ? { Authorization: 'Bearer ' + khoa } : {}, body: than && JSON.stringify(than) }); } catch { throw new Error('Mất kết nối, bạn thử lại.'); }
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.loi), { ma: r.status }); return j;
};
const tin = (ai, chu) => { const e = the('div', chu, { className: 'tin ' + ai }); $('chat').append(e); $('chat').scrollTop = 1e9; return e; };
const chep = (nut, chu) => nut.onclick = async () => { try { await navigator.clipboard.writeText(chu); nut.textContent = 'Đã chép'; } catch { nut.textContent = 'Không chép được'; } };
const nutChep = chu => { const b = the('button', 'Chép'); b.className = 'phu'; chep(b, chu); return b; };

function ve(moi) {
  const taiXem = !tt || tt.xem !== moi.xem || tt.chat.length !== moi.chat.length || tt.chat.at(-1)?.chu !== moi.chat.at(-1)?.chu;
  tt = moi;
  $('tieuDe').textContent = tt.ten || 'Web của tôi';
  $('chat').replaceChildren(); for (const c of tt.chat) tin(c.ai, c.chu);
  if (taiXem) $('xem').src = tt.xem;
  $('nutDang').textContent = !tt.chay ? 'Đăng web' : tt.khacBan ? 'Đăng thay đổi' : 'Đã đăng';
  $('nutDang').disabled = !tt.du || (tt.chay && !tt.khacBan);
  const m = $('mkt'); m.replaceChildren(the('h2', 'Agent marketing'));
  if (tt.bai.length) { m.append(the('p', 'Đọc lại, chép rồi tự đăng lên trang của quán.')); for (const b of tt.bai) { const x = the('div', null, { className: 'the' }); x.append(the('h3', b.ten), the('pre', b.chu), nutChep(b.chu)); m.append(x); } }
  else m.append(the('p', 'Mỗi tuần agent viết 3 bài từ menu thật của quán để bạn đăng Facebook, Zalo.'));
  if (!(tt.mktHan > Date.now())) { const b = the('button', tt.chay ? 'Bật agent marketing' : 'Đăng web trước để bật'); b.disabled = !tt.chay; b.onclick = () => mua(['marketing']); m.append(b); }
  const q = $('ql'); q.replaceChildren(the('h2', 'Quản lý'));
  for (const n of tt.nhac) q.append(the('p', n, { className: 'nhac' }));
  if (tt.biKhoa) q.append(the('p', 'Web bị khóa: ' + tt.biKhoa, { className: 'loi' }));
  if (tt.url) {
    const p = the('p', 'Địa chỉ web: '); p.append(the('a', tt.url, { href: tt.url, target: '_blank', rel: 'noopener' })); q.append(p, the('p', `Lượt xem 7 ngày: ${tt.luot7}. Hạn dùng: ${new Date(tt.hetHan).toLocaleDateString('vi-VN')}.`));
    const h = the('p'); h.append(the('a', 'Mở tờ mã QR để in', { href: tt.url + '/qr', target: '_blank', rel: 'noopener' })); q.append(h);
    if (tt.goi === 'web') q.append(the('p', `Mã riêng từng bàn: thêm ?ban=5 vào sau địa chỉ tờ mã QR.`));
    const t = the('button', 'Tải web về máy'); t.className = 'phu'; t.onclick = async () => { const a = the('a', '', { href: URL.createObjectURL(new Blob([await (await fetch(new URL(tt.url).pathname)).text()], { type: 'text/html' })), download: 'web-quan.html' }); a.click(); };
    const g = the('button', 'Gia hạn'); g.onclick = () => mua(['menu', 'web']); const n = the('p'); n.append(t, ' ', g); q.append(n);
  }
  const k = the('div', null, { className: 'the' }); k.append(the('h3', 'Link quản lý'), the('p', 'Ai có link này đều sửa được web. Hãy lưu lại, mất link thì cần liên hệ để cấp lại.'), nutChep(`${location.origin}/xuong#${khoa}`)); q.append(k);
  if (tt.nhatKy.length) { const l = the('div', null, { className: 'the' }); l.append(the('h3', 'Agent đã làm')); for (const x of tt.nhatKy) l.append(the('p', `${new Date(x.luc).toLocaleString('vi-VN')}: ${x.viec}`)); q.append(l); }
}
const mo = (ten, ...con) => { $('hopTen').textContent = ten; $('hopThan').replaceChildren(...con); if (!$('hop').open) $('hop').showModal(); };
$('dong').onclick = () => $('hop').close(); $('hop').onclose = () => clearInterval(hen);

function mua(ds) {
  const GOI = tt.bangGia;
  const s = the('select', null, { id: 'goi', ariaLabel: 'Gói' }); for (const g of ds) s.append(the('option', GOI[g], { value: g })); s.value = ds.at(-1);
  const l = the('label', null, { className: 'chon' }), c = the('input', null, { type: 'checkbox', id: 'dongY' }), t = the('span', 'Tôi có quyền dùng tên và nội dung này, và đồng ý với ');
  t.append(the('a', 'điều khoản', { href: '/dieu-khoan', target: '_blank' }), '.'); l.append(c, t);
  const b = the('button', 'Lấy mã thanh toán'), e = the('p', '', { className: 'loi' });
  b.onclick = async () => {
    b.disabled = true; e.textContent = '';
    try {
      const o = await goi('POST', '/api/don', { goi: s.value, dongY: c.checked });
      const qr = the('div'); qr.innerHTML = o.qr; // SVG do máy chủ tạo, không chứa dữ liệu người dùng
      const cho = the('p', o.tuDong ? 'Đang chờ tiền vào. Web tự mở khi nhận đủ.' : 'Người phụ trách sẽ kiểm tra và mở web cho bạn.', { role: 'status' });
      mo('Quét để thanh toán', qr, the('p', `${o.tien.toLocaleString('vi-VN')}đ đến ${o.chuTk}, ${o.soTk}. Nội dung chuyển khoản: ${o.ma}`), cho);
      clearInterval(hen); hen = setInterval(async () => { try { if ((await goi('GET', '/api/don?ma=' + o.ma)).trangThai === 'da-tra') { clearInterval(hen); ve(await goi('GET', '/api/web')); mo('Đã nhận tiền', the('p', 'Gói đã được kích hoạt. Mở mục Quản lý để lấy địa chỉ web và mã QR.')); } } catch {} }, 5000);
    } catch (x) { e.textContent = x.message; b.disabled = false; }
  };
  mo(ds[0] === 'marketing' ? 'Bật agent marketing' : 'Đăng web', s, l, b, e);
}
$('nutDang').onclick = async () => { if (!tt.chay) return mua(['menu', 'web']); try { ve(await goi('POST', '/api/dang')); } catch (e) { mo('Chưa đăng được', the('p', e.message)); } };
document.querySelector('.tab').onclick = e => { const t = e.target.dataset.t; if (!t) return; for (const b of e.currentTarget.children) { const c = b.dataset.t === t; b.setAttribute('aria-selected', c); $(b.dataset.t).hidden = !c; } $('gui').hidden = t !== 'chat'; };
$('doi').onclick = () => { $('doi').textContent = $('than').classList.toggle('xem') ? 'Về chat' : 'Xem web'; };
let ban = false;
async function noi(chu) {
  if (ban || !chu.trim()) return; ban = true; tin('khach', chu); $('chu').value = '';
  try { ve(await goi('POST', '/api/chat', { chu })); } catch (e) { tin('agent loi', e.message); $('chu').value = chu; }
  ban = false; $('chu').focus();
}
$('gui').onsubmit = e => { e.preventDefault(); noi($('chu').value); };
$('chu').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); noi($('chu').value); } };
(async () => {
  const ten = new URLSearchParams(location.search).get('ten');
  if (ten !== null) history.replaceState(null, '', location.pathname);
  try {
    if (khoa) try { ve(await goi('GET', '/api/web')); nho.set('khoa', khoa); } catch (e) { if (e.ma !== 401) throw e; khoa = null; }
    if (!khoa || (ten && tt.ten && !tt.url && confirm(`Bạn đang có bản nháp "${tt.ten}". Bỏ bản đó và làm web mới cho "${ten}"?`))) { khoa = null; khoa = (await goi('POST', '/api/web')).khoa; nho.set('khoa', khoa); tt = null; ve(await goi('GET', '/api/web')); }
    if (ten && !tt.ten) await noi('Tên quán: ' + ten);
  } catch (e) { tin('agent loi', e.message); }
})();
