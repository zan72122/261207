// 結果を表で読む：node bench/q1/show.mjs [results/q1.json]
import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync(process.argv[2] || new URL('../../results/q1.json', import.meta.url), 'utf8')), S = r.sections, f = (s) => (s ? `${s.med}/${s.p95}/${s.max}` : '-');
console.log(r.at, r.browser, 'node', r.node, '負荷', r.loadBefore, '→', r.loadAfter, r.seconds + '秒');
const head = (k, t) => S[k] && console.log(`\n## ${k} ${t} 負荷 ${S[k].load0[0]}→${S[k].load1[0]} ${S[k].seconds}秒`), D = (k) => S[k]?.data || [];
head('nodeWarm', '中央/95%/最悪 ms'); for (const x of D('nodeWarm')) console.log(`L${x.level} 空洞${x.cavity} n${x.n}`, f(x.ms), 'best', f(x.best), '頂点', x.verts, '三角', x.tris);
head('webWarm', 'ブラウザ'); if (S.webWarm) console.log('時計の刻み', S.webWarm.data.clockStep); for (const x of S.webWarm?.data.rows || []) console.log(`L${x.level} 空洞${x.cavity} n${x.n}`, f(x.ms), 'best', f(x.best));
for (const k of ['nodeCold', 'webCold', 'webColdWarmed']) { head(k, '1回目｜2｜3｜10'); for (const x of D(k)) console.log(`L${x.level || 4} n${x.n}`, x.warm ? `空打ち${x.warm}回 ${x.warmMs.med}ms` : '', f(x.first), '|', x.second.med, '|', x.third.med, '|', x.tenth.med); }
head('throttle', ''); for (const t of D('throttle')) { console.log(`x${t.rate} 温`, t.rows.map((x) => `${x.n}:${f(x.ms)}`).join('  ')); console.log('   初回', t.cold.map((x) => `${x.n}:${f(x.first)}`).join('  '), '  空打ち後', t.warmed.map((x) => `${x.n}:${f(x.first)}`).join('  ')); }
head('burst', ''); for (const x of D('burst')) console.log(`n${x.n} ${(x.bytes / 1024) | 0}KB 生成${f(x.gen)} 入れ物${f(x.geometry)} 剛体${f(x.bodies)} 初描画${f(x.firstDrawCpu)} 次${f(x.nextDrawCpu)} 転送命令${f(x.uploadCall)} 転送全部${f(x.uploadAll)} 合計${f(x.totalCpu)}`);
head('worker', ''); for (const x of D('worker')) console.log(`n${x.n} 往復${f(x.roundTrip)} 生成${f(x.gen)} 主が止まる${f(x.mainBusy)}`);
for (const k of ['framesOne', 'framesMany', 'fakeGpu']) { head(k, ''); for (const x of D(k)) console.log(`${x.rocks}x${x.n}=${x.pieces} 物理${f(x.physics)} 行${f(x.rows)} 描画命令${f(x.draw)} CPU計${x.cpu} (95%${x.cpuP95}) 命令${x.calls} 三角${x.tris} 組${x.pairs} 接${x.contacts}`, x.drawAll ? '模擬GPUこみ ' + f(x.drawAll) : ''); }
head('tap', ''); for (const x of D('tap')) console.log(`n${x.n} 届く${f(x.wait)} 計算${f(x.work)} 次の描画まで${f(x.toFrame)} 描画${f(x.draw)} 合計${f(x.total)} 模擬GPUこみ${f(x.totalWithFakeGpu)}`);
