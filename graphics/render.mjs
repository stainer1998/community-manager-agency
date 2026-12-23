// Tarjetas. Uso: node render.mjs specs/<nombre>.json  →  out/<nombre>.png
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const DIR = import.meta.dirname;
const W = 1200, H = 675, PAD = 64; // 16:9, se exporta a 1600x900

// Paleta oscura de toolbit/app/globals.css
const C = {
  bg: '#0e1116', surface: '#161b22', border: '#2d333b',
  text: '#e6edf3', dim: '#8b949e', accent: '#2dd4a7',
};

const font = (name, file, weight) => ({
  name, weight, style: 'normal',
  data: readFileSync(join(DIR, 'node_modules/@fontsource', file)),
});
const fonts = [
  font('Jost', 'jost/files/jost-latin-400-normal.woff', 400),
  font('Jost', 'jost/files/jost-latin-600-normal.woff', 600),
  font('DM Mono', 'dm-mono/files/dm-mono-latin-400-normal.woff', 400),
];

const h = (type, props, ...children) => ({ type, props: { ...props, children: children.flat() } });
const box = (style, ...children) => h('div', { style: { display: 'flex', boxSizing: 'border-box', ...style } }, ...children);
const mono = { fontFamily: 'DM Mono', whiteSpace: 'pre' };

function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function checkText(value, max, field) {
  check(typeof value === 'string' && value.length > 0, `${field}: falta el texto`);
  check(value.length <= max, `${field}: ${value.length} caracteres, máximo ${max}`);
}
function checkList(value, min, max, field) {
  check(Array.isArray(value) && value.length >= min && value.length <= max, `${field}: debe tener entre ${min} y ${max} elementos`);
}

const page = (title, body) =>
  box({ width: W, height: H, padding: PAD, flexDirection: 'column', background: C.bg, color: C.text, fontFamily: 'Jost' },
    box({ fontSize: 52, fontWeight: 600, lineHeight: 1.1 }, title),
    body);

function terminal({ title, shell = 'bash', lines }) {
  checkList(lines, 1, 6, 'lines');
  lines.forEach((l, i) => checkText(l, 58, `lines[${i}]`));
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(42, Math.floor(980 / (longest * 0.6)));

  const line = (l) => {
    if (l.startsWith('#')) return box({ ...mono, color: C.dim }, l);
    const [cmd, ...rest] = l.split(' ');
    return box(mono, h('span', { style: { color: C.accent } }, cmd), h('span', {}, rest.length ? ` ${rest.join(' ')}` : ''));
  };

  return page(title,
    box({ flexDirection: 'column', flexGrow: 1, marginTop: 36, background: C.surface, border: `2px solid ${C.border}`, borderRadius: 16 },
      box({ ...mono, padding: '14px 32px', fontSize: 26, color: C.dim, borderBottom: `2px solid ${C.border}` }, shell),
      box({ flexDirection: 'column', flexGrow: 1, justifyContent: 'center', gap: 18, padding: '0 44px', fontSize: size }, lines.map(line))));
}

function compare({ title, columns }) {
  checkList(columns, 2, 3, 'columns');
  const two = columns.length === 2; // con 2 columnas la letra es más grande
  columns.forEach((c, i) => {
    checkText(c.label, 16, `columns[${i}].label`);
    checkList(c.items, 1, two ? 3 : 2, `columns[${i}].items`);
    c.items.forEach((t, j) => checkText(t, two ? 28 : 32, `columns[${i}].items[${j}]`));
  });
  return page(title,
    box({ flexGrow: 1, gap: 28, marginTop: 36 }, columns.map((c) =>
      box({ flexDirection: 'column', flex: 1, gap: two ? 32 : 24, padding: two ? 40 : 32, background: C.surface, border: `2px solid ${C.border}`, borderRadius: 16 },
        box({ fontSize: two ? 54 : 42, fontWeight: 600, lineHeight: 1.1, color: c.highlight ? C.accent : C.text }, c.label),
        c.items.map((t) => box({ fontSize: two ? 34 : 32, lineHeight: 1.25 }, t))))));
}

// Una cadena vertical (chain) cuyo último nodo se reparte en children.
function diagram({ title, chain, children }) {
  checkList(chain, 1, 2, 'chain');
  checkList(children, 1, 4, 'children');
  [...chain, ...children].forEach((n) => {
    checkText(n.label, 12, 'label');
    if (n.sub) checkText(n.sub, 14, 'sub');
  });

  const areaW = W - PAD * 2, areaH = H - PAD * 2 - 58 - 28;
  const nodeW = 250, nodeH = 112;
  const rows = chain.length + 1;
  const rowY = (r) => (r * (areaH - nodeH)) / (rows - 1);
  const nodes = [
    ...chain.map((n, r) => ({ ...n, x: areaW / 2, y: rowY(r) })),
    ...children.map((n, i) => ({ ...n, x: ((i + 0.5) * areaW) / children.length, y: rowY(rows - 1) })),
  ];

  const last = nodes[chain.length - 1];
  const from = last.y + nodeH, to = rowY(rows - 1), mid = (from + to) / 2;
  const paths = nodes.slice(1, chain.length).map((n, i) => `M${n.x} ${nodes[i].y + nodeH}V${n.y}`);
  nodes.slice(chain.length).forEach((n) => paths.push(`M${last.x} ${from}V${mid}H${n.x}V${to}`));

  return page(title,
    box({ position: 'relative', width: areaW, height: areaH, marginTop: 28 },
      h('svg', { width: areaW, height: areaH, viewBox: `0 0 ${areaW} ${areaH}`, style: { position: 'absolute', top: 0, left: 0 } },
        h('path', { d: paths.join(''), stroke: C.dim, 'stroke-width': 3, fill: 'none' })),
      nodes.map((n) =>
        box({ position: 'absolute', left: n.x - nodeW / 2, top: n.y, width: nodeW, height: nodeH, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.surface, border: `3px solid ${n.highlight ? C.accent : C.border}`, borderRadius: 14 },
          box({ fontSize: 34, fontWeight: 600, color: n.highlight ? C.accent : C.text }, n.label),
          n.sub ? box({ ...mono, fontSize: 26, color: C.dim }, n.sub) : null))));
}

async function card(spec) {
  check(Object.hasOwn(templates, spec.template), `template debe ser: ${Object.keys(templates).join(', ')}`);
  checkText(spec.title, 42, 'title');
  checkText(spec.altText, 1000, 'altText');
  return satori(templates[spec.template](spec), { width: W, height: H, fonts });
}

const templates = { terminal, compare, diagram };

const file = process.argv[2];
try {
  check(file, 'Uso: node render.mjs <spec.json>');
  const ext = extname(file);
  const svg = await card(JSON.parse(readFileSync(file, 'utf8')));
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1600 } }).render().asPng();
  mkdirSync(join(DIR, 'out'), { recursive: true });
  const out = join(DIR, 'out', `${basename(file, ext)}.png`);
  writeFileSync(out, png);
  console.log(`${out} (${Math.round(png.length / 1024)} KB)`);
} catch (e) {
  console.error(`ERROR: ${e.message}`);
  process.exit(1);
}
