// Uso: node render-scene.mjs scenes/<nombre>.mjs  →  out/<nombre>.png
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, extname, join, relative, resolve, sep } from 'node:path';

const DIR = import.meta.dirname;
const TIMEOUT = 90_000;
const MIME = { '.mjs': 'text/javascript', '.js': 'text/javascript' };

const file = process.argv[2] && resolve(process.argv[2]);
if (!file?.startsWith(join(DIR, 'scenes') + sep)) {
  console.error('Uso: node render-scene.mjs scenes/<nombre>.mjs');
  process.exit(1);
}
const chrome = globSync(join(homedir(), '.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell')).sort().at(-1);
if (!chrome) {
  console.error('ERROR: falta Chromium: npx playwright install chromium-headless-shell');
  process.exit(1);
}

const page = `<!doctype html><script type="importmap">{"imports":{
  "three":"/node_modules/three/build/three.module.js",
  "three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
  const send = (path, body) => fetch(path, { method: 'POST', body });
  try {
    const scene = await import('/${relative(DIR, file)}');
    const { render } = await import(scene.style === 'plano' ? '/flat.mjs' : '/stage.mjs');
    await send('/done', await render(scene));
  } catch (e) { await send('/error', e.message.startsWith('corrige') ? e.message : String(e.stack ?? e)); }
</script>`;

const profile = mkdtempSync(join(tmpdir(), 'render-scene-'));
let browser;
function finish(code, msg) {
  clearTimeout(timer);
  (code ? console.error : console.log)(msg);
  browser.once('exit', () => {
    rmSync(profile, { recursive: true, force: true });
    process.exit(code);
  });
  browser.kill('SIGKILL');
}
const timer = setTimeout(() => finish(1, 'ERROR: el render superó 90 s'), TIMEOUT);

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.method === 'POST') {
    const body = Buffer.concat(await req.toArray());
    res.end();
    if (path === '/error') return finish(1, `ERROR: ${body}`);
    const out = join(DIR, 'out', `${basename(file, extname(file))}.png`);
    mkdirSync(join(DIR, 'out'), { recursive: true });
    writeFileSync(out, body);
    return finish(0, `${out} (${Math.round(body.length / 1024)} KB)`);
  }
  if (path === '/') return res.setHeader('content-type', 'text/html').end(page);
  try {
    const data = readFileSync(join(DIR, path));
    res.setHeader('content-type', MIME[extname(path)] ?? 'application/octet-stream').end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, '127.0.0.1', () => {
  browser = spawn(chrome, ['--headless', '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
});
