// Foto in Vorm: winkel-logica van de voorpagina
{
const $ = id => document.getElementById(id);
const eur = n => '€ ' + n.toFixed(2).replace('.', ',');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const colors = [
  { id: 'eiken', name: 'Eiken', hex: '#d6b88f', img: 'naturel', text: 'Licht en natuurlijk, past overal.' },
  { id: 'teak', name: 'Teak', hex: '#b8673d', img: 'hond', text: 'Warm koperbruin en vrolijk.' },
  { id: 'kersen', name: 'Kersen', hex: '#94402f', img: null, text: 'Diep roodbruin, warm en klassiek.' },
  { id: 'walnoot', name: 'Walnoot', hex: '#6b4630', img: 'gezin-walnoot', text: 'Diep bruin, chic en tijdloos.' },
  { id: 'zwart', name: 'Zwart', hex: '#1f1d1b', img: 'zwart', extra: true },
  { id: 'wit', name: 'Wit', hex: '#f6f4f0', img: null, extra: true },
];
const kinds = [
  { id: 'gezin', name: 'Gezin', title: 'Gezinsportret', text: 'Liefste oma' },
  { id: 'stel', name: 'Stel', title: 'Portret van jullie tweeën', text: 'Voor altijd' },
  { id: 'dier', name: 'Huisdier', title: 'Huisdierportret', text: 'Max' },
  { id: 'zwanger', name: 'Zwangerschap', title: 'Zwangerschapsportret', text: 'Welkom kleintje' },
  { id: 'eigen', name: 'Eigen idee', title: 'Portret naar wens', text: 'Familie de Vries' },
];
// Prijs = klein (voetje 15 cm). Groot (22 cm) is € 5 meer. 7–8 personen alleen groot.
const sizes = [
  { id: 's', name: '1–4 personen', price: 39.95 },
  { id: 'l', name: '5–6 personen', price: 54.95 },
  { id: 'xl', name: '7–8 personen', price: 59.95, onlyLarge: true },
];
const formats = [
  { id: 'v15', name: 'Klein, op een voetje', note: 'ca. 15 cm hoog', extra: 0 },
  { id: 'v22', name: 'Groot, op een voetje', note: 'ca. 22 cm hoog', extra: 5 },
  { id: 'm40', name: 'Aan de muur', note: 'ca. 40 cm hoog', extra: 25, wall: true },
  { id: 'm60', name: 'Aan de muur, groot', note: 'ca. 60 cm hoog', extra: 50, wall: true },
];
const themes = {
  familie: { kind: 'gezin', size: 's', foto: 'pairB-foto', portret: 'pairB-portret', alt: 'een gezin' },
  huisdier: { kind: 'dier', size: 's', foto: 'pairA-foto', portret: 'pairA-portret', alt: 'een meisje met haar hond' },
  zwanger: { kind: 'zwanger', size: 's', format: 'm40', still: 'zwanger', alt: 'een zwangere vrouw, als muurdecoratie' },
};
const ship = 4.95, gift = 3.95, freeFrom = 60;
const st = { kind: 'gezin', size: 's', color: 'eiken', format: 'v15', gift: false, files: [] };
const fromPrice = s => s.price + (s.onlyLarge ? formats[1].extra : 0);

// ---------- capaciteit (live) ----------
let cap = { perWeek: 10, used: 0, free: 10, full: false, paused: false };
function drawCap() {
  const html = `<span class="dots" aria-hidden="true">${Array.from({ length: cap.perWeek }, (_, i) => `<i class="${i < cap.used ? 'on' : ''}"></i>`).join('')}</span>` +
    (cap.paused ? `<span>We nemen <b>tijdelijk geen bestellingen</b> aan</span>`
      : cap.free ? `<span>Nog <b>${cap.free} van ${cap.perWeek}</b> plekken deze week</span>`
      : `<span>Deze week vol · <b>reserveer voor ${esc(cap.firstFreeLabel || 'volgende week')}</b></span>`);
  $('capTop').innerHTML = html; $('capForm').innerHTML = html;
  $('buy').textContent = cap.paused ? 'Tijdelijk gesloten' : cap.full ? 'Reserveer voor volgende week' : 'Afrekenen';
  $('buy').disabled = !!cap.paused;
  $('fullNote')?.remove();
  if (cap.full && !cap.paused) $('buy').insertAdjacentHTML('beforebegin', `<p class="full-note" id="fullNote">Deze week zijn alle ${cap.perWeek} plekken bezet. Bestel je nu, dan maken we je portret in ${esc(cap.firstFreeLabel || 'de volgende week')}.</p>`);
}
drawCap();
fetch('/api/capaciteit').then(r => r.ok ? r.json() : null).then(c => { if (c) { cap = c; drawCap(); } }).catch(() => {});

// ---------- kleuren ----------
$('woods').innerHTML = colors.filter(c => !c.extra).map(c =>
  `<button type="button" class="wood" data-c="${c.id}" aria-pressed="false">${c.img
    ? `<img src="img/${c.img}-s.webp" alt="Lijnportret in ${c.name.toLowerCase()} op een voetje in dezelfde tint" loading="lazy">`
    : `<span class="soon" style="--c:${c.hex}"><i></i>Foto volgt binnenkort</span>`}<span class="sel">Gekozen</span><div><h3><i style="background:${c.hex}"></i>${c.name}</h3><p>${c.text}</p></div></button>`).join('');
$('extraSw').innerHTML = colors.filter(c => c.extra).map(c => `<button type="button" class="sw" data-c="${c.id}" aria-pressed="false"><i style="background:${c.hex}"></i>${c.name}</button>`).join('');

// ---------- formulier ----------
const chip = (group, o, label, sub) =>
  `<label><input type="radio" name="${group}" value="${o.id}" ${st[group] === o.id ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
$('kind').innerHTML = kinds.map(k => chip('kind', k, k.name)).join('');
$('size').innerHTML = sizes.map(s => chip('size', s, s.name, (s.onlyLarge ? 'alleen groot · ' : 'vanaf ') + eur(fromPrice(s)))).join('');
$('color').innerHTML = colors.map(c => chip('color', c, `<i style="background:${c.hex}"></i>${c.name}`)).join('');
$('format').innerHTML = formats.map(f => chip('format', f, f.name, f.note + (f.extra ? ' · + ' + eur(f.extra) : ''))).join('');
const check = (g, v) => { const el = $(g).querySelector(`[value="${v}"]`); if (el) el.checked = true; };

$('prices').innerHTML = sizes.map(s => s.onlyLarge
  ? `<div><span>${s.name}, groot</span><b>${eur(s.price + 5)}</b></div>`
  : `<div><span>${s.name}, klein</span><b>${eur(s.price)}</b></div><div><span>${s.name}, groot</span><b>${eur(s.price + 5)}</b></div>`).join('') +
  formats.filter(f => f.wall).map(f => `<div><span>${f.name} (${f.note})</span><b>+ ${eur(f.extra)}</b></div>`).join('');
$('priceNote').textContent = `Klein is ca. 15 cm hoog, groot ca. 22 cm. Muurdecoratie op basis van de kleine prijs. Cadeauverpakking + ${eur(gift)} · verzending ${eur(ship)}, gratis vanaf ${eur(freeFrom)}. Alle prijzen incl. btw.`;

const faq = [
  ['Wat voor foto heb ik nodig?', 'Een scherpe foto waarop iedereen goed te zien is, het liefst van voren en niet te donker. Staan jullie op verschillende foto’s? Stuur ze allemaal mee, dan zetten we jullie samen op één portret.'],
  ['Hoe lang duurt het?', 'Binnen 1–2 werkdagen krijg je de digitale proef per e-mail. Na jouw akkoord versturen we het portret binnen 7 werkdagen.'],
  ['Waarom maar 10 bestellingen per week?', 'We maken elk portret met zorg. Zo houden we de kwaliteit hoog en de levertijd kort. Is een week vol, dan kun je reserveren voor de week erna.'],
  ['Kan ik iets laten aanpassen?', 'Ja. Op de proef geef je aan wat anders moet, bijvoorbeeld een kapsel of een detail aan de kleding. We printen pas als jij akkoord bent.'],
  ['Wat is het verschil tussen klein, groot en aan de muur?', 'Klein (ca. 15 cm) en groot (ca. 22 cm) staan op een voetje, in de vensterbank of op de kast. Aan de muur hang je het portret op als lijntekening, in een groter formaat.'],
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
  const sub = s.price + f.extra + (st.gift ? gift : 0), sh = sub >= freeFrom ? 0 : ship;
  return { s, f, sub, sh, tot: sub + sh };
}

function render() {
  const k = kinds.find(x => x.id === st.kind), c = colors.find(x => x.id === st.color), t = total();
  $('format').querySelector('[value=v15]').disabled = !!t.s.onlyLarge;
  $('title').textContent = k.title;
  $('price').innerHTML = `${eur(t.s.price + t.f.extra)} <small>incl. btw</small>`;
  $('colorName').textContent = c.name;
  $('v1').textContent = `${k.name} · ${t.s.name}`;
  $('v2').textContent = `${c.name} · ${t.f.wall ? 'muur' : t.f.id === 'v22' ? 'groot' : 'klein'}`;
  const tx = $('txt').value.trim();
  $('v3').textContent = st.files.length ? `${st.files.length} foto${st.files.length > 1 ? '’s' : ''}` : tx ? '“' + tx + '”' : '';
  $('v4').textContent = st.gift ? 'cadeauverpakking' : '';
  $('count').textContent = `${$('txt').value.length}/24`;
  $('giftMsg').hidden = !st.gift;
  document.querySelectorAll('.wood,.sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.color));
  let src = `img/${c.img || 'naturel'}.webp`, note = 'Voorbeeld van de kleur. Jullie eigen tekening maken we van jullie foto.';
  if (t.f.wall || st.kind === 'zwanger') { src = 'img/zwanger.webp'; note = 'Voorbeeld van een muurdecoratie. Jullie eigen tekening maken we van jullie foto.'; }
  else if (st.kind === 'dier') { src = 'img/hond.webp'; note = 'Voorbeeld van een huisdierportret in teak.'; }
  else if (!c.img) note = `Voorbeeld in eiken; een foto in ${c.name.toLowerCase()} volgt.`;
  const img = $('pvImg');
  if (!img.src.endsWith(src)) { img.style.opacity = .2; img.onload = () => (img.style.opacity = 1); img.src = src; }
  $('pvNote').textContent = note;
  $('sum').innerHTML =
    `<div class="row"><span>${k.title}, ${t.s.name}</span><span>${eur(t.s.price)}</span></div>` +
    (t.f.extra ? `<div class="row"><span>${t.f.name}</span><span>${eur(t.f.extra)}</span></div>` : '') +
    (st.gift ? `<div class="row"><span>Cadeauverpakking</span><span>${eur(gift)}</span></div>` : '') +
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
    if (n === 'kind') {
      $('txt').value = kinds.find(x => x.id === st.kind).text;
      if (['stel', 'dier', 'zwanger'].includes(st.kind)) { st.size = 's'; check('size', 's'); }
      if (st.kind === 'zwanger' && !formats.find(f => f.id === st.format).wall) { st.format = 'm40'; check('format', 'm40'); }
    }
    fixFormat();
  }
  if (e.target.id === 'gift') st.gift = e.target.checked;
  render();
});
$('txt').addEventListener('input', render);
document.querySelectorAll('.wood,.sw').forEach(b => b.addEventListener('click', () => { st.color = b.dataset.c; check('color', st.color); render(); }));

// ---------- foto's ----------
function drawThumbs() {
  $('thumbs').innerHTML = st.files.map((f, i) => `<span style="background-image:url(${f.url})"><button type="button" data-i="${i}" aria-label="Verwijder ${esc(f.file.name)}">×</button></span>`).join('');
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

// Verkleint een foto in de browser tot max. 2400 px (JPEG), zodat hij snel en veilig verstuurd kan worden.
async function shrink(file, max = 2400) {
  let bmp;
  try { bmp = await createImageBitmap(file); }
  catch {
    bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Deze foto kunnen we niet openen. Probeer een JPG of PNG.')); im.src = URL.createObjectURL(file); });
  }
  const w = bmp.width, h = bmp.height, k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  let q = .88, blob;
  do { blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); q -= .1; } while (blob.size > 2_600_000 && q > .4);
  const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
  return { name: file.name.replace(/\.\w+$/, '') + '.jpg', type: 'image/jpeg', data: b64 };
}

// ---------- voor/na-schuifbalk ----------
const ba = $('ba'), rng = $('baRange');
function setP(p) { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); rng.value = Math.round(p); }
let drag = false;
const at = e => { const r = ba.getBoundingClientRect(); setP(((e.clientX - r.left) / r.width) * 100); };
ba.addEventListener('pointerdown', e => { if (ba.classList.contains('static')) return; drag = true; ba.setPointerCapture(e.pointerId); at(e); });
ba.addEventListener('pointermove', e => { if (drag) at(e); });
ba.addEventListener('pointerup', () => (drag = false));
ba.addEventListener('pointercancel', () => (drag = false));
rng.addEventListener('input', () => setP(+rng.value));
ba.tabIndex = 0;
ba.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { setP(+rng.value - 5); e.preventDefault(); }
  if (e.key === 'ArrowRight') { setP(+rng.value + 5); e.preventDefault(); }
});
function setTheme(t) {
  const d = themes[t];
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  const still = !!d.still;
  ba.classList.toggle('static', still);
  ba.querySelectorAll('.lb,.bar,.knob').forEach(el => (el.hidden = still));
  $('baHint').hidden = still;
  if (still) { $('baFoto').src = `img/${d.still}.webp`; $('baFoto').alt = `Lijnportret van ${d.alt}`; ba.style.setProperty('--p', '100%'); }
  else { $('baFoto').src = `img/${d.foto}.webp`; $('baPortret').src = `img/${d.portret}.webp`; $('baFoto').alt = `Originele foto van ${d.alt}`; $('baPortret').alt = `Lijnportret van ${d.alt}`; setP(50); }
  st.kind = d.kind; check('kind', d.kind); $('txt').value = kinds.find(x => x.id === d.kind).text;
  st.size = d.size; check('size', d.size);
  if (d.format) { st.format = d.format; check('format', d.format); }
  else if (formats.find(f => f.id === st.format).wall) { st.format = 'v15'; check('format', 'v15'); }
  render();
}
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.t)));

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
  const k = kinds.find(x => x.id === st.kind), c = colors.find(x => x.id === st.color), t = total(), tx = $('txt').value.trim();
  $('dlgBody').innerHTML = `
    <h3>Jouw bestelling</h3>
    <p class="note" style="margin:0 0 12px">${esc(k.title)} · ${t.s.name} · ${c.name} · ${t.f.name}${tx ? ` · “${esc(tx)}”` : ''} · ${st.files.length ? `${st.files.length} foto${st.files.length > 1 ? '’s' : ''}` : 'foto stuur je later'}</p>
    <div class="row total" style="margin:0"><span>Totaal</span><span>${eur(t.tot)}</span></div>
    ${cap.test ? '<p class="full-note">De webshop is nog in de testfase: je bestelling loopt helemaal door, maar betalen wordt alleen nagebootst.</p>' : ''}
    ${cap.full ? `<p class="full-note">Deze week is vol: we maken je portret in ${esc(cap.firstFreeLabel || 'de volgende week')}.</p>` : ''}
    <form id="co" novalidate>
      <label for="nm">Naam</label><input class="field" id="nm" autocomplete="name" required>
      <label for="em">E-mailadres <span style="font-weight:400;color:var(--muted)">voor de digitale proef</span></label><input class="field" id="em" type="email" autocomplete="email" required>
      <div class="two"><div><label for="pc">Postcode</label><input class="field" id="pc" autocomplete="postal-code" required></div><div><label for="hn">Huisnummer</label><input class="field" id="hn" required></div></div>
      <div class="two"><div><label for="sr">Straat</label><input class="field" id="sr" autocomplete="address-line1" required></div><div><label for="pl">Plaats</label><input class="field" id="pl" autocomplete="address-level2" required></div></div>
      <label for="tel">Telefoon <span style="font-weight:400;color:var(--muted)">optioneel</span></label><input class="field" id="tel" type="tel" autocomplete="tel">
      <input id="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      <label class="check" style="margin-top:14px;font-weight:400"><input type="checkbox" id="agree"><span>Ik ga akkoord met de <a href="/voorwaarden" target="_blank">algemene voorwaarden</a> en het <a href="/privacy" target="_blank">privacybeleid</a>. <em>Je portret is maatwerk: er geldt geen bedenktijd en terugsturen kan niet. Annuleren is kosteloos zolang je nog geen proef hebt gekregen. De wettelijke garantie blijft gelden.</em></span></label>
      <p class="err" id="coErr" role="alert" hidden></p>
      <div class="actions"><button type="button" class="btn ghost" id="cancel">Terug</button><button class="btn" type="submit" id="payBtn">Bestellen en betalen</button></div>
      <p class="note" style="text-align:center">Je betaalt veilig via Mollie met iDEAL, Bancontact of creditcard. We leveren in Nederland, binnen 7 werkdagen na je akkoord op de proef.</p>
    </form>`;
  dlg.showModal();
  $('cancel').onclick = () => dlg.close();
  $('co').onsubmit = async ev => {
    ev.preventDefault();
    const err = $('coErr'), btn = $('payBtn');
    const show = m => { err.textContent = m; err.hidden = false; btn.disabled = false; btn.textContent = 'Bestellen en betalen'; };
    err.hidden = true; btn.disabled = true;
    try {
      btn.textContent = 'Bestelling opslaan…';
      const o = await post('/api/bestelling', {
        website: $('hp').value, agree: $('agree').checked,
        config: { kind: st.kind, size: st.size, color: st.color, format: st.format, text: tx, gift: st.gift, giftMsg: $('giftMsg').value, note: $('note').value },
        customer: { name: $('nm').value, email: $('em').value, phone: $('tel').value, postcode: $('pc').value, house: $('hn').value, street: $('sr').value, city: $('pl').value },
      });
      for (let i = 0; i < st.files.length; i++) {
        btn.textContent = `Foto ${i + 1} van ${st.files.length} versturen…`;
        try { await post('/api/foto', { id: o.id, t: o.token, ...(await shrink(st.files[i].file)) }); }
        catch (fe) { console.warn(fe); } // de klant kan de foto later alsnog sturen via de bestelpagina
      }
      btn.textContent = 'Naar betalen…';
      const p = await post('/api/betalen', { id: o.id, t: o.token });
      location.href = p.url;
    } catch (x) { show(x.message); }
  };
});

render();
}
