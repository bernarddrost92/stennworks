// Foto in Vorm: winkel-logica van de voorpagina
{
const $ = id => document.getElementById(id);
const eur = n => '€ ' + n.toFixed(2).replace('.', ',');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const colors = [
  { id: 'eiken', name: 'Eiken', hex: '#d6b88f', img: 'naturel', text: 'Licht en natuurlijk, past overal.' },
  { id: 'teak', name: 'Teak', hex: '#b8673d', img: 'hond', text: 'Warm koperbruin en vrolijk.' },
  { id: 'kersen', name: 'Kersen', hex: '#a4472f', img: 'kleinkinderen', text: 'Diep roodbruin, warm en klassiek.' },
  { id: 'walnoot', name: 'Walnoot', hex: '#6b4630', img: 'gezin-walnoot', text: 'Diep bruin, chic en tijdloos.' },
  { id: 'zwart', name: 'Zwart', hex: '#1f1d1b', img: 'zwart', extra: true },
  { id: 'wit', name: 'Wit', hex: '#f6f4f0', img: null, extra: true },
];
const PRODUCT = 'Lijnportret op maat';
// Gelegenheden: vullen alvast een tekst voor het voetje in
const moments = [
  { id: 'geboorte', name: 'Geboorte', text: 'Welkom kleintje', sub: 'of in verwachting', icon: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>' },
  { id: 'trouwdag', name: 'Trouwdag', text: 'Voor altijd', sub: 'of jubileum', icon: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10 5l2-2 2 2"/>' },
  { id: 'huis', name: 'Nieuw huis', text: 'Ons eerste huis', sub: 'een warm welkom', icon: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>' },
  { id: 'ouders', name: 'Moeder- of Vaderdag', text: 'Liefste mama', sub: 'van de kinderen', icon: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 21v-3a5 5 0 0 1 10 0v3M14 21v-2a3 3 0 0 1 6 0v2"/>' },
  { id: 'opaoma', name: 'Voor opa en oma', text: 'Liefste opa en oma', sub: 'met alle kleinkinderen', icon: '<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M2 21v-2a6 6 0 0 1 12 0M10 21v-2a6 6 0 0 1 12 0"/>' },
  { id: 'herinnering', name: 'In herinnering', text: 'Altijd bij ons', sub: 'mens of dier', icon: '<path d="M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-4 3-6 6-10z"/>' },
];
// Prijs = klein (voetje 15 cm). Groot (22 cm) is € 5 meer. 5–8 personen alleen groot.
const sizes = [
  { id: 's', name: '1–4 personen', price: 29.95 },
  { id: 'l', name: '5–8 personen', price: 39.95, onlyLarge: true },
];
const formats = [
  { id: 'v15', name: 'Klein, op een voetje', note: 'ca. 15 cm hoog', extra: 0 },
  { id: 'v22', name: 'Groot, op een voetje', note: 'ca. 22 cm hoog', extra: 5 },
];
// Voorbeelden in het schuifje bovenaan (eerste = gezin; wordt jullie eigen gezinsfoto)
// Standaardfoto's; het beheer kan ze vervangen (zie applySite)
const imgSrc = (n, small) => /^\/|^https?:/.test(n) ? n : `img/${n}${small ? '-s' : ''}.webp`;
let examples = [
  { foto: 'gezin-foto', portret: 'gezin-portret', alt: 'een gezin van vier bij de kerstboom', cap: 'Gezin van vier' },
  { foto: 'gezin2-foto', portret: 'gezin2-portret', alt: 'een gezin van vier op een kleed bij de kerstboom', cap: 'Samen bij de kerstboom' },
  { still: 'kleinkinderen', alt: 'acht kleinkinderen op een voetje met de tekst Kleinkinderen, met de originele foto erbij', cap: 'Alle kleinkinderen · voor opa en oma' },
];
let ship = 4.95, gift = 3.95, freeFrom = 60; // worden overschreven met de prijzen uit het beheer
const st = { code: '', pct: 0, moment: '', size: 's', color: 'eiken', format: 'v15', gift: false, files: [] };
const fromPrice = s => s.price + (s.onlyLarge ? formats[1].extra : 0);

// ---------- capaciteit (live) ----------
let cap = { perWeek: 10, used: 0, free: 10, full: false, paused: false };
function drawCap() {
  document.querySelectorAll('[data-pw]').forEach(el => (el.textContent = cap.perWeek));
  // Eerlijk en niet leeg: aantallen pas tonen als het echt bijna vol is (3 of minder plekken).
  const LOW = 3, dots = `<span class="dots" aria-hidden="true">${Array.from({ length: cap.perWeek }, (_, i) => `<i class="${i < cap.used ? 'on' : ''}"></i>`).join('')}</span>`;
  const check = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="color:var(--ok);flex:none" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const html = cap.paused ? `<span>We nemen <b>tijdelijk geen bestellingen</b> aan</span>`
      : cap.free > LOW ? `${check}<span><b>Deze week nog plek</b> · proef binnen 2 werkdagen</span>`
      : cap.free ? `${dots}<span>Nog <b>${cap.free} ${cap.free === 1 ? 'plek' : 'plekken'}</b> deze week</span>`
      : `${dots}<span>Deze week vol · <b>reserveer voor ${esc(cap.firstFreeLabel || 'volgende week')}</b></span>`;
  $('capTop').innerHTML = html; $('capForm').innerHTML = html;
  $('buy').textContent = cap.paused ? 'Tijdelijk gesloten' : cap.full ? 'Reserveer voor volgende week' : 'Afrekenen';
  $('buy').disabled = !!cap.paused;
  $('fullNote')?.remove();
  if (cap.full && !cap.paused) $('buy').insertAdjacentHTML('beforebegin', `<p class="full-note" id="fullNote">Deze week zijn alle ${cap.perWeek} plekken bezet. Bestel je nu, dan maken we je portret in ${esc(cap.firstFreeLabel || 'de volgende week')}.</p>`);
}
drawCap();
fetch('/api/capaciteit').then(r => r.ok ? r.json() : null).then(c => { if (c) { cap = c; drawCap(); payBadges(); welcome(); applySite(c.site); drawInsta(c.insta); applyPrices(c.prices); drawReviews(c.reviews); } }).catch(() => {});
// Foto's die in het beheer zijn ingesteld
function applySite(site) {
  if (!site) return;
  const url = p => '/api/bestand?p=' + encodeURIComponent(p);
  const fix = n => (n && n.startsWith('site/') ? url(n) : n);
  if (site.colors) for (const c of colors) if (site.colors[c.id] !== undefined) c.img = fix(site.colors[c.id]) || c.img;
  if (Array.isArray(site.examples) && site.examples.length) {
    examples = site.examples.map(e => ({ ...e, foto: fix(e.foto), portret: fix(e.portret), still: fix(e.still), alt: e.alt || e.cap || 'een voorbeeld' }));
    buildDots(); showExample(0);
  }
  drawWoods(); render();
}
// Instagram-strook: foto's komen van onze eigen server (geen tracking van Meta)
function drawInsta(ig) {
  if (!ig?.posts?.length) return;
  const user = String(ig.username || 'fotoinvorm').replace(/[^\w.]/g, '');
  $('instaLink').href = `https://www.instagram.com/${user}/`; $('instaLink').textContent = `Volg @${user} →`;
  $('igGrid').innerHTML = ig.posts.map(p => `<a href="${esc(p.href)}" rel="noopener" target="_blank"><img src="/api/bestand?p=${encodeURIComponent(p.img)}" alt="${esc(p.alt)}" loading="lazy" width="300" height="300"></a>`).join('');
  $('insta').hidden = false;
}
// Reviews van echte klanten (goedgekeurd in het beheer)
function drawReviews(list) {
  if (!list?.length) return;
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const avg = list.reduce((s, r) => s + r.stars, 0) / list.length;
  $('rvSum').innerHTML = `<span class="st" aria-hidden="true">${stars(Math.round(avg))}</span><span><b>${avg.toFixed(1).replace('.', ',')}</b> uit 5 · ${list.length} ${list.length === 1 ? 'review' : 'reviews'} van klanten</span>`;
  $('rvList').innerHTML = list.slice(0, 6).map(r => `<figure><div class="st" aria-label="${r.stars} van 5 sterren">${stars(r.stars)}</div><blockquote>“${esc(r.text)}”</blockquote><figcaption><b>${esc(r.name)}</b> · geverifieerde klant · ${new Date(r.at).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })}</figcaption></figure>`).join('');
  $('reviews').hidden = false;
}
function payBadges() {
  if (cap.payMode !== 'betaalverzoek') return;
  document.querySelector('.pay').innerHTML = '<span>Betalen via betaalverzoek (Tikkie, iDEAL)</span>';
  const lead = document.querySelector('#ontwerp .lead');
  if (lead) lead.textContent = 'Vier korte stappen. Je krijgt binnen 1 werkdag een betaalverzoek (Tikkie) en daarna binnen 1–2 werkdagen je digitale proef.';
  const qa = [...document.querySelectorAll('#faq details')].find(d => d.textContent.includes('Hoe kan ik betalen'));
  if (qa) qa.querySelector('p').textContent = 'Na je bestelling sturen we je binnen 1 werkdag een betaalverzoek (Tikkie) per e-mail. Daarmee betaal je veilig met iDEAL.';
}
// Kortingscode toepassen (de server controleert hem bij het bestellen nog een keer)
function applyCode(code) {
  const d = cap.discount; code = String(code || '').trim().toUpperCase();
  if (!code) { st.code = ''; st.pct = 0; render(); return ''; }
  if (!d || code !== d.code.toUpperCase()) return 'Deze kortingscode is niet geldig';
  st.code = code; st.pct = d.percent; render(); return '';
}
// Welkomstkorting: één keer laten zien, na even rondkijken. Wegklikken wordt onthouden in deze browser.
function welcome() {
  const d = cap.discount; if (!d || cap.paused) return;
  let seen = false; try { seen = localStorage.getItem('fivWelkom') === d.code; } catch {} // nieuwe code = popup nog één keer
  if (seen) return;
  const show = () => {
    if (document.querySelector('dialog[open]')) return;
    removeEventListener('scroll', onScroll); clearTimeout(timer);
    try { localStorage.setItem('fivWelkom', d.code); } catch {}
    const w = $('welkom');
    w.querySelector('[data-pct]').textContent = d.percent + '%';
    w.querySelector('[data-code]').textContent = d.code;
    w.querySelector('[data-first]').hidden = !d.firstOnly;
    w.showModal();
  };
  const onScroll = () => { if (scrollY > innerHeight * 0.9) show(); };
  const timer = setTimeout(show, 12000);
  addEventListener('scroll', onScroll, { passive: true });
}
$('welkomUse').onclick = () => { applyCode(cap.discount.code); $('welkom').close(); $('codeNote').hidden = false; $('codeNote').textContent = `Kortingscode ${cap.discount.code} staat klaar: ${cap.discount.percent}% korting.`; };
$('welkomClose').onclick = () => $('welkom').close();

// ---------- kleuren ----------
function drawWoods() {
  $('woods').innerHTML = colors.filter(c => !c.extra).map(c =>
    `<button type="button" class="wood" data-c="${c.id}" aria-pressed="${c.id === st.color}">${c.img
      ? `<img src="${imgSrc(c.img, true)}" alt="Lijnportret in ${c.name.toLowerCase()} op een voetje in dezelfde tint" loading="lazy">`
      : `<span class="soon" style="--c:${c.hex}"><i></i>Foto volgt binnenkort</span>`}<span class="sel">Gekozen</span><div><h3><i style="background:${c.hex}"></i>${c.name}</h3><p>${c.text}</p></div></button>`).join('');
}
drawWoods();
$('extraSw').innerHTML = colors.filter(c => c.extra).map(c => `<button type="button" class="sw" data-c="${c.id}" aria-pressed="false"><i style="background:${c.hex}"></i>${c.name}</button>`).join('');

// ---------- formulier ----------
const chip = (group, o, label, sub) =>
  `<label><input type="radio" name="${group}" value="${o.id}" ${st[group] === o.id ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
$('moms').innerHTML = moments.map(m => `<button type="button" class="mom" data-m="${m.id}"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${m.icon}</svg><span><b>${m.name}</b><span>${m.sub} · “${m.text}”</span></span></button>`).join('');
$('moms').querySelectorAll('.mom').forEach(b => b.addEventListener('click', () => {
  const m = moments.find(x => x.id === b.dataset.m);
  st.moment = m.id; $('txt').value = m.text; render();
  $('d3').open = true;
  document.getElementById('ontwerp').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}));
$('color').innerHTML = colors.map(c => chip('color', c, `<i style="background:${c.hex}"></i>${c.name}`)).join('');
const check = (g, v) => { const el = $(g).querySelector(`[value="${v}"]`); if (el) el.checked = true; };
// Alles wat een prijs toont; opnieuw getekend zodra de prijzen uit het beheer binnen zijn
function drawPrices() {
  const big = formats[1].extra;
  $('size').innerHTML = sizes.map(s => chip('size', s, s.name, s.onlyLarge ? 'alleen groot · ' + eur(fromPrice(s)) : `klein ${eur(s.price)} · groot ${eur(s.price + big)}`)).join('');
  $('format').innerHTML = formats.map(f => chip('format', f, f.name, f.note + (f.extra ? ' · + ' + eur(f.extra) : ''))).join('');
  $('prices').innerHTML = sizes.map(s => s.onlyLarge
    ? `<div><span>${s.name}, groot</span><b>${eur(s.price + big)}</b></div>`
    : `<div><span>${s.name}, klein</span><b>${eur(s.price)}</b></div><div><span>${s.name}, groot</span><b>${eur(s.price + big)}</b></div>`).join('');
  $('priceNote').textContent = `Klein is ca. 15 cm hoog, groot ca. 22 cm. Cadeauverpakking + ${eur(gift)} · verzending ${eur(ship)}${freeFrom ? `, gratis vanaf ${eur(freeFrom)}` : ''}. Alle prijzen incl. btw.`;
  const cards = [];
  for (const s of sizes) {
    if (!s.onlyLarge) cards.push([`${s.name} · klein`, s.price, 'ca. 15 cm hoog']);
    cards.push([`${s.name} · groot`, s.price + big, 'ca. 22 cm hoog']);
  }
  $('priceCards').innerHTML = cards.map(([n, p, h]) => `<div><span>${n}</span><b>${eur(p)}</b><small>${h}</small></div>`).join('');
  $('shipLine').textContent = `Verzending ${eur(ship)}${freeFrom ? `, gratis vanaf ${eur(freeFrom)}` : ''}.`;
  const from = Math.min(...sizes.map(fromPrice));
  document.querySelectorAll('[data-from]').forEach(el => (el.textContent = eur(from)));
  document.querySelectorAll('[data-gift]').forEach(el => (el.textContent = '+ ' + eur(gift)));
}
function applyPrices(p) {
  if (!p) return;
  const extra = (p.s22 - p.s15) / 100;
  sizes[0].price = p.s15 / 100; sizes[1].price = (p.l22 / 100) - extra; formats[1].extra = extra;
  gift = p.gift / 100; ship = p.ship / 100; freeFrom = p.freeFrom / 100;
  drawPrices(); check('size', st.size); check('format', st.format); fixFormat(); render();
}
drawPrices();

const faq = [
  ['Wat voor foto heb ik nodig?', 'Een scherpe foto waarop iedereen goed te zien is, het liefst van voren en niet te donker. Staan jullie op verschillende foto’s? Stuur ze allemaal mee, dan zetten we jullie samen op één portret.'],
  ['Hoe lang duurt het?', 'Binnen 1–2 werkdagen krijg je de digitale proef per e-mail. Na jouw akkoord versturen we het portret binnen 7 werkdagen.'],
  ['Waarom maar <span data-pw>10</span> bestellingen per week?', 'We maken elk portret met zorg. Zo houden we de kwaliteit hoog en de levertijd kort. Is een week vol, dan kun je reserveren voor de week erna.'],
  ['Kan ik iets laten aanpassen?', 'Ja. Op de proef geef je aan wat anders moet, bijvoorbeeld een kapsel of een detail aan de kleding. We printen pas als jij akkoord bent.'],
  ['Wat is het verschil tussen klein en groot?', 'Klein is ongeveer 15 cm hoog, groot ongeveer 22 cm. Allebei staan ze op een voetje met jullie tekst, in de vensterbank of op de kast. Bij veel figuren is groot mooier: dan blijven de details goed zichtbaar.'],
  ['Tellen huisdieren mee als persoon?', 'Ja, een huisdier telt mee als één figuur.'],
  ['Kan ik een overleden dierbare of huisdier laten maken?', 'Zeker. Veel mensen maken zo een blijvende herinnering. Stuur een foto die jullie dierbaar is, dan gaan we er met zorg mee aan de slag.'],
  ['Kan ik annuleren of het terugsturen?', 'Zolang je nog geen proef hebt gekregen, annuleer je kosteloos via de knop op je bestelpagina. Daarna is het portret maatwerk: er geldt dan geen bedenktijd en terugsturen kan niet. Daarom keur je altijd eerst de proef goed.'],
  ['Wat als er iets mis is met mijn portret?', 'Je portret valt onder de wettelijke garantie. Is het beschadigd aangekomen of klopt het niet met de proef? Mail ons met een foto, dan maken we een nieuwe print of lossen we het op een andere manier op.'],
  ['Waar leveren jullie?', 'We leveren in Nederland. Woon je ergens anders? Stuur ons een bericht, dan kijken we wat mogelijk is.'],
  ['Hoe kan ik betalen?', 'Je betaalt veilig via Mollie met iDEAL, Bancontact of creditcard.'],
];
$('faq').innerHTML = faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

function total() {
  const s = sizes.find(x => x.id === st.size), f = formats.find(x => x.id === st.format);
  const goods = s.price + f.extra + (st.gift ? gift : 0), disc = Math.round(Math.round(goods * 100) * st.pct / 100) / 100; // in centen, gelijk aan de server
  const sub = goods - disc, sh = freeFrom && sub >= freeFrom ? 0 : ship;
  return { s, f, sub, disc, sh, tot: sub + sh };
}

function render() {
  const c = colors.find(x => x.id === st.color), t = total();
  $('format').querySelector('[value=v15]').disabled = !!t.s.onlyLarge;
  $('title').textContent = PRODUCT;
  $('price').innerHTML = `${eur(t.s.price + t.f.extra)} <small>incl. btw</small>`;
  // Welkomstkorting meteen concreet maken
  const d = cap.discount, deal = $('deal');
  if (d && !st.pct) {
    const base = t.s.price + t.f.extra, after = (Math.round(base * 100) - Math.round(Math.round(base * 100) * d.percent / 100)) / 100;
    deal.innerHTML = `Met code <b>${esc(d.code)}</b>: ${eur(after)}${d.firstOnly ? ' op je eerste portret' : ''} · <button type="button" id="dealUse">gebruik code</button>`;
    deal.hidden = false; $('dealUse').onclick = () => applyCode(d.code);
  } else if (st.pct) { deal.innerHTML = `Code <b>${esc(st.code)}</b> toegepast: ${st.pct}% korting`; deal.hidden = false; }
  else deal.hidden = true;
  $('colorName').textContent = c.name;
  $('v1').textContent = t.s.name;
  $('v2').textContent = `${c.name} · ${t.f.id === 'v22' ? 'groot' : 'klein'}`;
  const tx = $('txt').value.trim();
  $('v3').textContent = st.files.length ? `${st.files.length} foto${st.files.length > 1 ? '’s' : ''}` : tx ? '“' + tx + '”' : '';
  $('v4').textContent = st.gift ? 'cadeauverpakking' : '';
  $('count').textContent = `${$('txt').value.length}/24`;
  $('giftMsg').hidden = !st.gift;
  document.querySelectorAll('.wood,.sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.color));
  let src = imgSrc(c.img || 'naturel'), note = 'Voorbeeld van de kleur. Jullie eigen tekening maken we van jullie foto.';
  if (!c.img) note = `Voorbeeld in eiken; een foto in ${c.name.toLowerCase()} volgt.`;
  const img = $('pvImg');
  if (!img.src.endsWith(src)) { img.style.opacity = .2; img.onload = () => (img.style.opacity = 1); img.src = src; }
  $('pvNote').textContent = note;
  $('sum').innerHTML =
    `<div class="row"><span>${PRODUCT}, ${t.s.name}</span><span>${eur(t.s.price)}</span></div>` +
    (t.f.extra ? `<div class="row"><span>${t.f.name}</span><span>${eur(t.f.extra)}</span></div>` : '') +
    (st.gift ? `<div class="row"><span>Cadeauverpakking</span><span>${eur(gift)}</span></div>` : '') +
    (t.disc ? `<div class="row" style="color:var(--ok)"><span>Korting ${esc(st.code)} (${st.pct}%)</span><span>− ${eur(t.disc)}</span></div>` : '') +
    `<div class="row"><span>Verzending</span><span>${t.sh ? eur(t.sh) : 'gratis'}</span></div>` +
    `<div class="row total"><span>Totaal</span><span>${eur(t.tot)}</span></div>`;
}

function fixFormat() {
  const s = sizes.find(x => x.id === st.size);
  if (s.onlyLarge && st.format === 'v15') { st.format = 'v22'; check('format', 'v22'); }
}
$('form').addEventListener('change', e => {
  const n = e.target.name;
  if (n && n in st) {
    st[n] = e.target.value;
    fixFormat();
  }
  if (e.target.id === 'gift') st.gift = e.target.checked;
  render();
});
$('txt').addEventListener('input', render);
['woods', 'extraSw'].forEach(id => $(id).addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; st.color = b.dataset.c; check('color', st.color); render(); }));

// ---------- foto's ----------
function drawThumbs() {
  $('thumbs').innerHTML = st.files.map((f, i) => `<span style="background-image:url(${f.url})" title="${esc(f.file.name)}">${fivIsHeic(f.file) ? '<small style="position:absolute;inset:auto 0 4px;text-align:center;font-size:10px">iPhone-foto</small>' : ''}<button type="button" data-i="${i}" aria-label="Verwijder ${esc(f.file.name)}">×</button></span>`).join('');
  $('fileName').textContent = st.files.length ? `${st.files.length} foto${st.files.length > 1 ? '’s' : ''} gekozen · voeg er meer toe` : 'Kies of sleep je foto’s';
  render();
}
function addFiles(list) {
  for (const f of list) {
    if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) continue;
    if (st.files.length >= 6) break;
    st.files.push({ file: f, url: URL.createObjectURL(f) });
  }
  drawThumbs();
}
$('thumbs').addEventListener('click', e => { const i = e.target.dataset.i; if (i != null) { st.files.splice(+i, 1); drawThumbs(); } });
$('file').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
const drop = $('drop');
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));

// ---------- voor/na-schuifbalk ----------
const ba = $('ba'), rng = { value: 50 };
function setP(p) {
  p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); rng.value = Math.round(p);
  ba.setAttribute('aria-valuenow', Math.round(p));
  ba.setAttribute('aria-valuetext', p < 15 ? 'Vooral lijnportret' : p > 85 ? 'Vooral foto' : 'Half foto, half lijnportret');
}
let drag = false;
const at = e => { const r = ba.getBoundingClientRect(); setP(((e.clientX - r.left) / r.width) * 100); };
ba.addEventListener('pointerdown', e => { if (ba.classList.contains('static')) return; drag = true; ba.setPointerCapture(e.pointerId); at(e); });
ba.addEventListener('pointermove', e => { if (drag) at(e); });
ba.addEventListener('pointerup', () => (drag = false));
ba.addEventListener('pointercancel', () => (drag = false));
ba.tabIndex = 0;
ba.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { setP(+rng.value - 5); e.preventDefault(); }
  if (e.key === 'ArrowRight') { setP(+rng.value + 5); e.preventDefault(); }
  if (e.key === 'Home') { setP(0); e.preventDefault(); }
  if (e.key === 'End') { setP(100); e.preventDefault(); }
});
let ex = 0;
function buildDots() {
  $('exDots').innerHTML = examples.map((e, i) => `<button type="button" aria-label="Voorbeeld ${i + 1}: ${esc(e.cap)}"></button>`).join('');
  $('exDots').querySelectorAll('button').forEach((b, k) => (b.onclick = () => showExample(k)));
  document.querySelector('.exnav').hidden = examples.length < 2;
}
buildDots();
var showExample = function (i) {
  ex = (i + examples.length) % examples.length;
  const d = examples[ex], still = !!d.still;
  ba.classList.toggle('static', still);
  ba.querySelectorAll('.lb,.bar,.knob').forEach(el => (el.hidden = still));
  $('baHint').hidden = still;
  ba.tabIndex = still ? -1 : 0;
  if (still) { $('baFoto').src = imgSrc(d.still); $('baFoto').alt = `Lijnportret van ${d.alt}`; ba.style.setProperty('--p', '100%'); }
  else { $('baFoto').src = imgSrc(d.foto); $('baPortret').src = imgSrc(d.portret); $('baFoto').alt = `Originele foto van ${d.alt}`; $('baPortret').alt = `Lijnportret van ${d.alt}`; setP(50); }
  $('exCap').textContent = d.cap || '';
  $('exDots').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === ex));
};
$('exPrev').onclick = () => showExample(ex - 1);
$('exNext').onclick = () => showExample(ex + 1);
$('exDots').querySelectorAll('button').forEach((b, k) => (b.onclick = () => showExample(k)));
// Langzaam "ademend" schuifje: de scheidslijn glijdt rustig heen en weer tot de bezoeker het aanraakt.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let auto = { on: false, raf: 0, t0: 0, visible: true };
function tick(now) {
  if (!auto.on) return;
  if (auto.visible && !document.hidden && !ba.classList.contains('static')) {
    const t = (now - auto.t0) / 1000;
    ba.style.setProperty('--p', (50 + 32 * Math.sin(t * Math.PI * 2 / 10)) + '%'); // ±32% rond het midden, 10 s per rondje
  }
  auto.raf = requestAnimationFrame(tick);
}
function startAuto() { if (calm.matches || auto.on) return; auto.on = true; auto.t0 = performance.now(); auto.raf = requestAnimationFrame(tick); }
function stopAuto() { if (!auto.on) return; auto.on = false; cancelAnimationFrame(auto.raf); setP(parseFloat(ba.style.getPropertyValue('--p')) || 50); }
['pointerenter', 'pointerdown', 'focus', 'keydown', 'touchstart'].forEach(ev => ba.addEventListener(ev, stopAuto, { passive: true }));
new IntersectionObserver(([e]) => { auto.visible = e.isIntersecting; }).observe(ba);
const _show = showExample;
showExample = i => { stopAuto(); _show(i); startAuto(); };
$('exPrev').onclick = () => showExample(ex - 1);
$('exNext').onclick = () => showExample(ex + 1);
showExample(0);

// ---------- uitklappen ----------
document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', () => {
  const t = a.dataset.open === 'faq' ? $('faqBox') : $(a.dataset.open);
  if (t) { t.open = true; setTimeout(() => t.scrollIntoView({ block: 'start' }), 30); }
}));
const narrow = () => matchMedia('(max-width:880px)').matches;
if (narrow()) ['d2', 'd3', 'd4'].forEach(id => ($(id).open = false));
$('d1').addEventListener('change', () => { if (narrow() && !$('d2').open) $('d2').open = true; });
document.querySelectorAll('a[href="#upload"]').forEach(a => a.addEventListener('click', () => { $('d3').open = true; }));
const mbar = $('mbar');
new IntersectionObserver(([e]) => mbar.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(document.querySelector('.h-rest .cta'));

// ---------- contact ----------
async function post(url, data) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Er ging iets mis. Probeer het zo nog eens.');
  return j;
}
$('contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = e.target.querySelector('button'), msg = $('cOk');
  btn.disabled = true; msg.hidden = false; msg.textContent = 'Versturen…';
  try {
    await post('/api/contact', { name: $('cName').value, email: $('cMail').value, message: $('cMsg').value, website: $('cHp').value });
    msg.textContent = 'Dank je! We hebben je bericht ontvangen en reageren zo snel mogelijk.';
    e.target.querySelectorAll('input,textarea').forEach(i => (i.value = ''));
  } catch (err) { msg.textContent = err.message; }
  btn.disabled = false;
});

// ---------- afrekenen ----------
const dlg = $('dlg');
$('form').addEventListener('submit', e => {
  e.preventDefault();
  if (cap.paused) return;
  const c = colors.find(x => x.id === st.color), t = total(), tx = $('txt').value.trim();
  $('dlgBody').innerHTML = `
    <h3>Jouw bestelling</h3>
    <p class="note" style="margin:0 0 12px">${PRODUCT} · ${t.s.name} · ${c.name} · ${t.f.name}${tx ? ` · “${esc(tx)}”` : ''} · ${st.files.length ? `${st.files.length} foto${st.files.length > 1 ? '’s' : ''}` : 'foto stuur je later'}</p>
    <div class="row total" style="margin:0"><span>Totaal</span><span id="dlgTot">${eur(t.tot)}</span></div>
    ${cap.test ? '<p class="full-note">De webshop is nog in de testfase: je bestelling loopt helemaal door, maar betalen wordt alleen nagebootst.</p>' : ''}
    ${cap.full ? `<p class="full-note">Deze week is vol: we maken je portret in ${esc(cap.firstFreeLabel || 'de volgende week')}.</p>` : ''}
    <form id="co" novalidate>
      <label for="nm">Naam</label><input class="field" id="nm" autocomplete="name" required>
      <label for="em">E-mailadres <span style="font-weight:400;color:var(--muted)">voor de digitale proef</span></label><input class="field" id="em" type="email" autocomplete="email" required>
      <div class="two"><div><label for="pc">Postcode</label><input class="field" id="pc" autocomplete="postal-code" required></div><div><label for="hn">Huisnummer</label><input class="field" id="hn" required></div></div>
      <div class="two"><div><label for="sr">Straat</label><input class="field" id="sr" autocomplete="address-line1" required></div><div><label for="pl">Plaats</label><input class="field" id="pl" autocomplete="address-level2" required></div></div>
      <label for="tel">Telefoon <span style="font-weight:400;color:var(--muted)">optioneel</span></label><input class="field" id="tel" type="tel" autocomplete="tel">
      <label for="kc">Kortingscode <span style="font-weight:400;color:var(--muted)">optioneel</span></label>
      <div class="two" style="grid-template-columns:1fr auto"><input class="field" id="kc" autocomplete="off" value="${esc(st.code)}" style="text-transform:uppercase"><button type="button" class="btn ghost" id="kcBtn">Toepassen</button></div>
      <p class="note" id="kcMsg" role="status">${st.code ? `${esc(st.code)}: ${st.pct}% korting toegepast` : ''}</p>
      <input id="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      <label class="check" style="margin-top:14px;font-weight:400"><input type="checkbox" id="agree"><span>Ik ga akkoord met de <a href="/voorwaarden" target="_blank">algemene voorwaarden</a> en het <a href="/privacy" target="_blank">privacybeleid</a>. <em>Je portret is maatwerk: er geldt geen bedenktijd en terugsturen kan niet. Annuleren is kosteloos zolang je nog geen proef hebt gekregen. De wettelijke garantie blijft gelden.</em></span></label>
      <p class="err" id="coErr" role="alert" hidden></p>
      <div class="actions"><button type="button" class="btn ghost" id="cancel">Terug</button><button class="btn" type="submit" id="payBtn">Bestellen en betalen</button></div>
      <p class="note" style="text-align:center">${cap.payMode === 'betaalverzoek' ? 'Je krijgt binnen 1 werkdag een betaalverzoek (Tikkie) per e-mail.' : 'Je betaalt veilig via Mollie met iDEAL, Bancontact of creditcard.'} We leveren in Nederland, binnen 7 werkdagen na je akkoord op de proef.</p>
    </form>`;
  dlg.showModal();
  $('cancel').onclick = () => dlg.close();
  $('kcBtn').onclick = () => {
    const m = applyCode($('kc').value);
    $('kcMsg').textContent = m || (st.code ? `${st.code}: ${st.pct}% korting toegepast` : 'Geen kortingscode');
    $('dlgTot').textContent = eur(total().tot);
  };
  $('co').onsubmit = async ev => {
    ev.preventDefault();
    const err = $('coErr'), btn = $('payBtn');
    const show = m => { err.textContent = m; err.hidden = false; btn.disabled = false; btn.textContent = 'Bestellen en betalen'; };
    err.hidden = true; btn.disabled = true;
    try {
      btn.textContent = 'Bestelling opslaan…';
      const o = await post('/api/bestelling', {
        website: $('hp').value, agree: $('agree').checked, code: st.code,
        config: { kind: 'portret', moment: st.moment, size: st.size, color: st.color, format: st.format, text: tx, gift: st.gift, giftMsg: $('giftMsg').value, note: $('note').value },
        customer: { name: $('nm').value, email: $('em').value, phone: $('tel').value, postcode: $('pc').value, house: $('hn').value, street: $('sr').value, city: $('pl').value },
      });
      for (let i = 0; i < st.files.length; i++) {
        btn.textContent = `Foto ${i + 1} van ${st.files.length} versturen…`;
        try { await post('/api/foto', { id: o.id, t: o.token, ...(await fivShrink(st.files[i].file)) }); }
        catch (fe) { console.warn(fe); } // de klant kan de foto later alsnog sturen via de bestelpagina
      }
      btn.textContent = 'Naar betalen…';
      const p = await post('/api/betalen', { id: o.id, t: o.token });
      location.href = p.url;
    } catch (x) { show(x.message); }
  };
});

render();
// Vanaf een momentpagina: moment en tekst voor het voetje alvast invullen
{
  const q = new URLSearchParams(location.search), m = moments.find(x => x.id === q.get('moment'));
  if (m) { st.moment = m.id; $('txt').value = (q.get('tekst') || m.text).slice(0, 24); render(); }
}
}
