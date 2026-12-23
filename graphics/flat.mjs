// Se ejecuta en Chromium: ilustración 2D plana, con el lenguaje de los diagramas. Lienzo de 1200x675.
const W = 1200, H = 675, OUT = 1600;
const C = { bg: '#0e1116', zone: '#131920', surface: '#161b22', border: '#3d4651', off: '#6b7480', dim: '#8b949e', text: '#e6edf3', accent: '#2dd4a7', accentBg: '#10302b', accent2: '#8ea2ff' };
const FONTS = [['Jost', 400, 'jost/files/jost-latin-400-normal.woff'], ['Jost', 600, 'jost/files/jost-latin-600-normal.woff'], ['DM Mono', 400, 'dm-mono/files/dm-mono-latin-400-normal.woff']];

const back = [], front = []; // las líneas van detrás de los objetos
const boxes = [], areas = [], problems = [], icons = new Map();
const ctx = document.createElement('canvas').getContext('2d');
let ids = 0;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const occupy = (name, x, y, w, h) => boxes.push({ name, x, y, w, h });

function text(value, x, y, { size = 26, color = C.text, mono = false, weight = mono ? 400 : 600, anchor = 'start' } = {}) {
  const family = mono ? 'DM Mono' : 'Jost';
  ctx.font = `${weight} ${size}px "${family}"`;
  const w = ctx.measureText(value).width;
  occupy(`texto "${value}"`, x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0), y - size * 0.75, w, size * 0.95);
  if (size < 20) problems.push(`texto "${value}": usa size 20 o más`);
  front.push(`<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(value)}</text>`);
}
const title = (value) => text(value, 56, 104, { size: 54 });
const label = (value, x, y, { on = false, anchor } = {}) => text(value.toUpperCase(), x, y, { size: 22, mono: true, color: on ? C.accent : C.dim, anchor });

// Icono de tabler.io/icons, centrado en x, y
function icon(name, x, y, { size = 70, color = C.text } = {}) {
  icons.set(name, null);
  occupy(`icono ${name}`, x - size / 2, y - size / 2, size, size);
  front.push(() => `<g transform="translate(${x - size / 2},${y - size / 2}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${(3.2 * 24) / size}" stroke-linecap="round" stroke-linejoin="round">${icons.get(name)}</g>`);
}

// Icono con nombre debajo; on: false lo muestra apagado y tachado. y es el centro del icono.
function device(name, x, y, { label: value, on = true, size = 70 } = {}) {
  if (size < 56) problems.push(`icono ${name}: usa size 56 o más`);
  icon(name, x, y, { size, color: on ? C.text : '#4a525d' });
  if (value) text(value, x, y + size / 2 + 26, { size: 23, color: on ? C.text : C.off, anchor: 'middle' });
  if (!on) {
    const r = size / 2;
    const d = `M${x - r} ${y + r - 4}L${x + r} ${y - r + 4}`;
    front.push(`<path d="${d}" stroke="${C.zone}" stroke-width="10"/><path d="${d}" stroke="${C.off}" stroke-width="3.5" stroke-linecap="round"/>`);
  }
}

// Icono protagonista en un círculo con acento
function badge(name, x, y, { r = 43 } = {}) {
  front.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${C.accentBg}" stroke="${C.accent}" stroke-width="3.5"/>`);
  icon(name, x, y, { size: r * 1.3, color: C.accent });
}

// Caja con icono, nombre y detalle
function card(x, y, w, h, { icon: name, title: value, sub, on = false }) {
  areas.push({ x, y, w, h });
  front.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${on ? C.accentBg : C.surface}" stroke="${on ? C.accent : C.border}" stroke-width="2.5"/>`);
  const first = boxes.length;
  const tx = name ? x + 96 : x + 28;
  if (name) icon(name, x + 52, y + h / 2, { size: 46, color: on ? C.accent : C.dim });
  text(value, tx, y + h / 2 + (sub ? -4 : 10), { size: 28, color: on ? C.accent : C.text });
  if (sub) text(sub, tx, y + h / 2 + 28, { size: 21, mono: true, color: C.dim });
  for (const b of boxes.slice(first)) if (b.x + b.w > x + w - 12 || b.y < y || b.y + b.h > y + h) problems.push(`${b.name}: no cabe en su tarjeta; agrándala o acorta el texto`);
}

function zone(x, y, w, h, { label: value } = {}) {
  areas.push({ x, y, w, h });
  back.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${C.zone}" stroke="${C.border}" stroke-width="2.5" stroke-dasharray="8 7"/>`);
  if (value) label(value, x + 24, y + 38);
}

// Flecha con codos redondeados: horizontal, vertical y horizontal
function arrow(x1, y1, x2, y2, { color = C.dim, dashed = false, bend = (x1 + x2) / 2 } = {}) {
  let d = `M${x1} ${y1}L${x2} ${y2}`;
  if (x1 !== x2 && y1 !== y2) {
    const v = Math.sign(y2 - y1), h1 = Math.sign(bend - x1), h2 = Math.sign(x2 - bend);
    const r = Math.min(14, Math.abs(y2 - y1) / 2, Math.abs(bend - x1), Math.abs(x2 - bend));
    d = `M${x1} ${y1}H${bend - r * h1}Q${bend} ${y1} ${bend} ${y1 + r * v}V${y2 - r * v}Q${bend} ${y2} ${bend + r * h2} ${y2}H${x2}`;
  }
  const id = `a${ids++}`;
  back.push(`<marker id="${id}" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><path d="M0 0L8 3L0 6z" fill="${color}"/></marker><path d="${d}" fill="none" stroke="${color}" stroke-width="3" ${dashed ? 'stroke-dasharray="9 8"' : ''} marker-end="url(#${id})"/>`);
}

// Plano de casa con puertas. waves: { x, y, r } dibuja la señal recortada a la casa.
// Devuelve room(col, fila) → { x, y, w, h }, con x e y del centro.
function house(x, y, w, h, { cols = 2, rows = 2, waves } = {}) {
  const id = `h${ids++}`;
  areas.push({ x, y, w, h });
  back.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${C.zone}"/>`);
  if (waves) {
    const { x: cx, y: cy, r, color = C.accent } = waves;
    const rings = [1, 2, 3, 4, 5].map((n) => `<circle cx="${cx}" cy="${cy}" r="${(r * n) / 5.6}" fill="none" stroke="${color}" stroke-width="2.6" stroke-opacity="${0.75 - 0.12 * n}"/>`).join('');
    back.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></clipPath><radialGradient id="g${id}"><stop offset="0" stop-color="${color}" stop-opacity=".42"/><stop offset=".65" stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><g clip-path="url(#${id})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g${id})"/>${rings}</g>`);
  }
  const cw = w / cols, rh = h / rows, door = 0.3;
  let d = '';
  for (let c = 1; c < cols; c++) for (let r = 0; r < rows; r++) d += `M${x + c * cw} ${y + r * rh}v${(rh * (1 - door)) / 2}m0 ${rh * door}V${y + (r + 1) * rh}`;
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) d += `M${x + c * cw} ${y + r * rh}h${(cw * (1 - door)) / 2}m${cw * door} 0H${x + (c + 1) * cw}`;
  back.push(`<g fill="none" stroke="${C.dim}" stroke-width="6.5" stroke-linecap="round"><path d="${d}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></g>`);
  return (c, r) => ({ x: x + (c + 0.5) * cw, y: y + (r + 0.5) * rh, w: cw, h: rh });
}

function inspect() {
  const all = [...boxes, ...areas];
  const width = Math.max(...all.map((b) => b.x + b.w)) - Math.min(...all.map((b) => b.x));
  const bottom = Math.max(...all.map((b) => b.y + b.h));
  if (width < 900) problems.push(`la composición ocupa ${Math.round(width)} px de ancho: repártela entre x 56 y 1144`);
  if (bottom < 560) problems.push(`la composición termina en y ${Math.round(bottom)}: agranda los elementos hasta llenar entre y 160 y 610`);
  boxes.forEach((a, i) => {
    if (a.x < 40 || a.y < 36 || a.x + a.w > W - 40 || a.y + a.h > H - 36) problems.push(`${a.name}: se sale del margen de 40 px`);
    for (const b of boxes.slice(i + 1)) {
      const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (dx > 2 && dy > 2) problems.push(`${a.name} se encima con ${b.name}: sepáralos ${Math.ceil(dx) + 8} px en x o ${Math.ceil(dy) + 8} px en y`);
    }
  });
}

const dataUrl = async (url) => {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  return `data:font/woff;base64,${btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))}`;
};

export async function render({ altText, build }) {
  if (!altText) throw new Error('falta altText');
  const css = (await Promise.all(FONTS.map(async ([name, weight, file]) => {
    const url = await dataUrl(`/node_modules/@fontsource/${file}`);
    document.fonts.add(await new FontFace(name, `url(${url})`, { weight }).load());
    return `@font-face{font-family:"${name}";font-weight:${weight};src:url(${url})}`;
  }))).join('');

  await build({ C, title, text, label, icon, device, badge, card, zone, arrow, house });
  await Promise.all([...icons.keys()].map(async (name) => {
    const r = await fetch(`/node_modules/@tabler/icons/icons/outline/${name}.svg`);
    if (!r.ok) problems.push(`icono ${name}: no existe en Tabler`);
    else icons.set(name, new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement.innerHTML);
  }));
  inspect();
  if (problems.length) throw new Error(`corrige la escena:\n- ${problems.join('\n- ')}`);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OUT}" height="${(OUT * H) / W}" viewBox="0 0 ${W} ${H}"><style>${css}</style><rect width="${W}" height="${H}" fill="${C.bg}"/>${[...back, ...front].map((e) => (typeof e === 'function' ? e() : e)).join('')}</svg>`;
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: OUT, height: (OUT * H) / W });
  canvas.getContext('2d').drawImage(img, 0, 0);
  return new Promise((ok) => canvas.toBlob(ok, 'image/png'));
}
