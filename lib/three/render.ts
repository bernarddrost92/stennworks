// Maakt productfoto's van de 3D-modellen (één renderer voor alle kaartjes) en een draaibare viewer.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { makeStudio, type Look } from "./studio";
import { buildModel, views, type ModelKind } from "./models";

let shared: { renderer: THREE.WebGLRenderer; studio: ReturnType<typeof makeStudio> } | null = null;
const cache = new Map<string, Promise<string>>();
let queue: Promise<unknown> = Promise.resolve();

const W = 560, H = 700;

export function snapshot(kind: ModelKind, look: Look, text = "") {
  const key = JSON.stringify([kind, look, text]);
  if (!cache.has(key)) {
    const job = queue.then(async () => {
      if (!shared) {
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(1);
        renderer.setSize(W, H, false);
        shared = { renderer, studio: makeStudio(renderer) };
        shared.studio.camera.aspect = W / H;
        shared.studio.camera.updateProjectionMatrix();
      }
      const { renderer, studio } = shared;
      studio.setModel(await buildModel(kind, look, text), views[kind]);
      renderer.render(studio.scene, studio.camera);
      return renderer.domElement.toDataURL("image/webp", 0.9);
    });
    queue = job.catch(() => null);
    cache.set(key, job);
  }
  return cache.get(key)!;
}

export function createViewer(canvas: HTMLCanvasElement, opts: { autoRotate?: boolean; interactive?: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const studio = makeStudio(renderer);
  const controls = new OrbitControls(studio.camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableRotate = opts.interactive !== false;
  controls.autoRotate = opts.autoRotate !== false;
  controls.autoRotateSpeed = 1.6;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;

  let kind: ModelKind | null = null;
  let token = 0;
  let visible = true;
  let raf = 0;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    studio.camera.aspect = w / h;
    studio.camera.updateProjectionMatrix();
    if (kind) studio.frame(views[kind]);
    controls.target.copy(studio.center);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    controls.update();
    renderer.render(studio.scene, studio.camera);
  };
  loop();

  return {
    async show(k: ModelKind, look: Look, text = "", keepAngle = false) {
      const my = ++token;
      const obj = await buildModel(k, look, text);
      if (my !== token) return;
      const az = controls.getAzimuthalAngle();
      const sameKind = keepAngle && kind === k;
      kind = k;
      studio.setModel(obj, views[k]);
      resize();
      controls.target.copy(studio.center);
      if (sameKind) {
        // zelfde model, andere kleur of naam: blijf op dezelfde hoek staan
        const off = studio.camera.position.clone().sub(studio.center);
        off.applyAxisAngle(new THREE.Vector3(0, 1, 0), az - Math.atan2(off.x, off.z));
        studio.camera.position.copy(studio.center).add(off);
      }
      controls.update();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
