// 起動と毎コマの進行。重い時は画質を段々に落として、動きを保つ
'use strict';
(async()=>{const cv=document.getElementById('c'),ld=document.getElementById('ld'),Q=new URLSearchParams(location.search);if(Q.has('shot'))window.KEEP=1;
const bytes=async(n,f)=>{const e=document.getElementById('d_'+n);if(e){const s=e.textContent;let b;if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(s);else{const a=atob(s);b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);}e.remove();return b;}return new Uint8Array(await(await fetch(f)).arrayBuffer());};
const inflate=async b=>b[0]===0x78?new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()):b;
const T0=performance.now(),W=window.W=new World(cv);await W.load(await bytes('world','/build/world.bin'),await inflate(await bytes('vine','/assets/vine.bin')),p=>ld.style.setProperty('--p',p*.7));
const PM=window.PM=new PrincessMesh(W,await inflate(await bytes('princess','/assets/princess.bin'))),RG=window.RG=new Rig(PM);RG.update(1/60);ld.style.setProperty('--p',.85);
const SK=window.SK=new Silks(W),BD=window.BD=new Birds(W),WA=new Water(W),LT=window.LT=new Lights(W),S=window.S=new Snd(),CM=window.CM=new Cam();W.actors.push(PM,new Mark(W,()=>window.PL),BD,LT,WA,SK);const PL=window.PL=new Play(W,RG,SK,BD,WA,CM,S,LT,PM);
window.hangAll=l=>{l.forEach(([i,k])=>{SK.hang(i,k);PL.at[k]=i;PL.shine(k,1,1);});PL.hung=PL.at.filter(x=>x>=0).length;for(let q=0;q<150;q++)SK.update(1/60);W.exp=EXP0*(1+.16*PL.hung/8);};
// 画質の段：[描く画素の上限(百万), MSAA, 映り込みの倍率, 光の筋]
const TIER=[[2.4,4,.5,4],[1.7,4,.5,4],[1.25,4,.4,6],[.95,2,.33,6],[.70,2,0,0],[.50,1,0,0]];const D=window.D={tier:Q.has('tier')?+Q.get('tier'):1,ms:16,n:0,hist:[],lock:Q.has('tier')||Q.has('shot')};
D.T=TIER;const size=D.size=()=>{const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio||1,2),t=TIER[D.tier];let k=r;if(w*h*k*k>t[0]*1e6)k=Math.sqrt(t[0]*1e6/(w*h));const a=Math.max(2,Math.round(w*k)),b=Math.max(2,Math.round(h*k));if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;}W.q.ms=t[1];W.q.mir=t[2];W.q.sh=t[3];return[a,b];};
const H=new Hands(cv,CM,(x,y)=>PL.tap(x,y,cv.clientWidth,cv.clientHeight),()=>{S.start();PL.idle=0;});window.H=H;
const step=window.step=dt=>{PL.update(dt);RG.update(dt);SK.update(dt);BD.update(dt,[RG.bx,0,RG.bz],()=>PL.hand());CM.update(dt,[RG.bx,0,RG.bz],RG.sp>.1,H.held);};
const draw=window.draw=(dt=1/60)=>{const[w,h]=size();W.render(CM.get(w,h),dt,w,h);};
step(1/60);for(let i=0;i<30;i++)SK.update(1/60);draw(0);W.g.finish();draw(0);D.load=performance.now()-T0;ld.style.setProperty('--p',1);
// 撮影用
window.shot=(o={},w=innerWidth,h=innerHeight)=>{cv.width=w;cv.height=h;const t=TIER[D.tier];W.q.ms=t[1];W.q.mir=t[2];W.q.sh=t[3];const c=o.e?{e:o.e,t:o.t,fov:o.fov||46}:CM.get(w,h);W.render(c,o.dt===undefined?1/60:o.dt,w,h);if(o.twice)W.render(c,0,w,h);W.g.finish();return cv.toDataURL('image/png');};
window.pose=(o={})=>{PL.greet=0;PL.pk=null;RG.place(o.x||0,o.z||0,o.yaw||0);RG.sp=0;RG.goal=null;RG.face=null;RG.walkW=0;RG.gaze=o.gaze||null;RG.set(o.pose||'idle',o.ov);RG.v.set(RG.tg);RG.vv.fill(0);if(o.walk){const s=Math.sin(o.yaw||0),c=Math.cos(o.yaw||0);RG.place((o.x||0)-s*o.walk*1.05,(o.z||0)-c*o.walk*1.05,o.yaw||0);RG.go((o.x||0)+s*3,(o.z||0)+c*3);}for(let i=0;i<Math.round((o.walk||1.2)*60);i++)RG.update(1/60);RG.blinkV=0;RG.blinkT=9;RG.update(1/60);};
if(Q.has('shot')){ld.remove();window.READY=1;return;}
setTimeout(()=>{ld.classList.add('off');setTimeout(()=>ld.remove(),1500);},120);
/* 検査用：絵を間引いて、触れ方の判定だけを速く回す */const lazy=+Q.get('lazy')||0;let lazyT=0;let last=performance.now(),slow=0,fast=0,vis=true;document.addEventListener('visibilitychange',()=>{vis=!document.hidden;last=performance.now();if(!vis&&S.ok)S.c.suspend();else if(S.ok)S.c.resume();});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),400);});
const loop=now=>{requestAnimationFrame(loop);if(!vis)return;const real=now-last;last=now;const dt=Math.min(real/1000,.05);D.ms+=(real-D.ms)*.06;D.n++;D.hist.push(real);if(D.hist.length>600)D.hist.shift();
  // 24 ミリ秒を越え続けたら一段下げ、十分に余れば一段上げる（上げるのは一度だけ試す）
  if(!D.lock&&D.n>6&&real>140){if(++D.jam>=3&&D.tier<TIER.length-1){D.tier=Math.min(TIER.length-1,D.tier+2);D.jam=0;D.n=0;D.ms=18;}}else D.jam=0;
  if(!D.lock&&D.n>50){if(D.ms>24){slow+=real;fast=0;}else{slow=Math.max(0,slow-real);if(D.ms<17.6)fast+=real;}if(slow>900&&D.tier<TIER.length-1){D.tier++;slow=0;fast=-1e9;D.n=20;D.ms=18;}else if(fast>9000&&D.tier>0&&!D.up){D.tier--;D.up=1;fast=0;D.n=20;}}
  let r=dt;while(r>1e-4){const h=Math.min(r,1/40);step(h);r-=h;}if(lazy&&now-lazyT<lazy){const[w,h]=size(),c=CM.get(w,h);W.view(c,w,h);return;}lazyT=performance.now();draw(dt);if(lazy)lazyT=performance.now();};requestAnimationFrame(loop);window.READY=1;})().catch(e=>{console.error(e);window.ERR=String(e.stack||e);});
