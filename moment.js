// Pagina's per moment: actuele prijzen uit het beheer tonen
fetch('/api/capaciteit').then(r => (r.ok ? r.json() : null)).then(c => {
  const p = c?.prices; if (!p) return;
  const eur = n => '€ ' + (n / 100).toFixed(2).replace('.', ',');
  document.querySelectorAll('[data-from]').forEach(el => (el.textContent = eur(p.s15)));
}).catch(() => {});
