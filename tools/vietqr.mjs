// Tạo chuỗi VietQR (chuẩn EMVCo / NAPAS) và ảnh QR dạng SVG.
import qrcode from 'qrcode-generator';

const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;

export function crc16(s) {
  let c = 0xffff;
  for (const ch of Buffer.from(s, 'utf8')) {
    c ^= ch << 8;
    for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}

export function vietqr({ bin, soTk, soTien, noiDung }) {
  if (!/^\d{6}$/.test(bin)) throw new Error('Mã BIN ngân hàng phải gồm 6 chữ số');
  if (!/^[A-Za-z0-9]{4,19}$/.test(soTk)) throw new Error('Số tài khoản không hợp lệ');
  if (soTien !== undefined && !(Number.isInteger(soTien) && soTien > 0)) throw new Error('Số tiền phải là số nguyên dương');
  const memo = noiDung?.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/[^\w ]/g, ' ').slice(0, 25).trim();
  const s = tlv('00', '01') + tlv('01', soTien ? '12' : '11') +
    tlv('38', tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', soTk)) + tlv('02', 'QRIBFTTA')) +
    tlv('53', '704') + (soTien ? tlv('54', String(soTien)) : '') + tlv('58', 'VN') +
    (memo ? tlv('62', tlv('08', memo)) : '') + '6304';
  return s + crc16(s);
}

export function qrSvg(text, nhan) {
  const q = qrcode(0, 'M');
  q.addData(text, 'Byte');
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return `<svg class="qr" role="img" aria-label="${nhan}" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#000" d="${d}"/></svg>`;
}
