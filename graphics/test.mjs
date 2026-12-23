// node test.mjs: el control previo detecta las fallas de scenes/fallas*.mjs
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';

const run = (scene) => {
  const { status, stderr } = spawnSync('node', ['render-scene.mjs', `scenes/${scene}.mjs`], { cwd: import.meta.dirname, encoding: 'utf8' });
  console.log(stderr);
  assert.equal(status, 1);
  return stderr;
};
const iso = run('fallas');
for (const re of [/laptop 1 choca con router 1/, /disk 1: sobresale/, /server 1: está tapado/, /phone 1: no tiene nada debajo/]) assert.match(iso, re);
assert.doesNotMatch(iso, /laptop 1 choca con box|laptop 1: /);
const flat = run('fallas-plano');
for (const re of [/"Uno" se encima con texto "Dos"/, /"Afuera": se sale/, /no cabe en su tarjeta/, /icono no-existe: no existe/, /termina en y/]) assert.match(flat, re);
console.log('OK');
