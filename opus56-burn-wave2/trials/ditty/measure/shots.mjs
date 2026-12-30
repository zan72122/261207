// 静止画を撮る：1.1秒に1回さわる子のつもりで早送りし、場面ごとに1枚ずつ shots/ に置く（iPad Pro 11 の横画面・dpr 2）
//   node measure/shots.mjs [出す場所=shots]
import { open } from './open.mjs'; import { ROOT } from './lib.mjs'; import { mkdirSync } from 'fs'; import { join } from 'path';
const OUT = join(ROOT, process.argv[2] || 'shots'); mkdirSync(OUT, { recursive: true });
const g = await open({ w: 1194, h: 834, dpr: 2 }); await g.wait(500);
const shot = async n => { await g.page.evaluate(() => { __game.step(1 / 60, 3); __game.draw(); }); await g.page.screenshot({ path: join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 }); console.log(n); };
const run = (cond, max = 240) => g.page.evaluate(([cond, max]) => { const f = new Function('s', 'return ' + cond), { Game } = __game; let k = 0; for (let i = 0; i < max * 60; i++) { if (i % 66 === 0) { const s = Game.state(); if (f(s)) return; if (s.peek[0]) { Game.down(1, s.peek[0].x, s.peek[0].y); Game.up(1); } else if (s.animals.length) { const a = s.animals[k++ % s.animals.length]; Game.down(1, a.x, a.y - 60); Game.up(1); } } __game.step(1 / 60); } }, [cond, max]);
await shot('01_hajimari'); await g.page.evaluate(() => __game.Game.begin());
await run('s.scene===0 && s.peek.length'); await g.page.evaluate(() => __game.step(1 / 60, 105)); await shot('02_shigemi_no_nakama');
await run('s.here.length>=3 && s.lit>=17'); await shot('03_yuyake'); await run('s.scene===1 && s.here.length>=5 && s.lit>=33'); await shot('04_hotaru');
await run('s.scene===2 && s.here.length>=7 && s.lit>=42'); await shot('05_tsukiyo'); await run('s.scene===3 && s.here.length>=9 && s.lit>=57'); await shot('06_daiensoukai');
await run('s.stage==="finale"'); await run('false', 9); await shot('07_yamaba'); await run('s.stage==="morning"'); await run('false', 3); await shot('08_asa');
await run('s.concert===1 && s.scene===1 && s.here.length>=5 && s.lit>=33'); await shot('09_nikaime_natsu');
if (g.errors.length) console.log('エラー', [...new Set(g.errors)]); await g.close();
