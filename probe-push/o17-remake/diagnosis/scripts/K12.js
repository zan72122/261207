/* K12 同じ軌跡を異なる更新間隔で再生する（ゲーム本体は変更しない。関数の包み込みはページ内だけ）
 node K12.js run  <circle|flee|hide|shake> [乱数 half,1,2,3]  … 各Hzで再生し OUT/<軌跡>.json に保存
 node K12.js mouse                                             … 実マウスと合成 PointerEvent が同じ結果か、60Hz再実行が一致するか
 node K12.js table                                             … 保存した json から比較表
 node K12.js cost                                              … simulate 1回の ms と、記録計算の候補ごとの追加 ms
 node K12.js sheet [123]                                       … 1: 60Hz と 30Hz を同じ時刻で比較  2: 右へ逃がすの1〜7回目  3: 隠すの1〜7回目 */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),fs=require('fs'),path=require('path');
const OUT=process.env.K12_OUT||path.join(require('os').tmpdir(),'o17-k12'),IMG=path.join(__dirname,'../img');
const RATES={'120':[1/120],'60':[1/60],'30':[1/30],'20':[1/20],'mix':[1/120,1/40,1/60]};
const DUR={circle:19.2,flee:28,hide:35,shake:12},CYC={circle:1.6,flee:4,hide:5,shake:2};
/* 指の軌跡（CSS px, 1366x1024）。t 秒だけの関数。ページ内でも同じ式を使う */
const FINGER=`(k,t)=>{const s=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},S=Math.sin,C=Math.cos,T=6.283185307;
 if(k==='circle'){const a=T*t/1.6;return[760-240*C(a),860+75*S(a)]}                       // 同じ所を回る（1.6秒で1周）
 if(k==='flee'){const u=t%4,m=s(2.6,2.8,u)-s(3.4,4,u);return[600+20*S(T*t)+500*m,880-40*m]}  // 目の前で誘い、いつも右へ逃がす（4秒ごと）
 if(k==='hide'){const u=t%5,a=s(1.8,2.2,u),b=s(3.7,3.95,u),c=s(4.4,5,u);return[900+15*S(T*t)+290*a+110*b-400*c,880-185*a+120*b+65*c]} // 右の丸いすの裏に1.5秒隠し、いつも右から出す（5秒ごと）
 return[760+70*S(T*4*t),870]}`; // shake: 4Hz の細かい往復
/* 覚えるための記録に使えそうな信号を、brain を包んで1細分ごとに取る */
const REC=()=>{const R=window.R={ev:[],hide:[],rev:[],flee:[],cr:[],frames:0,rv:0,subs:0,spdF:0,spdT:0,revRaw:0,wind:0,tr:[]};let c=null,pa=null,ext=FE.p[0],dir=0,pv=0,ob=null,t0=0,n0=0,fcd=0;const bufT=[],b0=brain;
 const lat=()=>{const c=cos(cat.yaw),s=sin(cat.yaw);return(FE.p[0]-cat.px)*c-(FE.p[2]-cat.pz)*s}; // 子猫から見て ＋=左手側…符号だけ使う
 brain=function(dt){const a=ST,sa=sT,na=n0;b0(dt);R.subs++;n0++;if(ST==='crouch'||a==='crouch')R.cr.push([+(now-R.t0).toFixed(3),+sT.toFixed(3),+aF().toFixed(3),+(sD.T||0).toFixed(3),ST]);if(FE.spd>1)R.spdT+=dt;
  if(ST!==a){R.ev.push({t:+(now-R.t0).toFixed(3),a,b:ST,dur:+sa.toFixed(3),n:na,wx:+FE.p[0].toFixed(3),vx:+FE.v[0].toFixed(3),vsx:+FE.vs[0].toFixed(3),lat:+lat().toFixed(3),spd:+FE.spd.toFixed(3),d:+dF().toFixed(3),re:reN,miss,caught});n0=0}
  // 逃がし：.4秒（ゲーム内の時刻）で横に.7以上動いた向き（画面の右左と、子猫から見た右左）
  const q=[now,FE.p[0],lat(),dF()];bufT.push(q);while(now-bufT[0][0]>.4)bufT.shift();fcd-=dt;if(fcd<0&&abs(q[1]-bufT[0][1])>.7){fcd=.5;R.flee.push([+(now-R.t0).toFixed(2),q[1]>bufT[0][1]?'R':'L',q[2]-bufT[0][2]>0?'+':'-',ST,+FE.spd.toFixed(2),+sT.toFixed(2),+(q[3]-bufT[0][3]).toFixed(2)])}
  // 折り返し：生（速度の符号）と、.25以上動いてから戻ったものだけ（手ぶれ除去つき）
  if(FE.v[0]*pv<0)R.revRaw++;pv=FE.v[0]||pv;
  if(dir>=0&&FE.p[0]>ext||dir<=0&&FE.p[0]<ext){if(!dir&&abs(FE.p[0]-ext)>.25)dir=Math.sign(FE.p[0]-ext);if(dir)ext=FE.p[0]}else if(abs(FE.p[0]-ext)>.25){R.rev.push([+(now-R.t0).toFixed(2),dir]);dir=-dir;ext=FE.p[0]}
  // 回転：ゆっくり動く中心のまわりを何周したか
  c=c?mix3(c,FE.p,min(1,dt*.8)):FE.p.slice();const an=atan2(FE.p[0]-c[0],FE.p[2]-c[2]);if(pa!==null&&hypot(FE.p[0]-c[0],FE.p[2]-c[2])>.12)R.wind+=angd(an-pa);pa=an;
  // 隠した物・出た側・隠れていた長さ
  const o=!cat.hold&&blocked(cat.eyeW,FE.p);if(o&&!ob){t0=now;ob=o}else if(!o&&ob){if(now-t0>.25)R.hide.push({t:+(t0-R.t0).toFixed(2),o:ob.c===BOX.c?'box':'pouf',dur:+(now-t0).toFixed(3),out:FE.p[0]>ob.c[0]?'R':'L',ST});ob=null}};R.t0=now};
fs.mkdirSync(OUT,{recursive:true});
async function replay(g,k,rate,rng,mouse){await g.page.reload();await g.page.waitForFunction('window.G',null,{timeout:120000});await g.quality(.5,10);await g.step(60);
 await g.ev(REC);await g.ev(r=>{if(r==='half')Math.random=()=>.5;else{let a=(+r*7919)>>>0;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}},rng);
 const f=eval(FINGER),ds=RATES[rate],T=DUR[k];
 if(mouse){let t=0,i=0;await g.down(...f(k,0));while(t<T-1e-6){const d=ds[i++%ds.length];t+=d;await g.move(...f(k,t));await g.step(1,d)}}
 else await g.ev(([src,k,ds,T])=>{const f=eval(src),ev=(n,p)=>cv.dispatchEvent(new PointerEvent(n,{pointerId:1,clientX:p[0],clientY:p[1],bubbles:true,cancelable:true}));let t=0,i=0,nx=0;ev('pointerdown',f(k,0));while(t<T-1e-6){const d=ds[i++%ds.length];t+=d;ev('pointermove',f(k,t));G.step(1,d);R.frames++;if(FE.spd>1)R.spdF++;if(t>=nx-1e-6){R.tr.push([+t.toFixed(2),...[FE.p[0],FE.p[2],cat.px,cat.pz,EYE_P.p[0]].map(v=>+v.toFixed(3)),ST]);nx+=.2}}},[FINGER,k,ds,T]);
 return g.ev(()=>({...R,now:+(now-R.t0).toFixed(3),caught,rv:Math.random(),fin:[cat.px,cat.pz,cat.yaw].map(v=>+v.toFixed(3)),FEp:FE.p.map(v=>+v.toFixed(3)),pet:!!petP,down:FE.down,flick:LOG.filter(l=>String(l[1]).startsWith('flick')).length,wind:+(R.wind/6.2832).toFixed(2)}))}
const col=(r,n=40)=>r.ev.slice(0,n).map(e=>e.b).join('>');
(async()=>{const[,,mode,k,rngs]=process.argv;
 if(mode==='table')return table();
 const g=await H.open({seed:1});try{
 if(mode==='run'){const out={};for(const rng of(rngs||'half,1,2,3').split(','))for(const r in RATES)out[rng+'/'+r]=await replay(g,k,r,rng);fs.writeFileSync(path.join(OUT,k+'.json'),JSON.stringify(out));console.log(k,Object.keys(out).length,'errors',g.errors)}
 if(mode==='mouse'){const a=await replay(g,'flee','60','half',1),b=await replay(g,'flee','60','half'),c=await replay(g,'flee','60','half');const s=o=>JSON.stringify([o.ev,o.fin,o.FEp,o.caught]);console.log('実マウス==合成',s(a)===s(b),'再実行一致',s(b)===s(c),'\n',col(a),'\n',col(b))}
 if(mode==='cost')await cost(g);
 if(mode==='sheet')await sheet(g);
 }finally{await g.close()}})();
function table(){for(const k of['circle','flee','hide','shake']){const f=path.join(OUT,k+'.json');if(!fs.existsSync(f))continue;const d=JSON.parse(fs.readFileSync(f));console.log('== '+k);
 for(const id in d){const r=d[id],b=d[id.split('/')[0]+'/60'],A=r.ev.map(e=>e.b),B=b.ev.map(e=>e.b),c=x=>A.filter(y=>y===x).length;let i=0,m=0;while(i<A.length&&i<B.length&&A[i]===B[i]){m=Math.max(m,Math.abs(r.ev[i].t-b.ev[i].t));i++}
  console.log(id.padEnd(9),`遷移${A.length} 60Hzと同順${i} 分岐${r.ev[i]?.t??'なし'} 時刻差${m.toFixed(3)} 捕獲${r.caught} 空振り${c('missed')} ねらい直し${c('reaim')} 細分${r.subs} コマ${r.frames} 速さ>1のコマ${r.spdF} 同秒${r.spdT.toFixed(2)} 折返し生${r.revRaw} 除去後${r.rev.length} 回転${r.wind} 逃がし ${r.flee.map(e=>e[0]+e[1]).join(' ')} 隠し ${r.hide.map(h=>h.o+h.out+h.dur).join(' ')}`);console.log('   ',r.ev.map(e=>e.b+'@'+e.t).join(' '))}}}
async function cost(g){ // 描画なしの simulate だけ。CPU を他と分け合うので、100回ずつの塊の最小値と中央値を見る
 const r=await g.ev(()=>{const med=a=>a.sort((x,y)=>x-y)[a.length>>1],fmt=a=>({最小:+a.slice().sort((x,y)=>x-y)[0].toFixed(4),中央:+med(a.slice()).toFixed(4),p95:+a.slice().sort((x,y)=>x-y)[(a.length*.95)|0].toFixed(4)}),o={};
  const wig=t=>G.put([1.1+.6*sin(3*t),.3,.9]);let t=0;for(let i=0;i<600;i++){t+=1/60;wig(t);G.step(1,1/60)}
  for(const hz of[120,60,30,20]){const a=[];for(let c=0;c<40;c++){const s=performance.now();for(let i=0;i<100;i++){t+=1/hz;wig(t);G.step(1,1/hz)}a.push((performance.now()-s)/100)}o['simulate ms/回 '+hz+'Hz']=fmt(a)}
  // 記録計算の候補。1回あたり ms
  const bench=(n,f)=>{const a=[];for(let c=0;c<30;c++){const s=performance.now();for(let i=0;i<n;i++)f(i);a.push((performance.now()-s)/n)}return fmt(a)};let z=0;
  o['blocked() 1回']=bench(2000,i=>{z+=blocked(cat.eyeW,[sin(i)*2,.3,cos(i)])?1:0});
  o['toWorld() 1回']=bench(2000,i=>{z+=toWorld(i%1366,700)[0]});
  const buf=[];o['0.4秒の輪バッファ追加＋横移動判定']=bench(2000,i=>{const n=i/120;buf.push([n,sin(n)]);while(n<buf[0][0]||n-buf[0][0]>.4)buf.shift();if(abs(sin(n)-buf[0][1])>.7)z++});
  const cnt=[0,0,0,0,0,0,0,0];o['8種の回数を減衰させて最大を選ぶ']=bench(2000,i=>{let b=0;for(let k=0;k<8;k++){cnt[k]*=.999;if(cnt[k]>cnt[b])b=k}cnt[i&7]+=1;z+=b});
  const P=Array.from({length:16},(_,k)=>Float32Array.from({length:120},(_,i)=>sin(i*.1+k)));o['直近1秒60点を過去16本と総当たり比較']=bench(200,i=>{let b=9e9;for(const q of P){let e=0;for(let j=0;j<120;j++)e+=(q[j]-P[i&15][119-j])**2;b=min(b,e)}z+=b});
  o['伸縮照合(DTW)60x60 を8本']=bench(10,i=>{for(let k=0;k<8;k++){let p=new Float32Array(61).fill(1e9);p[0]=0;for(let a=1;a<=60;a++){const c=new Float32Array(61).fill(1e9);for(let b=1;b<=60;b++)c[b]=abs(P[k][a]-P[i&15][b])+min(p[b],p[b-1],c[b-1]);p=c}z+=p[60]}});
  // 同じページで、この診断の記録器 REC を足す前後を比べる（最小値で比較）。続けて実ループ loop() を 60/20/10Hz の時刻で4秒回し、ゲーム内の時計の進みを見る
  window._z=z;window._m=()=>{const a=[];for(let c=0;c<60;c++){const s=performance.now();for(let i=0;i<100;i++){t+=1/60;wig(t);G.step(1,1/60)}a.push((performance.now()-s)/100)}return fmt(a)};o['REC なし 60Hz']=_m();return o});
 await g.ev(REC);r['REC あり 60Hz']=await g.ev(()=>_m());
 console.log('実ループ4秒の now の進み',await g.ev(()=>{const raf=requestAnimationFrame,rd=render;requestAnimationFrame=()=>0;render=()=>{};manual=false;const o={};let T=1000;for(const hz of[60,20,15,10]){last=T;const n=now;for(let i=1;i<=4*hz;i++)loop(T+i*1000/hz);T=last;o[hz]=+(now-n).toFixed(3)}manual=true;render=rd;requestAnimationFrame=raf;return o}));console.table(r);fs.writeFileSync(path.join(OUT,'cost.json'),JSON.stringify(r))}
async function sheet(g){const F=[[],[],[]];
 const shots=async(k,rate,ts,to,crop)=>{await g.page.reload();await g.page.waitForFunction('window.G',null,{timeout:120000});await g.quality(.75,14);await g.step(60);await g.ev(()=>{Math.random=()=>.5});
  await g.ev(()=>{window._t=0;window._i=0;window._ev=(n,p)=>cv.dispatchEvent(new PointerEvent(n,{pointerId:1,clientX:p[0],clientY:p[1],bubbles:true}))});
  for(const T of ts){const u=await g.ev(([src,k,ds,T,crop])=>{const f=eval(src);if(_i===0)_ev('pointerdown',f(k,0));while(_t<T-1e-6){const d=ds[_i++%ds.length];_t+=d;_ev('pointermove',f(k,_t));G.step(1,d)}G.render();
    const c=cv,q=c.width/innerWidth,[x,y,w,h]=crop,o=document.createElement('canvas');o.width=w*.75;o.height=h*.75;const X=o.getContext('2d');X.drawImage(c,x*q,y*q,w*q,h*q,0,0,o.width,o.height);const p=f(k,_t);X.beginPath();X.arc((p[0]-x)*.75,(p[1]-y)*.75,18,0,7);X.fillStyle='rgba(255,255,255,.5)';X.fill();X.stroke();X.fillStyle='rgba(0,0,0,.65)';X.fillRect(0,0,330,34);X.fillStyle='#fff';X.font='24px sans-serif';X.fillText(Math.round(1/ds[0])+'Hz '+_t.toFixed(2)+'s '+ST,8,25);return o.toDataURL('image/jpeg',.85)},[FINGER,k,RATES[rate],T,crop]);to.push(Buffer.from(u.split(',')[1],'base64'))}};
 const w=process.argv[3]||'123';
 if(w.includes('1')){await shots('flee','60',[3.7,4.1,4.5,5.2],F[0],[200,330,960,660]);await shots('flee','30',[3.7,4.1,4.5,5.2],F[0],[200,330,960,660]);H.sheet(F[0],path.join(IMG,'K12_60vs30.jpg'),4,1800)}
 if(w.includes('2')){const a=[2.5,3.1,10.5,11.1,18.5,19.1,26.5,27.1];await shots('flee','60',a,F[1],[200,330,1000,660]);H.sheet([0,2,4,6,1,3,5,7].map(i=>F[1][i]),path.join(IMG,'K12_flee_repeat.jpg'),4,1800)}
 if(w.includes('3')){const a=[3.3,4.3,13.3,14.3,23.3,24.3,33.3,34.3];await shots('hide','60',a,F[2],[366,330,1000,660]);H.sheet([0,2,4,6,1,3,5,7].map(i=>F[2][i]),path.join(IMG,'K12_hide_repeat.jpg'),4,1800)}
}
