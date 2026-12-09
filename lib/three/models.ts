// Alle 3D-modellen van StennWorks. Elk model is opgebouwd uit eenvoudige vormen, net zoals een echte print.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  type Look, type View, pla, metal, matte, mesh, roundRect, circlePath, heartShape, extrude, loadFont, textGeo,
} from "./studio";

export type ModelKind =
  | "lineart" | "keychain" | "nameplate" | "bookmark" | "ornament" | "snowflake" | "phone" | "phonemini"
  | "organizer" | "clip" | "toothbrush" | "dragon" | "dragonmini" | "cube" | "snake" | "clicker" | "clickermini"
  | "spinner" | "gears" | "octopus" | "vase" | "candle" | "pens" | "coasters" | "heartkey" | "dish" | "rocket" | "heartbox"
  | "linecouple" | "lineheart";

type Ctx = { look: Look; text: string };
type Builder = (c: Ctx) => Promise<THREE.Object3D> | THREE.Object3D;

const V = (x: number, y: number) => new THREE.Vector2(x, y);
const box = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
const flat = (g: THREE.Object3D) => { g.rotation.x = -Math.PI / 2; const w = new THREE.Group(); w.add(g); return w; };
const shade = (hex: string, amt: number) => "#" + new THREE.Color(hex).offsetHSL(0, 0, amt).getHexString();

// ---------- Flexi-ketting (draak, slang, octopus) ----------
function chain(points: THREE.Vector3[], n: number, size: (t: number) => number, body: THREE.Material, ridge: THREE.Material) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const s = size(t);
    const seg = mesh(new THREE.CylinderGeometry(s, s * 0.92, s * 0.75, 4, 1), body);
    seg.scale.set(1.25, 1, 0.85);
    const holder = new THREE.Group();
    holder.position.set(p.x, p.y + s * 0.375, p.z);
    holder.rotation.y = Math.atan2(-tan.z, tan.x);
    seg.rotation.y = Math.PI / 4;
    holder.add(seg);
    const spike = mesh(new THREE.ConeGeometry(s * 0.28, s * 0.55, 4), ridge);
    spike.position.y = s * 0.6;
    spike.rotation.z = -0.35;
    holder.add(spike);
    g.add(holder);
  }
  return { g, curve };
}

function eye(r: number) {
  const e = new THREE.Group();
  e.add(mesh(new THREE.SphereGeometry(r, 16, 12), matte("#111111", 0.25)));
  const h = mesh(new THREE.SphereGeometry(r * 0.3, 8, 8), matte("#ffffff", 0.2));
  h.position.set(r * 0.4, r * 0.45, r * 0.6);
  e.add(h);
  return e;
}

function dragonBody(look: Look, scale: number, segments: number) {
  const body = pla(look.main, look.glitter);
  const acc = pla(look.accent, look.glitter);
  const pts = [V(-1.7, 0.25), V(-0.9, -0.3), V(-0.1, 0.28), V(0.7, -0.22), V(1.5, 0.12), V(1.9, 0.35)].map(
    (v) => new THREE.Vector3(v.x * scale, 0, v.y * scale)
  );
  const { g, curve } = chain(pts, segments, (t) => (0.09 + 0.19 * Math.pow(1 - t, 1.05)) * scale, body, acc);
  // Kop
  const p0 = curve.getPointAt(0), t0 = curve.getTangentAt(0);
  const head = new THREE.Group();
  head.position.set(p0.x - t0.x * 0.25 * scale, 0, p0.z - t0.z * 0.25 * scale);
  head.rotation.y = Math.atan2(-t0.z, t0.x) + Math.PI;
  const skull = mesh(box(0.42 * scale, 0.26 * scale, 0.34 * scale, 0.06 * scale), body);
  skull.position.set(0, 0.17 * scale, 0);
  const snout = mesh(box(0.3 * scale, 0.17 * scale, 0.24 * scale, 0.05 * scale), body);
  snout.position.set(0.3 * scale, 0.12 * scale, 0);
  head.add(skull, snout);
  for (const side of [-1, 1]) {
    const horn = mesh(new THREE.ConeGeometry(0.05 * scale, 0.26 * scale, 8), acc);
    horn.position.set(-0.14 * scale, 0.34 * scale, side * 0.1 * scale);
    horn.rotation.z = 1.0;
    const e = eye(0.045 * scale);
    e.position.set(0.12 * scale, 0.24 * scale, side * 0.15 * scale);
    e.rotation.y = side * 0.6;
    head.add(horn, e);
  }
  g.add(head);
  // Vleugels
  const wing = new THREE.Shape([V(0, 0), V(0.3, 0.55), V(0.8, 0.95), V(0.72, 0.55), V(1.05, 0.48), V(0.78, 0.2), V(0.9, 0.0), V(0.5, -0.12)].map((v) => V(v.x * scale, v.y * scale)));
  const pw = curve.getPointAt(0.2), tw = curve.getTangentAt(0.2);
  for (const side of [-1, 1]) {
    const w = mesh(extrude(wing, 0.025 * scale, 0.006), pla(shade(look.main, -0.08), look.glitter));
    const holder = new THREE.Group();
    holder.position.set(pw.x, 0.2 * scale, pw.z);
    holder.rotation.y = Math.atan2(-tw.z, tw.x) + (side > 0 ? Math.PI / 2 : -Math.PI / 2);
    w.rotation.x = -0.75;
    w.position.x = -0.25 * scale;
    holder.add(w);
    g.add(holder);
  }
  // Pootjes
  for (const t of [0.12, 0.42]) {
    const p = curve.getPointAt(t), tn = curve.getTangentAt(t);
    const nrm = new THREE.Vector3(-tn.z, 0, tn.x);
    for (const side of [-1, 1]) {
      const leg = mesh(box(0.08 * scale, 0.1 * scale, 0.2 * scale, 0.02 * scale), body);
      leg.position.set(p.x + nrm.x * side * 0.2 * scale, 0.05 * scale, p.z + nrm.z * side * 0.2 * scale);
      leg.rotation.y = Math.atan2(-tn.z, tn.x);
      g.add(leg);
    }
  }
  return { g, curve };
}

// ---------- Tandwiel ----------
function gearShape(teeth: number, r: number, depthT = 0.09) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
    const ro = r + depthT, ri = r - depthT * 0.3;
    pts.push(V(Math.cos(a) * ri, Math.sin(a) * ri));
    pts.push(V(Math.cos(a + step * 0.18) * ro, Math.sin(a + step * 0.18) * ro));
    pts.push(V(Math.cos(a + step * 0.45) * ro, Math.sin(a + step * 0.45) * ro));
    pts.push(V(Math.cos(a + step * 0.63) * ri, Math.sin(a + step * 0.63) * ri));
  }
  const s = new THREE.Shape(pts);
  s.holes.push(circlePath(r * 0.22));
  if (r > 0.3) for (let k = 0; k < 4; k++) s.holes.push(circlePath(r * 0.17, Math.cos(k * 1.5708) * r * 0.55, Math.sin(k * 1.5708) * r * 0.55));
  return s;
}

function ribbedRing(R: number, wall: number, ribs: number, amp: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < ribs * 8; i++) {
    const a = (i / (ribs * 8)) * Math.PI * 2;
    const r = R * (1 + amp * Math.max(0, Math.cos(a * ribs)) ** 0.6);
    pts.push(V(Math.cos(a) * r, Math.sin(a) * r));
  }
  const s = new THREE.Shape(pts);
  s.holes.push(circlePath(R - wall));
  return s;
}

function lathe(profile: [number, number][], segs = 96, wave?: (a: number, y: number) => number) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => V(r, y)), segs);
  if (wave) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x), f = 1 + wave(a, y);
      p.setXYZ(i, x * f, y, z * f);
    }
    g.computeVertexNormals();
  }
  return g;
}

// ---------- Alle modellen ----------
const builders: Record<ModelKind, Builder> = {
  async keychain({ look, text }) {
    const font = await loadFont();
    const t = textGeo(font, text || "Stenn", 0.42, 0.06);
    const g = new THREE.Group();
    const w = t.w + 0.75;
    const plate = roundRect(w, 0.72, 0.36);
    plate.holes.push(circlePath(0.11, -w / 2 + 0.34, 0));
    g.add(mesh(extrude(plate, 0.07, 0.015), pla(look.main, look.glitter)));
    const tm = mesh(t.geo, pla(look.accent, look.glitter && look.accent !== "#ffffff"));
    tm.position.set(0.17, 0, 0.085);
    g.add(tm);
    const ring = mesh(new THREE.TorusGeometry(0.3, 0.028, 12, 48), metal());
    ring.position.set(-w / 2 + 0.06, 0, 0.05);
    ring.rotation.y = 0.5;
    g.add(ring);
    return flat(g);
  },

  async heartkey({ look, text }) {
    const font = await loadFont();
    const g = new THREE.Group();
    const h = heartShape(1.1);
    h.holes.push(circlePath(0.07, 0, 0.36));
    g.add(mesh(extrude(h, 0.09, 0.02), pla(look.main, look.glitter)));
    const t = textGeo(font, (text || "S").slice(0, 2).toUpperCase(), 0.46, 0.06);
    const tm = mesh(t.geo, pla(look.accent));
    tm.position.set(0, -0.04, 0.11);
    g.add(tm);
    const ring = mesh(new THREE.TorusGeometry(0.24, 0.025, 12, 48), metal());
    ring.position.set(0, 0.55, 0.05);
    ring.rotation.x = 0.4;
    g.add(ring);
    return flat(g);
  },

  async nameplate({ look, text }) {
    const font = await loadFont();
    const t = textGeo(font, text || "Lotte", 0.62, 0.07);
    const w = Math.max(t.w + 1.2, 2.6);
    const g = new THREE.Group();
    const plate = roundRect(w, 1.25, 0.32);
    g.add(mesh(extrude(plate, 0.1, 0.02), pla(look.main, look.glitter)));
    const acc = pla(look.accent, look.glitter);
    const tm = mesh(t.geo, acc);
    tm.position.set(0, -0.02, 0.12);
    g.add(tm);
    const star = (r: number) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; pts.push(V(Math.cos(a) * rr, Math.sin(a) * rr)); }
      return new THREE.Shape(pts);
    };
    [[-w / 2 + 0.32, 0.3, 0.16], [w / 2 - 0.32, -0.3, 0.13], [w / 2 - 0.55, 0.36, 0.08]].forEach(([x, y, r]) => {
      const s = mesh(extrude(star(r), 0.05, 0.01), acc);
      s.position.set(x, y, 0.12);
      g.add(s);
    });
    return flat(g);
  },

  async bookmark({ look, text }) {
    const font = await loadFont();
    const g = new THREE.Group();
    const s = roundRect(0.62, 2.6, 0.14);
    s.holes.push(heartShape(0.26, 0, 1.0));
    g.add(mesh(extrude(s, 0.035, 0.008), pla(look.main, look.glitter)));
    const t = textGeo(font, text || "Emma", 0.3, 0.035);
    const tm = mesh(t.geo, pla(look.accent));
    tm.rotation.z = -Math.PI / 2;
    tm.position.set(0, -0.3, 0.045);
    tm.scale.setScalar(Math.min(1, 1.6 / t.w));
    g.add(tm);
    g.rotation.z = Math.PI / 2;
    return flat(g);
  },

  ornament({ look }) {
    const g = new THREE.Group();
    const prof: [number, number][] = [];
    for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + (i / 40) * Math.PI; prof.push([Math.max(0.001, Math.cos(a) * 0.6), 0.6 + Math.sin(a) * 0.6]); }
    g.add(mesh(lathe(prof, 128, (a, y) => 0.035 * Math.sin(a * 14 + y * 7)), pla(look.main, look.glitter)));
    const cap = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 24), metal("#d8b768", 0.3));
    cap.position.y = 1.24;
    const loop = mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 32), metal("#d8b768", 0.3));
    loop.position.y = 1.36;
    g.add(cap, loop);
    return g;
  },

  snowflake({ look }) {
    const g = new THREE.Group();
    const mat = pla(look.main, look.glitter);
    const arm = (len: number, w: number) => mesh(box(len, w, 0.07, 0.015), mat);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const holder = new THREE.Group();
      holder.rotation.z = a;
      const m = arm(1.0, 0.09); m.position.x = 0.5; holder.add(m);
      for (const [d, l] of [[0.45, 0.32], [0.72, 0.22]] as const) for (const s of [-1, 1]) {
        const b = arm(l, 0.07);
        b.position.set(d + Math.cos(0.8) * l * 0.45, s * Math.sin(0.8) * l * 0.45, 0);
        b.rotation.z = s * 0.8;
        holder.add(b);
      }
      g.add(holder);
    }
    const hub = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 6), mat);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);
    return flat(g);
  },

  phone({ look }) {
    const g = new THREE.Group();
    const mat = pla(look.main, look.glitter);
    const base = mesh(box(1.2, 0.09, 0.95, 0.03), mat); base.position.set(0.55, 0.045, 0);
    const lip = mesh(box(0.1, 0.22, 0.95, 0.03), mat); lip.position.set(0.05, 0.11, 0);
    const th = Math.atan2(0.55, 1.05);
    const back = mesh(box(0.09, 1.15, 0.95, 0.03), mat);
    back.position.set(0.42 + Math.sin(th) * 0.55, 0.08 + Math.cos(th) * 0.55, 0); back.rotation.z = -th;
    g.add(base, lip, back);
    const phone = new THREE.Group();
    phone.add(mesh(box(0.07, 1.55, 0.74, 0.06), matte("#1c1c1e", 0.35)));
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128;
    const cx = cv.getContext("2d")!; const gr = cx.createLinearGradient(0, 0, 64, 128);
    gr.addColorStop(0, look.accent === "#ffffff" ? "#f7b2cf" : "#ffb07a"); gr.addColorStop(1, "#5b6ee1");
    cx.fillStyle = gr; cx.fillRect(0, 0, 64, 128);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.45), new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.15 }));
    screen.rotation.y = -Math.PI / 2; screen.position.x = -0.037;
    phone.add(screen);
    phone.position.set(0.16 + Math.sin(th) * 0.77, 0.1 + Math.cos(th) * 0.77, 0);
    phone.rotation.z = -th;
    g.add(phone);
    g.rotation.y = Math.PI / 2;
    return g;
  },

  phonemini({ look }) {
    const g = new THREE.Group();
    const mat = pla(look.main, look.glitter);
    const base = mesh(box(0.7, 0.06, 0.55, 0.02), mat); base.position.y = 0.03;
    const back = mesh(box(0.06, 0.6, 0.55, 0.02), mat);
    back.position.set(0.12, 0.3, 0); back.rotation.z = -0.45;
    const lip = mesh(box(0.06, 0.12, 0.55, 0.02), pla(look.accent)); lip.position.set(-0.3, 0.08, 0);
    const hinge = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.58, 16), pla(look.accent));
    hinge.rotation.x = Math.PI / 2; hinge.position.set(0.02, 0.06, 0);
    g.add(base, back, lip, hinge);
    const closed = mesh(box(0.7, 0.12, 0.55, 0.03), pla(look.palette?.[1] ?? shade(look.main, -0.15)));
    closed.position.set(0, 0.06, 0.85);
    g.add(closed);
    g.rotation.y = Math.PI / 2;
    return g;
  },

  organizer({ look }) {
    const g = new THREE.Group();
    const mat = pla(look.main, look.glitter);
    const big = mesh(extrude(ribbedRing(0.46, 0.05, 28, 0.05), 0.85, 0.01), mat); big.rotation.x = -Math.PI / 2;
    const small = mesh(extrude(ribbedRing(0.26, 0.04, 18, 0.07), 1.15, 0.01), mat); small.rotation.x = -Math.PI / 2;
    small.position.set(0.8, 0, -0.1);
    const floorB = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.04, 40), mat); floorB.position.y = 0.02;
    const floorS = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 30), mat); floorS.position.set(0.8, 0.02, -0.1);
    g.add(big, small, floorB, floorS);
    const cotton = matte("#fbfaf7", 0.95);
    for (let i = 0; i < 26; i++) { const p = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.028, 36), cotton); p.position.y = 0.06 + i * 0.034; p.rotation.z = (Math.sin(i * 7.3) * 0.02); g.add(p); }
    for (let i = 0; i < 7; i++) {
      const sw = new THREE.Group();
      const stick = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8), matte("#f2f2f2", 0.5));
      const tip = mesh(new THREE.SphereGeometry(0.035, 12, 8), cotton); tip.scale.y = 1.6; tip.position.y = 0.65;
      sw.add(stick, tip);
      sw.position.set(0.8 + Math.cos(i * 2.1) * 0.1, 0.68, -0.1 + Math.sin(i * 2.1) * 0.1);
      sw.rotation.set(Math.sin(i * 1.7) * 0.15, 0, Math.cos(i * 1.3) * 0.15);
      g.add(sw);
    }
    return g;
  },

  clip({ look }) {
    const g = new THREE.Group();
    const cols = look.palette && look.palette.length > 3 ? look.palette : [look.main, look.accent, shade(look.main, -0.18), shade(look.main, 0.12)];
    cols.slice(0, 4).forEach((c, i) => {
      const cl = new THREE.Group();
      const mat = pla(c, look.glitter);
      const a = mesh(box(1.7, 0.08, 0.16, 0.03), mat); a.position.y = 0.04;
      const b = mesh(box(1.7, 0.08, 0.16, 0.03), mat); b.position.y = 0.14;
      const hinge = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 20), mat); hinge.rotation.x = Math.PI / 2; hinge.position.set(-0.86, 0.09, 0);
      const latch = mesh(box(0.08, 0.24, 0.16, 0.02), mat); latch.position.set(0.86, 0.12, 0);
      cl.add(a, b, hinge, latch);
      cl.position.set(i * 0.12, 0, i * 0.34);
      cl.rotation.y = -0.15 + i * 0.1;
      g.add(cl);
    });
    return g;
  },

  toothbrush({ look }) {
    const g = new THREE.Group();
    const s = roundRect(1.3, 0.6, 0.22);
    [-0.38, 0.0, 0.38].forEach((x) => s.holes.push(circlePath(0.11, x, 0.02)));
    const body = mesh(extrude(s, 0.9, 0.02), pla(look.main, look.glitter));
    body.rotation.x = -Math.PI / 2;
    g.add(body);
    const brush = (col: string, x: number, tilt: number) => {
      const b = new THREE.Group();
      b.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 12), matte(col, 0.35)));
      const head = mesh(box(0.07, 0.3, 0.1, 0.03), matte(col, 0.35)); head.position.y = 0.92;
      const bristle = mesh(box(0.08, 0.24, 0.08, 0.01), matte("#e8f4fb", 0.9)); bristle.position.set(0, 0.93, 0.07);
      b.add(head, bristle);
      b.position.set(x, 0.85, 0); b.rotation.z = tilt;
      return b;
    };
    g.add(brush("#ffffff", -0.38, 0.12), brush("#5ec2c6", 0, -0.05), brush(shade(look.accent === "#ffffff" ? look.main : look.accent, 0), 0.38, -0.14));
    return g;
  },

  dragon({ look }) {
    const { g } = dragonBody(look, 1, 38);
    return g;
  },

  dragonmini({ look }) {
    const { g, curve } = dragonBody(look, 0.55, 30);
    const p = curve.getPointAt(1);
    const ring = mesh(new THREE.TorusGeometry(0.18, 0.02, 12, 40), metal());
    ring.position.set(p.x + 0.18, 0.02, p.z);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    return g;
  },

  snake({ look }) {
    const body = pla(look.main, look.glitter), acc = pla(look.accent, look.glitter);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(-1.8 + t * 3.4, 0, Math.sin(t * Math.PI * 2.4) * 0.45 * (1 - t * 0.3))); }
    const { g, curve } = chain(pts, 34, (t) => 0.06 + 0.1 * Math.sin(Math.min(1, t * 1.4 + 0.15) * Math.PI) * (1 - t * 0.5), body, acc);
    const p0 = curve.getPointAt(0), t0 = curve.getTangentAt(0);
    const head = new THREE.Group();
    head.position.set(p0.x - t0.x * 0.16, 0, p0.z - t0.z * 0.16);
    head.rotation.y = Math.atan2(-t0.z, t0.x) + Math.PI;
    const skull = mesh(box(0.34, 0.16, 0.26, 0.07), body); skull.position.y = 0.09;
    head.add(skull);
    for (const s of [-1, 1]) { const e = eye(0.035); e.position.set(0.06, 0.16, s * 0.1); head.add(e); }
    const tongue = mesh(box(0.2, 0.012, 0.03, 0.005), matte("#e0353b", 0.4)); tongue.position.set(0.24, 0.05, 0);
    head.add(tongue);
    g.add(head);
    return g;
  },

  cube({ look }) {
    const g = new THREE.Group();
    const a = pla(look.main, look.glitter), b = pla(look.accent, look.glitter);
    const s = 0.42, gap = 0.025;
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) {
      const m = mesh(box(s, s, s, 0.05), (x + y + z) % 2 ? a : b);
      m.position.set((x - 0.5) * (s + gap), y * (s + gap) + s / 2, (z - 0.5) * (s + gap));
      if (y === 1 && x === 1) { m.rotation.z = -0.35; m.position.x += 0.06; m.position.y += 0.05; }
      g.add(m);
    }
    g.rotation.y = 0.3;
    return g;
  },

  clicker({ look }) {
    const g = new THREE.Group();
    const base = mesh(box(1.35, 0.36, 1.35, 0.14), pla(look.main, look.glitter)); base.position.y = 0.18;
    g.add(base);
    const keyCols = [look.accent, look.palette?.[1] ?? "#ffffff", look.palette?.[2] ?? look.accent, look.palette?.[3] ?? "#ffffff"];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => {
      const k = new THREE.Group();
      const cap = mesh(new RoundedBoxGeometry(0.5, 0.24, 0.5, 3, 0.07), pla(keyCols[i], look.glitter && i % 2 === 1));
      cap.position.y = 0.12;
      const top = mesh(new RoundedBoxGeometry(0.38, 0.04, 0.38, 2, 0.015), pla(shade(keyCols[i], 0.06)));
      top.position.y = 0.245;
      k.add(cap, top);
      k.position.set(x * 0.3, i === 1 ? 0.33 : 0.38, z * 0.3);
      g.add(k);
    });
    const loop = mesh(new THREE.TorusGeometry(0.12, 0.04, 10, 28), pla(look.main, look.glitter));
    loop.position.set(-0.72, 0.2, -0.55);
    loop.rotation.y = 0.8;
    const ring = mesh(new THREE.TorusGeometry(0.22, 0.022, 10, 40), metal());
    ring.position.set(-0.85, 0.03, -0.75);
    ring.rotation.x = Math.PI / 2;
    g.add(loop, ring);
    return g;
  },

  clickermini({ look }) {
    const g = new THREE.Group();
    const base = mesh(box(0.62, 0.32, 0.62, 0.12), pla(look.main, look.glitter)); base.position.y = 0.16;
    const cap = mesh(new RoundedBoxGeometry(0.46, 0.22, 0.46, 3, 0.07), pla(look.accent)); cap.position.y = 0.4;
    const loop = mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 28), pla(look.main, look.glitter)); loop.position.set(-0.36, 0.17, -0.3); loop.rotation.y = 0.8;
    const ring = mesh(new THREE.TorusGeometry(0.2, 0.02, 10, 40), metal()); ring.position.set(-0.5, 0.025, -0.48); ring.rotation.x = Math.PI / 2;
    g.add(base, cap, loop, ring);
    return g;
  },

  spinner({ look }) {
    const g = new THREE.Group();
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2; const r = 0.46 + 0.2 * Math.cos(3 * a); pts.push(V(Math.cos(a) * r, Math.sin(a) * r)); }
    const s = new THREE.Shape(pts);
    s.holes.push(circlePath(0.17));
    for (let k = 0; k < 3; k++) s.holes.push(circlePath(0.13, Math.cos((k * 2 * Math.PI) / 3) * 0.47, Math.sin((k * 2 * Math.PI) / 3) * 0.47));
    g.add(mesh(extrude(s, 0.16, 0.025), pla(look.main, look.glitter)));
    const steel = metal("#d4d7db", 0.18);
    for (let k = 0; k < 3; k++) {
      const w = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.19, 32), steel);
      w.rotation.x = Math.PI / 2; w.position.set(Math.cos((k * 2 * Math.PI) / 3) * 0.47, Math.sin((k * 2 * Math.PI) / 3) * 0.47, 0.1);
      g.add(w);
    }
    const bearing = mesh(new THREE.TorusGeometry(0.15, 0.03, 12, 40), steel); bearing.position.z = 0.1;
    const cap = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 32), pla(look.accent, look.glitter)); cap.rotation.x = Math.PI / 2; cap.position.z = 0.1;
    g.add(bearing, cap);
    const w = flat(g);
    w.rotation.y = 0.4;
    return w;
  },

  gears({ look }) {
    const g = new THREE.Group();
    g.add(mesh(extrude(roundRect(2.1, 1.7, 0.22), 0.08, 0.015), pla(look.main, look.glitter)));
    const cols = [look.accent, look.palette?.[1] ?? shade(look.main, -0.2), look.accent, look.palette?.[2] ?? shade(look.main, 0.15)];
    const gs: [number, number, number, number][] = [[-0.5, 0.2, 0.52, 18], [0.33, -0.18, 0.32, 11], [0.67, 0.44, 0.22, 8], [-0.05, -0.6, 0.22, 8]];
    gs.forEach(([x, y, r, n], i) => {
      const m = mesh(extrude(gearShape(n, r, 0.07), 0.1, 0.012), pla(cols[i], look.glitter));
      m.position.set(x, y, 0.1); m.rotation.z = i * 0.3;
      const pin = mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.2, 20), pla(look.main, look.glitter));
      pin.rotation.x = Math.PI / 2; pin.position.set(x, y, 0.16);
      g.add(m, pin);
    });
    return flat(g);
  },

  octopus({ look }) {
    const g = new THREE.Group();
    const body = pla(look.main, look.glitter), acc = pla(look.accent, look.glitter);
    const head = mesh(new THREE.SphereGeometry(0.5, 40, 28), body); head.scale.set(1, 0.95, 1); head.position.y = 0.55;
    g.add(head);
    for (const s of [-1, 1]) { const e = eye(0.08); e.position.set(s * 0.18, 0.62, 0.42); g.add(e); }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 6; i++) { const t = i / 6; const r = 0.3 + t * 0.85; const aa = a + Math.sin(t * 3 + k) * 0.35 * t; pts.push(new THREE.Vector3(Math.cos(aa) * r, 0, Math.sin(aa) * r)); }
      g.add(chain(pts, 9, (t) => 0.1 * (1 - t * 0.6), body, acc).g);
    }
    return g;
  },

  vase({ look }) {
    const g = new THREE.Group();
    const prof: [number, number][] = [[0.001, 0], [0.42, 0]];
    for (let i = 0; i <= 40; i++) { const y = (i / 40) * 1.8; prof.push([0.42 + 0.16 * Math.sin(y * 1.9 - 0.3) - 0.1 * (y / 1.8), y]); }
    const vase = mesh(lathe(prof, 160, (a, y) => 0.045 * Math.sin(a * 16 + y * 3.2)), pla(look.main, look.glitter));
    g.add(vase);
    const stem = matte("#b59b72", 0.8), bloom = matte("#e9dcc2", 0.95);
    [[0.05, 0.1, 1.15], [-0.08, -0.12, 0.95], [0.12, -0.05, 0.8]].forEach(([tx, tz, h], i) => {
      const s = new THREE.Group();
      const st = mesh(new THREE.CylinderGeometry(0.01, 0.012, h + 1.2, 6), stem); st.position.y = (h + 1.2) / 2;
      const b = mesh(new THREE.SphereGeometry(0.12, 16, 12), bloom); b.scale.set(0.9, 2.3, 0.9); b.position.y = h + 1.35;
      s.add(st, b);
      s.position.set(tx, 0.3, tz);
      s.rotation.set(tz * 2.5, i, -tx * 2.5);
      g.add(s);
    });
    return g;
  },

  candle({ look }) {
    const g = new THREE.Group();
    const prof: [number, number][] = [[0.001, 0], [0.5, 0], [0.55, 0.1], [0.6, 0.42], [0.54, 0.5], [0.4, 0.5], [0.4, 0.12], [0.001, 0.12]];
    g.add(mesh(lathe(prof, 120, (a, y) => (y > 0.05 && y < 0.48 ? 0.05 * Math.max(0, Math.cos(a * 20)) : 0)), pla(look.main, look.glitter)));
    const cup = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 40, 1, true), metal("#dfe2e6", 0.3)); cup.position.y = 0.23;
    const wax = mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.2, 40), matte("#fbf8f1", 0.6)); wax.position.y = 0.22;
    const wick = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), matte("#222222")); wick.position.y = 0.36;
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffcf6e" }));
    flame.scale.set(1, 2.4, 1); flame.position.y = 0.46;
    const light = new THREE.PointLight("#ffb347", 0.9, 2.2); light.position.y = 0.55;
    g.add(cup, wax, wick, flame, light);
    return g;
  },

  pens({ look }) {
    const g = new THREE.Group();
    const body = mesh(extrude(ribbedRing(0.4, 0.045, 6, 0.06), 1.05, 0.015), pla(look.main, look.glitter));
    body.rotation.x = -Math.PI / 2;
    const floor = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 6), pla(look.main, look.glitter)); floor.position.y = 0.025;
    g.add(body, floor);
    const cols = ["#f2c94c", "#2d9cdb", "#eb5757", "#27ae60", "#1c1c1c"];
    cols.forEach((c, i) => {
      const p = new THREE.Group();
      const shaft = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), matte(c, 0.45));
      const tip = mesh(new THREE.ConeGeometry(0.035, 0.12, 6), matte("#e8cfa8", 0.7)); tip.position.y = 0.81;
      p.add(shaft, tip);
      p.position.set(Math.cos(i * 1.3) * 0.17, 0.8, Math.sin(i * 1.3) * 0.17);
      p.rotation.set(Math.sin(i * 1.3) * 0.15, 0, -Math.cos(i * 1.3) * 0.15);
      g.add(p);
    });
    return g;
  },

  coasters({ look }) {
    const g = new THREE.Group();
    const hexShape = () => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; pts.push(V(Math.cos(a) * 0.55, Math.sin(a) * 0.55)); }
      const s = new THREE.Shape(pts);
      for (const [x, y] of [[0, 0], [0.19, 0.11], [-0.19, 0.11], [0.19, -0.11], [-0.19, -0.11], [0, 0.22], [0, -0.22]]) {
        const h = new THREE.Path();
        for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; const px = x + Math.cos(a) * 0.075, py = y + Math.sin(a) * 0.075; if (i === 0) h.moveTo(px, py); else h.lineTo(px, py); }
        s.holes.push(h);
      }
      return s;
    };
    const cols = [look.main, look.accent, look.palette?.[1] ?? shade(look.main, -0.15), look.main];
    for (let i = 0; i < 3; i++) {
      const c = mesh(extrude(hexShape(), 0.06, 0.012), pla(cols[i + 1] ?? look.main, look.glitter));
      c.rotation.x = -Math.PI / 2; c.position.set(0.35, i * 0.09, -0.45); c.rotation.z = i * 0.15;
      g.add(c);
    }
    const front = mesh(extrude(hexShape(), 0.06, 0.012), pla(look.main, look.glitter));
    front.rotation.x = -Math.PI / 2; front.position.set(-0.45, 0, 0.35);
    g.add(front);
    return g;
  },

  dish({ look }) {
    const g = new THREE.Group();
    const prof: [number, number][] = [[0.001, 0], [0.5, 0], [0.7, 0.08], [0.82, 0.2], [0.78, 0.22], [0.66, 0.12], [0.45, 0.06], [0.001, 0.06]];
    g.add(mesh(lathe(prof, 160, (a, y) => 0.06 * Math.sin(a * 9) * (y / 0.22)), pla(look.main, look.glitter)));
    const ring = mesh(new THREE.TorusGeometry(0.13, 0.025, 16, 48), metal("#d9b45a", 0.2)); ring.position.set(0.12, 0.09, 0.05); ring.rotation.x = 1.2;
    const stone = mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transmission: 0.8, roughness: 0.05, thickness: 0.1 }));
    stone.position.set(0.12, 0.2, 0.02);
    const pearl = mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshPhysicalMaterial({ color: "#f5efe6", roughness: 0.2, sheen: 1, clearcoat: 1 }));
    pearl.position.set(-0.2, 0.11, -0.15);
    g.add(ring, stone, pearl);
    return g;
  },

  rocket({ look }) {
    const g = new THREE.Group();
    const prof: [number, number][] = [[0.001, 0.2], [0.3, 0.2]];
    for (let i = 0; i <= 30; i++) { const t = i / 30; const y = 0.2 + t * 1.7; const r = t < 0.55 ? 0.3 + t * 0.12 : 0.366 * Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2)); prof.push([Math.max(0.001, r), y]); }
    g.add(mesh(lathe(prof, 64), pla(look.main, look.glitter)));
    const acc = pla(look.accent, look.glitter);
    const nose = mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.06, 48), acc); nose.position.y = 1.45;
    g.add(nose);
    const fin = new THREE.Shape([V(0, 0), V(0.42, -0.08), V(0.38, 0.1), V(0, 0.65)]);
    for (let k = 0; k < 3; k++) {
      const f = mesh(extrude(fin, 0.06, 0.012), acc);
      const h = new THREE.Group();
      f.position.set(0.25, 0.1, -0.03);
      h.add(f); h.rotation.y = (k * 2 * Math.PI) / 3; g.add(h);
    }
    const win = mesh(new THREE.TorusGeometry(0.12, 0.03, 12, 32), acc); win.position.set(0, 1.0, 0.35); win.rotation.y = 0;
    const glass = mesh(new THREE.CircleGeometry(0.12, 32), new THREE.MeshPhysicalMaterial({ color: "#8fd3ff", roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
    glass.position.set(0, 1.0, 0.345);
    const flame = mesh(new THREE.ConeGeometry(0.16, 0.3, 24), new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: "#ff7a1a", emissiveIntensity: 0.7 }));
    flame.rotation.x = Math.PI; flame.position.y = 0.12;
    g.add(win, glass, flame);
    return g;
  },

  heartbox({ look }) {
    const g = new THREE.Group();
    const body = heartShape(1.3);
    body.holes.push(heartShape(1.12, 0, 0.02));
    const b = mesh(extrude(body, 0.45, 0.02), pla(look.main, look.glitter)); b.rotation.x = -Math.PI / 2;
    const floor = mesh(extrude(heartShape(1.2), 0.04, 0.01), pla(look.main, look.glitter)); floor.rotation.x = -Math.PI / 2;
    const lid = mesh(extrude(heartShape(1.32), 0.08, 0.02), pla(look.accent, look.glitter));
    lid.rotation.x = -Math.PI / 2 - 0.5; lid.position.set(0.55, 0.42, -0.65); lid.rotation.z = 0.4;
    g.add(b, floor, lid);
    return g;
  },

  lineart: (c) => lineArt(c, "gezin"),
  linecouple: (c) => lineArt(c, "stel"),
  lineheart: (c) => lineArt(c, "hart"),
};

// ---------- Lijntekening op houten voet (zoals een familieportret) ----------
function stroke(pts: [number, number][], mat: THREE.Material, closed = false, w = 0.022) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, "centripetal");
  const m = mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 6), w, 6, closed), mat);
  m.scale.z = 1.4;
  return m;
}
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

function person(g: THREE.Group, ink: THREE.Material, x: number, top: number, s: number, hair: "lang" | "kort" | "staart", lean = 0) {
  const hr = 0.2 * s;
  const hy = top - hr;
  const hx = x + lean;
  g.add(stroke(arc(hx, hy, hr * 0.86, hr, 0, Math.PI * 2, 28).slice(0, 28), ink, true));
  if (hair === "lang") {
    const top: [number, number][] = arc(hx, hy + hr * 0.05, hr * 1.12, hr * 1.18, -0.25, Math.PI + 0.25, 20);
    g.add(stroke([...top, [hx - hr * 1.12, hy - hr * 1.5]], ink));
    g.add(stroke([[hx + hr * 1.08, hy - hr * 0.28], [hx + hr * 1.12, hy - hr * 1.5]], ink));
  } else if (hair === "kort") {
    g.add(stroke(arc(hx, hy + hr * 0.08, hr * 0.98, hr * 1.06, 0.15, Math.PI - 0.3, 14), ink));
    g.add(stroke([[hx - hr * 0.55, hy + hr * 0.82], [hx + hr * 0.25, hy + hr * 0.45], [hx + hr * 0.8, hy + hr * 0.4]], ink));
  } else {
    g.add(stroke(arc(hx, hy + hr * 0.05, hr * 1.02, hr * 1.08, 0.1, Math.PI - 0.1, 14), ink));
    g.add(stroke(arc(hx + hr * 1.15, hy + hr * 0.6, hr * 0.32, hr * 0.32, 0, Math.PI * 2, 14).slice(0, 14), ink, true));
  }
  const R = 0.58 * s;
  const cy = hy - hr - R * 0.55;
  g.add(stroke([[hx - hr * 0.3, hy - hr * 0.95], [hx - hr * 0.3, hy - hr * 1.25]], ink));
  g.add(stroke([[hx + hr * 0.3, hy - hr * 0.95], [hx + hr * 0.3, hy - hr * 1.25]], ink));
  const sh = arc(x, cy, R, R * 0.55, Math.PI * 0.08, Math.PI * 0.92, 18).reverse();
  g.add(stroke([[x - R * 1.02, 0.02], ...sh, [x + R * 1.02, 0.02]], ink));
  // kraagje en mouwnaad
  g.add(stroke(arc(hx, cy + R * 0.42, hr * 0.7, hr * 0.45, Math.PI * 1.1, Math.PI * 1.9, 10), ink));
  g.add(stroke([[x - R * 0.62, cy + R * 0.38], [x - R * 0.7, cy - R * 0.45]], ink));
  g.add(stroke([[x + R * 0.62, cy + R * 0.38], [x + R * 0.7, cy - R * 0.45]], ink));
}

async function lineArt({ look, text }: Ctx, variant: "gezin" | "stel" | "hart") {
  const font = await loadFont();
  const g = new THREE.Group();
  const ink = new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.45 });
  const wood = new THREE.MeshStandardMaterial({ color: "#d8b48e", roughness: 0.72 });
  const W = variant === "gezin" ? 2.8 : 2.3;
  g.add(mesh(box(W, 0.42, 0.55, 0.035), wood).translateY(0.21));
  const slot = mesh(new THREE.BoxGeometry(W - 0.25, 0.01, 0.05), matte("#3a2a1c", 0.9));
  slot.position.set(0, 0.421, 0);
  g.add(slot);
  const t = textGeo(font, text || (variant === "stel" ? "Voor altijd" : "Liefste oma"), 0.13, 0.008);
  const tm = mesh(t.geo, matte("#4a3424", 0.85));
  tm.position.set(W / 2 - 0.18 - Math.min(t.w, 1.4) / 2, 0.2, 0.276);
  tm.scale.setScalar(Math.min(1, 1.4 / t.w));
  g.add(tm);
  const art = new THREE.Group();
  if (variant === "gezin") {
    person(art, ink, -0.62, 1.38, 0.95, "lang", 0.05);
    person(art, ink, 0.45, 1.62, 1.05, "kort", -0.05);
    person(art, ink, 0.75, 0.98, 0.62, "staart", 0.03);
    person(art, ink, -0.05, 0.92, 0.6, "kort");
  } else if (variant === "stel") {
    person(art, ink, -0.42, 1.6, 1, "kort", 0.08);
    person(art, ink, 0.42, 1.48, 0.95, "lang", -0.08);
    art.add(stroke(heartPts(0.16, 0.0, 1.88), ink, true));
  } else {
    art.add(stroke(heartPts(1.05, 0, 1.0), ink, true, 0.03));
    person(art, ink, -0.3, 1.2, 0.66, "kort", 0.05);
    person(art, ink, 0.3, 1.12, 0.62, "lang", -0.05);
  }
  art.position.set(variant === "gezin" ? -0.15 : -0.05, 0.42, 0);
  g.add(art);
  return g;
}

function heartPts(size: number, cx: number, cy: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([cx + (x / 32) * size * 2, cy + (y / 32) * size * 2]);
  }
  return pts;
}

export const views: Partial<Record<ModelKind, View>> = {
  keychain: { elev: 52, azim: 18, zoom: 1.02 },
  heartkey: { elev: 55, azim: 15, zoom: 0.95 },
  nameplate: { elev: 50, azim: 12, zoom: 1.02 },
  bookmark: { elev: 58, azim: 10, zoom: 1.05 },
  snowflake: { elev: 60, azim: 20, zoom: 0.85 },
  spinner: { elev: 48, azim: 20, zoom: 0.85 },
  gears: { elev: 50, azim: 18, zoom: 0.85 },
  lineart: { elev: 8, azim: 14, zoom: 0.86 },
  linecouple: { elev: 8, azim: 14, zoom: 0.86 },
  lineheart: { elev: 8, azim: 14, zoom: 0.86 },
  dragon: { elev: 36, azim: 25, zoom: 0.95 },
  dragonmini: { elev: 40, azim: 25, zoom: 0.84 },
  snake: { elev: 40, azim: 20, zoom: 0.82 },
  octopus: { elev: 30, azim: 15, zoom: 0.88 },
  clip: { elev: 40, azim: 30, zoom: 0.85 },
  coasters: { elev: 38, azim: 25, zoom: 0.88 },
  vase: { elev: 14, azim: 30, zoom: 0.88 },
  rocket: { elev: 12, azim: 30, zoom: 0.9 },
  dish: { elev: 40, azim: 25, zoom: 0.85 },
  heartbox: { elev: 32, azim: 20, zoom: 0.88 },
  phone: { elev: 16, azim: 38, zoom: 0.88 },
};

export async function buildModel(kind: ModelKind, look: Look, text = "") {
  return builders[kind]({ look, text });
}
