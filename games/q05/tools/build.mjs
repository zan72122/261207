// esbuild で1枚の HTML に束ねる。  node tools/build.mjs [entry ...]
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const lic = '<!-- three.js r170 — MIT License, Copyright © 2010-2024 three.js authors. https://github.com/mrdoob/three.js/blob/r170/LICENSE -->';
for (const [entry, shell, out] of [['src/main.js', 'src/shell.html', 'index.html'], ['src/trial.js', 'src/trial.html', 'trial.html'], ['tools/viewer.js', 'src/shell.html', process.env.VIEW || ''], ['tools/_look.js', 'src/shell.html', process.env.LOOK || '']]) {
  if (!out || !fs.existsSync(path.join(root, entry)) || (process.argv[2] && !process.argv.includes(entry))) continue;
  const r = await build({ entryPoints: [path.join(root, entry)], bundle: true, minify: !process.env.DEV, format: 'iife', target: ['safari15', 'chrome100'], write: false, loader: { '.bin': 'binary', '.json': 'json', '.glsl': 'text' }, legalComments: 'none' });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); const f = path.isAbsolute(out) ? out : path.join(root, out);
  fs.writeFileSync(f, rd(shell).replace('<!--SCRIPT-->', () => lic + '\n<script>' + js + '</script>')); console.log(f, (fs.statSync(f).size / 1024 | 0) + 'KB');
}
