import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LayerId } from '../../content/layers';

/**
 * Living Systems Atlas — procedural, original geometry. No external models or textures.
 * Renders on demand only: nothing runs while the model is still.
 */

export interface AtlasHandles {
  labels: Partial<Record<LayerId, HTMLElement>>;
  tip?: { node: HTMLElement; line: HTMLElement; box: HTMLElement };
}

export interface AtlasScene {
  select(id: LayerId | null): void;
  hover(id: LayerId | null): void;
  rotate(deltaDeg: number): void;
  zoom(factor: number): void;
  reset(): void;
  resize(): void;
  setVisible(v: boolean): void;
  dispose(): void;
}

const ORDER: LayerId[] = ['data', 'intelligence', 'workflows', 'products'];
const LAYER_Y: Record<LayerId, number> = { data: 0.52, intelligence: 0.175, workflows: -0.175, products: -0.52 };
const FOOT: Record<LayerId, [number, number]> = { data: [1.0, 0.72], intelligence: [0.94, 0.7], workflows: [1.02, 0.74], products: [1.08, 0.78] };
const THICK = 0.055;

const AZ0 = THREE.MathUtils.degToRad(38);
const EL0 = THREE.MathUtils.degToRad(22);
const AZ_RANGE = THREE.MathUtils.degToRad(42);
const EL_MIN = THREE.MathUtils.degToRad(14);
const EL_MAX = THREE.MathUtils.degToRad(50);
const ZOOM_MIN = 0.85;
const ZOOM_MAX = 1.45;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createAtlas(
  container: HTMLElement,
  handles: AtlasHandles,
  opts: { onSelect: (id: LayerId | null) => void; reducedMotion: boolean; lowPower: boolean; onContextLost: () => void },
): AtlasScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  container.prepend(canvas);

  const scene = new THREE.Scene();
  // environment reflections only where there is power to spare
  const pmrem = opts.lowPower ? null : new THREE.PMREMGenerator(renderer);
  const envTex = pmrem ? pmrem.fromScene(new RoomEnvironment(), 0.04).texture : null;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  const target = new THREE.Vector3(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xf3eddc, 0x2a281f, 0.55));
  const key = new THREE.DirectionalLight(0xfff4dc, 1.7);
  key.position.set(2.5, 4, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9d6c4, 0.6);
  rim.position.set(-3, 1.5, -2);
  scene.add(rim);

  // ---------- materials ----------
  const stone = () => new THREE.MeshStandardMaterial({ color: 0xbfb6a0, roughness: 0.78, metalness: 0.02, transparent: true });
  const metal = () => new THREE.MeshStandardMaterial({ color: 0x2d2b25, roughness: 0.45, metalness: 0.7, transparent: true });
  const glass = (tint = 0xd9e2d6, opacity = 0.28) =>
    new THREE.MeshStandardMaterial({ color: tint, roughness: 0.08, metalness: 0.1, transparent: true, opacity, depthWrite: false, envMapIntensity: 1.4 });
  const edgeMat = (color = 0xeee8d7, opacity = 0.42) => new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const warm = () => new THREE.MeshStandardMaterial({ color: 0xf2d9a6, emissive: 0xe8c789, emissiveIntensity: 0.35, roughness: 0.9, transparent: true });
  const leaf = () => new THREE.MeshStandardMaterial({ color: 0x6f7c3c, roughness: 0.9, flatShading: true, transparent: true });
  const lime = 0xd9fa39;

  const groups = new Map<LayerId, THREE.Group>();
  const pickables: THREE.Object3D[] = [];
  const disposables: Array<{ dispose(): void }> = [];

  function track<T extends THREE.Object3D>(o: T): T {
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (m.geometry) disposables.push(m.geometry);
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => disposables.push(x));
    });
    return o;
  }

  function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, edges?: THREE.LineBasicMaterial) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    if (edges) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), edges);
      m.add(e);
    }
    return m;
  }

  function tree(x: number, z: number, y: number, s: number, r: () => number) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0035, 0.03 * s, 5), metal());
    trunk.position.y = 0.015 * s;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022 * s, 0), leaf());
    crown.position.y = 0.04 * s;
    crown.rotation.set(r(), r(), r());
    t.add(crown);
    t.position.set(x, y, z);
    return t;
  }

  function slab(id: LayerId) {
    const [w, d] = FOOT[id];
    const g = new THREE.Group();
    g.position.y = LAYER_Y[id];
    const side = new THREE.MeshStandardMaterial({ color: 0x6f6a5b, roughness: 0.7, metalness: 0.15, transparent: true });
    const topMat = stone();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, THICK, d), [side, side, topMat, side, side, side]);
    base.add(new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry), edgeMat(0xf4efe2, 0.5)));
    base.userData.layer = id;
    g.add(base);
    // dark metallic underside strip
    const under = box(w * 0.985, 0.008, d * 0.985, metal(), 0, -THICK / 2 - 0.004, 0);
    g.add(under);
    pickables.push(base);
    return g;
  }

  const top = THICK / 2;

  // ---------- DATA: glass towers + catalogue drums ----------
  {
    const g = slab('data');
    const r = rng(7);
    const gm = glass(0xe8eee4, 0.34);
    const em = edgeMat(0xeee8d7, 0.5);
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 5; j++) {
        if (r() < 0.32) continue;
        const x = -0.4 + i * 0.12 + (r() - 0.5) * 0.02;
        const z = -0.26 + j * 0.12 + (r() - 0.5) * 0.02;
        if (Math.abs(x) < 0.11 && Math.abs(z) < 0.09) continue;
        const h = 0.035 + r() * r() * 0.15;
        const w = 0.045 + r() * 0.03;
        g.add(box(w, h, w, gm, x, top + h / 2, z, em));
      }
    // catalogue drums (database-like)
    for (const [x, z] of [[0.0, 0.0], [0.08, -0.02]]) {
      for (let k = 0; k < 4; k++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 28), k % 2 ? glass(0xe9e3d1, 0.5) : stone());
        c.position.set(x, top + 0.012 + k * 0.022, z);
        g.add(c);
      }
    }
    for (let k = 0; k < 4; k++) g.add(tree(-0.42 + r() * 0.84, 0.29 - r() * 0.05, top, 1 + r() * 0.4, r));
    groups.set('data', g);
    scene.add(track(g));
  }

  // ---------- INTELLIGENCE: lime computational core + circuit traces ----------
  const flowCurves: THREE.CatmullRomCurve3[] = [];
  let core: THREE.Mesh;
  let coreGlass: THREE.MeshStandardMaterial;
  {
    const g = slab('intelligence');
    coreGlass = glass(0xd9fa39, 0.22);
    coreGlass.emissive = new THREE.Color(lime);
    coreGlass.emissiveIntensity = 0.14;
    const shell = box(0.22, 0.22, 0.22, coreGlass, 0, top + 0.11, 0, edgeMat(lime, 0.85));
    g.add(shell);
    core = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.085, 0.085),
      new THREE.MeshStandardMaterial({ color: lime, emissive: lime, emissiveIntensity: 0.9, roughness: 0.4, transparent: true }),
    );
    core.position.set(0, top + 0.11, 0);
    g.add(core);
    // circuit traces on the slab (thin raised strips, neutral)
    const trace = new THREE.MeshStandardMaterial({ color: 0x8f8a78, roughness: 0.6, transparent: true });
    const paths: Array<[number, number, number, number]> = [
      [-0.42, -0.2, -0.13, -0.2], [-0.13, -0.2, -0.13, -0.06], [0.13, 0.06, 0.13, 0.22], [0.13, 0.22, 0.42, 0.22],
      [-0.42, 0.14, -0.13, 0.14], [0.13, -0.12, 0.4, -0.12], [0.4, -0.12, 0.4, -0.28], [-0.3, 0.14, -0.3, 0.3],
    ];
    for (const [x1, z1, x2, z2] of paths) {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const m = box(x1 === x2 ? 0.006 : len, 0.004, x1 === x2 ? len : 0.006, trace, (x1 + x2) / 2, top + 0.002, (z1 + z2) / 2);
      g.add(m);
    }
    const r = rng(11);
    const gm = glass(0xdfe6dd, 0.2);
    const em = edgeMat(0xeee8d7, 0.38);
    for (const [x, z] of [[-0.34, -0.06], [-0.3, 0.02], [0.3, 0.08], [0.34, -0.02], [-0.06, 0.26], [0.22, -0.24]]) {
      const h = 0.03 + r() * 0.05;
      g.add(box(0.05, h, 0.05, gm, x, top + h / 2, z, em));
    }
    g.add(tree(0.36, 0.28, top, 1.2, r), tree(-0.38, -0.27, top, 1, r));
    groups.set('intelligence', g);
    scene.add(track(g));
  }

  // ---------- WORKFLOWS: branching bridges / ramp ----------
  {
    const g = slab('workflows');
    const path = new THREE.MeshStandardMaterial({ color: 0xe6dfcb, roughness: 0.7, transparent: true });
    const rail = edgeMat(0xeee8d7, 0.55);
    // a curving ramp that splits into three branches
    const main = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, top + 0.01, 0.22),
      new THREE.Vector3(-0.18, top + 0.03, 0.16),
      new THREE.Vector3(0.0, top + 0.06, 0.0),
    ]);
    const branches = [
      [new THREE.Vector3(0.0, top + 0.06, 0.0), new THREE.Vector3(0.2, top + 0.085, -0.08), new THREE.Vector3(0.42, top + 0.1, -0.2)],
      [new THREE.Vector3(0.0, top + 0.06, 0.0), new THREE.Vector3(0.2, top + 0.05, 0.1), new THREE.Vector3(0.4, top + 0.03, 0.24)],
      [new THREE.Vector3(0.0, top + 0.06, 0.0), new THREE.Vector3(-0.08, top + 0.08, -0.16), new THREE.Vector3(-0.3, top + 0.09, -0.26)],
    ].map((pts) => new THREE.CatmullRomCurve3(pts));
    for (const c of [main, ...branches]) {
      flowCurves.push(c);
      const ribbon = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.016, 4, false), path);
      ribbon.scale.y = 0.4;
      ribbon.position.y = (1 - 0.4) * (top + 0.05);
      g.add(ribbon);
      const pts = c.getPoints(30);
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => p.clone().add(new THREE.Vector3(0, 0.012, 0)))), rail));
      // supports
      for (const t of [0.35, 0.75]) {
        const p = c.getPoint(t);
        const h = p.y - top;
        if (h > 0.02) g.add(box(0.006, h, 0.006, metal(), p.x, top + h / 2, p.z));
      }
    }
    // hub pavilion where the paths meet
    const gm = glass(0xdfe6dd, 0.25);
    g.add(box(0.12, 0.05, 0.1, gm, 0, top + 0.025, 0, edgeMat(0xeee8d7, 0.5)));
    g.add(box(0.1, 0.002, 0.08, warm(), 0, top + 0.004, 0));
    const r = rng(23);
    for (const [x, z] of [[0.42, -0.2], [0.4, 0.24], [-0.3, -0.26]]) g.add(box(0.07, 0.06, 0.07, gm, x, top + 0.03, z, edgeMat(0xeee8d7, 0.45)));
    for (let k = 0; k < 5; k++) g.add(tree(-0.45 + r() * 0.9, -0.33 + r() * 0.1 + (k % 2) * 0.55, top, 1 + r() * 0.5, r));
    groups.set('workflows', g);
    scene.add(track(g));
  }

  // ---------- PRODUCTS: grounded base with lit pavilions ----------
  {
    const g = slab('products');
    const [w, d] = FOOT.products;
    g.add(box(w * 1.02, 0.07, d * 1.02, stone(), 0, -THICK / 2 - 0.042, 0));
    const gm = glass(0xe2e8dd, 0.22);
    const em = edgeMat(0xeee8d7, 0.5);
    const blocks: Array<[number, number, number, number, number]> = [
      [-0.3, -0.12, 0.26, 0.1, 0.2], [0.05, -0.16, 0.22, 0.13, 0.16], [0.33, -0.06, 0.18, 0.08, 0.28],
      [-0.22, 0.2, 0.2, 0.06, 0.14], [0.18, 0.22, 0.24, 0.07, 0.12],
    ];
    for (const [x, z, bw, h, bd] of blocks) {
      g.add(box(bw, h, bd, gm, x, top + h / 2, z, em));
      g.add(box(bw * 0.92, 0.003, bd * 0.9, warm(), x, top + 0.004, z));
      g.add(box(bw * 0.9, 0.002, bd * 0.88, warm(), x, top + h * 0.52, z));
    }
    // one focal product marked in lime
    g.add(box(0.012, 0.012, 0.012, new THREE.MeshStandardMaterial({ color: lime, emissive: lime, emissiveIntensity: 0.6, transparent: true }), 0.05, top + 0.006, -0.06));
    const r = rng(31);
    for (let k = 0; k < 6; k++) g.add(tree(-0.5 + r() * 1.0, k % 2 ? 0.34 : -0.34, top, 1.1 + r() * 0.5, r));
    groups.set('products', g);
    scene.add(track(g));
  }

  // ---------- structural columns between slabs (neutral) ----------
  {
    const cols = new THREE.Group();
    const m = metal();
    for (const [x, z] of [[-0.44, -0.3], [0.44, -0.3], [-0.44, 0.3], [0.44, 0.3]]) {
      const h = LAYER_Y.data - LAYER_Y.products;
      cols.add(box(0.006, h, 0.006, m, x, (LAYER_Y.data + LAYER_Y.products) / 2, z));
    }
    // the one conceptual vertical link through the core, lime only when intelligence is selected
    const linkMat = new THREE.LineBasicMaterial({ color: 0xa8a28f, transparent: true, opacity: 0.6 });
    const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, LAYER_Y.products + top, 0), new THREE.Vector3(0, LAYER_Y.data - top, 0)]), linkMat);
    cols.add(link);
    cols.userData.linkMat = linkMat;
    scene.add(track(cols));
    groups.set('products', groups.get('products')!);
    (scene.userData as { linkMat?: THREE.LineBasicMaterial }).linkMat = linkMat;
  }

  // ---------- living details: data packets on workflow paths, a pulse through the layers ----------
  const packetMat = new THREE.MeshStandardMaterial({ color: lime, emissive: lime, emissiveIntensity: 1.2, transparent: true });
  const packetGeo = new THREE.SphereGeometry(0.0085, 12, 8);
  disposables.push(packetMat, packetGeo);
  const wfGroup = groups.get('workflows')!;
  const packets = Array.from({ length: opts.lowPower ? 5 : 10 }, (_, i) => {
    const m = new THREE.Mesh(packetGeo, packetMat);
    m.userData = { curve: i % flowCurves.length, phase: i / (opts.lowPower ? 5 : 10), speed: 0.12 + (i % 3) * 0.03 };
    wfGroup.add(m);
    return m;
  });
  const pulseMat = new THREE.MeshStandardMaterial({ color: lime, emissive: lime, emissiveIntensity: 1.4, transparent: true });
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 10), pulseMat);
  disposables.push(pulseMat, pulse.geometry);
  scene.add(pulse);
  const coreMat = core.material as THREE.MeshStandardMaterial;

  // ---------- motion state ----------
  const state = { az: AZ0, el: EL0, zoom: 1, ty: 0 };
  const goal = { az: AZ0, el: EL0, zoom: 1, ty: 0 };
  const lift: Record<LayerId, number> = { data: 0, intelligence: 0, workflows: 0, products: 0 };
  let selected: LayerId | null = null;
  let hovered: LayerId | null = null;
  let visible = true;
  let raf = 0;
  let last = 0;
  let lastActivity = performance.now();
  let t0 = performance.now();
  const RM = opts.reducedMotion;
  const INTRO = RM ? 0 : 1900;
  const AMBIENT_FOR = 45000; // ambient motion pauses after 45 s without interaction
  let fitDistance = 5.4;
  const tipAnchor = new THREE.Vector3(-0.28, LAYER_Y.data + top + 0.12, -0.02);
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

  function liftGoal(id: LayerId) {
    if (selected) {
      const si = ORDER.indexOf(selected);
      const i = ORDER.indexOf(id);
      return i === si ? 0.03 : i < si ? 0.055 : -0.055; // exploded view around the selection
    }
    return id === hovered ? 0.03 : 0;
  }

  let sway = 0;
  let calm = false; // pointer or focus inside the atlas: hold still so targets don't drift
  let swayAmp = 1;
  function applyCamera() {
    const dist = fitDistance;
    const az = state.az + sway;
    camera.position.set(
      target.x + dist * Math.cos(state.el) * Math.sin(az),
      state.ty + dist * Math.sin(state.el),
      target.z + dist * Math.cos(state.el) * Math.cos(az),
    );
    camera.zoom = state.zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(target.x, state.ty, target.z);
  }

  const v = new THREE.Vector3();
  function project(p: THREE.Vector3, w: number, h: number) {
    v.copy(p).project(camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  }

  function placeOverlays() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    for (const id of ORDER) {
      const el = handles.labels[id];
      if (!el) continue;
      const [fw, fd] = FOOT[id];
      const y = groups.get(id)!.position.y;
      let best = { x: Infinity, y: 0 };
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const s2 = project(new THREE.Vector3((sx * fw) / 2, y, (sz * fd) / 2), w, h);
          if (s2.x < best.x) best = s2;
        }
      el.style.left = `${Math.max(best.x - 30, 120)}px`;
      el.style.top = `${best.y}px`;
    }
    if (handles.tip) {
      const a = tipAnchor.clone();
      a.y += groups.get('data')!.position.y - LAYER_Y.data;
      const n = project(a, w, h);
      handles.tip.node.style.left = `${n.x}px`;
      handles.tip.node.style.top = `${n.y}px`;
      const box = handles.tip.box;
      const bx = box.offsetLeft;
      const by = box.offsetTop + box.offsetHeight / 2;
      handles.tip.line.style.left = `${n.x}px`;
      handles.tip.line.style.top = `${n.y}px`;
      handles.tip.line.style.width = `${Math.hypot(bx - n.x, by - n.y)}px`;
      handles.tip.line.style.transform = `rotate(${Math.atan2(by - n.y, bx - n.x)}rad)`;
    }
  }

  function setOpacity(g: THREE.Group, factor: number) {
    g.traverse((c) => {
      const mat = (c as THREE.Mesh).material as THREE.Material | undefined;
      if (!mat || Array.isArray(mat)) {
        if (Array.isArray(mat)) mat.forEach((m) => { m.userData.base ??= m.opacity; m.opacity = m.userData.base * factor; });
        return;
      }
      mat.userData.base ??= mat.opacity;
      mat.opacity = mat.userData.base * factor;
    });
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const k = RM ? 1 : 1 - Math.exp(-dt * 9);
    let moving = false;
    for (const key of ['az', 'el', 'zoom', 'ty'] as const) {
      const d = goal[key] - state[key];
      if (Math.abs(d) > 1e-4) moving = true;
      state[key] += d * k;
    }

    // intro: slabs fly in from an exploded stack, staggered top to bottom
    const ti = INTRO ? Math.min(1, (now - t0) / INTRO) : 1;
    const ambient = !RM && now - lastActivity < AMBIENT_FOR;
    const time = (now - t0) / 1000;
    ORDER.forEach((id, i) => {
      const g = groups.get(id)!;
      const local = INTRO ? Math.min(1, Math.max(0, (ti * INTRO - i * 180) / (INTRO - 3 * 180))) : 1;
      const e = easeBack(local);
      const spread = (1 - e) * (1.5 - i) * 0.55;
      const lg = liftGoal(id);
      const dl = lg - lift[id];
      if (Math.abs(dl) > 1e-4) moving = true;
      lift[id] += dl * k;
      const breathe = ambient && !selected ? Math.sin(time * 0.9 + i * 0.8) * 0.006 * swayAmp : 0;
      g.position.y = LAYER_Y[id] + spread + lift[id] + breathe;
      g.rotation.y = (1 - e) * (i % 2 ? -0.6 : 0.6);
      const sel = selected && selected !== id ? 0.32 : 1;
      setOpacity(g, sel * Math.min(1, ease(local) * 1.2));
    });
    if (ti < 1) moving = true;

    // ambient life
    swayAmp += ((calm || drag || selected ? 0 : 1) - swayAmp) * Math.min(1, dt * 3);
    sway = ambient ? Math.sin(time * 0.22) * THREE.MathUtils.degToRad(3.5) * swayAmp : sway * 0.9;
    if (Math.abs(swayAmp - (calm || drag || selected ? 0 : 1)) > 0.01) moving = true;
    coreMat.emissiveIntensity = 0.75 + (ambient ? Math.sin(time * 2.2) * 0.35 : 0) + (selected === 'intelligence' ? 0.4 : 0);
    core.rotation.y += ambient ? dt * 0.7 : 0;
    core.rotation.x += ambient ? dt * 0.35 : 0;
    const showFlow = ti >= 1 && (!selected || selected === 'workflows');
    for (const p of packets) {
      p.visible = showFlow && !RM;
      if (!p.visible) continue;
      const d = p.userData as { curve: number; phase: number; speed: number };
      if (ambient) d.phase = (d.phase + dt * d.speed) % 1;
      const pt = flowCurves[d.curve].getPoint(d.phase);
      p.position.set(pt.x, pt.y + 0.02, pt.z);
    }
    // a pulse falls from data, through the core, to products every few seconds
    const cyc = (time % 3.2) / 3.2;
    pulse.visible = !RM && ti >= 1 && ambient && (!selected || selected === 'intelligence');
    const yTop = groups.get('data')!.position.y - top;
    const yBot = groups.get('products')!.position.y + top;
    pulse.position.set(0, yTop + (yBot - yTop) * ease(cyc), 0);
    pulseMat.opacity = Math.sin(cyc * Math.PI);

    const lm = (scene.userData as { linkMat: THREE.LineBasicMaterial }).linkMat;
    lm.color.set(selected ? lime : 0xa8a28f);

    applyCamera();
    if (visible) {
      renderer.render(scene, camera);
      placeOverlays();
    }
    if (visible && (moving || ambient || drag)) raf = requestAnimationFrame(frame);
  }
  function wake() {
    lastActivity = performance.now();
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  const clampAz = (a: number) => THREE.MathUtils.clamp(a, AZ0 - AZ_RANGE, AZ0 + AZ_RANGE);

  // ---------- pointer interaction ----------
  let drag: { x: number; y: number; az: number; el: number; moved: boolean; id: number } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e: PointerEvent): LayerId | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return (hit?.object.userData.layer as LayerId | undefined) ?? null;
  }

  function onDown(e: PointerEvent) {
    drag = { x: e.clientX, y: e.clientY, az: state.az, el: state.el, moved: false, id: e.pointerId };
    wake();
  }
  function onMove(e: PointerEvent) {
    if (!drag) {
      if (e.pointerType === 'mouse') {
        const h = pick(e);
        canvas.style.cursor = h ? 'pointer' : 'grab';
        if (h !== hovered) {
          hovered = h;
          for (const id of ORDER) handles.labels[id]?.classList.toggle('is-hover', id === h);
        }
      }
      wake();
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
        drag = null;
        return;
      }
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      canvas.setPointerCapture(e.pointerId);
    }
    state.az = goal.az = clampAz(drag.az - dx * 0.006);
    state.el = goal.el = THREE.MathUtils.clamp(drag.el + dy * 0.004, EL_MIN, EL_MAX);
    wake();
  }
  function onUp(e: PointerEvent) {
    if (!drag) return;
    const wasDrag = drag.moved;
    drag = null;
    if (wasDrag) return;
    const id = pick(e);
    opts.onSelect(id && id === selected ? null : id);
  }
  function onLeave() {
    if (hovered) {
      hovered = null;
      for (const id of ORDER) handles.labels[id]?.classList.remove('is-hover');
      wake();
    }
  }
  const enter = () => { calm = true; wake(); };
  const leave = () => { calm = false; wake(); };
  container.addEventListener('pointerenter', enter);
  container.addEventListener('pointerleave', leave);
  container.addEventListener('focusin', enter);
  container.addEventListener('focusout', leave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', () => (drag = null));

  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const r = 0.98;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    fitDistance = Math.max(r / Math.sin(vFov / 2), (r * 1.18) / Math.sin(hFov / 2));
    applyCamera();
    renderer.render(scene, camera);
    placeOverlays();
    wake();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  t0 = performance.now(); // start the intro after shaders compile on the first render

  return {
    select(id) {
      selected = id;
      goal.ty = id ? LAYER_Y[id] * 0.55 : 0;
      goal.zoom = id ? Math.max(goal.zoom, 1.12) : goal.zoom;
      wake();
    },
    hover(id) {
      hovered = id;
      wake();
    },
    rotate(deg) {
      goal.az = clampAz(goal.az + THREE.MathUtils.degToRad(deg));
      wake();
    },
    zoom(f) {
      goal.zoom = THREE.MathUtils.clamp(goal.zoom * f, ZOOM_MIN, ZOOM_MAX);
      wake();
    },
    reset() {
      goal.az = AZ0;
      goal.el = EL0;
      goal.zoom = 1;
      goal.ty = selected ? LAYER_Y[selected] * 0.55 : 0;
      wake();
    },
    resize,
    setVisible(vis) {
      visible = vis;
      if (vis) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      ro.disconnect();
      container.removeEventListener('pointerenter', enter);
      container.removeEventListener('pointerleave', leave);
      container.removeEventListener('focusin', enter);
      container.removeEventListener('focusout', leave);
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', onLost);
      disposables.forEach((d) => d.dispose());
      envTex?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
