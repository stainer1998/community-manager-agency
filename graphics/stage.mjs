// Se ejecuta en Chromium: cámara, luz y piezas que usan las escenas.
import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1600, H = 900;
export const C = { bg: '#0e1116', wall: '#2b3440', light: '#e6edf3', accent: '#2dd4a7', accent2: '#8ea2ff' };

const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);

// Todo lo colocado. kind: 'piece' se controla; 'solid' (muros, muebles) solo sirve de apoyo u obstáculo.
const items = [];
const problems = [];

function add(obj, name, kind, [x, y, z], ry) {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  obj.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(obj);
  obj.updateMatrixWorld(true);
  const n = items.filter((i) => i.type === name).length + 1;
  items.push({ obj, type: name, name: `${name} ${n}`, kind });
  return obj;
}

// Caja del objeto sin girar, relativa a su posición
function localBox(obj) {
  const { x, y, z } = obj.position, ry = obj.rotation.y;
  obj.position.set(0, 0, 0);
  obj.rotation.y = 0;
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj, true);
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  obj.updateMatrixWorld(true);
  return b;
}
const corners = (b) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));

// Posa la pieza sobre lo que haya debajo. pos: [x, z], o [x, y, z] con y aproximada para elegir entre repisas.
function rest(obj, type, pos, ry) {
  const [x, z] = [pos[0], pos.at(-1)];
  const from = pos.length === 3 ? pos[1] + 0.12 : 10;
  const b = localBox(obj);
  const up = new THREE.Vector3(0, 1, 0), down = new THREE.Vector3(0, -1, 0);
  const inset = 0.9;
  const feet = [[0, 0], [b.min.x, b.min.z], [b.max.x, b.min.z], [b.min.x, b.max.z], [b.max.x, b.max.z]].map(([fx, fz]) => {
    const o = new THREE.Vector3(fx * inset, 0, fz * inset).applyAxisAngle(up, ry).add(new THREE.Vector3(x, from, z));
    const hit = new THREE.Raycaster(o, down).intersectObjects(items.map((i) => i.obj), true)[0];
    return hit ? hit.point.y : -Infinity;
  });
  const y = Math.max(...feet);
  add(obj, type, 'piece', [x, y === -Infinity ? 0 : y - b.min.y, z], ry);
  const { name } = items.at(-1);
  if (y === -Infinity) problems.push(`${name}: no tiene nada debajo; pon antes un piso, mesa o repisa`);
  else if (Math.min(...feet) < y - 0.02) problems.push(`${name}: sobresale de su apoyo o pisa un borde; muévelo hacia el centro de la superficie`);
  return obj;
}
const mat = (color, props) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...props });
const emissive = (color, intensity = 3) => mat('#000000', { emissive: color, emissiveIntensity: intensity });

// Pantalla encendida: barra superior y líneas que simulan una terminal, sin texto legible
function display(color) {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 320 });
  const g = c.getContext('2d');
  const bar = (x, y, w, h, alpha, fill = color) => { g.globalAlpha = alpha; g.fillStyle = fill; g.fillRect(x, y, w, h); };
  bar(0, 0, 512, 320, 1, C.bg);
  bar(0, 0, 512, 320, 0.22);
  bar(0, 0, 512, 40, 0.55);
  for (let i = 0; i < 3; i++) bar(18 + i * 28, 13, 14, 14, 1, C.bg);
  [[0, 210], [1, 300], [1, 170], [0, 260], [1, 340], [1, 230], [0, 120]].forEach(([indent, w], i) => {
    bar(32 + indent * 40, 66 + i * 34, 16, 14, 1);
    bar(60 + indent * 40, 66 + i * 34, w, 14, 0.8, C.light);
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return mat('#000000', { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.95 });
}

// Muros y muebles: pos exacta [x, y, z] del centro de la base, en metros. see: debe quedar a la vista.
function box([w, h, d], pos, material, { ry = 0, radius = 0.004, see = false } = {}) {
  const geo = new RoundedBoxGeometry(w, h, d, 4, radius).translate(0, h / 2, 0);
  const mesh = add(new THREE.Mesh(geo, material), 'box', 'solid', pos, ry);
  items.at(-1).see = see;
  return mesh;
}

// Señal: anillos sobre lo que haya bajo [x, z]. area: [xMin, xMax, zMin, zMax] los recorta al piso.
function waves([x, z], { r = 0.9, rings = 4, color = C.accent, area } = {}) {
  const ground = items.filter((i) => i.kind === 'solid').map((i) => i.obj);
  const top = (px, pz) => new THREE.Raycaster(new THREE.Vector3(px, 10, pz), new THREE.Vector3(0, -1, 0)).intersectObjects(ground, true)[0]?.point.y;
  const [x0, x1, z0, z1] = area ?? [-Infinity, Infinity, -Infinity, Infinity];
  const material = emissive(color, 1);
  material.side = THREE.DoubleSide;
  for (let n = 1; n <= rings; n++) {
    const radius = (r * n) / rings, width = 0.028 - (0.018 * (n - 1)) / rings;
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const px = x + Math.cos(a) * radius, pz = z + Math.sin(a) * radius;
      const y = top(px, pz);
      // solo sobre el piso: no sube a muros ni muebles
      if (px < x0 || px > x1 || pz < z0 || pz > z1 || y === undefined || y > 0.03) continue;
      const arc = new THREE.RingGeometry(radius - width / 2, radius + width / 2, 2, 1, -a - Math.PI / 90, Math.PI / 45).rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(arc, material);
      mesh.position.set(x, y + 0.002, z);
      scene.add(mesh);
    }
  }
}

// Une dos piezas por detrás, apoyado en la superficie de cada una
function cable(a, b, { color = '#14181f', r = 0.005 } = {}) {
  const path = (o) => {
    const { min } = localBox(o);
    const at = (y, z) => new THREE.Vector3(0, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), o.rotation.y).add(o.position);
    return [at(min.y + 0.03, min.z + 0.01), at(min.y + r, min.z - 0.03)];
  };
  const curve = new THREE.CatmullRomCurve3([...path(a), ...path(b).reverse()], false, 'centripetal');
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, r, 12), mat(color));
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
}

const part = (parent, w, h, d, x, y, z, m, radius = 0.001) => {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, radius), m);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};
const place = (g, type, pos, ry, scale) => {
  g.scale.setScalar(scale);
  return rest(g, type, pos, ry);
};
const black = () => mat('#07090c');

// Disco externo de escritorio, de pie. on: encendido con el acento; si no, apagado.
function disk(pos, { on = false, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  const shell = mat(on ? '#9aa5b3' : '#4a525d', { roughness: 0.35, metalness: 0.2 });
  part(g, 0.075, 0.2, 0.15, 0, 0.108, 0, shell, 0.014);
  part(g, 0.062, 0.182, 0.004, 0, 0.108, 0.075, mat('#0b0e13', { roughness: 0.25 }), 0.002);
  part(g, 0.09, 0.01, 0.16, 0, 0.005, 0, mat('#0b0e13'), 0.004);
  for (let i = 0; i < 6; i++) part(g, 0.04, 0.004, 0.003, 0, 0.12 + i * 0.012, 0.078, mat('#2a313b'), 0.001);
  part(g, 0.04, 0.007, 0.004, 0, 0.05, 0.078, on ? emissive(C.accent, 2.2) : mat('#2a313b'), 0.0015);
  return place(g, 'disk', pos, ry, scale);
}

// Notebook abierto. screen: color de la pantalla encendida; sin él, apagado.
function laptop(pos, { screen, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  const metal = mat('#8b95a3', { roughness: 0.4, metalness: 0.6 });
  part(g, 0.36, 0.016, 0.245, 0, 0.008, 0, metal, 0.007);
  const key = mat('#14181f', { roughness: 0.7 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) part(g, 0.0205, 0.004, 0.0185, (c - 6) * 0.0245, 0.017, -0.085 + r * 0.0225, key);
  part(g, 0.11, 0.001, 0.06, 0, 0.0163, 0.078, mat('#6f7987', { roughness: 0.3, metalness: 0.5 }), 0.0005);
  const lid = new THREE.Group();
  lid.position.set(0, 0.014, -0.12);
  lid.rotation.x = -0.3;
  part(lid, 0.36, 0.235, 0.008, 0, 0.1175, 0, metal, 0.004);
  part(lid, 0.348, 0.222, 0.002, 0, 0.118, 0.004, black());
  if (screen) part(lid, 0.334, 0.206, 0.001, 0, 0.118, 0.0055, display(screen), 0.0004);
  g.add(lid);
  return place(g, 'laptop', pos, ry, scale);
}

// Router con cuatro antenas. on: luces encendidas.
function router(pos, { on = false, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  const shell = mat('#2a313b', { roughness: 0.4 });
  part(g, 0.26, 0.034, 0.16, 0, 0.021, 0, shell, 0.012);
  part(g, 0.2, 0.002, 0.1, 0, 0.0385, -0.01, mat('#14181f', { roughness: 0.25 }));
  for (const x of [-0.11, -0.045, 0.045, 0.11]) {
    const a = part(g, 0.016, 0.17, 0.009, x * 1.12, 0.115, -0.085, shell, 0.004);
    a.rotation.z = -x * 1.6;
  }
  for (let i = 0; i < 5; i++) part(g, 0.012, 0.005, 0.003, -0.05 + i * 0.025, 0.022, 0.08, on ? emissive(C.accent, 2.2) : mat('#4a525d'));
  return place(g, 'router', pos, ry, scale);
}

// Celular apoyado en un soporte
function phone(pos, { screen, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  part(g, 0.06, 0.01, 0.07, 0, 0.005, 0, mat('#4a525d'), 0.004);
  const body = new THREE.Group();
  body.position.set(0, 0.01, 0.015);
  body.rotation.x = -0.25;
  part(body, 0.076, 0.16, 0.009, 0, 0.08, 0, mat('#8b95a3', { roughness: 0.35, metalness: 0.5 }), 0.004);
  part(body, 0.071, 0.154, 0.002, 0, 0.08, 0.0045, black());
  if (screen) part(body, 0.067, 0.148, 0.001, 0, 0.08, 0.006, display(screen), 0.0004);
  g.add(body);
  return place(g, 'phone', pos, ry, scale);
}

// Monitor de escritorio
function monitor(pos, { screen, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  const metal = mat('#8b95a3', { roughness: 0.4, metalness: 0.5 });
  part(g, 0.24, 0.012, 0.17, 0, 0.006, 0, metal, 0.005);
  part(g, 0.045, 0.2, 0.02, 0, 0.1, -0.03, metal, 0.005);
  part(g, 0.62, 0.365, 0.022, 0, 0.29, 0, mat('#14181f'), 0.008);
  part(g, 0.602, 0.347, 0.002, 0, 0.29, 0.011, black());
  if (screen) part(g, 0.59, 0.335, 0.001, 0, 0.29, 0.0125, display(screen), 0.0004);
  return place(g, 'monitor', pos, ry, scale);
}

// Servidor doméstico de cuatro bahías. on: cuántas luces de disco están encendidas (0 a 4).
function server(pos, { on = 0, ry = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  part(g, 0.25, 0.27, 0.26, 0, 0.143, 0, mat('#38414d', { roughness: 0.4, metalness: 0.2 }), 0.01);
  part(g, 0.225, 0.245, 0.004, 0, 0.143, 0.13, mat('#0b0e13'));
  for (let i = 0; i < 4; i++) {
    const y = 0.23 - i * 0.058;
    part(g, 0.205, 0.048, 0.008, 0, y, 0.133, mat('#4a525d', { roughness: 0.45 }), 0.003);
    part(g, 0.1, 0.007, 0.004, -0.03, y, 0.138, mat('#14181f'));
    part(g, 0.018, 0.009, 0.003, 0.075, y, 0.138, i < on ? emissive(C.accent, 2.2) : mat('#14181f'));
  }
  return place(g, 'server', pos, ry, scale);
}

// Estilo isométrico: colores planos en tres tonos, sin texturas ni reflejos.
function flatten() {
  const steps = new THREE.DataTexture(new Uint8Array([95, 175, 255]), 3, 1, THREE.RedFormat);
  steps.needsUpdate = true;
  const flat = (m) => {
    if (m.emissiveMap) return new THREE.MeshBasicMaterial({ map: m.emissiveMap });
    if (m.emissive?.getHex()) return new THREE.MeshBasicMaterial({ color: m.emissive });
    return new THREE.MeshToonMaterial({ color: m.color, gradientMap: steps });
  };
  scene.traverse((o) => {
    if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(flat) : flat(o.material);
  });
  scene.add(new THREE.HemisphereLight('#ffffff', '#8ea2ff', 1.3));
  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(-2, 5, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  sun.shadow.normalBias = 0.01;
  scene.add(sun);
}

// Encuadres: desde dónde se mira. Siempre sin perspectiva, como la isométrica.
const VIEWS = {
  iso: [1, 0.82, 1],
  'iso-izq': [-1, 0.82, 1],
  'tres-cuartos': [0.4, 0.45, 1],
  frontal: [0, 0.22, 1],
  picado: [0.3, 1.4, 1],
  cenital: [0, 1, 0.001],
};

// Cámara que encuadra sola. focus: piezas del plano detalle; fill: parte del cuadro que ocupan.
function frame({ view = 'iso', fill }, focus) {
  if (!VIEWS[view]) throw new Error(`camera.view debe ser: ${Object.keys(VIEWS).join(', ')}`);
  const pts = items.filter((i) => !focus.length || focus.includes(i.obj))
    .flatMap(({ obj }) => corners(localBox(obj)).map((v) => v.applyAxisAngle(new THREE.Vector3(0, 1, 0), obj.rotation.y).add(obj.position)));
  if (!pts.length) throw new Error('la escena no tiene piezas');
  fill ??= focus.length ? 0.6 : 0.9;
  const dir = new THREE.Vector3(...VIEWS[view]).normalize();
  const target = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3());
  const cam = new THREE.OrthographicCamera(-W / H, W / H, 1, -1, 0.05, 50);
  for (let i = 0; i < 3; i++) {
    cam.position.copy(target).addScaledVector(dir, 15);
    cam.lookAt(target);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const b = new THREE.Box3().setFromPoints(pts.map((v) => v.clone().project(cam)));
    const c = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3());
    target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), (c.x * (W / H)) / cam.zoom);
    target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), c.y / cam.zoom);
    cam.zoom /= Math.max(size.x, size.y) / 2 / fill;
  }
  return cam;
}

// Choques y piezas tapadas, antes del render final
function inspect(renderer, cam, focus) {
  // ponytail: cajas orientadas, no mallas; algo metido bajo una mesa cuenta como choque
  const slack = 0.004;
  const obb = ({ obj }) => {
    const o = new OBB().fromBox3(localBox(obj));
    o.halfSize.subScalar(slack).max(new THREE.Vector3(1e-4, 1e-4, 1e-4));
    return o.applyMatrix4(new THREE.Matrix4().makeRotationY(obj.rotation.y).setPosition(obj.position));
  };
  const boxes = items.map(obb);
  items.forEach((a, i) => items.slice(i + 1).forEach((b, k) => {
    const j = i + 1 + k;
    if ((a.kind === 'solid' && b.kind === 'solid') || !boxes[i].intersectsOBB(boxes[j])) return;
    const A = new THREE.Box3().setFromObject(a.obj), B = new THREE.Box3().setFromObject(b.obj);
    const cm = (axis) => Math.ceil((Math.min(A.max[axis], B.max[axis]) - Math.max(A.min[axis], B.min[axis])) * 100) + 1;
    problems.push(`${a.name} choca con ${b.name}: sepáralos ${cm('x')} cm en x o ${cm('z')} cm en z`);
  }));

  // Cada pieza se pinta de blanco: sola, y con el resto en negro. La diferencia es lo que está tapado.
  const w = 480, h = 270, rt = new THREE.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4);
  const white = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }), dark = new THREE.MeshBasicMaterial({ color: '#000', side: THREE.DoubleSide });
  const { background } = scene;
  const saved = new Map();
  scene.background = null;
  scene.traverse((o) => { if (o.isMesh) saved.set(o, o.material); });
  const count = () => {
    renderer.setRenderTarget(rt);
    renderer.setClearColor('#000');
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
    let n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] > 127) n++;
    return n;
  };
  renderer.shadowMap.enabled = false;
  for (const it of items.filter((i) => (focus.length ? focus.includes(i.obj) : i.kind === 'piece' || i.see))) {
    saved.forEach((_, o) => { o.material = dark; });
    it.obj.traverse((o) => { if (o.isMesh) o.material = white; });
    const seen = count();
    items.forEach((i) => { i.obj.visible = i === it; });
    const alone = count();
    items.forEach((i) => { i.obj.visible = true; });
    const hidden = Math.round((1 - seen / Math.max(1, alone)) * 100);
    if (hidden > 40) problems.push(`${it.name}: está tapado en un ${hidden} %; muévelo, baja lo que tiene delante o cambia camera.view`);
    if (alone < w * h * 0.004) problems.push(`${it.name}: se ve muy pequeño; acerca las piezas entre sí o usa scale`);
  }
  saved.forEach((m, o) => { o.material = m; });
  renderer.shadowMap.enabled = true;
  renderer.setRenderTarget(null);
  scene.background = background;
}

export async function render({ altText, style, camera = {}, build }) {
  if (!altText) throw new Error('falta altText');
  if (style !== 'iso') throw new Error("style debe ser 'plano' o 'iso'");
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const focused = []; // plano detalle
  const focus = (...pieces) => focused.push(...pieces);
  await build({ C, mat, emissive, box, cable, disk, laptop, router, phone, monitor, server, waves, focus });

  const cam = frame(camera, focused);
  inspect(renderer, cam, focused);
  if (problems.length) throw new Error(`corrige la escena:\n- ${problems.join('\n- ')}`);

  flatten();
  renderer.render(scene, cam);
  return new Promise((ok, fail) => renderer.domElement.toBlob((b) => (b ? ok(b) : fail(new Error('PNG vacío'))), 'image/png'));
}
