/* K03 羽根を箱の裏へ隠す — 診断スクリプト（o17-remake 工程1）
 使い方:
   node K03.js stat   [B|P] [種,種] [回数] ["dx,dy;dx,dy"] [reset 0|1] [隠したまま振る px] [保存.json] [hid上限 秒]
        B=箱 P=クッション。dx,dy は「箱の絵の中心」から指をずらす px。reset=1 は毎回 猫を初期位置へ戻す対照。
        hid上限 はゲームを変えずに「見失い時間 EYE_P.hid を頭打ちにしたら」を試す実験（ページ内だけの上書き）。
   node K03.js scan   1回目だけを 見せる場所5×隠す場所5×物2 で調べる
   node K03.js probe  materials/probe_j1.md の K03 と同じ入力（床(-1.1,.17,.7)を±.35で振り、0.3秒後に箱の中心へ）
   node K03.js img    箱・種4・指は箱の中心の60px下。1回目と6回目を実マウスで撮る
   node K03.js img2   実マウスで 箱の裏から出てこない例（種2）とクッション4回目（種1）を撮る
 stat/scan/probe は canvas に PointerEvent を送る（本物の pointerdown/move の処理を通る）。実マウスとの一致は img/img2 の数値で確認する。
 記録: L=隠し始めから lost までの秒数。dur=lost から結果まで。clear=lost から視線が通るまで。hidE=結果の時に残っている EYE_P.hid。
       jump=sT が 10.4 へ飛んだ時刻（近づきすぎの短縮）。sweep=物のまわりを回った角度（符号=向き）。idleFor=idle に落ちた後 idle のままだった秒数（最大10）。 */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const inp=()=>{
 window.AudioContext=window.webkitAudioContext=undefined; // 音があると AU.mew が実時間で乱数の使い方を変え、同じ種でも結果がずれる
 const R=v=>v==null?null:Math.round(v*100)/100;
 const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:T.id,clientX:x,clientY:y,bubbles:true,cancelable:true}));
 let F=null;const T=window.T={id:77};T.setF=(x,y)=>{F=[x,y]};
 T.down=(x,y)=>{F=[x,y];ev('pointerdown',x,y)};T.move=(x,y)=>{F=[x,y];ev('pointermove',x,y)};T.up=()=>{ev('pointerup',...F);F=null};
 T.fin=()=>F;
 // 見せる：ワールドの床の点 w を画面へ写し、そこへ指を運んで左右に小さく振る（カメラが動いても絵の上の同じ場所）
 T.at=w=>{const p=project(w);return[Math.min(innerWidth-4,Math.max(4,p[0])),p[1]+lift()]};
 T.show=(w,amp=45,max=1200)=>{const q=T.at(w);if(!F)T.down(...q);else{const s=F.slice();for(let i=1;i<=18;i++){const q=T.at(w);T.move(s[0]+(q[0]-s[0])*i/18,s[1]+(q[1]-s[1])*i/18);G.step(1)}}
  const L0=LOG.length;for(let i=0;i<max;i++){if(ST==='watch'&&sT>.35&&EYE_P.see&&EYE_P.hid===0&&!cat.hold)return i/60;const q=T.at(w);T.move(q[0]+amp*Math.sin(i/60*6.283),q[1]);G.step(1)}return -1};
 T.hide=(obj,dx=0,dy=0,{n=12,max=960,jit=0}={})=>{const O=obj==='B'?BOX:POUF,p=project(O.c),s=F.slice(),tx=p[0]+dx,ty=p[1]+dy,a=[];
  const log=()=>{const b=blocked(cat.eyeW,FE.p);a.push({t:now,st:ST,sT,b:b?(b.c===BOX.c?'B':'P'):0,see:EYE_P.see,hid:EYE_P.hid,x:cat.px,z:cat.pz,f:FE.p.slice(),gz:X.gaze?X.gaze.slice():null,heard:EYE_P.heard})};
  const st0=ST,c0=[cat.px,cat.pz];for(let i=1;i<=n;i++){T.move(s[0]+(tx-s[0])*i/n,s[1]+(ty-s[1])*i/n);G.step(1);log()}
  let lost=ST==='lost';for(let i=0;i<max;i++){if(jit)T.move(tx+jit*Math.sin(i/60*12.566),ty);G.step(1);log();if(ST==='lost')lost=true;if(lost&&(ST==='found'||ST==='idle'||ST==='startle'))break;if(!lost&&i>240)break}
  const o={cat0:c0.map(R)},t0=a[0].t,f=q=>a.find(q),L=f(q=>q.st==='lost'),e=a[a.length-1];const B=f(q=>q.b),S=f(q=>!q.see);
  o.B=B?R(B.t-t0):null;o.see0=S?R(S.t-t0):null;o.end=e.st;const seq=[];a.forEach(q=>{if(seq[seq.length-1]!==q.st)seq.push(q.st)});o.seq=seq.join('>');o.nLost=seq.filter(s=>s==='lost').length;
  o.blkFrac=R(a.filter(q=>q.b).length/a.length);
  if(!L){o.end='nolost';o.f=e.f.map(R);return o}
  o.L=R(L.t-t0);const l=a.slice(a.indexOf(L));o.dur=R(e.t-L.t);const w=l.find(q=>Math.hypot(q.x-L.x,q.z-L.z)>.05);o.walk=w?R(w.t-L.t):null;
  let sw=0,d0=0,peek=0;const an=q=>Math.atan2(q.x-O.c[0],q.z-O.c[2]);for(let i=1;i<l.length;i++){let d=an(l[i])-an(l[i-1]);d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;sw+=d;d0+=Math.hypot(l[i].x-l[i-1].x,l[i].z-l[i-1].z)}
  o.sweep=R(sw);o.dist=R(d0);o.from=[R(L.x),R(L.z)];o.to=[R(e.x),R(e.z)];o.path=l.filter((q,i)=>i%30===0).map(q=>[R(q.x),R(q.z)]);
  const C=l.find(q=>!q.b);o.clear=C?R(C.t-L.t):null;o.hidC=C?R(C.hid):null;o.clrEnd=0;for(let i=l.length-1;i>=0&&!l[i].b;i--)o.clrEnd=R(e.t-l[i].t); // 終わりの直前、視線が通っていた秒数
  o.hidE=R(e.hid);const j=l.find((q,i)=>i&&q.st==='lost'&&l[i-1].st==='lost'&&q.sT-l[i-1].sT>.3);o.jump=j?R(j.t-L.t):null;o.f=e.f.map(R);const g=l.find(q=>q.t-L.t>.6);o.gz=g&&g.gz?g.gz.map(R):null;o.miss=miss;o.caught=caught;
  if(e.st==='idle'){let seeT=null,i=0,vis=0;for(;i<600;i++){G.step(1);const b=blocked(cat.eyeW,FE.p);if(!b)vis++;if(EYE_P.see&&seeT===null)seeT=i/60;if(ST!=='idle')break}o.idleFor=R(i/60);o.idleSee=seeT;o.idleVis=R(vis/60);o.idleTo=ST}
  if(e.st==='found'){const c=caught,n0=LOG.length;let i=0;for(;i<600&&caught===c&&ST!=='idle';i++)G.step(1);o.after=LOG.slice(n0-1).map(a=>a[1]).filter(a=>!/act|flick/.test(a)).map(a=>a.split('>')[1]).join('>');o.afterCatch=caught>c?R(i/60):null;o.afterT=R(i/60)}
  return o};
 T.reset=()=>{cat.px=0;cat.pz=.1;cat.yaw=.35;cat.yv=0;cat.spd=0;cat.hold=null;cat.air=null;cat.py=0;cat.sit=true;plantAll();EYE_P.hid=0;EYE_P.see=true;G.go('idle');};
};
const args=process.argv.slice(2),mode=args[0]||'stat';
async function stat(){const [,obj='B',seeds='1',N=8,pl='0,0;0,60',reset=0,jit=0,out='',cap=0]=args;const all=[];
 for(const seed of seeds.split(',').map(Number))for(const p of pl.split(';')){const[dx,dy]=p.split(',').map(Number);const g=await H.open({seed});
  try{await g.ev(inp);const r=await g.ev(([obj,N,dx,dy,reset,jit,cap])=>{const o=[];if(cap){const s0=G.step;G.step=(n,dt)=>{for(let i=0;i<n;i++){s0(1,dt);if(EYE_P.hid>cap)EYE_P.hid=cap}}}G.step(6);const W=obj==='B'?[-.7,.17,.9]:[.7,.17,.9];for(let k=0;k<N;k++){if(reset&&k){T.up();T.reset();G.step(30)}
    const s=T.show(W);if(s<0){o.push({k:k+1,end:'nowatch',st:ST});continue}const h=T.hide(obj,dx,dy,{jit});h.k=k+1;h.show=Math.round(s*100)/100;o.push(h);G.step(60)}return o},[obj,+N,dx,dy,+reset,+jit,+cap]);
   r.forEach(q=>all.push({seed,obj,dx,dy,...q}))}finally{await g.close()}}
 if(out)require('fs').writeFileSync(out,JSON.stringify(all));for(const q of all){const{path,cat0,...s}=q;console.log(JSON.stringify(s))}}
async function scan(){const g=await H.open({seed:5});try{await g.ev(inp);const r=await g.ev(()=>{const o=[];G.step(6);for(const obj of ['B','P'])for(const W of [[-.7,.9],[-1.1,.7],[-1.3,.2],[0,1.1],[-.3,1.4]])for(const [dx,dy] of [[0,0],[0,60],[-50,30],[60,30],[0,110]]){if(T.fin()){T.up();T.reset();G.step(30)}
   const s=T.show([obj==='B'?W[0]:-W[0],.17,W[1]]);if(s<0){o.push({obj,W,dx,dy,end:'nowatch'});continue}o.push({obj,W,dx,dy,s,...T.hide(obj,dx,dy)})}return o});
  for(const {path,cat0,...q} of r)console.log(JSON.stringify(q))}finally{await g.close()}}
async function probe(){for(const seed of [1,2,3,4]){const g=await H.open({seed});try{await g.ev(inp);const r=await g.ev(()=>{G.step(1);const W=[-1.1,.17,.7],a=T.at([-.75,.17,.7])[0]-T.at(W)[0],s=T.show(W,a);
   for(let i=0;i<18;i++){const q=T.at(W);T.move(q[0]+a*Math.sin((s+i/60)*6.283),q[1]);G.step(1)}const p=project(BOX.c),t=T.at([-1.78,.17,-.62]);return{s,...T.hide('B',t[0]-p[0],t[1]-p[1],{n:9})}});const{path,...q}=r;console.log(seed,JSON.stringify(q))}finally{await g.close()}}}
/* 実マウス版：T.show / T.hide と同じ手順を page.mouse で行う */
async function mShow(g,W,max=1200){for(let i=1,s=g.fin&&g.fin.slice();s&&i<=18;i++){const q=await g.ev(W=>T.at(W),W);await g.move(s[0]+(q[0]-s[0])*i/18,s[1]+(q[1]-s[1])*i/18);await g.step(1)}
 if(!g.fin)await g.down(...await g.ev(W=>T.at(W),W));
 for(let i=0;i<max;i++){const q=await g.ev(W=>[...T.at(W),ST==='watch'&&sT>.35&&EYE_P.see&&EYE_P.hid===0&&!cat.hold],W);if(q[2])return i/60;await g.move(q[0]+45*Math.sin(i/60*6.283),q[1]);await g.step(1)}return -1}
async function mHide(g,obj,dx,dy,shots=[]){const fs=require('fs'),os=require('os'),im=[],n0=(await g.log(400)).length;const p=await g.ev(o=>project(o==='B'?BOX.c:POUF.c),obj),s=g.fin.slice(),tx=p[0]+dx,ty=p[1]+dy;let f=0;const t0=(await g.state()).now;
 const shot=async()=>{if(shots.includes(f)){const q=os.tmpdir()+'/k03s.jpg';await g.still(q);im.push(fs.readFileSync(q))}};await shot();
 for(let i=1;i<=12;i++){await g.move(s[0]+(tx-s[0])*i/12,s[1]+(ty-s[1])*i/12);await g.step(1);f++;await shot()}
 const last=Math.max(0,...shots);let end=null,e=0;while(f<960&&!(end&&f>=last)){await g.step(1);f++;await shot();if(!end){const q=await g.ev(()=>ST);if(q==='found'||q==='idle'){end=q;e=f}}}
 return{im,end,t:+(e/60).toFixed(2),state:await g.state(),log:(await g.log(400)).filter(l=>+l.split(' ')[0]>=t0&&!/act|flick/.test(l)).join(' | ')}}
const D='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
/* 撮影する回だけ実マウス、間の回は stat と同じページ内イベントで早送り（pointerId はマウスの 1 にそろえる） */
const W_={B:[-.7,.17,.9],P:[.7,.17,.9]};
async function start(seed){const g=await H.open({seed});await g.ev(inp);await g.ev(()=>{T.id=1});await g.step(6);return g}
async function shoot(g,obj,k,dy,shots){const s=await mShow(g,W_[obj]);const c=await g.ev(()=>caught);const h=await mHide(g,obj,0,dy,shots);console.log(obj,'k',k,'show',s.toFixed(2),h.end,h.t,JSON.stringify(h.state),h.log);
 await g.ev(([c,f])=>{T.setF(...f);for(let i=0;i<600&&caught===c&&ST!=='idle';i++)G.step(1);G.step(60)},[c,g.fin]);return h.im}
async function skip(g,obj,n,dy){for(let i=0;i<n;i++)console.log('  早送り',await g.ev(([obj,dy,W])=>{const s=T.show(W);if(s<0)return'nowatch '+ST+' cat '+cat.px.toFixed(2)+','+cat.pz.toFixed(2);const h=T.hide(obj,0,dy);G.step(60);return h.end+' '+h.dur},[obj,dy,W_[obj]]));g.fin=await g.ev(()=>T.fin())}
async function img(){const T5=[0,72,156,252,390];const g=await start(4);try{const a=await shoot(g,'B',1,60,T5);await skip(g,'B',4,60);const b=await shoot(g,'B',6,60,T5);H.sheet([...a,...b],D+'K03_1_box_1st_vs_6th.jpg',5,1900)}finally{await g.close()}}
async function img2(){const fs=require('fs'),q=require('os').tmpdir()+'/k03s.jpg',im=[];let g=await start(2);
 try{await shoot(g,'B',1,60,[]);const s=await mShow(g,W_.B);await g.still(q);im.push(fs.readFileSync(q));console.log('箱の裏から出てこない例: 20秒振った結果（-1=watch に戻らず）',s,JSON.stringify(await g.state()))}finally{await g.close()}
 g=await start(1);try{await shoot(g,'P',1,60,[]);await skip(g,'P',2,60);im.push(...await shoot(g,'P',4,60,[90,390]))}finally{await g.close()}
 H.sheet(im,D+'K03_2_stuck_and_cushion.jpg',3,1900)}
({stat,scan,probe,img,img2})[mode]().catch(e=>{console.error(e);process.exit(1)});
