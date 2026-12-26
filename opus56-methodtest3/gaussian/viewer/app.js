// 本番ビューワー：読み込み → ワーカーで展開と深度ソート → 描画。操作・自動軽量化・計測
(()=>{'use strict';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),cv=$('c');
// 画角：注視点・目・画角（縦）・絞り。人の目線の高さと、花を覗き込む高さから選んだ
const VIEWS=[
 ['全景',{e:[.42,1.36,3.55],t:[-.07,1.03,0],f:41,a:.0045}],
 ['人物',{e:[-.10,1.40,1.95],t:[-.03,1.33,.05],f:27,a:.0045}],
 ['横顔と雫',{e:[-.36,1.58,1.42],t:[-.19,1.445,.14],f:28,a:.004}],
 ['顔',{e:[-.50,1.60,.86],t:[-.015,1.562,.03],f:19,a:.0035}],
 ['ドレス',{e:[.95,.72,1.95],t:[.10,.55,.10],f:36,a:.0045}],
 ['濡れた石畳',{e:[.42,.52,2.75],t:[.0,.16,.75],f:44,a:.004}],
 ['花と葉',{e:[-1.05,.98,1.75],t:[-2.0,.78,.55],f:34,a:.006}],
 ['ガラス屋根',{e:[.25,1.15,2.9],t:[-.55,3.2,-1.7],f:62,a:.0}],
 ['奥から',{e:[-.72,1.62,-4.3],t:[.05,1.15,.3],f:44,a:.0045}]];
const fail=(m)=>{$('msg').textContent=m;$('bar').style.display='none';$('load').classList.remove('off');};
const prog=(p,m)=>{$('bar').firstChild.style.width=(p*100|0)+'%';if(m)$('msg').textContent=m;};
// ---- ワーカー（展開と並べ替え）----
const SRC=`${makeSorter}\n${makeWasmSorter}\nconst SORT_WASM='${SORT_WASM}';\n${decodeGSP}\n`+`const b64=${(s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),r=new Uint8Array(b.length);for(let i=0;i<b.length;i++)r[i]=b.charCodeAt(i);return r;}).toString()};
let S,parts=[];const post=(m,t)=>self.postMessage(m,t);
self.onmessage=async(e)=>{const m=e.data;try{
 if(m.k==='part'){parts.push(b64(m.s));post({k:'prog',p:.1+.5*parts.length/m.n});if(parts.length===m.n){const t0=performance.now();const st=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));parts=[];const buf=await new Response(st).arrayBuffer();const t1=performance.now();post({k:'prog',p:.75});load(buf,t1-t0);}}
 else if(m.k==='raw')load(m.buf,0);
 else if(m.k==='sort'){const t=performance.now();const ix=S.sort(m.V,m.fx,m.fy,m.W,m.H,.08,m.lod);post({k:'order',ix,ms:performance.now()-t,id:m.id,lod:m.lod},[ix.buffer]);}
}catch(x){post({k:'err',m:String(x&&x.message||x)});}};
function load(buf,ung){const t=performance.now();const d=decodeGSP(buf);let kind='wasm';try{S=makeWasmSorter(SORT_WASM);S.init(d.pos,d.rank,d.mirror);}catch(e){kind='js';S=makeSorter();S.init(d.pos,d.rank,d.mirror);}const ms=performance.now()-t;const o={k:'data',n:d.n,fix:d.fix,mir:d.mirror.length,tex:d.tex,env:d.env,sunD:d.sunD,sunC:d.sunC,bytes:d.bytes,ung,ms,kind,js:S.bytes||d.pos.byteLength+d.rank.byteLength+d.mirror.byteLength+(d.n+d.mirror.length)*6};post(o,[d.tex.buffer,d.env.buffer]);}`;
let wk;try{wk=new Worker(URL.createObjectURL(new Blob([SRC],{type:'text/javascript'})));}catch(e){fail('並べ替え用のワーカーを起動できませんでした（'+e.message+'）');return;}
let gs;try{gs=new GS(cv);}catch(e){fail('この端末では WebGL2 を使えないため表示できません。');return;}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('描画の記憶域が足りず止まりました。軽い版（lite.html）をお試しください。');});
const stat={n:0,ix:0,sort:0,frame:0,fps:0,bytes:0,js:0,tex:0,dec:0,ung:0};window.__gs={gs,stat,VIEWS,ready:false};
// ---- カメラ ----
const cur={t:[0,1.1,0],y:0,p:0,d:4,f:41,a:.01},goal={...cur};let fly=null;
const toSph=v=>{const d=v.e.map((x,i)=>x-v.t[i]),r=Math.hypot(...d);return{t:[...v.t],y:Math.atan2(d[0],d[2]),p:Math.asin(d[1]/r),d:r,f:v.f,a:v.a};};
const eyeOf=c=>[c.t[0]+Math.sin(c.y)*Math.cos(c.p)*c.d,c.t[1]+Math.sin(c.p)*c.d,c.t[2]+Math.cos(c.y)*Math.cos(c.p)*c.d];
// 目は温室の中・床の上に留める。はみ出す向きでは距離を縮める（壁や地面の裏へ出ない）
const LO=[-3.25,.10,-8.7],HI=[3.25,3.7,6.2];
function room(c){const u=[Math.sin(c.y)*Math.cos(c.p),Math.sin(c.p),Math.cos(c.y)*Math.cos(c.p)];let m=c.d;for(let i=0;i<3;i++){if(u[i]>1e-5)m=Math.min(m,(HI[i]-c.t[i])/u[i]);else if(u[i]<-1e-5)m=Math.min(m,(LO[i]-c.t[i])/u[i]);}
 if(m<c.d&&u[1]<0&&m===(LO[1]-c.t[1])/u[1])c.p=Math.asin(clamp((LO[1]-c.t[1])/c.d,-1,1));else c.d=Math.max(.3,m);
 const e=eyeOf(c),R=e[1]>1.42?.17:e[1]>1.0?.24:.24+.42*(1-e[1]/1.0),q=Math.hypot(e[0],e[2]);if(q<R&&e[1]<1.8){c.d+=(R-q)*1.05;}}
let cat=0;function setView(i,cut){const g=toSph(VIEWS[i][1]);cat=i;aBase=g.a;if(innerWidth<innerHeight){const k=[1.35,1.12,1.1,1.12,1.25,1.1,1.1,1,1.15][i];g.d*=k;if(i===0){g.f=52;}}[...$('views').children].forEach((b,j)=>b.setAttribute('aria-current',j===i));
 while(g.y-cur.y>Math.PI)g.y-=2*Math.PI;while(g.y-cur.y<-Math.PI)g.y+=2*Math.PI;Object.assign(goal,g,{t:[...g.t]});if(cut){Object.assign(cur,g,{t:[...g.t]});fly=null;}else fly={s:performance.now(),d:reduce?1:1700,a:{...cur,t:[...cur.t]}};dirty=true;}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;let aBase=.01,dirty=true;
VIEWS.forEach(([n],i)=>{const b=document.createElement('button');b.textContent=n;b.title=`${i+1} キー`;b.onclick=()=>setView(i);$('views').append(b);});
// ---- 操作 ----
const pts=new Map();let pinch=0,mid=null;const free=()=>{fly=null;[...$('views').children].forEach(b=>b.setAttribute('aria-current',false));$('hint').style.opacity=0;};
function pan(dx,dy){const k=goal.d*Math.tan(goal.f*Math.PI/360)*2/cv.clientHeight;const r=[Math.cos(goal.y),0,-Math.sin(goal.y)],u=[-Math.sin(goal.y)*Math.sin(goal.p),Math.cos(goal.p),-Math.cos(goal.y)*Math.sin(goal.p)];
 for(let i=0;i<3;i++)goal.t[i]+=(-dx*r[i]+dy*u[i])*k;goal.t[0]=clamp(goal.t[0],-2.7,2.7);goal.t[1]=clamp(goal.t[1],.05,3.4);goal.t[2]=clamp(goal.t[2],-7.5,4.8);}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);cv.classList.add('g');cv.focus({preventScroll:true});if(fly){Object.assign(goal,cur,{t:[...cur.t]});}free();pinch=0;mid=null;});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
 if(pts.size===1){const dx=n[0]-o[0],dy=n[1]-o[1];if(e.buttons&6||e.shiftKey)pan(dx,dy);else{const s=.0052*Math.min(1,.45+goal.d*.2);goal.y-=dx*s;goal.p=clamp(goal.p+dy*s,-1.15,1.35);}}
 pts.set(e.pointerId,n);if(pts.size===2){const[a,b]=[...pts.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch){goal.d=clamp(goal.d*pinch/l,.32,9);pan(m[0]-mid[0],m[1]-mid[1]);}pinch=l;mid=m;}room(goal);dirty=true;});
const up=e=>{pts.delete(e.pointerId);pinch=0;if(!pts.size)cv.classList.remove('g');};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(fly)Object.assign(goal,cur,{t:[...cur.t]});free();goal.d=clamp(goal.d*Math.exp(clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0011),.32,9);room(goal);dirty=true;},{passive:false});
const keys=new Set();addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(k>='1'&&k<=String(VIEWS.length))setView(+k-1);else if(k==='h')document.body.classList.toggle('clean');else if(k==='p')shoot();else if(k==='r'){$('iSpin').checked=!$('iSpin').checked;}else if('wasdqe'.includes(k)||k.startsWith('arrow')){keys.add(k);free();}else return;e.preventDefault();});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
// ---- 調整 ----
const ui={lod:1,size:1,ap:.3,ex:1,mo:1};let auto={res:1,lod:1};
const read=()=>{ui.lod=$('iN').value/100;ui.size=$('iS').value/100;ui.ap=$('iA').value/30;ui.ex=$('iE').value/100;ui.mo=$('iM').value/100;const l=Math.min(ui.lod,auto.lod);$('oN').textContent=stat.n?`${(stat.keep(l)/1e4).toFixed(0)}万`:'';$('oS').textContent=`${ui.size*100|0}%`;$('oA').textContent=ui.ap?`${(ui.ap*100).toFixed(0)}%`:'なし';$('oE').textContent=`${ui.ex*100|0}%`;$('oM').textContent=ui.mo?`${ui.mo*100|0}%`:'止める';dirty=true;};
for(const i of['iN','iS','iA','iE','iM'])$(i).addEventListener('input',()=>{read();if(i==='iN')need=true;});$('iAuto').onchange=()=>{auto={res:1,lod:1};hist.length=0;need=dirty=true;read();};
$('bset').onclick=()=>{const c=$('ctl');c.hidden=!c.hidden;$('bset').setAttribute('aria-expanded',!c.hidden);};$('bshot').onclick=()=>shoot();
// ---- 並べ替えの依頼 ----
let busy=false,need=true,sid=0,lastV=null,ordLod=1;const lodNow=()=>Math.min(ui.lod,auto.lod);
function askSort(cam,W,H){const V=cam.V;let mv=9;if(lastV){mv=0;for(let i=0;i<16;i++)mv=Math.max(mv,Math.abs(V[i]-lastV[i]));}if(busy||(!need&&mv<.0025))return;busy=true;need=false;lastV=new Float32Array(V);wk.postMessage({k:'sort',V:lastV,fx:cam.fx,fy:cam.fy,W,H,lod:lodNow(),id:++sid});}
wk.onmessage=({data:m})=>{if(m.k==='prog')prog(m.p,m.p>.6?'光を並べています':0);else if(m.k==='err')fail('読み込みに失敗しました：'+m.m);
 else if(m.k==='data'){try{gs.setData({n:m.n,tex:m.tex,env:m.env,sunD:m.sunD,sunC:m.sunC});}catch(e){fail('GPU へ送れませんでした：'+e.message);return;}stat.n=m.n;stat.mir=m.mir;stat.bytes=m.bytes;stat.js=m.js;stat.tex=m.tex.byteLength;stat.dec=m.ms;stat.ung=m.ung;stat.kind=m.kind;stat.keep=l=>m.fix+(m.n-m.fix)*l;prog(1,'');gs.d=null;start();}
 else if(m.k==='order'){gs.setOrder(m.ix);ordLod=m.lod;stat.ix=m.ix.length;stat.sort=m.ms;busy=false;dirty=true;if(waitOrder){const f=waitOrder;waitOrder=null;f();}}};
let waitOrder=null;
// ---- 描画の輪 ----
const hist=[];let tPrev=0,simT=0,shown=false,lastSub=0,still=0;
function apply(cam,W,H,k=1){Object.assign(gs.o,{aperture:cur.a*ui.ap,focusD:cur.d,expo:1.12*ui.ex,lodScale:ui.size,motion:ui.mo,lodF:Math.max(ordLod,.004)});gs.time=simT;gs.render(cam);}
function step(now){requestAnimationFrame(step);if(paused)return;const dt=Math.min(.1,(now-tPrev)/1000||.016),raw=now-tPrev;tPrev=now;
 if(keys.size){const s=dt*1.1,f=[-Math.sin(goal.y),0,-Math.cos(goal.y)],r=[Math.cos(goal.y),0,-Math.sin(goal.y)];const g=(a,b)=>(keys.has(a)||keys.has(b)?1:0);const F=g('w','arrowup')-g('s','arrowdown'),R=g('d','arrowright')-g('a','arrowleft'),U=g('e','')-g('q','');for(let i=0;i<3;i++)goal.t[i]+=(F*f[i]+R*r[i])*s;goal.t[1]+=U*s;goal.t=[clamp(goal.t[0],-2.7,2.7),clamp(goal.t[1],.05,3.4),clamp(goal.t[2],-7.5,4.8)];room(goal);}
 if($('iSpin').checked&&!pts.size&&!fly){goal.y+=dt*.10;const w=toRoom(goal);dirty=true;}
 if(fly){const x=clamp((now-fly.s)/fly.d,0,1),e=x*x*x*(x*(x*6-15)+10);const A=fly.a;for(const k of['y','p','f','a'])cur[k]=A[k]+(goal[k]-A[k])*e;cur.d=Math.exp(Math.log(A.d)+(Math.log(goal.d)-Math.log(A.d))*e)+Math.sin(Math.PI*e)*.35*Math.min(1,Math.abs(goal.y-A.y));for(let i=0;i<3;i++)cur.t[i]=A.t[i]+(goal.t[i]-A.t[i])*e;room(cur);if(x>=1)fly=null;dirty=true;}
 else{const e=1-Math.exp(-dt*11);let m=0;for(const k of['y','p','d','f','a']){const q=(goal[k]-cur[k])*e;cur[k]+=q;m+=Math.abs(q);}for(let i=0;i<3;i++){const q=(goal.t[i]-cur.t[i])*e;cur.t[i]+=q;m+=Math.abs(q);}if(m>1e-5)dirty=true;}
 if(ui.mo>0){simT+=dt;dirty=true;}if(!dirty)return;dirty=false;
 const dpr=Math.min(devicePixelRatio||1,maxDpr)*auto.res,W=Math.max(2,Math.round(cv.clientWidth*dpr)),H=Math.max(2,Math.round(cv.clientHeight*dpr));if(!W||!H)return;gs.resize(W,H);
 const cam=lookAt(eyeOf(cur),cur.t,cur.f,W,H);askSort(cam,W,H);if(!gs.count)return;apply(cam,W,H);if(!shown){shown=true;__gs.ready=true;$('load').classList.add('off');setTimeout(()=>$('hint').style.opacity=0,6500);}
 if(raw<1000){hist.push(raw);if(hist.length>40)hist.shift();}
 if(now-lastSub>500&&hist.length>6){lastSub=now;const s=[...hist].sort((a,b)=>a-b)[hist.length>>1];stat.frame=s;stat.fps=1000/s;
  if($('iAuto').checked&&hist.length>=12&&!document.hidden){ // 24fps を切れば解像度→個数の順に落とし、余裕があれば逆順に戻す
   if(s>42){if(auto.res>.62)auto.res=Math.max(.6,auto.res*.86);else if(auto.lod>.16){auto.lod=Math.max(.15,auto.lod*.75);need=true;}hist.length=0;}else if(s<19){if(auto.lod<1){auto.lod=Math.min(1,auto.lod*1.2);need=true;hist.length=0;}else if(auto.res<1){auto.res=Math.min(1,auto.res*1.12);hist.length=0;}}read();}
  $('sub').textContent=`三次元ガウス ${(stat.n/1e4).toFixed(0)}万個　描いているのは ${(stat.ix/1e4).toFixed(0)}万（鏡像を含む）`;
  if(!$('ctl').hidden)$('st').textContent=`描画 ${stat.frame.toFixed(1)} ms（${stat.fps.toFixed(0)} fps）\n並べ替え ${stat.sort.toFixed(0)} ms（別スレッド）\n画素 ${gs.W}×${gs.H}\nGPU へ渡した量 ${(stat.tex/1048576).toFixed(0)} MB`;}}
const toRoom=c=>{room(c);return c;};let paused=false;const maxDpr=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)?1.25:1.5;
// 撮影：全数・2倍解像度で一枚だけ描いて保存する
async function shoot(){if(!shown||paused)return;paused=true;$('bshot').textContent='撮影中';await new Promise(r=>setTimeout(r,30));while(busy)await new Promise(r=>setTimeout(r,20));
 const k=Math.min(2,4096/Math.max(cv.clientWidth,cv.clientHeight)),W=Math.round(cv.clientWidth*k),H=Math.round(cv.clientHeight*k),sv={...auto};auto={res:1,lod:1};gs.resize(W,H);const cam=lookAt(eyeOf(cur),cur.t,cur.f,W,H);
 await new Promise(r=>{waitOrder=r;need=true;askSort(cam,W,H);});apply(cam,W,H);await new Promise(r=>cv.toBlob(b=>{if(b){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ガラスの温室と雨上がりのプリンセス.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}r();},'image/png'));auto=sv;need=dirty=true;hist.length=0;$('bshot').textContent='撮影';paused=false;}
Object.assign(__gs,{setView,cur,goal,ui,auto:()=>auto,lookAt,eyeOf,shoot,set time(t){simT=t;}});
function start(){const q=new URLSearchParams(location.search||location.hash.slice(1));for(const[k,i]of[['n','iN'],['ap','iA'],['ex','iE'],['mo','iM'],['size','iS']])if(q.has(k))$(i).value=q.get(k);if(q.has('auto'))$('iAuto').checked=q.get('auto')!=='0';read();setView(clamp((+q.get('v')||1)-1,0,VIEWS.length-1),true);if(reduce){$('iM').value=0;read();}requestAnimationFrame(t=>{tPrev=t;requestAnimationFrame(step);});}
addEventListener('resize',()=>{need=dirty=true;});document.addEventListener('visibilitychange',()=>{hist.length=0;dirty=true;});
// ---- 読み込み ----
const ds=[...document.querySelectorAll('script.gsd')];if(ds.length){if(typeof DecompressionStream==='undefined'){fail('このブラウザは古く、圧縮データを展開できません。新しい版でお開きください。');return;}let i=0;(function next(){if(i>=ds.length)return;const s=ds[i].textContent;ds[i].remove();i++;prog(.1*i/ds.length);wk.postMessage({k:'part',s,n:ds.length});setTimeout(next,0);})();}
else fetch(new URLSearchParams(location.search).get('src')||'scene.gsp').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>wk.postMessage({k:'raw',buf:b},[b])).catch(e=>fail('scene.gsp を読めませんでした（'+e.message+'）'));
})();
