// Vult de bedrijfsgegevens uit /bedrijf.json in op elke pagina (footer, voorwaarden, privacy).
fetch('/bedrijf.json').then(r => r.json()).then(b => {
  const v = k => b[k] || 'volgt';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.querySelectorAll('[data-b]').forEach(el => { el.textContent = v(el.dataset.b); });
  const tel = b.telefoon ? `<a href="tel:${esc(b.telefoon.replace(/[^\d+]/g, ''))}">${esc(b.telefoon)}</a>` : 'telefoon volgt';
  const mail = `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`;
  document.querySelectorAll('[data-bedrijf]').forEach(el => {
    el.innerHTML = `${esc(b.kvkNaam || b.naam)} · ${b.adres ? esc(b.adres + ', ' + (b.postcodePlaats || '')) : 'adres volgt'} · ${mail} · ${tel} · KvK ${esc(v('kvk'))} · btw ${esc(v('btw'))}`;
  });
  document.querySelectorAll('[data-contact]').forEach(el => { el.innerHTML = `${mail} · ${tel}`; });
}).catch(() => {});
