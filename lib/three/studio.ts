// Fotostudio voor de 3D-modellen: PLA-materiaal met laaglijnen, glitter, tekst en een nette belichting.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { parse } from "opentype.js";

export type Look = { main: string; accent: string; glitter?: boolean; palette?: string[] };

// ---------- Materialen ----------
const shaderHead = `
varying vec3 vWPos;
uniform float uGlitter;
float hh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
`;

export function pla(hex: string, glitter = false, rough = 0.58) {
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: rough,
    metalness: 0,
    clearcoat: glitter ? 0.55 : 0.08,
    clearcoatRoughness: 0.35,
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlitter = { value: glitter ? 1 : 0 };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\n" + shaderHead)
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        if (uGlitter > 0.5) { float gg = hh(floor(vWPos * 170.0)); if (gg > 0.86) { roughnessFactor = 0.1; metalnessFactor = 0.9; } }`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        normal = normalize(normal + upV * sin(vWPos.y * 520.0) * 0.1);
        if (uGlitter > 0.5) { vec3 cc = floor(vWPos * 170.0); if (hh(cc) > 0.86) { vec3 r = vec3(hh(cc + 1.0), hh(cc + 2.0), hh(cc + 3.0)) - 0.5; normal = normalize(normal + r * 1.6); } }`
      );
  };
  return m;
}

export const metal = (hex = "#cfd2d6", rough = 0.25) =>
  new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: rough });
export const matte = (hex: string, rough = 0.7) => new THREE.MeshStandardMaterial({ color: hex, roughness: rough });

// ---------- Geometrie-hulpjes ----------
export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function roundRect(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x = cx - w / 2, y = cy - h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function circlePath(r: number, cx = 0, cy = 0) {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, false);
  return p;
}

export function heartShape(size: number, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector2(cx + (x / 32) * size, cy + (y / 32) * size + size * 0.06));
  }
  s.setFromPoints(pts);
  return s;
}

export function extrude(shape: THREE.Shape | THREE.Shape[], depth: number, bevel = 0.012, curve = 12) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: curve,
  });
  g.translate(0, 0, bevel);
  return g;
}

// ---------- Tekst (lettertype Fredoka, rond en goed printbaar) ----------
type OTFont = ReturnType<typeof parse>;
let fontPromise: Promise<OTFont> | null = null;
export function loadFont() {
  if (!fontPromise) {
    fontPromise = fetch("/fonts/fredoka-700.woff")
      .then((r) => r.arrayBuffer())
      .then((b) => parse(b));
  }
  return fontPromise;
}

export function textShapes(font: OTFont, text: string, size: number) {
  const path = font.getPath(text, 0, 0, size);
  const sp = new THREE.ShapePath();
  for (const c of path.commands as { type: string; x: number; y: number; x1: number; y1: number; x2: number; y2: number }[]) {
    if (c.type === "M") sp.moveTo(c.x, -c.y);
    else if (c.type === "L") sp.lineTo(c.x, -c.y);
    else if (c.type === "Q") sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === "C") sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
  }
  return sp.toShapes();
}

// Tekst als 3D-geometrie, gecentreerd rond (0,0). Geeft ook breedte en hoogte terug.
export function textGeo(font: OTFont, text: string, size: number, depth: number) {
  const g = extrude(textShapes(font, text || " ", size), depth, Math.min(0.008, depth * 0.2), 5);
  g.computeBoundingBox();
  const b = g.boundingBox!;
  g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
  return { geo: g, w: b.max.x - b.min.x, h: b.max.y - b.min.y };
}

// ---------- Studio: omgeving, licht, schaduw en camera ----------
export type View = { elev?: number; azim?: number; zoom?: number };

export function makeStudio(renderer: THREE.WebGLRenderer) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;

  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.01;
  scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(26, 4 / 5, 0.05, 100);
  let current: THREE.Object3D | null = null;
  const center = new THREE.Vector3();

  function setModel(obj: THREE.Object3D, view: View = {}) {
    if (current) {
      scene.remove(current);
      dispose(current);
    }
    current = obj;
    const box = new THREE.Box3().setFromObject(obj);
    obj.position.x -= (box.min.x + box.max.x) / 2;
    obj.position.z -= (box.min.z + box.max.z) / 2;
    obj.position.y -= box.min.y;
    scene.add(obj);
    box.setFromObject(obj);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    center.copy(sphere.center);
    const r = sphere.radius;
    sun.position.set(center.x + r * 1.6, r * 4.2, center.z + r * 2.4);
    sun.target.position.copy(center);
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -r * 2.2;
    sc.right = sc.top = r * 2.2;
    sc.near = 0.1;
    sc.far = r * 10;
    sc.updateProjectionMatrix();
    frame(view);
  }

  let lastView: View = {};
  function frame(view: View = lastView) {
    lastView = view;
    if (!current) return;
    const box = new THREE.Box3().setFromObject(current);
    const r = box.getBoundingSphere(new THREE.Sphere()).radius;
    const elev = THREE.MathUtils.degToRad(view.elev ?? 24);
    const azim = THREE.MathUtils.degToRad(view.azim ?? 32);
    const vfov = THREE.MathUtils.degToRad(camera.fov / 2);
    const hfov = Math.atan(Math.tan(vfov) * camera.aspect);
    const dist = (r / Math.sin(Math.min(vfov, hfov))) * (view.zoom ?? 0.92);
    camera.position.set(
      center.x + dist * Math.cos(elev) * Math.sin(azim),
      center.y + dist * Math.sin(elev),
      center.z + dist * Math.cos(elev) * Math.cos(azim)
    );
    camera.lookAt(center);
  }

  return { scene, camera, setModel, frame, center, getModel: () => current };
}

export function dispose(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    mats.forEach((x) => x.dispose());
  });
}
