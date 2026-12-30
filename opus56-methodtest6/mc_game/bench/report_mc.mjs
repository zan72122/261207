// bench/results/mc_*.json から、METHOD.md に貼れる日本語の表（Markdown）を作る。
//   node bench/report_mc.mjs            標準出力と bench/results/mc_report.md
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const RES=path.join(path.dirname(fileURLToPath(import.meta.url)),'results'),rd=f=>{try{return JSON.parse(fs.readFileSync(path.join(RES,f)))}catch{return null}};
const BUDGET=4,FRAME=1000/60,SIZE=22.4,out=[],p=s=>out.push(s);
const med=v=>{const s=[...v].sort((a,b)=>a-b),n=s.length;return n?n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2:NaN};
const f=v=>!isFinite(v)?'—':v>=100?v.toFixed(0):v>=10?v.toFixed(1):v.toFixed(2),i=v=>isFinite(v)?Math.round(v).toLocaleString('en'):'—';
const g=(r,k)=>k.split('.').reduce((o,q)=>o?.[q],r);
// 同じ条件の繰り返しをまとめる：中央値と、繰り返しのあいだの幅
class Set3{constructor(d){this.d=d;this.rows=d?.rows||[]}
  pick(c){return this.rows.filter(r=>Object.entries(c).every(([k,v])=>r[k]===v))}
  m(c,k){return med(this.pick(c).map(r=>g(r,k)).filter(v=>v!=null))}
  sp(c,k){const v=this.pick(c).map(r=>g(r,k)).filter(v=>v!=null);return v.length>1?`${f(Math.min(...v))}–${f(Math.max(...v))}`:'1 回'}}
const cpu=new Set3(rd('mc_cpu.json')),chunk=new Set3(rd('mc_chunk.json')),skin=new Set3(rd('mc_skin.json')),frame=new Set3(rd('mc_frame.json')),thr=new Set3(rd('mc_throttle.json')),light=new Set3(rd('mc_light.json')),node=new Set3(rd('mc_node.json')),ref=rd('mc_ref.json');
const NS=[32,48,64,96,128],reps=new Set(cpu.rows.map(r=>r.rep)).size,h=n=>(SIZE/n*100).toFixed(0)+' cm',e=cpu.d.env;
const cal=[];for(const s of[cpu,chunk,skin,frame,light])for(const r of s.rows)cal.push(...r.calib);const c0=Math.min(...cal),off=cal.filter(v=>v>c0*1.05).length;
p(`<!-- bench/report_mc.mjs が作った表。測った日時 ${e.date} -->`);
p(`測った機械：${e.cpu}（${e.cores} コア）、Chromium ${e.browser}、描画は ${e.gl}。**iPad の実機では測っていない。**`);
p(`世界は 1 辺 ${SIZE} m で一定。半径 1.3 m の一口を 21 コマかけて育て、毎コマ「密度の更新 → 網の作り直し → 転送」をする。種つきの同じ場所を掘り、始めの 8 口は慣らしとして数えない。各条件 ${reps} 回の中央値（時間は ms）。`);
p(`見張りの計算（いつも同じ仕事）が 5% 以上遅くなった回数：${off}／${cal.length}（多いほど、ほかの仕事に邪魔されている）。\n`);
p(`### 表 1　掘った周辺だけ作り直す方式：1 コマの処理時間（ブラウザ、JavaScript の時間だけ。画素を塗る時間は含まない）\n`);
p(`| 格子 | 升 | 密度 | 網 | 転送 | 合計 中央値 | 合計 95% | 最大 | 95% の幅（${reps} 回） | 作り直した区画 | 頂点 | 三角形 | 送った量 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
for(const n of NS){const c={n,mode:'part'},m=k=>cpu.m(c,k);p(`| ${n}³ | ${h(n)} | ${f(m('dens.med'))} | ${f(m('mesh.med'))} | ${f(m('up.med'))} | **${f(m('total.med'))}** | **${f(m('total.p95'))}** | ${f(m('total.max'))} | ${cpu.sp(c,'total.p95')} | ${i(m('built.med'))} | ${i(m('nv.med'))} | ${i(m('tris.med'))} | ${i(m('kb.med'))} KB |`)}
p(`\n### 表 2　全体を作り直す方式との差（ブラウザ、1 コマの処理時間、中央値／95%）\n`);
p(`| 格子 | 全体を 1 枚の網で | 全部の区画を | 掘った周辺だけ | 全体 ÷ 周辺 | 作る三角形（全体 → 周辺） | 送る量（全体 → 周辺） |\n|---|---|---|---|---|---|---|`);
for(const n of NS){const m=(mode,k)=>cpu.m({n,mode},k),t=mode=>`${f(m(mode,'total.med'))}／${f(m(mode,'total.p95'))}`;p(`| ${n}³ | ${t('whole')} | ${t('all')} | **${t('part')}** | **${f(m('whole','total.med')/m('part','total.med'))} 倍** | ${i(m('whole','tris.med'))} → ${i(m('part','tris.med'))} | ${i(m('whole','kb.med'))} → ${i(m('part','kb.med'))} KB |`)}
if(frame.rows.length){p(`\n### 表 3　画面に出した時のコマの間隔（256×180 の小さな画面、地形だけ、requestAnimationFrame）\n`);
p(`JS の時間と、コマの間隔を分けてある。間隔にはソフトウェア描画の時間も入るので、iPad の描画の代わりにはならない。読めるのは「JS の時間が 16.7 ms を超えると間隔がのびる」という関係だけ。\n`);
p(`| 格子 | 方式 | JS の時間 中央値／95% | コマの間隔 中央値／95% | fps | 25 ms より遅れたコマ |\n|---|---|---|---|---|---|`);
{const c={dig:false},m=k=>frame.m(c,k);p(`| 64³ | 掘らない | ${f(m('busy.med'))}／${f(m('busy.p95'))} | ${f(m('gap.med'))}／${f(m('gap.p95'))} | ${f(m('fps'))} | ${(m('late')*100).toFixed(0)}% |`)}
for(const n of NS)for(const mode of['part','whole']){const v=frame.pick({n,mode}).filter(r=>r.dig!==false),m=k=>med(v.map(r=>g(r,k)));p(`| ${n}³ | ${mode==='part'?'周辺だけ':'全体'} | ${f(m('busy.med'))}／${f(m('busy.p95'))} | ${f(m('gap.med'))}／${f(m('gap.p95'))} | **${f(m('fps'))}** | ${(m('late')*100).toFixed(0)}% |`)}}
if(chunk.rows.length){p(`\n### 表 4　区画の大きさ（周辺だけ作り直す方式、中央値／95%）\n`);p(`| 格子 | 区画 8 | 区画 16 | 区画 32 | 描く区画の数（8／16／32） |\n|---|---|---|---|---|`);
for(const n of[48,64,96])p(`| ${n}³ | ${[8,16,32].map(c=>`${f(chunk.m({n,chunk:c},'total.med'))}／${f(chunk.m({n,chunk:c},'total.p95'))}`).join(' | ')} | ${[8,16,32].map(c=>i(chunk.m({n,chunk:c},'scene.chunks'))).join('／')} |`)}
if(skin.rows.length){p(`\n### 表 5　頂点ごとの「地表らしさ」の計算の重さ（周辺だけ、中央値／95%）\n`);p(`| 格子 | 毎回 ground() を計算 | 高さの表（F.col）を読む | 計算しない |\n|---|---|---|---|`);
for(const n of[48,64,96])p(`| ${n}³ | ${['prod','col','none'].map(s=>`${f(skin.m({n,skin:s},'total.med'))}／${f(skin.m({n,skin:s},'total.p95'))}`).join(' | ')} |`)}
if(thr.rows.length){const kf=r=>f(thr.m({rate:r,kind:'tight',mode:'part',n:64},'calib.0')/c0);p(`\n### 表 6　CPU を遅くした時（DevTools の CPU 制限。周辺だけ、中央値／95%）\n`);p(`| 格子 | 1 倍 | 2 倍遅く（実測 ${kf(2)} 倍） | 4 倍遅く（実測 ${kf(4)} 倍） | 2 倍遅い時の fps | 4 倍遅い時の fps |\n|---|---|---|---|---|---|`);
for(const n of[32,48,64,96])p(`| ${n}³ | ${[1,2,4].map(r=>`${f(thr.m({n,rate:r,mode:'part',kind:'tight'},'total.med'))}／${f(thr.m({n,rate:r,mode:'part',kind:'tight'},'total.p95'))}`).join(' | ')} | ${[2,4].map(r=>f(thr.m({n,rate:r,kind:'raf'},'fps'))).join(' | ')} |`);
p(`\n全体を作り直す方式は、2 倍遅い時に 48³ で ${f(thr.m({n:48,rate:2,mode:'whole'},'total.med'))} ms、64³ で ${f(thr.m({n:64,rate:2,mode:'whole'},'total.med'))} ms（中央値）。`)}
if(light.rows.length)p(`\n参考：掘っているあいだ毎コマ走る光の格子（32³）は、読み直し ${f(light.m({},'open.med'))} ms ＋ 広げる計算 ${f(light.m({},'step.med'))} ms。上の表には入っていない。`);
// 換算
let lo=1,hi=1,conv=false;if(ref?.published){const a=ref.published.a12z,R=[];p(`\n### 表 7　iPad Pro 2020（A12Z）への換算\n`);p(`| ものさし | この機械（実測） | A12Z の公開値 | A12Z は何倍の時間がかかるか | 出典 |\n|---|---|---|---|---|`);
  if(ref.kraken){const k=a.kraken.ms/ref.kraken.med;R.push(k);p(`| Kraken 1.1（小さいほど速い） | ${f(ref.kraken.med)} ms（${ref.kraken.runs.length} 回） | ${a.kraken.ms} ms | ${f(k)} 倍 | ${a.kraken.url} |`)}
  if(ref.octane){const k=ref.octane.med/a.octane.med;R.push(k);p(`| Octane 2.0（大きいほど速い） | ${i(ref.octane.med)} 点（${ref.octane.runs.length} 回） | ${i(a.octane.med)} 点（${i(a.octane.min)}–${i(a.octane.max)}） | ${f(k)} 倍 | ${a.octane.url} |`)}
  if(ref.jetstream2){const x=ref.jetstream2.runs[0],k=ref.jetstream2.med/((a.jetstream2.min+a.jetstream2.max)/2);R.push(k);p(`| JetStream 2.0（大きいほど速い） | ${f(ref.jetstream2.med)} 点（${x.n}/${x.of} 項目） | ${a.jetstream2.min}–${a.jetstream2.max} 点（n=${a.jetstream2.n}） | ${f(k)} 倍 | ${a.jetstream2.url} |`)}
  if(R.length){lo=Math.min(...R);hi=Math.max(...R);conv=true;p(`\nこの換算は目安。A12Z の公開値は当時の Safari（JavaScriptCore）、こちらは今の Chromium（V8）で、処理系も年代も違う。公開値は${ref.published.how}（${ref.published.date}）。熱で遅くなる分は入っていない。`)}}
p(`\n### 表 8　60 fps（16.7 ms）のうち地形に ${BUDGET} ms を使う時、どこまで入るか（掘った周辺だけ作り直す方式）\n`);
const ok=v=>v<=BUDGET?'入る':v<=BUDGET*2?'少し超える':'入らない',rng=v=>conv?`${f(v*lo)}–${f(v*hi)}`:'換算できなかった';
p(`| 格子 | 実測 中央値／95% | A12Z の見積もり 中央値 | A12Z の見積もり 95% | 95% が ${BUDGET} ms に | 95% が 16.7 ms に占める割合（見積もりの大きい側） | 見積もりのさらに 2 倍遅い時の 95% |\n|---|---|---|---|---|---|---|`);
const fit={};for(const n of NS){const a=cpu.m({n,mode:'part'},'total.med'),b=cpu.m({n,mode:'part'},'total.p95');fit[n]=b*hi;p(`| ${n}³ | ${f(a)}／${f(b)} | ${rng(a)} ms | ${rng(b)} ms | **${ok(b*hi)}** | ${(b*hi/FRAME*100).toFixed(0)}% | ${f(b*hi*2)} ms（${ok(b*hi*2)}） |`)}
const lim=(F)=>{let L=null;for(const n of NS)if(F(n)<=BUDGET)L=n;return L},cr=(F,t)=>{for(let k=0;k<NS.length-1;k++){const a=F(NS[k]),b=F(NS[k+1]);if(a<=t&&b>t)return Math.round(NS[k]+(NS[k+1]-NS[k])*(t-a)/(b-a))}return F(NS[0])>t?null:NS.at(-1)};
const w=n=>cpu.m({n,mode:'whole'},'total.p95')*hi;
p(`\n- 95% のコマが ${BUDGET} ms に入る上限：周辺だけ **${lim(n=>fit[n])??'なし'}³**（線でつなぐと約 ${cr(n=>fit[n],BUDGET)??'—'}³）、全体を 1 枚で **${lim(w)??'なし'}³**（約 ${cr(w,BUDGET)??'32 より下'}³）。`);
p(`- 95% のコマが 16.7 ms に入る上限（地形のほかに何もしない時）：周辺だけ ${cr(n=>fit[n],FRAME)}³ 以上、全体を 1 枚で約 ${cr(w,FRAME)}³。`);
if(skin.rows.length){const s=n=>skin.m({n,skin:'col'},'total.p95')*hi;p(`- 地表らしさを高さの表から読むようにした時の 95%（見積もりの大きい側）：${[48,64,96].map(n=>`${n}³ ${f(s(n))} ms（${ok(s(n))}）`).join('、')}。`)}
if(node.rows.length){p(`\n### 表 9　Node での確かめ（転送は配列の写しだけ。中央値／95%）\n`);p(`| 格子 | 周辺だけ | 全部の区画 | 全体を 1 枚で |\n|---|---|---|---|`);for(const n of NS)p(`| ${n}³ | ${['part','all','whole'].map(mode=>`${f(node.m({n,mode},'total.med'))}／${f(node.m({n,mode},'total.p95'))}`).join(' | ')} |`)}
const s=out.join('\n')+'\n';fs.writeFileSync(path.join(RES,'mc_report.md'),s);process.stdout.write(s);
