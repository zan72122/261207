/* K06 走っている途中で折り返す — 診断用。ゲーム本体は変更しない。
   node K06.js main      実マウスで同じ手口を8回（乱数の種1）。1回目と最後を画像にする
   node K06.js slow      実マウスで戻しだけ遅い版を1回、画像にする
   node K06.js seeds     種1〜3 × 8回（main と同じ手順。指の道すじは同じ計算。pointermove をページ内で送る）
   node K06.js sweep / sweep2 / sweep3 / sweep4   戻しの速さ / 切り返しの間 / 右への速さ / 指の向き替えのなめらかさ を変えて skid の率を数える（各6回）
   node K06.js tri       猫を見ずに左右へ大きく往復し続ける（40秒）
 1回の手順: 羽根を左で捕まえさせて猫を左に集める（tri 以外は x<=-1.9 までそろえる）→ 鼻先に羽根を置く → 右へ走らせる → 猫が走り出したら左へ切り返す */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),fs=require('fs'),path=require('path');
const OUT=process.env.K06_OUT||path.join(__dirname,'..','img'),TMP=process.env.K06_TMP||'/tmp/claude-0/s/818019334918/scratchpad/k06/fr',Y=+process.env.K06_Y||830;
const D={y:Y,xL:130,xR:1300,Vr:700,Vl:2400,thr:.9,lead:1.35,pause:0,ramp:0,pxMax:-.55,watchN:210};
// ページ内: 次の指の位置 next() と、1更新ごとの観察 after()
const install=(g,o)=>g.ev(o=>{const {y,xL,xR,Vr,Vl,thr,lead,pause,ramp,pxMax,watchN}=o;const wx=X=>project([X,FH,toWorld(683,y-lift())[2]])[0];
 const K=window.K6={x:xL,ph:'prep',w:0,res:[],R:null};let k=0,T,base,q,mx,n0,l0;
 K.next=()=>{const go2=(t,v)=>K.x+=Math.sign(t-K.x)*Math.min(Math.abs(t-K.x),v);
  if(K.ph==='prep'){K.tgt=(cat.px>pxMax||!['watch','joy','missed','bat'].includes(ST))?xL:wx(cat.px+lead);go2(K.tgt,14)}
  else if(K.ph==='run')go2(xR,Vr/60);else if(K.ph==='back'&&k>pause){if(ramp){const v=lerp(Vr,-Vl,clamp((k-pause)/60/ramp,0,1));K.x=clamp(K.x+v/60,xL,xR)}else go2(xL,Vl/60)}return K.x};
 K.after=()=>{k++;
  if(K.ph==='prep'){K.w++;if(ST==='watch'&&sT>.36&&urge>=.46&&cat.px<=pxMax&&Math.abs(K.tgt-K.x)<30&&Math.abs(aF())<.75){K.R={wait:+(K.w/60).toFixed(1),px0:+cat.px.toFixed(2)};K.w=0;K.ph='run';k=0;l0=LOG.length}}
  else if(K.ph==='run'){if(ST==='chase'&&cat.spd>=thr||k>200){T=now;base={px:cat.px,yaw:cat.yaw,gz:cat.yaw+S.hy.x};mx=cat.px;q={};n0=LOG.length;Object.assign(K.R,{st:ST,run:+(k/60).toFixed(2),spd:+cat.spd.toFixed(2),xt:Math.round(K.x),vs:+FE.vs[0].toFixed(2),d:+dF().toFixed(2),cd:+FE.flickCd.toFixed(1),miss,caught});K.ph='back';k=0}}
  else if(K.ph==='back'){const st=(n,c)=>{if(q[n]===undefined&&c)q[n]=+(now-T).toFixed(2)};mx=Math.max(mx,cat.px);
   st('flick',LOG.slice(n0).some(a=>/^flick/.test(a[1])));st('skid',ST==='skid');st('stop',cat.spd<.05);if(k===42)q.yaw42=+cat.yaw.toFixed(2);st('head',cat.yaw+S.hy.x<base.gz-.5);st('body',cat.yaw<base.yaw-.5);st('head3',cat.yaw+S.hy.x<base.gz-.3);st('body3',cat.yaw<base.yaw-.3);st('face',Math.abs(aF())<.5&&cat.yaw<base.yaw-.5);st('pounce',ST==='pounce');
   if(ST==='play'||ST==='missed'||k>=watchN){st(ST,true);Object.assign(K.R,q,{over:+(mx-base.px).toFixed(2),log:LOG.slice(l0).map(a=>a[1]).join(' ')});K.res.push(K.R);K.ph='prep'}}
  return[K.ph,k,K.res.length,K.w]}},o);
const show=rs=>rs.forEach((r,i)=>console.log(i+1,JSON.stringify(r).replace(/"/g,'')));
async function fast(o,reps,seed=1){const g=await H.open({seed});await g.down(D.xL,Y);await install(g,{...D,...o});
 const r=await g.ev(n=>{for(let i=0;i<60*12*n&&K6.res.length<n;i++){const x=K6.next();cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:pid,clientX:x,clientY:fin[1],bubbles:true,cancelable:true}));G.step(1);K6.after()}return K6.res},reps);
 if(g.errors.length)console.log('errors',g.errors);await g.close();return r}
// 実マウス。shots: {回: [折り返しからのコマ数]} を撮る（負は走っている間の最後＝0 として扱う）
async function mouse(o,reps,shots,seed=1){const g=await H.open({seed});await g.down(D.xL,Y);await install(g,{...D,...o});const im={};fs.mkdirSync(TMP,{recursive:true});
 const snap=async(r,f)=>{const p=path.join(TMP,`${r}_${f}.jpg`);await g.sheet(p,{n:1,cols:1,width:760});(im[r]=im[r]||[]).push(fs.readFileSync(p));const s=await g.state();console.log('  shot rep',r,'+'+(f/60).toFixed(2)+'s',s.st,s.sT,'cat',s.cat.join(','),'spd',(await g.ev(()=>cat.spd)).toFixed(2),'FE',s.FE[0])};
 let x=await g.ev(()=>K6.next());for(let i=0;i<60*(25+12*reps);i++){await g.move(x,Y);const[ph,k,n,,nx]=await g.ev(()=>{G.step(1);return[...K6.after(),K6.next()]});x=nx;if(ph==='back'&&shots[n+1]?.includes(k))await snap(n+1,k);if(n>=reps)break}
 const r=await g.ev(()=>K6.res);if(g.errors.length)console.log('errors',g.errors);await g.close();return[r,im]}
const rate=r=>{const run=r.filter(a=>a.st==='chase'),s=run.filter(a=>a.skid!==undefined),m=k=>{const v=run.map(a=>a[k]).filter(v=>v!==undefined).sort((a,b)=>a-b);return v.length?v[v.length>>1]:'-'};return`走行中の折り返し ${run.length}（うち画面端に着いてから ${run.filter(a=>a.xt>=D.xR).length}） / skid ${s.length}（端 ${s.filter(a=>a.xt>=D.xR).length}） | 中央値 over ${m('over')} head ${m('head')} face ${m('face')} pounce ${m('pounce')} | 捕獲 ${r.filter(a=>a.play!==undefined).length} 空振り ${r.filter(a=>a.missed!==undefined).length}`};
module.exports={fast,mouse,show,rate,D};
if(require.main===module)(async()=>{const m=process.argv[2]||'main';
 if(m==='main'){const f=[0,6,14,24,36,50];const[r,im]=await mouse({pxMax:-1.9},8,{1:f,8:f});show(r);console.log(rate(r));H.sheet([...im[1],...(im[8]||[])],path.join(OUT,'K06_1kaime_8kaime.jpg'),6,2100)}
 if(m==='slow'){const[r,im]=await mouse({pxMax:-1.9,Vl:700},1,{1:[0,12,24,40,60,80]});show(r);H.sheet(im[1],path.join(OUT,'K06_osoi_modoshi.jpg'),6,2100)}
 if(m==='seeds')for(const s of[1,2,3]){const r=await fast({pxMax:-1.9},8,s);console.log('種',s,rate(r));show(r)}
 if(m==='sweep'){for(const Vl of[500,700,900,1100,1300,1500,1800,2400,3600])console.log('戻し',Vl,'px/s',rate(await fast({pxMax:-1.9,Vl},6)));
 }
 if(m==='sweep2'){for(const pause of[3,6,9,12])console.log('折り返しで',(pause/60).toFixed(2),'秒止まる',rate(await fast({pxMax:-1.9,pause},6)))}
 if(m==='sweep3'){for(const Vr of[400,500,600,900,1200])console.log('右へ',Vr,'px/s',rate(await fast({pxMax:-1.9,Vr},6)))}
 if(m==='sweep4')for(const ramp of[.05,.1,.15,.2,.3])console.log('向きを変えるのに',ramp,'秒かかる指',rate(await fast({pxMax:-1.9,ramp},6)));
 if(m==='tri')for(const V of[400,600,800,1000,1300,1600,2000,3000]){const g=await H.open({seed:1});await g.down(150,850);await g.step(30);
  const r=await g.ev(V=>{let x=150,d=1,t=0,run=0,l=LOG.length;for(let i=0;i<2400;i++){x+=d*V/60;let f=0;if(x>=1216){x=1216;d=-1;f=1}else if(x<=150){x=150;d=1;f=1}cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:pid,clientX:x,clientY:850,bubbles:true}));if(f){t++;if(ST==='chase'&&cat.spd>.7)run++}G.step(1)}const c=k=>LOG.slice(l).filter(a=>a[1].includes(k)).length;return{turns:t,catRunning:run,flick:c('flick@'),skid:c('>skid'),chase:c('>chase'),reaim:c('>reaim'),pounce:c('>pounce'),caught}},V);console.log('往復',V,'px/s',JSON.stringify(r));await g.close()}
})()
