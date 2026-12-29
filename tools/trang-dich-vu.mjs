import { esc, tien } from './trang-quan.mjs';
const MAU = { 'quan-an': '#b3261e', 'ca-phe': '#0f5a55', tiem: '#a83f55' };
const vo = (ten, than, them = '') => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(ten)}</title>${them}<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&display=swap"><link rel="stylesheet" href="/app.css"></head><body>${than}</body></html>`;
const nav = d => `<nav><b>${esc(d.ten)}</b><a href="/#mau">Trang mẫu</a><a href="/#gia">Giá</a><a href="/xuong">Web của tôi</a></nav>`;
const chan = (d, ch) => `<footer class="vang"><div class="r"><b>${esc(d.ten)}</b>${ch?.chuDichVu ? `<p>${esc(ch.chuDichVu)}</p>` : ''}${ch?.zalo ? `<p>Zalo ${esc(ch.zalo)}</p>` : ''}<p><a href="/dieu-khoan">Điều khoản</a> · <a href="/rieng-tu">Riêng tư</a></p></div></footer>`;

export const trangChu = (d, ch, mau) => vo(`${d.ten}: tự làm web cho quán`, `${nav(d)}
<header class="vang"><div class="r hero"><div><h1>Nhắn tên quán và menu, có web ngay</h1><p>Agent hỏi vài câu, dựng web, tạo mã QR và trông web giúp bạn. Xem thử miễn phí, chỉ trả tiền khi đăng.</p><form action="/xuong"><input name="ten" required maxlength="80" placeholder="Tên quán của bạn" aria-label="Tên quán của bạn"><button>Tạo web</button></form></div><div class="may"><iframe src="/mau/${mau[0].ma}" title="Trang mẫu" tabindex="-1"></iframe></div></div></header>
<section class="r" id="mau"><h2>Bấm thử trang mẫu</h2><p>Các quán dưới đây là hư cấu.</p><div class="g mau">${mau.map(m => `<a style="background:${MAU[m.q.loai]}" href="/mau/${m.ma}"><h3>${esc(m.q.ten)}</h3><span>Mở trang mẫu</span></a>`).join('')}</div></section>
<section class="r" style="padding-top:0"><h2>Bốn agent làm việc cho quán</h2><div class="g"><div><h3>Xây web</h3><p>Đọc menu bạn dán vào, sửa giá, thêm món, đổi giờ khi bạn nhắn.</p></div><div><h3>Bảo trì</h3><p>Mỗi giờ kiểm tra web, tự khôi phục khi lỗi, sao lưu mỗi ngày.</p></div><div><h3>Marketing</h3><p>Mỗi tuần viết 3 bài từ menu thật để bạn đăng Facebook, Zalo.</p></div><div><h3>Thu tiền</h3><p>Tạo mã VietQR và mở web khi nhận đúng số tiền.</p></div></div><p>Agent là chương trình chạy trên máy chủ này. Nội dung bạn nhắn không gửi cho dịch vụ AI bên ngoài.</p></section>
<section class="den" id="gia"><div class="r"><h2>Giá</h2><div class="g">${d.goi.map(g => `<div><h3>${esc(g.ten)}</h3><span class="gia">${tien(g.gia)}</span>${esc(g.ky)}<ul>${g.gom.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
${chan(d, ch)}`, `<meta name="description" content="Tự tạo web menu, đặt hàng và mã QR cho quán ăn, cà phê, tiệm nhỏ. Xem thử miễn phí.">`);

export const trangChuyen = (ten, chu, d, slug) => vo(ten, `${nav(d)}<main class="r van"><h1>${esc(ten)}</h1><p>${esc(chu)}</p>${slug ? `<form id="bc" data-slug="${esc(slug)}"><label for="noi">Mô tả vấn đề</label><textarea id="noi" rows="5" maxlength="2000" required></textarea><p><button>Gửi báo cáo</button></p><p id="kq" role="status"></p></form><script src="/bao-cao.js"></script>` : '<p><a class="nut" href="/">Về trang chủ</a></p>'}</main>`, '<meta name="robots" content="noindex">');

const DK = (d, ch) => `<h1>Điều khoản</h1><p>Bên cung cấp: ${esc(ch.chuDichVu || 'chưa điền, dịch vụ chưa mở bán')}${ch.zalo ? `. Liên hệ Zalo ${esc(ch.zalo)}` : ''}.</p>
<h2>Dịch vụ và giá</h2><p>Xem thử miễn phí. Giá và thời hạn ghi ở mục Giá. Gói không tự gia hạn, không tự trừ tiền. Hết hạn thì web tạm ngừng, gia hạn là mở lại.</p>
<h2>Hoàn tiền</h2><p>Hoàn 100% nếu đã trả mà web chưa mở, hoặc bạn yêu cầu trong 7 ngày kể từ lúc trả tiền.</p>
<h2>Nội dung của bạn</h2><p>Bạn cần có quyền dùng tên, thông tin và nội dung đưa lên, và chịu trách nhiệm về giá, món, giấy phép kinh doanh của quán. Bạn tải web về dùng nơi khác lúc nào cũng được.</p>
<h2>Không được đăng</h2><p>Hàng cấm, cờ bạc, thuốc, cho vay, nội dung khiêu dâm, giả danh quán khác, quảng cáo sai sự thật. Web vi phạm bị khóa. Người xem có thể gửi báo cáo ở chân mỗi web.</p>
<h2>Bài marketing</h2><p>Agent viết bài từ thông tin bạn nhập. Bạn đọc lại và tự đăng. Chúng tôi không cam kết số khách hay doanh thu.</p>`;
const RT = (d, ch) => `<h1>Riêng tư</h1><p>Bên kiểm soát dữ liệu: ${esc(ch.chuDichVu || 'chưa điền')}.</p>
<h2>Lưu gì</h2><p>Thông tin quán, tin nhắn với agent, đơn thanh toán và nội dung chuyển khoản. Web của quán chỉ đếm số lượt xem mỗi ngày, không lưu ai đã xem.</p>
<h2>Dùng để làm gì</h2><p>Dựng web, viết bài, đối chiếu thanh toán và hỗ trợ bạn. Không bán, không gửi cho dịch vụ AI bên ngoài. Phông chữ tải từ Google Fonts nên Google nhận địa chỉ IP của người xem.</p>
<h2>Khách của quán</h2><p>Tên và địa chỉ khách nhập khi đặt hàng nằm trên máy của khách, không gửi về máy chủ.</p>
<h2>Giữ bao lâu</h2><p>Bản nháp không dùng 90 ngày bị xóa. Bản sao lưu giữ 7 ngày gần nhất. Bạn yêu cầu xem, sửa, xóa dữ liệu qua liên hệ ở trang Điều khoản.</p>`;
export const trangChinhSach = (k, d, ch) => vo(k === 'rieng-tu' ? 'Riêng tư' : 'Điều khoản', `${nav(d)}<main class="r van">${k === 'rieng-tu' ? RT(d, ch) : DK(d, ch)}</main>${chan(d, ch)}`);
