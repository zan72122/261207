// src/ を1つの index.html にまとめる。外部への通信は一切しない。
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), dev = process.argv.includes('--dev');
const r = await build({ entryPoints: [new URL(process.argv.find((a) => a.startsWith('--entry='))?.slice(8) || 'src/main.js', root).pathname], bundle: true, minify: !dev, format: 'iife', target: ['safari15'], write: false, charset: 'utf8', legalComments: 'none', loader: { '.glsl': 'text' } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const lic = readFileSync(new URL('node_modules/three/LICENSE', root), 'utf8').trim();
const html = readFileSync(new URL('src/shell.html', root), 'utf8').replace('/*LICENSE*/', () => lic).replace('/*SCRIPT*/', () => js);
const out = process.argv.find((a) => a.startsWith('--out='))?.slice(6) || 'index.html';
writeFileSync(new URL(out, root), html); console.log(out, (html.length / 1024).toFixed(0) + ' KB');
