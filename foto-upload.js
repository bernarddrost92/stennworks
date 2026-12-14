// Verkleint een foto in de browser tot max. 2400 px (JPEG) voor het versturen.
// iPhone-foto's (HEIC) worden eerst omgezet; de omzetter laadt alleen als dat nodig is.
(() => {
  const isHeic = f => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
  let loading;
  const loadHeic = () => loading ||= new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = '/vendor/heic2any.min.js';
    s.onload = () => res(window.heic2any); s.onerror = () => rej(new Error('De omzetter voor iPhone-foto’s kon niet laden. Probeer het opnieuw.'));
    document.head.appendChild(s);
  });
  async function decode(file) {
    try { return await createImageBitmap(file); } catch {}
    if (isHeic(file)) {
      const heic2any = await loadHeic();
      const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
      return createImageBitmap(Array.isArray(out) ? out[0] : out);
    }
    return new Promise((res, rej) => {
      const im = new Image(); im.onload = () => res(im);
      im.onerror = () => rej(new Error('Deze foto kunnen we niet openen. Probeer een JPG of PNG.'));
      im.src = URL.createObjectURL(file);
    });
  }
  window.fivShrink = async function (file, max = 2400, white = false) {
    const bmp = await decode(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d');
    if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(bmp, 0, 0, c.width, c.height);
    let q = .88, blob;
    do { blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); q -= .1; } while (blob.size > 2_600_000 && q > .4);
    const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
    return { name: file.name.replace(/\.\w+$/, '') + '.jpg', type: 'image/jpeg', data };
  };
  window.fivIsHeic = isHeic;
})();
