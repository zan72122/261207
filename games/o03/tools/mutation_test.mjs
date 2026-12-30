// Is the checker strict enough? Each case removes one reaction from a copy of the source, builds it and expects check_semantics.mjs to fail on exactly that kind.
//   DEPS=<node_modules with three and esbuild> PWP=<playwright folder> node tools/mutation_test.mjs [part/parts, or a word of the case]
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..'), SRC = path.join(ROOT, 'src'), [part, parts] = (/^\d+\/\d+$/.test(process.argv[2]) ? process.argv[2] : '1/1').split('/').map(Number), only = /^\d+\/\d+$/.test(process.argv[2] || '1/1') ? '' : process.argv[2];
const CASES = [ // what is broken, file, exact text, replacement, the line of the report that must turn NG
  ['letters stay still', 'main.js', "{ o.v += 4; o.rv += rnd(-9, 9); au.sfx('note', o.i % 6); fx('star', o.wx", "{ au.sfx('note', o.i % 6); fx('star', o.wx", 'letter'],
  ['flowers do not open', 'main.js', 'function openFlower(f) { f.t = 1;', 'function openFlower(f) {', 'flower'],
  ['the rainbow is only a picture', 'main.js', 'function traceBow(x, y) {', 'function traceBow(x, y) { return false;', 'band'],
  ['clouds do nothing', 'main.js', "{ c.sv += 6; au.sfx('boing', 2);", "{ au.sfx('boing', 2);", 'cloud'],
  ['trees, lollies, canes and gumdrops do nothing', 'main.js', 'function bump(it) { it.sv += 7;', 'function bump(it) { return; it.sv += 7;', 'tree'],
  ['notes cannot be caught', 'main.js', "notes.splice(notes.indexOf(n), 1); au.sfx('note'", "au.sfx('note'", 'note'],
  ['the bridge is silent', 'main.js', 'if (bridgeAt(x, y) || splashAt', 'if (splashAt', 'bridge'],
  ['the houses are only scenery', 'main.js', 'function visit(h) {', 'function visit(h) { return;', 'house'],
  ['nobody comes out of the houses', 'main.js', 'if (first) kid(h, i); else sweet', 'if (first) 0; else sweet', 'link house-kids'],
  ['the hop does not spread from the little ones', 'main.js', 'if (b.st !== \'arc\' && b.st !== \'hold\') { b.jump(3.4);', 'if (0) { b.jump(3.4);', 'link kid-friend'],
  ['the floating ones do not notice the splash', 'main.js', 'if (k.wet > .3) later(Math.hypot(k.x - a, k.z - c) * .1, () => crowd.jump(k, 3)); for (const b of G.lane)', 'for (const b of [])', 'link river-float'],
  ['the plaza floor does not wake its neighbours', 'main.js', 'if (Math.hypot(k.x - c.x, k.z - c.z) < 2.4) crowd.jump(k, 4.4);', '0;', 'link plaza-kid'],
  ['the pony stays outside at night', 'main.js', 'pony.rig.root.visible = pony.z > -6.9;', '', 'link moon-home'],
  ['windows cannot be put out', 'main.js', 'if (w && b < (drag ? 34 : 110)) { lampOff(w); return true; }', '', 'window'],
  ['one house is missing', 'main.js', 'const houses = [0, 1, 2]', 'const houses = [0, 1]', 'house'],
  ['an unlisted thing stands on the meadow', 'main.js', 'scene.add(bow);', 'scene.add(bow); scene.add(P.cane());', 'unknown'],
  ['an unlisted thing stands in the castle', 'main.js', 'cg.add(plaza);', 'cg.add(plaza); cg.add(P.cane());', 'unknown'],
  ['more little ones than the map allows', 'main.js', 'const KMAX = 64', 'const KMAX = 80', 'kid'],
].map((c, i) => [...c, i]).filter(c => c[5] % parts === part - 1 && c[0].includes(only));
const DEPS = process.env.DEPS, run = game => new Promise(r => { const p = spawn('node', [path.join(HERE, 'check_semantics.mjs')], { env: { ...process.env, GAME: game } }); let o = ''; p.stdout.on('data', d => o += d); p.on('close', code => r({ code, o })); }); let bad = 0;
for (const [name, file, from, to, line, i] of CASES) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'o03-mut-')); fs.cpSync(SRC, path.join(d, 'src'), { recursive: true }); const f = path.join(d, 'src', file), s = fs.readFileSync(f, 'utf8'); if (s.split(from).length !== 2) { console.log(`NG  ${name}: the text to change was found ${s.split(from).length - 1} times`); bad++; continue; }
  fs.writeFileSync(f, s.replace(from, () => to)); execFileSync(path.join(DEPS, '.bin/esbuild'), [path.join(d, 'src/main.js'), '--bundle', '--minify', '--format=iife', '--target=safari15', `--outfile=${path.join(d, 'game.js')}`, '--log-level=error'], { env: { ...process.env, NODE_PATH: DEPS } });
  const { code, o } = await run(path.join(d, 'game.js')), hit = line === 'unknown' ? !/unknown objects \[\]/.test(o) : new RegExp(`^NG  ${line}\\b`, 'm').test(o), ok = code !== 0 && hit; if (!ok) bad++; console.log(`${ok ? 'OK' : 'NG'}  ${name} -> ${ok ? 'caught' : `MISSED (exit ${code})`} [${(o.match(/^NG  [^\n]{0,28}/gm) || []).map(x => x.slice(4).trim().split(/\s+/).slice(0, 2).join(' ')).join(', ')}]`); fs.rmSync(d, { recursive: true, force: true }); }
process.exit(bad ? 1 : 0);
