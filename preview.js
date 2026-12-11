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

  // ---------- scène ----------
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }
  let bgCache = null;
  function background(W, H) {
    if (bgCache && bgCache.width === W) return bgCache;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    let gr = x.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#e9e2d3'); gr.addColorStop(0.72, '#efe7da'); gr.addColorStop(0.721, '#f6f1ea'); gr.addColorStop(1, '#ece4d8');
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    // tuin achter het raam (onscherp)
    x.save(); x.filter = `blur(${Math.round(W / 22)}px)`;
    [['#b9c08f', .18, .18, .22], ['#d9d0a6', .45, .1, .2], ['#9aa774', .1, .45, .2], ['#e8e0c4', .62, .35, .18], ['#c3b98d', .3, .55, .16]].forEach(([col, cx, cy, r]) => {
      x.fillStyle = col; x.globalAlpha = .75; x.beginPath(); x.arc(cx * W, cy * H, r * W, 0, 7); x.fill();
    });
    x.restore();
    // raamkozijn rechts
    x.fillStyle = '#fbf8f2'; x.fillRect(W * .8, 0, W * .045, H * .72); x.fillRect(W * .93, 0, W * .07, H * .72);
    x.fillStyle = '#ffffff55'; x.fillRect(W * .845, 0, W * .085, H * .72);
    // vensterbank
    x.fillStyle = '#ffffff'; x.globalAlpha = .55; x.fillRect(0, H * .72, W, H * .012); x.globalAlpha = 1;
    bgCache = c;
    return c;
  }

  function compose(out, art, opts) {
    const W = out.width, H = out.height, x = out.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.drawImage(background(W, H), 0, 0);
    const baseTop = H * 0.79, baseH = H * 0.075;
    const { box } = art, bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
    const scale = Math.min((W * 0.74) / bw, (H * 0.6) / bh);
    const fw = bw * scale, fh = bh * scale, fx = (W - fw) / 2, fy = baseTop - fh + H * 0.012;
    // figuur als gekleurde laag
    const lay = document.createElement('canvas'); lay.width = bw; lay.height = bh;
    const lx = lay.getContext('2d'), id = lx.createImageData(bw, bh);
    const col = parseInt(opts.color.slice(1), 16), r = col >> 16, g = (col >> 8) & 255, b = col & 255;
    for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) {
      const a = Math.min(1, art.soft[(y + box.y0) * art.w + xx + box.x0] * 2.1), p = (y * bw + xx) * 4;
      id.data[p] = r; id.data[p + 1] = g; id.data[p + 2] = b; id.data[p + 3] = a * 255;
    }
    lx.putImageData(id, 0, 0);
    const sh = document.createElement('canvas'); sh.width = bw; sh.height = bh;
    const sx = sh.getContext('2d'); sx.drawImage(lay, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#2a1c10'; sx.fillRect(0, 0, bw, bh);
    // schaduw op de achterwand, dan rand-licht, dan de print zelf
    x.save(); x.globalAlpha = .22; x.filter = `blur(${Math.max(2, W / 260)}px)`; x.drawImage(sh, fx + W * .012, fy + H * .006, fw, fh); x.restore();
    lx.globalCompositeOperation = 'source-atop';
    const hl = lx.createLinearGradient(0, 0, bw, bh); hl.addColorStop(0, '#ffffff40'); hl.addColorStop(.55, '#ffffff00'); hl.addColorStop(1, '#00000026');
    lx.fillStyle = hl; lx.fillRect(0, 0, bw, bh);
    x.save(); x.imageSmoothingQuality = 'high'; x.drawImage(lay, fx, fy, fw, fh); x.restore();
    // voetje
    const pw = Math.max(fw * 1.08, W * .5), px = (W - pw) / 2, base = opts.base;
    x.save(); x.filter = `blur(${W / 60}px)`; x.fillStyle = '#00000030'; x.fillRect(px + W * .02, baseTop + baseH * .7, pw, baseH * .5); x.restore();
    const gr = x.createLinearGradient(0, baseTop, 0, baseTop + baseH); gr.addColorStop(0, shade(base, .08)); gr.addColorStop(1, shade(base, -.12));
    x.fillStyle = gr; roundRect(x, px, baseTop, pw, baseH, W * .006); x.fill();
    x.fillStyle = shade(base, .22); x.fillRect(px + 2, baseTop, pw - 4, baseH * .12);
    x.fillStyle = shade(base, -.35); x.fillRect(px + pw * .06, baseTop + baseH * .04, pw * .88, Math.max(2, baseH * .05));
    if (opts.text) {
      x.font = `600 ${Math.round(baseH * .32)}px Manrope, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle';
      const dark = parseInt(base.slice(1, 3), 16) < 140; x.fillStyle = dark ? shade(base, .45) : shade(base, -.45); x.globalAlpha = .85; x.fillText(opts.text, px + pw - pw * .05, baseTop + baseH * .6); x.globalAlpha = 1;
    }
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
    compose(out, art, opts);
    return o => compose(out, art, o);
  }

  window.FotoInVorm = { make, warmup: () => session().catch(() => {}) };
})();
