// 納品画の撮影: node tools/shots.cjs <名前,名前|all> [幅 高さ 積算数] [出力先]
const { spawnSync } = require('child_process'), path = require('path'), all = require('./shots.json'); const [, , names = 'all', w = 1920, h = 1200, n = 20, out = 'shots'] = process.argv;
for (const k of names === 'all' ? Object.keys(all) : names.split(',')) { const r = spawnSync('node', ['tools/snap.cjs', path.join(out, k + '.jpg'), w, h, n, JSON.stringify([all[k]])], { cwd: path.join(__dirname, '..'), encoding: 'utf8' }); console.log(k, r.stdout.trim().split('\n').pop(), r.stderr.slice(0, 300)); }
