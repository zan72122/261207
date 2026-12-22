/* K09 なでる途中で指を外す — 使い方: node K09.js <release|slide|rapid|long|verify|map|play|shotA|shotB|two|same|mask> [seed]
 入力はすべて実マウス。1 step=1/60 秒。計測は描画なし、shot だけ描画する。 */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const IMG='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
const [,,mode='release',seed='1']=process.argv;
const r2=v=>v==null?null:+v.toFixed(2);
async function setup(){const g=await H.open({seed:+seed});
  await g.ev(()=>{window.MEW=[];const m=AU.mew;AU.mew=function(k){MEW.push([+now.toFixed(2),k]);return m.call(this,k)};window.HRT=0;const seen=new WeakSet();
    window.countH=()=>{for(const p of parts)if(p.k===2&&!seen.has(p)){seen.add(p);HRT++}};
    // 頭の正面と「羽根・カメラ・指」のなす角（度）
    window.ang=t=>{const f=norm([rig.hm[8],rig.hm[9],rig.hm[10]]),q=norm(sub(t,cat.headW));return Math.acos(clamp(dot(f,q),-1,1))*57.3};
    // n コマ進め、状態の変わり目・目の開き・向きを記録
    window.trace=(n)=>{const o=[];let ps=ST;const t0=now;for(let i=0;i<n;i++){G.step(1);countH();if(ST!==ps||(i%6===5)){o.push({t:now-t0,st:ST,up:S.up.x,ti:S.ti.x,hy:S.hy.x,fe:ang(FE.p),cam:ang(camS.p),purr:AU.purr,urge,off:sD.off||0});ps=ST}}return o}});
  return g}
const head=async g=>{const p=await g.ev(()=>project(cat.headW));return[p[0],p[1]-10]};
const flow=(tr,from)=>{const s=[[from,0]];for(const q of tr)if(q.st!==s[s.length-1][0])s.push([q.st,q.t]);return s.map(a=>a[0]+(a[1]?'@'+a[1].toFixed(2):'')).join('>')};
const first=(tr,f)=>{const q=tr.find(f);return q?r2(q.t):null};
(async()=>{
if(mode==='release'||mode==='slide'){
  const g=await setup(),rows=[];await g.step(120);
  for(let i=1;i<=8;i++){
    const [x,y]=await head(g),b=await g.state();const m0=await g.ev(()=>MEW.length),h0=await g.ev(()=>HRT);
    await g.down(x,y);const on=await g.ev(()=>!!petP);
    let tr=[];for(let k=0;k<5;k++){await g.move(x+(k%2?20:-20),y);tr=tr.concat((await g.ev(()=>trace(6))).map(q=>({...q,t:q.t+k*.1})))}
    const h1=await g.ev(()=>HRT);let sw=null,fx=null;
    if(mode==='slide'){const s=g.fin.slice(),dir=x<683?1:-1;for(let k=1;k<=34;k++){await g.move(s[0]+dir*12*k,s[1]+k*4);await g.ev(()=>G.step(1));if(sw===null&&await g.ev(()=>FE.down)){sw=k;const hd=await head(g);fx=Math.round(Math.hypot(g.fin[0]-hd[0],g.fin[1]-hd[1]-10));break}}
      // 切り替わったら、その場で羽根を左右に振り続ける
      const c=g.fin.slice();let q=[];for(let k=0;k<30;k++){await g.move(c[0]+dir*60*Math.sin(k*.9),c[1]+40);q=q.concat((await g.ev(()=>trace(6))).map(v=>({...v,t:v.t+k*.1})))}
      tr={pet:tr,post:q};await g.up()}
    else{await g.up();tr={pet:tr,post:await g.ev(()=>trace(180))}}
    const p=tr.post,e=await g.state(),at=t=>p.reduce((a,q)=>Math.abs(q.t-t)<Math.abs(a.t-t)?q:a,p[0]);
    rows.push({n:i,before:b.st,on,petUp:r2(tr.pet[tr.pet.length-1].up),swFrame:sw,swPx:fx,watch:first(p,q=>q.st!=='pet'),eyes:first(p,q=>q.up>.7),hearts:[h1-h0,(await g.ev(()=>HRT))-h1],mews:(await g.ev(n=>MEW.slice(n).map(a=>a[1]),m0)).join(','),
      feAng2:Math.round(at(2).fe),camAng2:Math.round(at(2).cam),purr1:r2(at(1).purr),purr2:r2(at(2).purr),urge2:r2(at(2).urge),flow:flow(p,on?'pet':b.st),pos:e.cat.join('/')});
    if(mode==='slide')await g.step(60)}
  rows.forEach(r=>console.log(JSON.stringify(r)));console.log('err',g.errors);await g.close()}
if(mode==='rapid'){const g=await setup();await g.step(120);const L0=await g.ev(()=>LOG.length);for(let i=1;i<=10;i++){const[x,y]=await head(g);const h=await g.ev(()=>HRT);await g.down(x,y);const a=await g.ev(()=>trace(18));await g.up();const b=await g.ev(()=>trace(18));const s=await g.ev(()=>({st:ST,sT:+sT.toFixed(2),up:+S.up.x.toFixed(2),ti:+S.ti.x.toFixed(2),urge,H:HRT}));console.log(i,JSON.stringify({...s,H:s.H-h,maxUp:r2(Math.max(...a.concat(b).map(q=>q.up)))}))}
  const p=await g.ev(()=>trace(360));console.log('after',flow(p,'pet'),'log',await g.ev(n=>LOG.slice(n).map(a=>a.join(' ')),L0));await g.close()}
if(mode==='long'){for(const sec of[.15,.5,2,8]){const g=await setup();await g.step(120);const[x,y]=await head(g);await g.down(x,y);const n=Math.round(sec*10);for(let k=0;k<n;k++){await g.move(x+(k%2?20:-20),y);await g.ev(()=>trace(6))}if(n<2)await g.ev(()=>trace(3));await g.up();const h=await g.ev(()=>HRT);const p=await g.ev(()=>trace(420));console.log(sec,'watch',first(p,q=>q.st!=='pet'),'eyes',first(p,q=>q.up>.7),'heartsPet',h,'heartsAfter',await g.ev(h=>HRT-h,h),flow(p,'pet'));await g.close()}}
if(mode==='verify'){ // 静かな場面で当たり判定の端を実マウスで押し、同じ向きへ1コマ12pxずつ引く。羽根が指につくまでの距離
  const g=await setup();await g.ev(()=>G.noDemo());
  for(const[dx,dy]of[[1,0],[-1,0],[0,-1],[0,1],[.8,.6],[-.8,.6]]){await g.ev(()=>{G.go('idle');cat.sit=true});await g.step(150);
    const inf=await g.ev(([dx,dy])=>{const h=project(cat.headW),b=project([cat.px,.25+cat.py,cat.pz]),r=camS.H*.5/Math.tan(camS.f/2);let a=0;for(let d=0;d<420;d+=4)if(onCat(h[0]+dx*d,h[1]+dy*d))a=d;else break;return{h:h.map(v=>+v.toFixed(1)),b:b.map(v=>+v.toFixed(1)),rh:Math.round(r*.31/h[2]),rb:Math.round(r*.32/b[2]),fe:project(FE.p).map(Math.round),st:ST,a}},[dx,dy]);
    const s=[inf.h[0]+dx*(inf.a-6),inf.h[1]+dy*(inf.a-6)];await g.down(...s);const pet=await g.ev(()=>!!petP);let mv='画面の端まで引いても羽根はつかない';for(let k=1;k<=60;k++){const q=[s[0]+dx*12*k,s[1]+dy*12*k];if(q[0]<2||q[0]>1364||q[1]<2||q[1]>1022)break;await g.move(...q);await g.step(1);if(await g.ev(()=>FE.down)){mv=k*12;break}}
    await g.up();await g.step(30);console.log(JSON.stringify({dir:[dx,dy],edgePx:inf.a,pet,dragUntilFeather:mv,inf}))}
  await g.close()}
if(mode==='two'){ // なでている指を置いたまま、2本目の指で羽根を触る（2本目は合成イベント）
  const g=await setup();await g.ev(()=>G.noDemo());await g.step(120);const[x,y]=await head(g);await g.down(x,y);await g.step(60);const s=()=>g.ev(()=>({st:ST,petP:!!petP,pid,down:FE.down}));console.log('1本目でなでる',await s());
  await g.ev(()=>{const f=project(FE.p);cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:77,clientX:f[0],clientY:f[1],bubbles:true}))});await g.step(6);console.log('2本目で羽根',await s());
  for(let k=0;k<20;k++){await g.move(x+(k%2?15:-15),y);await g.step(6)}console.log('1本目はなで続けて2秒',await s());
  await g.ev(()=>cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:77,bubbles:true})));for(let k=0;k<20;k++){await g.move(x+(k%2?15:-15),y);await g.step(6)}console.log('2本目を離して1本目はさらに2秒なでる',await s());await g.up();await g.close()}
if(mode==='same'){ // 離したことが体に出るか：押し続けた回と離した回を同じ乱数で比べる
  const out=[];for(const rel of[0,1]){const g=await setup();await g.step(120);const[x,y]=await head(g);await g.down(x,y);await g.step(48);if(rel)await g.up();out.push(await g.ev(()=>{const o=[];for(let i=0;i<60;i++){G.step(1);o.push(['up','lo','hy','hp','ti','eb','mou','lift','nx','pit','bend'].map(k=>S[k].x))}return o}));await g.close()}
  const K=['up','lo','hy','hp','ti','eb','mou','lift','nx','pit','bend'];console.log('離して1秒間の最大差',K.map((k,j)=>k+'='+Math.max(...out[0].map((q,i)=>Math.abs(q[j]-out[1][i][j]))).toFixed(3)).join(' '))}
if(mode==='mask'){ // 猫の見た目（毛のある所）と当たり判定の重なり。毛だけ描かない絵との差で見た目を取る
  const g=await setup();const m=async l=>{const o=await g.ev(()=>{const read=sh=>{const q=Q.sh;Q.sh=sh;render();const w=cv.width,h=cv.height,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);Q.sh=q;return d};const A=read(8),B=read(.5),w=cv.width,h=cv.height,k=w/innerWidth,f=project(FE.p);let vis=0,hit=0,both=0,n=0;for(let y=4;y<camS.H;y+=8)for(let x=4;x<camS.W;x+=8){const i=((h-1-Math.floor(y*k))*w+Math.floor(x*k))*4,v=abs(A[i]-B[i])+abs(A[i+1]-B[i+1])+abs(A[i+2]-B[i+2])>24,c=onCat(x,y);n++;vis+=v;hit+=c;both+=v&&c}return{st:ST,catPct:+(vis/n*100).toFixed(1),hitPct:+(hit/n*100).toFixed(1),hitOnFloor:Math.round((1-both/hit)*100),catNotHit:Math.round((1-both/vis)*100)}});console.log(l,JSON.stringify(o))};
  await g.ev(()=>G.noDemo());await g.step(150);await m('静か');await g.down(1000,850);await g.drag(1050,800,20);await g.step(40);await m('羽根で誘う');await g.up();await g.close()}
if(mode==='map'||mode==='play'){ // 遊んでいる最中に指を置き直したら、どこが「なでる」になるか。5秒ごとの局面で全画面を16px格子で判定
  const g=await setup();await g.step(60);const rows=[];
  const scan=()=>g.ev(()=>{const f=project(FE.p),L=lift();let pet=0,all=0,ring=[0,0,0],rn=[0,0,0];const bb=[1e9,1e9,0,0];for(let y=8;y<camS.H;y+=16)for(let x=8;x<camS.W;x+=16){all++;const d=hypot(x-f[0],y-f[1]),p=onCat(x,y)&&d>camS.H*.10&&!cat.air&&!cat.hold;if(p){pet++;bb[0]=min(bb[0],x);bb[1]=min(bb[1],y);bb[2]=max(bb[2],x);bb[3]=max(bb[3],y)}const i=d<102?0:d<200?1:d<300?2:-1;if(i>=0){rn[i]++;if(p)ring[i]++}}
    const h=project(cat.headW);return{st:ST,pct:+(pet/all*100).toFixed(1),near:ring.map((v,i)=>Math.round(v/max(1,rn[i])*100)),bb,feHead:Math.round(hypot(f[0]-h[0],f[1]-h[1])),fe:f.slice(0,2).map(Math.round),petAtFinger:onCat(f[0],f[1]+L),block:cat.hold?'hold':cat.air?'air':''}});
  // 羽根を猫の前（0.9〜1.6m）で左右にゆらす、5歳児のふつうの誘い方。1.5秒ごとに走査
  const c0=await g.w2s([.9,.2,.9]);await g.down(c0[0],c0[1]+56);
  for(let i=0;i<24;i++){const t=i;const w=await g.ev(t=>{const a=cat.yaw*0+Math.sin(t*1.3)*.9,d=1.0+.5*(.5+.5*Math.sin(t*.7));return project([clamp(cat.px+Math.sin(a)*d,-2.6,2.6),.17,clamp(cat.pz+Math.cos(a)*d,-1.2,1.7)])},t);await g.drag(Math.min(1340,Math.max(26,w[0])),Math.min(1000,w[1]+56),10);await g.step(60);const s=await scan();rows.push(s)}
  await g.up();rows.forEach(r=>console.log(JSON.stringify(r)));const ok=rows.filter(r=>!r.block);const av=k=>ok.reduce((a,r)=>a+k(r),0)/ok.length;
  console.log('局面',rows.length,'なで可',ok.length,'画面比%',av(r=>r.pct).toFixed(1),'羽根から102px内/102-200/200-300で なでる になる%',[0,1,2].map(i=>av(r=>r.near[i]).toFixed(0)).join('/'),'羽根と頭の距離px',av(r=>r.feHead).toFixed(0));await g.close()}
if(mode==='shotA'){ // 1回目と7回目を同じ時刻でならべる（なでて0.4秒→離して0.5 / 1.3 / 2.2 / 3.0秒）
  const g=await setup(),fr=[];await g.step(120);const fs=require('fs'),os=require('os'),path=require('path');
  const T=path.join(os.tmpdir(),'k09_f.jpg');const shot=async()=>{await g.still(T,{scale:.6,shells:12});fr.push(fs.readFileSync(T))};
  for(let i=1;i<=7;i++){const s=i===1||i===7;const[x,y]=await head(g);await g.down(x,y);for(let k=0;k<4;k++){await g.move(x+(k%2?20:-20),y);await g.step(6)}if(s)await shot();await g.step(6);await g.up();for(const n of[30,48,54,48]){await g.step(n);if(s)await shot()}console.log(i,JSON.stringify(await g.state()))}
  H.sheet(fr,IMG+'K09_1st_vs_7th.jpg',5,1900);await g.close()}
if(mode==='shotB'){ // 上段: なでる→滑らせて羽根へ。下段: 羽根のつもりで体の端を押した取り違え＋当たり判定の重ね描き
  const g=await setup(),fr=[];await g.step(120);const fs=require('fs'),os=require('os'),path=require('path'),T=path.join(os.tmpdir(),'k09_f.jpg');const shot=async()=>{await g.still(T,{scale:.6,shells:12});fr.push(fs.readFileSync(T))};
  const overlay=()=>g.ev(()=>{const f0=G.render;if(!window.OV){window.OV=1;const c=document.createElement('canvas');}window.HIT=[];for(let y=8;y<camS.H;y+=20)for(let x=8;x<camS.W;x+=20){const f=project(FE.p);if(onCat(x,y)&&hypot(x-f[0],y-f[1])>camS.H*.10)HIT.push([x,y])}return{HIT,h:project(cat.headW),f:project(FE.p)}});
  let[x,y]=await head(g);await g.down(x,y);for(let k=0;k<5;k++){await g.move(x+(k%2?20:-20),y);await g.step(6)}await shot();
  const dir=x<683?1:-1;for(let k=1;k<=20;k++){await g.move(x+dir*12*k,y+k*5);await g.step(1)}await shot();for(let k=21;k<=34;k++){await g.move(x+dir*12*k,y+k*5);await g.step(1)}await shot();
  const c=g.fin.slice();for(let k=0;k<54;k++){await g.move(c[0]+dir*70*Math.sin(k*.15),c[1]+20);await g.step(1)}await shot();for(let k=0;k<60;k++){await g.move(c[0]+dir*70*Math.sin(k*.15),c[1]+20);await g.step(1)}await shot();await g.up();
  // 6枚目: 羽根で誘っている最中（つかまえる前）に当たり判定を重ねる
  await g.close();const g2=await setup();Object.assign(g,g2);await g.ev(()=>G.noDemo());await g.step(90);await g.down(1000,850);await g.drag(930,860,12);await g.until("ST==='watch'&&!cat.air&&!cat.hold",200);console.log(JSON.stringify(await g.state()));
  const o=await overlay();await g.still(T,{scale:.6,shells:12});const last=fs.readFileSync(T);
  // 当たり判定の点と 0.30H の円を重ねる
  const u=await g.ev(async([b,o])=>{const im=new Image();im.src='data:image/jpeg;base64,'+b;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const k=im.width/innerWidth;x.fillStyle='rgba(255,0,80,.55)';for(const p of o.HIT)x.fillRect(p[0]*k-3,p[1]*k-3,6,6);x.lineWidth=3;x.strokeStyle='#06f';x.beginPath();x.arc(o.h[0]*k,o.h[1]*k,innerHeight*.30*k,0,7);x.stroke();x.strokeStyle='#0a0';x.beginPath();x.arc(o.f[0]*k,o.f[1]*k,innerHeight*.10*k,0,7);x.stroke();return c.toDataURL('image/jpeg',.9)},[last.toString('base64'),o]);
  fr.push(Buffer.from(u.split(',')[1],'base64'));H.sheet(fr,IMG+'K09_slide_and_hitmap.jpg',3,1900);await g.close()}
})().catch(e=>{console.error(e);process.exit(1)});
