const f = document.getElementById('bc');
f.onsubmit = async e => {
  e.preventDefault();
  const r = await fetch('/api/bao-cao', { method: 'POST', body: JSON.stringify({ slug: f.dataset.slug, chu: document.getElementById('noi').value }) });
  document.getElementById('kq').textContent = r.ok ? 'Đã nhận báo cáo. Cảm ơn bạn.' : (await r.json()).loi;
  if (r.ok) f.reset();
};
