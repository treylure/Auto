// Máy chủ dịch vụ. Chạy: node server.mjs. Không gọi API AI nào.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { moKho, bam, bangNhau, maNgau } from './agents/kho.mjs';
import { agentXay, loiChao, conThieu } from './agents/xay.mjs';
import { taoDon, nhanTien, LoiKhach } from './agents/thu-tien.mjs';
import { baoTri, nhac } from './agents/bao-tri.mjs';
import { baiDichVu } from './agents/marketing.mjs';
import { doanY } from './agents/mo-hinh.mjs';
import { kiemTra } from './tools/kiem-tra.mjs';
import { trangQuan, toQr, esc, tien } from './tools/trang-quan.mjs';
import { vietqr, qrSvg } from './tools/vietqr.mjs';
import { trangChu, trangChuyen, trangChinhSach } from './tools/trang-dich-vu.mjs';

const thuMucMa = dirname(fileURLToPath(import.meta.url));
const doc = f => readFileSync(join(thuMucMa, f), 'utf8');
const CSP_WEB = "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const CSP_APP = "default-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; img-src 'self' data:; frame-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

export function docCauHinh(e = process.env) {
  const goc = (e.GOC_URL || `http://localhost:${e.PORT || 3000}`).replace(/\/+$/, '');
  return {
    goc, cong: Number(e.PORT || 3000), thuMuc: e.THU_MUC || join(thuMucMa, 'du-lieu'),
    quanTri: e.KHOA_QUAN_TRI || '', sepay: e.SEPAY_KEY || '', tinProxy: e.TIN_PROXY === '1',
    zalo: e.ZALO || '', chuDichVu: e.CHU_DICH_VU || '',
    nganHang: e.NGAN_HANG_BIN && e.SO_TK && e.CHU_TK ? { bin: e.NGAN_HANG_BIN, soTk: e.SO_TK, chuTk: e.CHU_TK } : null
  };
}

export function taoMayChu(ch, kho = moKho(ch.thuMuc)) {
  const d = JSON.parse(doc('dich-vu.json'));
  const mau = ['1-pho-bep-lua', '2-ca-phe-hien-nha', '3-tiem-nail-may'].map(f => ({ ma: f, q: JSON.parse(doc(`mau/${f}.json`)) }));
  const lamBoi = w => ({ ten: d.ten, url: ch.goc + '/', baoCao: `${ch.goc}/bao-cao/${w.slug}` });
  const canh = {
    gia: d.goi.map(g => `${g.ten}: ${tien(g.gia)} ${g.ky}.`).join('\n') + '\nXem thử miễn phí, chỉ trả khi đăng web.',
    lienHe: ch.zalo ? `Bạn nhắn Zalo ${ch.zalo} để gặp người phụ trách.` : 'Hiện chưa có số liên hệ trực tiếp. Bạn mô tả vấn đề ở đây, người phụ trách sẽ thấy trong nhật ký.'
  };
  const dem = new Map();
  const gioiHan = (khoa, toiDa, giay) => {
    const nay = Date.now(); let x = dem.get(khoa);
    if (!x || x.het < nay) { if (dem.size > 20000) for (const [k, v] of dem) if (v.het < nay) dem.delete(k); dem.set(khoa, x = { n: 0, het: nay + giay * 1000 }); }
    if (++x.n > toiDa) throw Object.assign(new LoiKhach('Bạn thao tác hơi nhanh, chờ một lát rồi thử lại.'), { ma: 429 });
  };
  const loi = (ma, chu) => { throw Object.assign(new LoiKhach(chu), { ma }); };
  const layWeb = req => {
    const [id, khoa] = (req.headers.authorization ?? '').replace(/^Bearer /, '').split('.');
    const w = id && khoa && kho.mot('SELECT * FROM web WHERE id=?', id);
    if (!w || w.khoa !== bam(khoa)) loi(401, 'Link quản lý không đúng.');
    return w;
  };
  const laAdmin = req => {
    const k = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    if (!ch.quanTri) loi(503, 'Chưa đặt KHOA_QUAN_TRI.');
    if (!bangNhau(k, ch.quanTri)) loi(401, 'Sai khóa quản trị.');
  };
  const docThan = async (req, max = 40000) => {
    let n = 0; const c = [];
    for await (const x of req) { n += x.length; if (n > max) loi(413, 'Nội dung quá dài.'); c.push(x); }
    try { const o = JSON.parse(Buffer.concat(c).toString('utf8') || '{}'); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch {}
    return loi(400, 'Dữ liệu gửi lên không hợp lệ.');
  };
  const dung = w => w.dang && w.slug && !w.khoa_boi && w.het_han > Date.now();
  const tinhTrang = w => {
    const q = JSON.parse(w.nhap), k = conThieu(q);
    const { goi: _g, dongY: _d, ...dangGoc } = w.dang ? JSON.parse(w.dang) : {};
    const b7 = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
    return {
      bangGia: Object.fromEntries(d.goi.map(g => [g.ma, `${g.ten}, ${tien(g.gia)} ${g.ky}`])),
      ten: q.ten ?? '', du: !k, xem: `/xem/${w.id}?k=${w.xem}`, goi: w.goi, hetHan: w.het_han, mktHan: w.mkt_han, biKhoa: w.khoa_boi,
      url: w.slug ? `${ch.goc}/w/${w.slug}` : null, chay: !!dung(w), khacBan: !!w.dang && JSON.stringify(dangGoc) !== JSON.stringify(q), nhac: nhac(w),
      luot7: kho.mot('SELECT COALESCE(SUM(so),0) n FROM luot WHERE web=? AND ngay>=?', w.id, b7).n,
      chat: kho.ds('SELECT ai,chu FROM (SELECT * FROM chat WHERE web=? ORDER BY so DESC LIMIT 60) ORDER BY so', w.id),
      bai: kho.ds('SELECT ten,chu FROM bai WHERE web=? ORDER BY so DESC LIMIT 12', w.id),
      nhatKy: kho.ds('SELECT agent,viec,luc FROM nhat_ky WHERE web=? ORDER BY so DESC LIMIT 20', w.id)
    };
  };
  const luuNhap = (w, moi) => {
    kho.chay('INSERT INTO ban_nhap(web,du_lieu,luc) VALUES(?,?,?)', w.id, w.nhap, Date.now());
    kho.chay('DELETE FROM ban_nhap WHERE web=? AND so NOT IN (SELECT so FROM ban_nhap WHERE web=? ORDER BY so DESC LIMIT 50)', w.id, w.id);
    kho.chay('UPDATE web SET nhap=?, sua=? WHERE id=?', moi, Date.now(), w.id);
  };
  const lai = w => kho.mot('SELECT * FROM web WHERE id=?', w.id);

  const API = {
    'POST /api/web': async (req, ip) => {
      gioiHan('tao' + ip, 8, 3600);
      const id = maNgau(9).replace(/[.]/g, ''), khoa = maNgau(), nay = Date.now();
      kho.chay('INSERT INTO web(id,khoa,xem,tao,sua) VALUES(?,?,?,?,?)', id, bam(khoa), maNgau(12), nay, nay);
      kho.chay('INSERT INTO chat(web,ai,chu,luc) VALUES(?,?,?,?)', id, 'agent', loiChao(null), nay);
      return { khoa: `${id}.${khoa}` };
    },
    'GET /api/web': async req => tinhTrang(layWeb(req)),
    'POST /api/chat': async (req, ip) => {
      const w = layWeb(req); gioiHan('chat' + w.id, 40, 60); gioiHan('chatip' + ip, 120, 60);
      const chu = String((await docThan(req)).chu ?? '').normalize('NFC').trim();
      if (!chu) loi(400, 'Bạn chưa nhập nội dung.');
      if (chu.length > 8000) loi(400, 'Tin quá dài, bạn chia nhỏ menu giúp tôi.');
      kho.giaoDich(() => {
        const luc = Date.now();
        kho.chay('INSERT INTO chat(web,ai,chu,luc) VALUES(?,?,?,?)', w.id, 'khach', chu, luc);
        let tra;
        if (/^(hoàn tác|quay lại|undo)\b/iu.test(chu)) {
          const b = kho.mot('SELECT * FROM ban_nhap WHERE web=? ORDER BY so DESC LIMIT 1', w.id);
          if (b) { kho.chay('UPDATE web SET nhap=?, sua=? WHERE id=?', b.du_lieu, luc, w.id); kho.chay('DELETE FROM ban_nhap WHERE so=?', b.so); tra = 'Đã quay lại bản trước lần sửa cuối.'; } else tra = 'Chưa có gì để hoàn tác.';
        } else {
          const r = agentXay(JSON.parse(w.nhap), chu, canh);
          if (r.doi) { const s = JSON.stringify(r.q); if (s.length > 200000) loi(400, 'Menu quá lớn.'); luuNhap(w, s); }
          tra = r.tra;
          if (/khiếu nại|gặp người|hỗ trợ viên/iu.test(chu)) kho.ghi(w.id, 'xay-web', 'Khách cần gặp người: ' + chu.slice(0, 200));
        }
        kho.chay('INSERT INTO chat(web,ai,chu,luc) VALUES(?,?,?,?)', w.id, 'agent', tra, luc);
      });
      return tinhTrang(lai(w));
    },
    'POST /api/dang': async req => { // đăng thay đổi lên web đang chạy
      const w = layWeb(req);
      if (!dung(w)) loi(400, 'Web chưa kích hoạt hoặc đã hết hạn.');
      const q = { ...JSON.parse(w.nhap), goi: w.goi, dongY: true }, l = kiemTra(q);
      if (l.length) loi(400, 'Chưa đăng được: ' + l.join('; '));
      const s = JSON.stringify(q);
      kho.giaoDich(() => { kho.chay('UPDATE web SET dang=? WHERE id=?', s, w.id); kho.chay('INSERT INTO ban_dang(web,du_lieu,luc) VALUES(?,?,?)', w.id, s, Date.now()); kho.ghi(w.id, 'xay-web', 'Đã đăng thay đổi.'); });
      return tinhTrang(lai(w));
    },
    'POST /api/don': async req => {
      const w = layWeb(req), b = await docThan(req); gioiHan('don' + w.id, 20, 3600);
      if (w.khoa_boi) loi(403, 'Web đang bị khóa. Hãy liên hệ người phụ trách.');
      if (b.dongY !== true) loi(400, 'Bạn cần xác nhận quyền dùng nội dung và đồng ý điều khoản.');
      if (!ch.nganHang) loi(503, 'Dịch vụ chưa mở thanh toán. Bản xem thử của bạn vẫn được giữ.');
      const o = taoDon(kho, d, w, b.goi);
      return { ma: o.ma, tien: o.tien, ...ch.nganHang, qr: qrSvg(vietqr({ ...ch.nganHang, soTien: o.tien, noiDung: o.ma }), 'Mã VietQR thanh toán'), tuDong: !!ch.sepay };
    },
    'GET /api/don': async (req, ip, u) => {
      const w = layWeb(req), o = kho.mot('SELECT trang_thai FROM don WHERE ma=? AND web=?', u.searchParams.get('ma') ?? '', w.id);
      return { trangThai: o?.trang_thai ?? null };
    },
    'POST /api/sepay': async req => {
      if (!ch.sepay) loi(503, 'Chưa bật.');
      if (!bangNhau(req.headers.authorization ?? '', 'Apikey ' + ch.sepay)) loi(401, 'Sai khóa.');
      const b = await docThan(req);
      if (b.transferType === 'in') {
        if (b.id == null || !Number.isSafeInteger(b.transferAmount)) loi(400, 'Thiếu dữ liệu giao dịch.');
        if (ch.nganHang && b.accountNumber !== ch.nganHang.soTk && b.subAccount !== ch.nganHang.soTk) return { success: true };
        nhanTien(kho, d, { id: 'sepay-' + b.id, tien: b.transferAmount, noiDung: b.content }, ch.goc);
      }
      return { success: true };
    },
    'POST /api/bao-cao': async (req, ip) => {
      gioiHan('bc' + ip, 5, 3600);
      const b = await docThan(req), w = kho.mot('SELECT id FROM web WHERE slug=?', String(b.slug ?? ''));
      if (!w || !String(b.chu ?? '').trim()) loi(400, 'Bạn mô tả vấn đề giúp chúng tôi.');
      kho.chay('INSERT INTO bao_cao(web,chu,luc) VALUES(?,?,?)', w.id, String(b.chu).slice(0, 2000), Date.now());
      return { ok: true };
    },
    'GET /api/quan-tri': async (req, ip) => {
      gioiHan('qt' + ip, 60, 60); laAdmin(req);
      const thang = new Date(); thang.setDate(1); thang.setHours(0, 0, 0, 0);
      return {
        thieu: [!ch.nganHang && 'NGAN_HANG_BIN, SO_TK, CHU_TK', !ch.sepay && 'SEPAY_KEY (chưa có thì xác nhận tiền bằng tay)', !ch.zalo && 'ZALO', !ch.chuDichVu && 'CHU_DICH_VU'].filter(Boolean),
        thuThang: kho.mot("SELECT COALESCE(SUM(tien),0) n FROM don WHERE trang_thai='da-tra' AND tra_luc>=?", thang.getTime()).n,
        thuTong: kho.mot("SELECT COALESCE(SUM(tien),0) n FROM don WHERE trang_thai='da-tra'").n,
        chay: kho.mot('SELECT COUNT(*) n FROM web WHERE dang IS NOT NULL AND het_han>?', Date.now()).n,
        nhapSo: kho.mot('SELECT COUNT(*) n FROM web WHERE dang IS NULL').n,
        don: kho.ds("SELECT ma,don.goi,tien,luc,json_extract(w.nhap,'$.ten') ten FROM don JOIN web w ON w.id=don.web WHERE trang_thai='cho' ORDER BY luc DESC LIMIT 50"),
        giaoDich: kho.ds("SELECT id,tien,noi_dung,ket_qua,luc FROM giao_dich WHERE ket_qua<>'xong' ORDER BY luc DESC LIMIT 30"),
        web: kho.ds("SELECT id,slug,goi,het_han,khoa_boi,json_extract(dang,'$.ten') ten FROM web WHERE dang IS NOT NULL ORDER BY het_han LIMIT 200"),
        baoCao: kho.ds('SELECT b.chu,b.luc,w.slug FROM bao_cao b JOIN web w ON w.id=b.web ORDER BY b.so DESC LIMIT 30'),
        nhatKy: kho.ds('SELECT agent,viec,luc FROM nhat_ky ORDER BY so DESC LIMIT 40'),
        bai: baiDichVu(d, ch.goc + '/', Math.floor(Date.now() / (7 * 864e5)))
      };
    },
    'POST /api/quan-tri/da-nhan': async (req, ip) => {
      gioiHan('qt' + ip, 60, 60); laAdmin(req);
      const o = kho.mot("SELECT * FROM don WHERE ma=? AND trang_thai='cho'", String((await docThan(req)).ma ?? ''));
      if (!o) loi(404, 'Không có đơn đang chờ với mã này.');
      return { ketQua: nhanTien(kho, d, { id: 'tay-' + o.ma, tien: o.tien, noiDung: o.ma }, ch.goc) };
    },
    'POST /api/quan-tri/khoa': async (req, ip) => {
      gioiHan('qt' + ip, 60, 60); laAdmin(req);
      const b = await docThan(req), ly = b.khoa ? String(b.lyDo || 'Vi phạm điều khoản').slice(0, 200) : null;
      if (!kho.chay('UPDATE web SET khoa_boi=? WHERE id=?', ly, String(b.id ?? '')).changes) loi(404, 'Không thấy web.');
      kho.ghi(b.id, 'quan-tri', ly ? 'Khóa web: ' + ly : 'Mở khóa web.');
      return { ok: true };
    },
    'POST /api/quan-tri/cap-lai': async (req, ip) => { // khách mất link quản lý
      gioiHan('qt' + ip, 60, 60); laAdmin(req);
      const id = String((await docThan(req)).id ?? ''), khoa = maNgau();
      if (!kho.chay('UPDATE web SET khoa=? WHERE id=?', bam(khoa), id).changes) loi(404, 'Không thấy web.');
      kho.ghi(id, 'quan-tri', 'Đã cấp lại link quản lý.');
      return { link: `${ch.goc}/xuong#${id}.${khoa}` };
    }
  };

  async function xuLy(req, res) {
    const u = new URL(req.url, 'http://x'), p = u.pathname;
    const ip = (ch.tinProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;
    const gui = (ma, loai, than, them = {}) => { res.writeHead(ma, { 'Content-Type': loai, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...them }); res.end(req.method === 'HEAD' ? undefined : than); };
    const html = (s, ma = 200, csp = CSP_APP, them = {}) => gui(ma, 'text/html; charset=utf-8', s, { 'Content-Security-Policy': csp, 'Cache-Control': 'no-cache', ...them });
    try {
      if (p.startsWith('/api/')) {
        const f = API[`${req.method} ${p}`] ?? loi(404, 'Không có chức năng này.');
        return gui(200, 'application/json; charset=utf-8', JSON.stringify(await f(req, ip, u)), { 'Cache-Control': 'no-store' });
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') loi(405, 'Không hỗ trợ.');
      if (p === '/') return html(trangChu(d, ch, mau));
      if (p === '/xuong' || p === '/quan-tri') return html(doc(`public${p}.html`), 200, CSP_APP, { 'X-Robots-Tag': 'noindex' });
      if (/^\/(xuong|quan-tri|bao-cao)\.js$/.test(p)) return gui(200, 'text/javascript; charset=utf-8', doc('public' + p), { 'Cache-Control': 'no-cache' });
      if (p === '/app.css') return gui(200, 'text/css; charset=utf-8', doc('public/app.css'), { 'Cache-Control': 'no-cache' });
      if (p === '/dieu-khoan' || p === '/rieng-tu') return html(trangChinhSach(p.slice(1), d, ch));
      if (p === '/khoe') return gui(200, 'text/plain', kho.mot('SELECT 1 x').x ? 'ok' : 'loi');
      if (p === '/robots.txt') return gui(200, 'text/plain', `User-agent: *\nDisallow: /xem/\nDisallow: /xuong\nDisallow: /quan-tri\nSitemap: ${ch.goc}/sitemap.xml\n`);
      if (p === '/sitemap.xml') return gui(200, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...kho.ds('SELECT slug FROM web WHERE dang IS NOT NULL AND khoa_boi IS NULL AND het_han>?', Date.now()).map(w => '/w/' + w.slug)].map(x => `<url><loc>${esc(ch.goc + x)}</loc></url>`).join('')}</urlset>`);
      let m;
      if (m = p.match(/^\/mau\/([\w-]+)$/)) { const x = mau.find(x => x.ma === m[1]) ?? loi(404, 'Không có trang mẫu này.'); return html(trangQuan(x.q), 200, CSP_WEB); }
      if (m = p.match(/^\/xem\/([\w-]+)$/)) {
        const w = kho.mot('SELECT * FROM web WHERE id=?', m[1]);
        if (!w || w.xem !== u.searchParams.get('k')) loi(404, 'Không có bản xem thử này.');
        const q = JSON.parse(w.nhap);
        return html(trangQuan({ ...q, ten: q.ten || 'Tên quán', loai: q.loai || 'quan-an', diaChi: q.diaChi || 'Địa chỉ quán', gio: q.gio || 'Giờ mở cửa', nhom: q.nhom ?? [], goi: undefined, nhap: true }), 200, CSP_WEB);
      }
      if (m = p.match(/^\/w\/([\w-]+)(\/qr)?$/)) {
        const w = kho.mot('SELECT * FROM web WHERE slug=?', m[1]) ?? loi(404, 'Không có web này.');
        if (!dung(w)) return html(trangChuyen('Web đang tạm ngừng', 'Chủ quán có thể mở lại trong trang quản lý.', d), 503);
        const q = { ...JSON.parse(w.dang), url: `${ch.goc}/w/${w.slug}` };
        if (m[2]) { const b = u.searchParams.get('ban'); if (b && !/^\d{1,3}$/.test(b)) loi(400, 'Số bàn không hợp lệ.'); return html(toQr(q, w.goi === 'web' ? b : null), 200, CSP_WEB, { 'X-Robots-Tag': 'noindex' }); }
        if (req.method === 'GET' && !/bot|crawl|spider|preview/i.test(req.headers['user-agent'] ?? '')) kho.chay('INSERT INTO luot VALUES(?,?,1) ON CONFLICT(web,ngay) DO UPDATE SET so=so+1', w.id, new Date().toISOString().slice(0, 10));
        return html(trangQuan({ ...q, lamBoi: lamBoi(w) }), 200, CSP_WEB);
      }
      if (m = p.match(/^\/bao-cao\/([\w-]+)$/)) return html(trangChuyen('Báo cáo trang web', 'Cho chúng tôi biết trang này sai hoặc vi phạm điều gì.', d, m[1]));
      loi(404, 'Không tìm thấy trang.');
    } catch (e) {
      const ma = e instanceof LoiKhach ? e.ma ?? 400 : 500, chu = ma === 500 ? 'Máy chủ gặp lỗi, bạn thử lại sau.' : e.message;
      if (ma === 500) console.error(e);
      if (res.headersSent) return res.end();
      if (p.startsWith('/api/')) gui(ma, 'application/json; charset=utf-8', JSON.stringify({ loi: chu }), { 'Cache-Control': 'no-store' }); else html(trangChuyen(chu, 'Quay về trang chủ để tiếp tục.', d), ma);
    }
  }
  const s = createServer(xuLy);
  s.requestTimeout = 30000;
  return { s, kho };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ch = docCauHinh();
  if (ch.quanTri && ch.quanTri.length < 16) { console.error('KHOA_QUAN_TRI cần ít nhất 16 ký tự.'); process.exit(1); }
  const { s, kho } = taoMayChu(ch);
  doanY('khởi động'); // huấn luyện mô hình trước khi nhận khách
  const viec = () => { try { console.log('Agent bảo trì:', JSON.stringify(baoTri(kho, ch))); } catch (e) { console.error('Agent bảo trì lỗi:', e); } };
  s.listen(ch.cong, () => { console.log(`Đang chạy tại ${ch.goc}`); viec(); setInterval(viec, 36e5).unref(); });
  for (const t of ['SIGINT', 'SIGTERM']) process.on(t, () => { s.close(() => { kho.db.close(); process.exit(0); }); s.closeAllConnections(); });
}
