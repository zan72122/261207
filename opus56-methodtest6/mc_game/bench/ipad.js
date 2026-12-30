// 実機で測るページの入口（bench/build_ipad.mjs で 1 つの HTML に束ねる）。ボタン 1 つで約 60 秒。
//   前半：32/48/64/96³ × 周辺だけ／全体（1 枚の網）。小さな画面（256×180）で地形だけを描き、作り直しの時間とコマの間隔を測る。
//   後半：本番の描画（空・光・影・仕上げ）を 1194×834 で描きながら掘り、fps を測る。
import {World,makeField,packField,makeSites,runTight,calib,rd,stat,grow,FRAMES,BITE,OPENED,now} from './mc_core.js';
import {GLSink,runRaf,camera,canvasGL,clockStep} from './mc_page.js';
import {stage} from '../src/dev/stage.js';import {Terrain} from '../src/render/terrain.js';import {NGRID} from '../src/game/layout.js';
const $=id=>document.getElementById(id),raf=()=>new Promise(r=>requestAnimationFrame(r)),NS=[32,48,64,96],T4=4,q=new URLSearchParams(location.search),K=+(q.get('k')||1); // ?k=0.5 で半分の長さ
const say=s=>{$('msg').textContent=s};const wait=async(n=2)=>{for(let i=0;i<n;i++)await raf()};
const f2=v=>v==null?'—':v<10?v.toFixed(2):v.toFixed(1);
function table(R){const mk=v=>v<=T4?'◎':v<=8?'○':v<=16.7?'△':'×';
  let h=`<h2>1. 掘っているあいだの作り直し（地形だけ）</h2><table><tr><th>細かさ</th><th>方式</th><th>1 コマの平均</th><th>重い一口</th><th>最大</th><th>fps</th><th>遅れたコマ</th><th>三角形</th><th></th></tr>`;
  for(const r of R.terrain)h+=`<tr class="${r.mode}"><td>${r.n}³</td><td>${r.mode==='part'?'周辺だけ':'全体'}</td><td><b>${f2(r.tight.total.mean)}</b> ms</td><td>${f2(r.tight.biteMean.p95)} ms</td><td>${f2(r.tight.total.max)} ms</td><td>${r.raf.fps}</td><td>${(r.raf.late*100).toFixed(0)}%</td><td>${r.tight.scene.tris|0}</td><td>${mk(r.tight.biteMean.p95)}</td></tr>`;
  h+=`</table><p>◎ 重い一口でも 4 ms 以内　○ 8 ms 以内　△ 16.7 ms 以内　× 60 fps に入らない</p>`;
  if(R.game.length){h+=`<h2>2. 本番の描画（1194×834）</h2><table><tr><th>細かさ</th><th>場面</th><th>fps</th><th>間隔の 95%</th><th>JS の時間</th><th>描き終わるまで</th></tr>`;for(const r of R.game)h+=`<tr><td>${r.n}³</td><td>${r.dig?'掘りながら':'見ているだけ'}</td><td><b>${r.fps}</b></td><td>${f2(r.gap.p95)} ms</td><td>${f2(r.busy.mean)} ms</td><td>${r.sync?f2(r.sync.med)+' ms':'—'}</td></tr>`;h+='</table>'}
  return h}
async function game(R,S,n,sites,dig,ms){ // 本番の部品で描く。n を変える時は地形だけ差し替える
  let F=S.F,ter=S.terrain;if(n!==F.n){F=makeField(n);S.terrain.group.visible=false;ter=new Terrain(F,S.tex);S.scene.add(ter.group)}
  S.frame();S.frame();const gap=[],busy=[],t0=now();let i=0,k=0,op=null,last=await raf(),c=0;
  while(now()-t0<ms){const a=now();if(dig){if(!k)op=F.beginDig(...sites[i%sites.length],BITE,{seed:i});const b=F.stepDig(op,grow(++k));ter.update(b);S.light.open(n===S.F.n?b:b.map(v=>Math.round(v*S.F.n/n)));S.renderer.shadowMap.needsUpdate=true;if(k===FRAMES){k=0;i++}}
    S.frame();const e=now(),t=await raf();if(c++>2){gap.push(t-last);busy.push(e-a)}last=t}
  const gl=S.renderer.getContext(),px=new Uint8Array(4),sy=[],t1=now();gl.bindFramebuffer(gl.FRAMEBUFFER,null);for(let j=0;j<12&&now()-t1<ms*.4;j++){const a=now();S.frame();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);sy.push(now()-a);await raf()}
  if(ter!==S.terrain){S.scene.remove(ter.group);S.terrain.group.visible=true}
  const g=stat(gap.length?gap:[0]);R.game.push({n,dig,frames:gap.length,gap:g,busy:stat(busy.length?busy:[0]),fps:gap.length?rd(1000/g.mean,1):0,sync:sy.length?stat(sy):null,bites:i})}
async function run(){
  $('go').disabled=true;const t0=now(),R={kind:'ipad',ua:navigator.userAgent,dpr:devicePixelRatio,screen:[screen.width,screen.height],inner:[innerWidth,innerHeight],touch:navigator.maxTouchPoints,date:new Date().toISOString(),clock:clockStep(),calib:[rd(calib())],prep:{},terrain:[],game:[],err:[]};window.__R=R;
  try{say('丘を作っています');await wait();const sites=makeSites(128,20),gl=canvasGL(256,180),mat=camera(256/180);gl.canvas.className='mini';{const e=gl.getExtension('WEBGL_debug_renderer_info');R.gpu=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
    for(const n of NS){const a=now(),raw=packField(makeField(n));R.prep[n]=rd(now()-a,0);
      for(const mode of['part','whole']){say(`${n}³ ${mode==='part'?'周辺だけ':'全体'}`);await wait();
        let W=new World({n,mode,raw,sink:new GLSink(gl)});const rr=await runRaf(W,sites,mat,{limit:2600*K,warm:1});W.sink.dispose();await wait();
        W=new World({n,mode,raw,sink:new GLSink(gl)});const tight=runTight(W,sites,{warm:2,stride:mode==='part'?1:7,limit:2000*K,after:()=>gl.flush()});W.sink.dispose();R.terrain.push({n,mode,raf:rr,tight});$('out').innerHTML=table(R)}}
    R.calib.push(rd(calib()));gl.canvas.remove();
    if(q.get('game')!=='0'){say('本番の描画の準備');await wait();const S=await stage({w:1194,h:834,opened:OPENED});S.renderer.domElement.className='big';S.look([-7,5.5,23],[0,3.2,0]);S.settleLight(20);
      for(const[n,dig,ms]of[[NGRID,false,3000],[NGRID,true,5000],[48,true,3000],[96,true,4000]]){say(`本番の描画 ${n}³`);await wait();await game(R,S,n,sites,dig,ms*K);$('out').innerHTML=table(R)}
      S.renderer.domElement.remove()}
  }catch(e){R.err.push(String(e&&e.stack||e))}
  R.ms=rd(now()-t0,0);const ok=R.terrain.filter(r=>r.mode==='part'&&r.tight.biteMean.p95<=T4).map(r=>r.n);R.limit4ms=ok.length?Math.max(...ok):null;
  $('out').innerHTML=table(R)+(R.err.length?`<p class="bad">とちゅうで止まりました：${R.err[0].slice(0,300)}</p>`:'')+`<p>時計の刻み ${R.clock} ms（粗いので、平均を見てください）／測るのにかかった時間 ${(R.ms/1000).toFixed(0)} 秒</p>`;
  $('json').hidden=$('copy').hidden=false;$('json').value=JSON.stringify(R);say(R.limit4ms?`おわり：4 ms に入るのは ${R.limit4ms}³ まで（周辺だけ作り直す方式）`:'おわり');$('go').disabled=false;$('go').textContent='もう一度';window.__done=true}
$('go').onclick=run;$('copy').onclick=async()=>{const j=$('json');j.select();try{await navigator.clipboard.writeText(j.value)}catch{document.execCommand('copy')}$('copy').textContent='写しました'};window.__loaded=true;
