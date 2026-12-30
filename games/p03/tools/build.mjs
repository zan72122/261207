// 使い方: node tools/build.mjs [--dev]   three と esbuild は $NODE_LIBS（既定 /home/user/build/node_modules）から取る
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const root = path.resolve(import.meta.dirname, '..'), libs = process.env.NODE_LIBS || '/home/user/build/node_modules', esbuild = createRequire(libs + '/x.js')('esbuild'); const dev = process.argv.includes('--dev');
const entries = ['main', 'bench', 'dev', 'dev2'].filter(n => fs.existsSync(`${root}/src/${n}.js`) && (!n.startsWith('dev') || dev));
await Promise.all(entries.map(n => esbuild.build({ entryPoints: [`${root}/src/${n}.js`], bundle: true, minify: !dev, format: 'iife', target: 'safari15', outfile: n.startsWith('dev') ? `/tmp/claude-0/s/533835740997/scratchpad/dev/${n}.js` : `${root}/dist/${n}.js`, alias: { three: libs + '/three/build/three.module.js' }, legalComments: 'eof', logLevel: 'warning' })));
console.log('built', entries.join(' '));
