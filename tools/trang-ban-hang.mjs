// Trang giới thiệu dịch vụ và báo giá.
import { esc, tien } from './trang-quan.mjs';
import { vietqr, qrSvg } from './vietqr.mjs';

export function trangBanHang(d, mau) {
  const lh = d.zalo ? `<a class="nut" href="https://zalo.me/${esc(d.zalo)}" target="_blank" rel="noopener">Nhắn Zalo ${esc(d.zalo)}</a>` : `<p class="thieu">Bản nháp: chưa có số Zalo để khách liên hệ.</p>`;
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.ten)}</title>
<meta name="claude:search" content="Trang giới thiệu dịch vụ làm web menu, đặt hàng cho quán ăn, cà phê và tiệm nhỏ. Có ba trang mẫu bấm thử được, bảng giá và cách làm việc. Nền vàng, chữ đậm.">
<meta name="description" content="Làm web menu và đặt hàng cho quán nhỏ, giá rõ ràng.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&display=swap"><style>
:root{color-scheme:light}*{box-sizing:border-box;min-width:0}body{margin:0;background:#fff;color:#1c1a17;font:16px/1.55 "Be Vietnam Pro",system-ui,sans-serif}
.r{max-width:1120px;margin:auto;padding:clamp(32px,5vw,60px) max(16px,4vw)}h1,h2,h3{line-height:1.12;margin:0;text-wrap:balance}h1{font-size:clamp(34px,5.4vw,52px);font-weight:800}h2{font-size:32px;font-weight:800}h3{font-size:21px}
header{background:#ffc93c;overflow:hidden}header .r{display:grid;grid-template-columns:1.1fr 1fr;gap:36px;align-items:center}header p{max-width:46ch;font-size:17px}
.may{justify-self:center;width:270px;height:500px;border:10px solid #1c1a17;border-radius:34px;overflow:hidden;background:#fff}.may iframe{width:390px;height:750px;border:0;transform:scale(.641);transform-origin:0 0}
.nut{display:inline-flex;align-items:center;min-height:48px;padding:10px 22px;border-radius:8px;background:#1c1a17;color:#fff;font-weight:600;text-decoration:none}.thieu{font-weight:600;border:2px dashed;padding:10px 14px;display:inline-block}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:28px;margin-top:24px}.mau a{display:block;padding:26px 22px;min-height:150px;color:#fff;text-decoration:none;border-radius:8px}.mau a span{display:block;margin-top:8px;text-decoration:underline}
.gia{background:#1c1a17;color:#fff}.gia b{display:block;font-size:34px;font-weight:800;color:#ffc93c}ul,ol{padding-left:20px}li{margin:6px 0}footer{background:#ffc93c}
:focus-visible{outline:3px solid #1769c2;outline-offset:2px}@media(max-width:700px){header .r{grid-template-columns:1fr}}
</style></head><body>
<header><div class="r"><div><h1>Làm web cho quán nhỏ, xong trong 48 giờ</h1><p>Khách quét mã, xem món, chọn món và gửi đơn qua Zalo của quán. Không cần cài ứng dụng. 48 giờ tính từ lúc nhận đủ menu và tiền cọc.</p>${lh}</div><div class="may"><iframe src="${mau[0].file}" title="Trang mẫu ${esc(mau[0].ten)}" tabindex="-1"></iframe></div></div></header>
<section class="r"><h2>Bấm thử trang mẫu</h2><p>Các quán dưới đây là hư cấu, dùng để bạn xem cách trang hoạt động.</p><div class="g mau">${mau.map(m => `<a style="background:${m.nen}" href="${m.file}"><h3>${esc(m.ten)}</h3><span>Mở trang mẫu</span></a>`).join('')}</div></section>
<section class="gia"><div class="r"><h2>Giá</h2><div class="g">${d.goi.map(g => `<div><h3>${esc(g.ten)}</h3><b>${tien(g.gia)}</b>${esc(g.ky)}<ul>${g.gom.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div><p>Chưa gồm tên miền và nơi lưu trữ web. Hai khoản này đứng tên chủ quán và trả thẳng cho nhà cung cấp.</p></div></section>
<section class="r g"><div><h2>Cách làm</h2><ol><li>Bạn gửi ảnh menu, địa chỉ, giờ mở cửa.</li><li>Đặt cọc 50%.</li><li>Nhận bản xem thử, góp ý sửa.</li><li>Trả phần còn lại, nhận file web và mã QR.</li></ol></div><div><h2>Cam kết</h2><ul><li>Web và tên miền là của bạn, ngừng dịch vụ vẫn dùng được.</li><li>Trang không thu thập thông tin khách của quán.</li><li>Chỉ dùng ảnh và nội dung do bạn cung cấp.</li><li>Chưa bắt đầu làm thì hoàn cọc 100%.</li></ul></div></section>
<footer><div class="r"><h2>Gửi menu để xem quán của bạn trên web</h2><p></p>${lh}</div></footer></body></html>`;
}

export function trangBaoGia(d, q, g, ngay) {
  const coc = g.ky === 'một lần' ? Math.round(g.gia / 2) : g.gia;
  const nh = d.nganHang?.soTk ? `${qrSvg(vietqr({ ...d.nganHang, soTien: coc, noiDung: 'COC ' + q.ten }), 'Mã VietQR')}<p>${esc(d.nganHang.chuTk)} · ${esc(d.nganHang.soTk)}</p>` : '<p>Chưa điền tài khoản nhận tiền trong dich-vu.json.</p>';
  return `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Báo giá ${esc(q.ten)}</title><style>body{max-width:640px;margin:auto;padding:28px 16px;font:16px/1.55 system-ui,sans-serif;color:#1c1a17;background:#fff}.qr{width:220px}b{font-variant-numeric:tabular-nums}</style>
<h1>Báo giá: ${esc(g.ten)}</h1><p>Gửi: ${esc(q.ten)}, ${esc(q.diaChi)}<br>Từ: ${esc(d.ten)}${d.zalo ? ', Zalo ' + esc(d.zalo) : ''}<br>Ngày: ${esc(ngay)}. Có hiệu lực 7 ngày.</p><ul>${g.gom.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<p>Giá: <b>${tien(g.gia)}</b> (${esc(g.ky)})<br>${g.ky === 'một lần' ? 'Đặt cọc 50%' : 'Thanh toán kỳ đầu'}: <b>${tien(coc)}</b></p>${nh}<p>Chưa gồm tên miền và nơi lưu trữ. Hoàn cọc 100% nếu chưa bắt đầu làm. Chủ quán xác nhận có quyền dùng tên, ảnh và nội dung đã gửi.</p></html>`;
}
