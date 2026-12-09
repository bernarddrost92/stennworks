// Stelt lijntekeningen samen uit Open Peeps (CC0, via react-peeps) en schrijft een SVG per scène.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import pkg from "react-peeps";
import fs from "node:fs";
const Peep = pkg.default ?? pkg;
const inner = (p) => renderToStaticMarkup(React.createElement(Peep, p)).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
// persoon: x, y = linksboven in scène-coördinaten, s = schaal (peep is 850x1200)
const person = (p, x, y, s, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})${flip ? " translate(-850 0)" : ""}">${inner({ ...p, strokeColor: "#000", backgroundColor: "#fff" })}</g>`;
const heart = (cx, cy, r, w) => {
  const pts = [];
  for (let i = 0; i <= 96; i++) { const t = (i / 96) * Math.PI * 2; const x = 16 * Math.sin(t) ** 3; const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); pts.push(`${(cx + (x / 16) * r).toFixed(1)},${(cy - (y / 16) * r).toFixed(1)}`); }
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="#000" stroke-width="${w}" stroke-linejoin="round"/>`;
};
const scenes = {
  gezin: { w: 2000, h: 1300, body: [
    person({ body: "Shirt", hair: "Long" }, 80, 1300 - 1200 * 1.0 + 4, 1.0),
    person({ body: "ButtonShirt", hair: "ShortWavy" }, 1050, 1300 - 1200 * 1.05 + 4, 1.05, true),
    person({ body: "Hoodie", hair: "BunCurly" }, 560, 1300 - 1200 * 0.75 + 4, 0.75),
    person({ body: "StripedShirt", hair: "ShortCurly" }, 1220, 1300 - 1200 * 0.66 + 4, 0.66, true),
  ] },
  stel: { w: 1700, h: 1300, body: [
    person({ body: "Shirt", hair: "MediumLong" }, 80, 1300 - 1200 + 4, 1.0),
    person({ body: "ButtonShirt", hair: "ShortWavy" }, 800, 1300 - 1200 * 1.06 + 4, 1.06, true),
  ] },
  hart: { w: 1500, h: 1400, body: [
    heart(750, 560, 660, 36),
    person({ body: "Shirt", hair: "Long" }, 250, 1400 - 1200 * 0.74 + 4, 0.74),
    person({ body: "Coffee", hair: "ShortWavy" }, 700, 1400 - 1200 * 0.8 + 4, 0.8, true),
  ] },
  opa: { w: 1750, h: 1300, body: [
    person({ body: "Sweater", hair: "GrayBun" }, 60, 1300 - 1200 * 0.98 + 4, 0.98),
    person({ body: "ButtonShirt", hair: "GrayShort" }, 840, 1300 - 1200 * 1.03 + 4, 1.03, true),
  ] },
};
fs.mkdirSync("/tmp/lineart", { recursive: true });
for (const [k, s] of Object.entries(scenes)) {
  fs.writeFileSync(`/tmp/lineart/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" width="${s.w}" height="${s.h}"><rect width="100%" height="100%" fill="#fff"/>${s.body.join("")}</svg>`);
}
console.log("ok");
