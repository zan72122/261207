// 切り分け：小さな変化の指揮者 あり／なし で、「何も起きない時間」がどう変わるか
const run = require('./sim.js'); for (const s of [11, 28, 45, 62]) { const a = run('watch', s, 90), b = run('watch', s, 90, false); console.log('種', s, '| あり: 中央', a.gMed.toFixed(1), '最長', a.gMax.toFixed(1), '動物', a.animals, '| なし: 中央', b.gMed.toFixed(1), '最長', b.gMax.toFixed(1), '動物', b.animals); }
