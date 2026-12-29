// Dựng trang web một file cho một quán.
import { vietqr, qrSvg } from './vietqr.mjs';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tien = n => n.toLocaleString('vi-VN') + 'đ';
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

// Hình vẽ tự làm, không dùng ảnh của bên thứ ba.
const HINH = {
  'quan-an': `<g fill="none" stroke="#ffd9a0" stroke-width="9" stroke-linecap="round" opacity=".75"><path d="M150 128c-22-26 22-42 0-74"/><path d="M205 118c-22-26 22-46 0-82"/><path d="M260 128c-22-26 22-42 0-74"/></g><ellipse cx="205" cy="318" rx="165" ry="16" fill="#0003"/><path d="M52 176c0 78 58 122 104 134h98c46-12 104-56 104-134z" fill="#fff6e6"/><path d="M270 176c0 78-30 122-62 134h46c46-12 104-56 104-134z" fill="#e7d2b1"/><path d="M58 210c4 16 10 30 18 42h258c8-12 14-26 18-42z" fill="#1f5f8b"/><ellipse cx="205" cy="176" rx="153" ry="40" fill="#fff6e6"/><ellipse cx="205" cy="178" rx="136" ry="31" fill="#c9792b"/><g fill="none" stroke="#fff3d6" stroke-width="7" stroke-linecap="round"><path d="M100 178c40-18 60 18 104 0s66 14 100-4"/><path d="M118 190c36-14 58 12 92 0s52 8 78-2"/></g><ellipse cx="160" cy="168" rx="30" ry="11" fill="#8a3a2a"/><ellipse cx="204" cy="162" rx="30" ry="11" fill="#a54a35"/><g fill="#3f8f3a"><circle cx="250" cy="168" r="8"/><circle cx="268" cy="176" r="6"/><circle cx="236" cy="184" r="6"/></g><path d="M250 172L392 62M264 178L402 78" stroke="#5a2a18" stroke-width="8" stroke-linecap="round"/>`,
  'ca-phe': `<ellipse cx="205" cy="332" rx="140" ry="14" fill="#0003"/><path d="M118 120h174l-20 204H138z" fill="#ffffff40"/><path d="M125 186h160l-14 138H139z" fill="#4a2411"/><path d="M127 206c40-22 70 20 156-4l3-38H122z" fill="#f3d9b1"/><path d="M118 120h174l-20 204h-34l16-204z" fill="#ffffff30"/><g fill="#ffffffb0"><rect x="146" y="146" width="42" height="42" rx="7" transform="rotate(-14 167 167)"/><rect x="204" y="140" width="42" height="42" rx="7" transform="rotate(12 225 161)"/></g><path d="M110 108h190v14H110z" fill="#d5dbdc"/><path d="M146 52h118v56H146z" fill="#b9c2c4"/><path d="M226 52h38v56h-38z" fill="#8f9b9e"/><path d="M136 42h138v12H136z" fill="#e7ecec"/><circle cx="205" cy="36" r="9" fill="#8f9b9e"/>`,
  tiem: `<circle cx="205" cy="180" r="140" fill="#ffffff26"/><ellipse cx="205" cy="330" rx="90" ry="11" fill="#0003"/><path d="M150 176h110v136a14 14 0 0 1-14 14h-82a14 14 0 0 1-14-14z" fill="#b3224f"/><path d="M226 176h34v136a14 14 0 0 1-14 14h-20z" fill="#8c1439"/><path d="M160 190h10v110h-10z" fill="#ffffff55"/><path d="M176 62h58l8 114h-74z" fill="#2b1a20"/><path d="M184 62h9l-4 114h-10z" fill="#ffffff40"/><path d="M60 280c20-60 60-70 74-60-4 40-30 66-74 60z" fill="#ffe1d6"/><path d="M350 270c-14-58-52-70-68-62 2 40 26 66 68 62z" fill="#ffe1d6"/>`
};
const KIEU = {
  'quan-an': { nen: '#b3261e', chu: '#fff6e6', nhan: '#ffc83d', font: 'Alfa Slab One', w: 400 },
  'ca-phe': { nen: '#0f5a55', chu: '#fdf3df', nhan: '#ffb25c', font: 'Lobster', w: 400 },
  tiem: { nen: '#e58a94', chu: '#33131d', nhan: '#fff0ea', font: 'Playfair Display', w: 700 }
};

const ldJson = q => q.url ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@type': { 'quan-an': 'Restaurant', 'ca-phe': 'CafeOrCoffeeShop', tiem: 'BeautySalon' }[q.loai], name: q.ten, address: q.diaChi, telephone: q.dienThoai, url: q.url })}</script>` : '';

export function trangQuan(q) {
  const k = KIEU[q.loai];
  const lich = q.loai === 'tiem';
  const datHang = q.goi !== 'menu'; // gói Menu QR chỉ để xem
  const t = lich
    ? { muc: 'Dịch vụ', gio: 'Lịch hẹn của bạn', them: 'Chọn', gui: 'Chép lịch hẹn và mở Zalo', dau: 'Em muốn đặt lịch', rong: 'Chọn dịch vụ ở trên để đặt lịch.', ghi: 'Ngày giờ bạn muốn đến' }
    : { muc: 'Thực đơn', gio: 'Đơn của bạn', them: 'Thêm', gui: 'Chép đơn và mở Zalo', dau: 'Em muốn đặt', rong: 'Chọn món ở trên để đặt hàng.', ghi: 'Địa chỉ giao hoặc ghi chú' };
  const zalo = q.zalo || q.dienThoai || '';
  const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${q.ten} ${q.diaChi}`);
  let i = 0;
  const ds = [];
  const menu = q.nhom.map((n, g) => `<section id="n${g}"><h3>${esc(n.ten)}</h3><ul>${n.mon.map(m => {
    ds.push([m.ten, m.gia]);
    const id = i++;
    return `<li><div><b>${esc(m.ten)}</b>${m.moTa ? `<p>${esc(m.moTa)}</p>` : ''}</div><span class="gia">${tien(m.gia)}</span>${m.het ? '<em>Tạm hết</em>' : datHang ? `<button data-i="${id}" aria-label="${t.them} ${esc(m.ten)}">${t.them}</button>` : ''}</li>`;
  }).join('')}</ul></section>`).join('');
  const ck = datHang && q.nganHang?.soTk ? `<section class="ck"><div><h2>Chuyển khoản</h2><p>${esc(q.nganHang.chuTk)}<br>${esc(q.nganHang.ten)} · ${esc(q.nganHang.soTk)}</p><p>Quét bằng ứng dụng ngân hàng. Kiểm tra đúng tên người nhận trước khi chuyển.</p></div>${qrSvg(vietqr(q.nganHang), 'Mã VietQR chuyển khoản')}</section>` : '';
  const moTa = q.gioiThieu || `${q.ten}, ${q.diaChi}`;
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(q.ten)}</title>
<meta name="claude:search" content="Trang web mẫu của một quán nhỏ, có danh sách món kèm giá, chọn món để tạo đơn và thông tin liên hệ.">
<meta name="description" content="${esc(moTa)}"><meta property="og:title" content="${esc(q.ten)}"><meta property="og:description" content="${esc(moTa)}">${q.demo || q.nhap ? '<meta name="robots" content="noindex">' : ldJson(q)}
<meta name="theme-color" content="${k.nen}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${k.font.replace(/ /g, '+')}${k.w === 700 ? ':wght@700' : ''}&family=Be+Vietnam+Pro:wght@400;600&display=swap">
<style>
:root{color-scheme:light;--nen:${k.nen};--chu:${k.chu};--nhan:${k.nhan}}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:#fff;color:#231815;font:16px/1.55 "Be Vietnam Pro",system-ui,sans-serif}
h1,h2,h3{font-family:"${k.font}",Georgia,serif;font-weight:${k.w};line-height:1.15;margin:0;text-wrap:balance}
.r{max-width:1040px;margin:auto;padding-inline:max(16px,4vw)}
header{background:var(--nen);color:var(--chu)}header .r{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:24px;padding-block:32px}
h1{font-size:clamp(36px,6.5vw,60px)}header p{margin:14px 0 0;max-width:42ch}header svg{width:100%;max-height:380px}
.nut{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.nut a,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 18px;border-radius:8px;font:600 16px "Be Vietnam Pro",sans-serif;text-decoration:none;cursor:pointer}
.nut a{border:2px solid currentColor;color:inherit}.nut a:first-child{background:var(--nhan);border-color:var(--nhan);color:#231815}
.demo{background:#231815;color:#fff;text-align:center;padding:8px 16px;font-size:14px}
nav{position:sticky;top:0;background:#fff;border-bottom:1px solid #e6dedb;z-index:2}nav .r{display:flex;gap:22px;overflow-x:auto}
nav a{flex:none;color:inherit;text-decoration:none;font-weight:600;padding:14px 0}
main{padding-block:36px 48px}h2{font-size:32px}h3{font-size:23px;margin:30px 0 4px}
ul{list-style:none;margin:0;padding:0}main li{display:grid;grid-template-columns:1fr auto 84px;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid #e6dedb}
li p{margin:2px 0 0;color:#6a5a55;font-size:15px}.gia{font-weight:600;font-variant-numeric:tabular-nums;text-align:right}li em{color:#6a5a55;font-size:14px;text-align:center}
li button{padding:8px 12px;border:2px solid #231815;background:#fff;color:#231815}li button:hover{background:#231815;color:#fff}
:focus-visible{outline:3px solid #1769c2;outline-offset:2px}
.don{background:var(--nen);color:var(--chu);padding-block:36px}.don .r{max-width:720px}
.don li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,currentColor 30%,transparent)}.don li b{flex:1}
.don li button{width:44px;padding:0;font-size:20px;background:none;color:inherit;border-color:currentColor}
.don label{display:block;margin-top:14px;font-weight:600}.don input{width:100%;min-height:46px;margin-top:4px;padding:8px 12px;border:0;border-radius:8px;font:16px "Be Vietnam Pro",sans-serif;background:#fff;color:#231815}
.tong{font-size:22px;font-weight:600;margin:16px 0}#gui{border:0;background:var(--nhan);color:#231815;width:100%;min-height:52px}#bao{margin:12px 0 0;min-height:1.5em}
.ck{display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between;padding-block:32px;border-bottom:1px solid #e6dedb}.ck div{flex:1 1 260px}.qr{width:200px;height:200px}
footer{padding-block:32px 90px}footer .r{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px}footer p{margin:4px 0}footer a{color:inherit}
#thanh{position:fixed;inset:auto 12px 12px;display:none;z-index:3;justify-content:space-between;background:#231815;color:#fff;padding:14px 18px;border-radius:10px;text-decoration:none;font-weight:600;max-width:560px;margin:auto}
[hidden]{display:none!important}
@media(max-width:640px){header .r{grid-template-columns:1fr;gap:8px;padding-block:24px}header svg{max-height:210px;order:-1}main li{grid-template-columns:1fr auto}main li button,main li em{grid-column:2}main li div{grid-row:1/3}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
${q.demo ? '<div class="demo">Trang mẫu. Tên quán, địa chỉ và giá là hư cấu.</div>' : q.nhap ? '<div class="demo">Bản xem thử</div>' : ''}
<header><div class="r"><div><h1>${esc(q.ten)}</h1><p>${esc(q.khauHieu)}</p><p>${esc(q.diaChi)}<br>${esc(q.gio)}</p>
<div class="nut"><a href="#menu">Xem ${t.muc.toLowerCase()}</a>${q.dienThoai ? `<a href="tel:${esc(q.dienThoai)}">Gọi ${esc(q.dienThoai)}</a>` : ''}<a href="${esc(map)}" target="_blank" rel="noopener">Chỉ đường</a></div></div>
<svg viewBox="0 0 410 350" aria-hidden="true">${HINH[q.loai]}</svg></div></header>
<nav><div class="r">${q.nhom.map((n, g) => `<a href="#n${g}">${esc(n.ten)}</a>`).join('')}</div></nav>
<main class="r" id="menu"><h2>${t.muc}</h2>${q.gioiThieu ? `<p>${esc(q.gioiThieu)}</p>` : ''}${menu}</main>
${datHang ? `<section class="don" id="don"><div class="r"><h2>${t.gio}</h2><p id="rong">${t.rong}</p><div id="co" hidden><ul id="ds"></ul>
<label for="ten">Tên bạn</label><input id="ten" autocomplete="name"><label for="ghi">${t.ghi}</label><input id="ghi">
<p class="tong">Tạm tính: <span id="tong"></span></p><button id="gui">${t.gui}</button><p id="bao" role="status"></p></div></div></section>` : ''}
<div class="r">${ck}</div>
<footer><div class="r"><div><b>${esc(q.ten)}</b><p>${esc(q.diaChi)}</p></div><div><b>Giờ mở cửa</b><p>${esc(q.gio)}</p></div><div><b>Riêng tư</b><p>Trang này không lưu thông tin của bạn.${datHang ? ' Quán chỉ nhận được đơn khi bạn gửi qua Zalo.' : ''}</p></div>${q.lamBoi ? `<div><b>Web</b><p><a href="${esc(q.lamBoi.url)}">Làm bởi ${esc(q.lamBoi.ten)}</a></p><p><a href="${esc(q.lamBoi.baoCao)}">Báo cáo trang này</a></p></div>` : ''}</div></footer>
${datHang ? `<a id="thanh" href="#don"><span id="sl"></span><span id="tt"></span></a>
<script>{
const DS=${json(ds)},ZALO=${json(zalo)},gio=new Map(),$=i=>document.getElementById(i),tien=n=>n.toLocaleString('vi-VN')+'đ';
const ban=new URLSearchParams(location.search).get('ban');
const ve=()=>{let tong=0,sl=0;$('ds').replaceChildren(...[...gio].map(([i,n])=>{tong+=DS[i][1]*n;sl+=n;const li=document.createElement('li'),b=document.createElement('b'),nut=(c,d,l)=>{const x=document.createElement('button');x.textContent=c;x.ariaLabel=l+' '+DS[i][0];x.onclick=()=>{const m=gio.get(i)+d;m>0?gio.set(i,m):gio.delete(i);ve()};return x};b.textContent=DS[i][0];const s=document.createElement('span');s.textContent=n;li.append(b,nut('−',-1,'Bớt'),s,nut('+',1,'Thêm'));return li}));
$('co').hidden=!sl;$('rong').hidden=!!sl;$('tong').textContent=$('tt').textContent=tien(tong);$('sl').textContent=sl+' mục đã chọn';$('thanh').style.display=sl?'flex':'none';$('bao').textContent='';return tong};
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const i=+b.dataset.i;gio.set(i,(gio.get(i)||0)+1);ve()});
$('gui').onclick=async()=>{const tong=ve(),dong=[...gio].map(([i,n])=>'- '+n+' x '+DS[i][0]+': '+tien(DS[i][1]*n));
const tin=[${json(t.dau)}+(ban?' (bàn '+ban.slice(0,10)+')':'')+':',...dong,'Tạm tính: '+tien(tong),$('ten').value&&'Tên: '+$('ten').value,$('ghi').value&&${json(t.ghi)}+': '+$('ghi').value].filter(Boolean).join('\\n');
let chep=true;try{await navigator.clipboard.writeText(tin)}catch{chep=false}
const o=$('bao');o.textContent=chep?'Đã chép. ':'Hãy chép nội dung này: '+tin+' ';
if(ZALO){const a=document.createElement('a');a.href='https://zalo.me/'+ZALO;a.target='_blank';a.rel='noopener';a.textContent='Mở Zalo của quán';a.style.color='inherit';o.append(a,' rồi dán và gửi.');if(chep)a.click()}else o.append('Đây là trang mẫu nên chưa gắn Zalo.')};
}</script>` : ''}</body></html>`;
}

// Tờ A6 để in, đặt trên bàn.
export function toQr(q, ban) {
  const k = KIEU[q.loai];
  const url = q.url + (ban ? (q.url.includes('?') ? '&' : '?') + 'ban=' + encodeURIComponent(ban) : '');
  return `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><title>Mã QR ${esc(q.ten)}</title><style>@page{size:A6;margin:0}*{box-sizing:border-box}body{margin:0;width:105mm;height:148mm;padding:10mm;background:${k.nen};color:${k.chu};font:14pt sans-serif;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between;print-color-adjust:exact;-webkit-print-color-adjust:exact}h1{margin:0;font-size:24pt}svg{width:70mm;height:70mm}p{margin:0}</style><h1>${esc(q.ten)}</h1>${qrSvg(url, 'Mã QR mở menu')}<p>Quét để xem ${q.loai === 'tiem' ? 'dịch vụ' : 'thực đơn'}${ban ? `<br><b>Bàn ${esc(ban)}</b>` : ''}</p></html>`;
}
