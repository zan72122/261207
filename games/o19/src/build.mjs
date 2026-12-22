// 使い方: NODE_PATH に three と esbuild がある状態で  node build.mjs <node_modulesのある場所>
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), kit = path.resolve(process.argv[2] || '.'), req = createRequire(kit + '/x.js'), esbuild = req('esbuild');
const r = await esbuild.build({ entryPoints: [here + '/three-entry.js'], bundle: true, minify: true, format: 'iife', globalName: 'THREE', write: false, nodePaths: [kit + '/node_modules'], target: 'es2020', legalComments: 'inline', charset: 'utf8' });
const three = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const game = fs.readdirSync(here).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => fs.readFileSync(here + '/' + f, 'utf8')).join('\n');
const html = fs.readFileSync(here + '/shell.html', 'utf8').replace('/*__THREE__*/', () => three).replace('/*__GAME__*/', () => game).trimEnd() + '\n';
fs.writeFileSync(here + '/../index.html', html); console.log('index.html', (html.length / 1024 | 0) + 'KB', 'three', (three.length / 1024 | 0) + 'KB');
