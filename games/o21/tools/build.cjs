// src/*.js と art/*.webp を 1 枚の index.html にまとめる
const fs = require('fs'), p = require('path'), R = p.join(__dirname, '..');
const rd = f => fs.readFileSync(p.join(R, f), 'utf8');
const art = {}; for (const n of ['day', 'fire', 'lamp', 'mask', 'irr', 'atlas']) art[n] = 'data:image/webp;base64,' + fs.readFileSync(p.join(R, 'art', n + '.webp')).toString('base64');
const code = ['physics', 'field', 'render', 'audio', 'game'].map(n => rd(`src/${n}.js`)).join('\n');
if (/<\/script/i.test(code)) throw new Error('</script が混ざっています');
let h = rd('src/template.html').replace('/*__ART__*/', () => 'const ART = ' + JSON.stringify(art, null, 1) + ';').replace('/*__CODE__*/', () => code).trimEnd() + '\n';
if (!h.trimEnd().endsWith('</html>')) throw new Error('</html> で終わっていない');
fs.writeFileSync(p.join(R, 'index.html'), h); console.log('index.html', (h.length / 1024 / 1024).toFixed(2), 'MB');
