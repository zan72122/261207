// src/*.js をつないで ../index.html を作る：  node build.mjs [別の書き出し先]
import fs from 'fs'; import path from 'path'; const d = import.meta.dirname, src = fs.readdirSync(d + '/src').filter((f) => f.endsWith('.js')).sort().map((f) => fs.readFileSync(path.join(d, 'src', f), 'utf8')).join('\n');
const out = fs.readFileSync(d + '/shell.html', 'utf8').replace('/*@THREE@*/', () => fs.readFileSync(d + '/three.min.js', 'utf8').trim()).replace('/*@GAME@*/', () => src.trim()).trimEnd() + '\n';
new Function(src); fs.writeFileSync(process.argv[2] || path.join(d, '..', 'index.html'), out); console.log('built', out.length);
