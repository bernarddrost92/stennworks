// Zet de gerasterde lijntekeningen om in strakke vectorpaden (potrace) voor het 3D-model.
import potrace from "potrace";
import fs from "node:fs";
const out = {};
for (const k of ["gezin", "stel", "hart", "opa"]) {
  out[k] = await new Promise((res, rej) =>
    potrace.trace(`/tmp/lineart/${k}.png`, { threshold: 128, turdSize: 40, optTolerance: 0.4 }, (err, svg) => (err ? rej(err) : res(svg)))
  );
  out[k] = { viewBox: out[k].match(/viewBox="([^"]+)"/)[1], d: out[k].match(/ d="([^"]+)"/)[1] };
  console.log(k, out[k].d.length);
}
fs.writeFileSync("lib/three/lineart-data.json", JSON.stringify(out));
