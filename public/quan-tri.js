const $ = i => document.getElementById(i);
const the = (t, chu, them = {}) => { const e = document.createElement(t); if (chu != null) e.textContent = chu; return Object.assign(e, them); };
let khoa = sessionStorage.getItem('qt') || '';
const goi = async (c, u, b) => { const r = await fetch(u, { method: c, headers: { Authorization: 'Bearer ' + khoa }, body: b && JSON.stringify(b) }), j = await r.json(); if (!r.ok) throw new Error(j.loi); return j; };
const tien = n => n.toLocaleString('vi-VN') + 'đ', ngay = n => new Date(n).toLocaleString('vi-VN');
const nut = (chu, lam) => { const b = the('button', chu); b.className = 'phu'; b.onclick = async () => { b.disabled = true; try { await lam(b); } catch (e) { alert(e.message); } b.disabled = false; }; return b; };
const muc = (ten, ds, cot) => { const s = the('section', null, { className: 'the' }); s.append(the('h2', ten)); if (!ds.length) { s.append(the('p', 'Chưa có.')); return s; } const c = the('div', null, { className: 'cuon' }), t = the('table'); for (const x of ds) { const r = t.insertRow(); for (const v of cot(x)) { const d = r.insertCell(); d.append(v ?? ''); } } c.append(t); s.append(c); return s; };
async function ve() {
  const d = await goi('GET', '/api/quan-tri'); sessionStorage.setItem('qt', khoa); $('vao').hidden = true;
  const nd = $('nd'); nd.hidden = false;
  nd.replaceChildren(the('h1', `Tháng này thu ${tien(d.thuThang)}`), the('p', `Tổng đã thu ${tien(d.thuTong)}. ${d.chay} web đang chạy, ${d.nhapSo} bản nháp.`),
    ...d.thieu.map(x => the('p', 'Chưa cấu hình: ' + x, { className: 'nhac' })),
    muc('Đơn chờ tiền', d.don, x => [x.ma, x.ten, x.goi, tien(x.tien), ngay(x.luc), nut('Đã nhận tiền', async () => { if (confirm(`Tiền ${tien(x.tien)} đã vào tài khoản?`)) { await goi('POST', '/api/quan-tri/da-nhan', { ma: x.ma }); await ve(); } })]),
    muc('Tiền vào cần xem', d.giaoDich, x => [ngay(x.luc), tien(x.tien), x.noi_dung, { 'khong-khop': 'Không khớp đơn nào', 'sai-so-tien': 'Sai số tiền', 'don-da-dong': 'Đơn đã đóng' }[x.ket_qua]]),
    muc('Web khách', d.web, x => [the('a', x.ten, { href: '/w/' + x.slug, target: '_blank' }), x.goi, 'Hạn ' + ngay(x.het_han), nut(x.khoa_boi ? 'Mở khóa' : 'Khóa', async () => { const ly = x.khoa_boi ? '' : prompt('Lý do khóa?'); if (ly === null) return; await goi('POST', '/api/quan-tri/khoa', { id: x.id, khoa: !x.khoa_boi, lyDo: ly }); await ve(); }), nut('Cấp lại link', async () => { if (confirm('Link cũ sẽ hết dùng được. Đã xác minh đúng chủ quán?')) prompt('Gửi link này cho chủ quán', (await goi('POST', '/api/quan-tri/cap-lai', { id: x.id })).link); })]),
    muc('Báo cáo vi phạm', d.baoCao, x => [ngay(x.luc), x.slug, x.chu]),
    muc('Bài quảng bá dịch vụ tuần này', d.bai, x => [x, nut('Chép', async b => { await navigator.clipboard.writeText(x); b.textContent = 'Đã chép'; })]),
    muc('Agent đã làm', d.nhatKy, x => [ngay(x.luc), x.agent, x.viec]));
}
$('vao').onsubmit = e => { e.preventDefault(); khoa = $('k').value; ve().catch(x => $('e').textContent = x.message); };
if (khoa) ve().catch(() => sessionStorage.removeItem('qt'));
