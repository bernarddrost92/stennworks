// Foto in Vorm – live voorbeeld: van foto naar lijntekening op een voetje.
// 1) U²-Net (u2netp, Apache-2.0) haalt de persoon of het dier van de achtergrond.
// 2) Een XDoG-filter tekent de lijnen, de rand van de uitsnede wordt de buitenlijn.
// 3) Alles wordt in de gekozen kleur op een voetje in een vensterbank-scène gezet.
(function () {
  const ORT_BASE = 'vendor/ort/';
  let sessionP = null;

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('script ' + src));
      document.head.appendChild(s);
    });
  }

  function session() {
    if (!sessionP) {
      sessionP = (async () => {
        if (!window.ort) await loadScript(ORT_BASE + 'ort.wasm.min.js');
        ort.env.wasm.wasmPaths = new URL(ORT_BASE, location.href).href;
        ort.env.wasm.numThreads = 1;
        return ort.InferenceSession.create('model/u2netp.onnx', { executionProviders: ['wasm'] });
      })();
      sessionP.catch(() => (sessionP = null));
    }
    return sessionP;
  }

  // ---------- beeldbewerking ----------
  function gaussKernel(s) {
    const r = Math.max(1, Math.ceil(s * 3)), k = new Float32Array(r * 2 + 1);
    let sum = 0;
    for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * s * s)); sum += k[i + r]; }
    for (let i = 0; i < k.length; i++) k[i] /= sum;
    return { k, r };
  }
  function blur(src, w, h, s) {
    const { k, r } = gaussKernel(s), tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let a = 0;
      for (let i = -r; i <= r; i++) { const xx = Math.min(w - 1, Math.max(0, x + i)); a += src[y * w + xx] * k[i + r]; }
      tmp[y * w + x] = a;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let a = 0;
      for (let i = -r; i <= r; i++) { const yy = Math.min(h - 1, Math.max(0, y + i)); a += tmp[yy * w + x] * k[i + r]; }
      out[y * w + x] = a;
    }
    return out;
  }
  function morph(src, w, h, r, isMax) {
    const tmp = new Uint8Array(w * h), out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = isMax ? 0 : 1;
      for (let i = -r; i <= r; i++) { const xx = x + i; const p = xx < 0 || xx >= w ? (isMax ? 0 : 1) : src[y * w + xx]; v = isMax ? Math.max(v, p) : Math.min(v, p); }
      tmp[y * w + x] = v;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = isMax ? 0 : 1;
      for (let i = -r; i <= r; i++) { const yy = y + i; const p = yy < 0 || yy >= h ? (isMax ? 0 : 1) : tmp[yy * w + x]; v = isMax ? Math.max(v, p) : Math.min(v, p); }
      out[y * w + x] = v;
    }
    return out;
  }
  function dropSpecks(L, w, h, min) {
    const lab = new Int32Array(w * h), stack = [], out = new Uint8Array(w * h);
    let id = 0;
    for (let i = 0; i < w * h; i++) {
      if (!L[i] || lab[i]) continue;
      id++; const pix = []; stack.push(i); lab[i] = id;
      while (stack.length) {
        const p = stack.pop(); pix.push(p);
        const x = p % w, y = (p / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = yy * w + xx;
          if (L[q] && !lab[q]) { lab[q] = id; stack.push(q); }
        }
      }
      if (pix.length >= min) for (const p of pix) out[p] = 1;
    }
    return out;
  }

  async function segment(canvas) {
    const S = 320, c = document.createElement('canvas');
    c.width = S; c.height = S;
    const cx = c.getContext('2d');
    cx.drawImage(canvas, 0, 0, S, S);
    const d = cx.getImageData(0, 0, S, S).data, inp = new Float32Array(3 * S * S);
    const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
    for (let i = 0; i < S * S; i++) for (let ch = 0; ch < 3; ch++) inp[ch * S * S + i] = (d[i * 4 + ch] / 255 - mean[ch]) / std[ch];
    const sess = await session();
    const res = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', inp, [1, 3, S, S]) });
    const o = res[sess.outputNames[0]].data;
    let mn = Infinity, mx = -Infinity;
    for (const v of o) { if (v < mn) mn = v; if (v > mx) mx = v; }
    // schaal masker naar fotoformaat
    const mc = document.createElement('canvas'); mc.width = S; mc.height = S;
    const mctx = mc.getContext('2d'), md = mctx.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const v = ((o[i] - mn) / (mx - mn + 1e-6)) * 255; md.data[i * 4] = md.data[i * 4 + 1] = md.data[i * 4 + 2] = v; md.data[i * 4 + 3] = 255; }
    mctx.putImageData(md, 0, 0);
    const w = canvas.width, h = canvas.height, big = document.createElement('canvas');
    big.width = w; big.height = h;
    const bctx = big.getContext('2d'); bctx.imageSmoothingQuality = 'high'; bctx.drawImage(mc, 0, 0, w, h);
    const bd = bctx.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = bd[i * 4] > 128 ? 1 : 0;
    return m;
  }

  // Lijntekening als zacht alfamasker (Float32 0..1) plus uitsnede-kader
  function lines(canvas, mask) {
    const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    const s = Math.max(1, w / 600);
    const g0 = blur(g, w, h, 0.8 * s), g1 = blur(g0, w, h, 1.1 * s), g2 = blur(g0, w, h, 1.1 * s * 1.6);
    const inner = morph(mask, w, h, Math.round(4 * s), false);
    let L = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = inner[i] && g1[i] - 0.985 * g2[i] < -0.006 ? 1 : 0;
    const dil = morph(mask, w, h, Math.max(1, Math.round(1.4 * s)), true), ero = morph(mask, w, h, 1, false);
    for (let i = 0; i < w * h; i++) if (dil[i] && !ero[i]) L[i] = 1;
    L = dropSpecks(L, w, h, Math.round(60 * s * s));
        const soft = blur(Float32Array.from(L), w, h, 0.9 * s);
    // kader rond de figuur
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (L[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return null;
    return { soft, w, h, box: { x0, y0, x1, y1 } };
  }

  // ---------- scène: echte vensterbank-foto met leeg voetje ----------
  // Maten in de foto (1086 × 1448): gleuf, voetje en ruimte voor de figuur.
  const P = { w: 1086, h: 1448, slotY: 1192, x0: 150, x1: 992, top: 70, baseFront: [136, 98, 66],
    base: [[140, 1156], [1012, 1156], [1049, 1221], [1049, 1280], [97, 1280], [97, 1221]], textY: 1252, textX: 1010 };
  let plateP = null;
  function plate() {
    if (!plateP) plateP = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'img/plaat.webp'; });
    return plateP;
  }
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

  function compose(out, art, opts, img) {
    const W = out.width, H = out.height, x = out.getContext('2d'), k = W / P.w;
    x.clearRect(0, 0, W, H);
    x.drawImage(img, 0, 0, W, H);
    // voetje in de gekozen kleur
    const poly = P.base.map(([a, b]) => [a * k, b * k]);
    const bx0 = Math.floor(96 * k), by0 = Math.floor(1150 * k), bw = Math.ceil(956 * k), bh = Math.ceil(134 * k);
    const t = hex(opts.base), f = t.map((v, i) => v / P.baseFront[i]);
    if (f.some(v => Math.abs(v - 1) > 0.02)) {
      const m = document.createElement('canvas'); m.width = bw; m.height = bh;
      const mx = m.getContext('2d'); mx.translate(-bx0, -by0); mx.beginPath(); poly.forEach(([a, b], i) => (i ? mx.lineTo(a, b) : mx.moveTo(a, b))); mx.closePath(); mx.fill();
      const md = mx.getImageData(0, 0, bw, bh).data, d = x.getImageData(bx0, by0, bw, bh);
      for (let i = 0; i < bw * bh; i++) {
        const a = md[i * 4 + 3] / 255; if (!a) continue;
        for (let c = 0; c < 3; c++) d.data[i * 4 + c] = d.data[i * 4 + c] * (1 - a) + Math.min(255, d.data[i * 4 + c] * f[c]) * a;
      }
      x.putImageData(d, bx0, by0);
    }
    if (opts.text) {
      x.font = `600 ${Math.round(36 * k)}px Manrope, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle';
      const dark = t[0] * 0.3 + t[1] * 0.59 + t[2] * 0.11 < 75;
      x.fillStyle = dark ? 'rgba(255,240,225,.6)' : 'rgba(50,30,18,.72)';
      x.fillText(opts.text, P.textX * k, P.textY * k);
    }
    if (!art) return;
    // figuur in de gleuf
    const { box } = art, aw = box.x1 - box.x0 + 1, ah = box.y1 - box.y0 + 1;
    const maxW = (P.x1 - P.x0) * k * 0.98, maxH = (P.slotY - P.top) * k;
    const sc = Math.min(maxW / aw, maxH / ah), fw = aw * sc, fh = ah * sc;
    const fx = ((P.x0 + P.x1) / 2) * k - fw / 2, fy = P.slotY * k - fh + 2 * k;
    const lay = document.createElement('canvas'); lay.width = aw; lay.height = ah;
    const lx = lay.getContext('2d'), id = lx.createImageData(aw, ah), [r, g, b] = hex(opts.color);
    for (let y = 0; y < ah; y++) for (let xx = 0; xx < aw; xx++) {
      const a = Math.min(1, art.soft[(y + box.y0) * art.w + xx + box.x0] * 2.1), p = (y * aw + xx) * 4;
      id.data[p] = r; id.data[p + 1] = g; id.data[p + 2] = b; id.data[p + 3] = a * 255;
    }
    lx.putImageData(id, 0, 0);
    const side = document.createElement('canvas'); side.width = aw; side.height = ah;
    const sx = side.getContext('2d'); sx.drawImage(lay, 0, 0); sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = `rgb(${Math.round(r * .55)},${Math.round(g * .55)},${Math.round(b * .55)})`; sx.fillRect(0, 0, aw, ah);
    lx.globalCompositeOperation = 'source-atop';
    const hl = lx.createLinearGradient(0, 0, aw * .8, ah); hl.addColorStop(0, 'rgba(255,248,235,.32)'); hl.addColorStop(.5, 'rgba(255,248,235,0)'); hl.addColorStop(1, 'rgba(0,0,0,.12)');
    lx.fillStyle = hl; lx.fillRect(0, 0, aw, ah);
    x.save(); x.imageSmoothingQuality = 'high';
    x.globalAlpha = .18; x.filter = `blur(${3 * k}px)`; x.drawImage(side, fx + 10 * k, fy + 6 * k, fw, fh);
    x.globalAlpha = 1; x.filter = 'none';
    x.drawImage(side, fx + 2.2 * k, fy + 1.6 * k, fw, fh);
    x.drawImage(lay, fx, fy, fw, fh);
    x.restore();
  }

  // Publieke functie: maakt het voorbeeld en geeft een functie terug om kleur/tekst te wisselen
  async function make(file, out, opts, onStep) {
    onStep && onStep('Foto inladen');
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const max = 760, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    onStep && onStep('Achtergrond weghalen');
    const mask = await segment(c);
    onStep && onStep('Lijnen tekenen');
    await new Promise(r => setTimeout(r, 20));
    const art = lines(c, mask);
    if (!art) throw new Error('Geen persoon of dier gevonden');
    const img = await plate();
    compose(out, art, opts, img);
    return o => compose(out, art, o, img);
  }

  async function empty(out, opts) { const img = await plate(); compose(out, null, opts, img); return o => compose(out, null, o, img); }

  window.FotoInVorm = { make, empty, warmup: () => { plate(); session().catch(() => {}); } };
})();
