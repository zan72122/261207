import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), entry = process.argv[2] || 'src/main.js', out = process.argv[3] || 'index.html';
const r = await build({ entryPoints: [join(root, entry)], bundle: true, minify: true, format: 'iife', target: 'safari15', write: false, legalComments: 'none', alias: { 'three/addons': join(root, 'node_modules/three/examples/jsm') } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); const html = readFileSync(join(root, 'src/shell.html'), 'utf8').replace('/*__BUNDLE__*/', () => js);
writeFileSync(join(root, out), html); console.log(out, (html.length / 1024).toFixed(0) + 'KB');
