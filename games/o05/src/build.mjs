// npm i && node build.mjs  ->  ../game.js
import { build } from 'esbuild';
import { statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const out = new URL('../game.js', import.meta.url).pathname;
await build({
  entryPoints: [new URL('main.js', import.meta.url).pathname], outfile: out, bundle: true, minify: true, format: 'iife',
  target: ['safari15'], legalComments: 'none', nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean),
  banner: { js: '/* three.js (c) 2010-2024 three.js authors, MIT License. Title outlines: Mochiy Pop One, SIL OFL 1.1. */' },
});
console.log(statSync(out).size, 'bytes,', gzipSync(readFileSync(out)).length, 'gzipped');
