/* K05 羽根を細かく往復する（工程1 診断）。乱数の種は既定 1
   node K05.js geo                     … 場所の確認
   node K05.js hold <pos> <seed> <sec> … 押したまま往復を続ける（REAL=1 を付けると毎フレーム実マウス）
   node K05.js rounds <pos> <seed> <n> … 押す→往復（捕まるか8秒で終わり）→離す→4秒休む を n 回
   node K05.js bat                     … 正面の猫パンチ：振りの中の時刻ごとの距離と、揺らし方ごとの当たり率
   node K05.js sig                     … 羽根の向きが逆になった回数/秒・速さ・高さ
   node K05.js map <y,y,…>             … 画面の格子の各点で25秒往復（重い。y は1〜2個ずつ）
   node K05.js sheet front|right       … 一覧画像
   FILE=/abs/copy.html を付けると別の index.html で同じ計測（原因の行の確認に使用） */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const IMG='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
const POS={front:[683,860],rfront:[1000,920],far:[1230,920],wall:[1180,640],edge:[960,800]}; // 正面近く／右前／遠く（以上は床の上）、奥の壁ぎわ、丸いすの縁
const A=45,F=3; // 往復: 片側 45px、毎秒3往復（3か所とも同じ）
const hook=()=>{ // 判定の瞬間（index.html 582行の AU.swish 直後に足先と羽根の距離を比べる）を記録する
  window.K={hits:[],min:[],tr:[],cap:[],cur:9,prev:ST,c0:caught,sw0:AU.swish};
  AU.swish=function(){if(ST==='bat'){const n=sD.n-1,i=(sD.i+Math.max(0,n))%2;K.hits.push(+len(sub(rig.toes[i],FE.p)).toFixed(3));K.judge=true}return K.sw0.apply(AU,arguments)};
  window.kstep=()=>{G.step(1);
    if(ST==='bat'&&sT>.12){const n=Math.floor((sT-.12)/.42),i=(sD.i+Math.max(0,n))%2,q=len(sub(rig.toes[i],FE.p));if(K.n!==n){if(K.n!==undefined&&K.cur<9)K.min.push(+K.cur.toFixed(3));K.n=n;K.cur=9}K.cur=Math.min(K.cur,q)}else if(K.n!==undefined){if(K.cur<9)K.min.push(+K.cur.toFixed(3));K.n=undefined;K.cur=9}
    if(ST!==K.prev){K.tr.push([+now.toFixed(2),ST,+dF().toFixed(2),+urge.toFixed(2)]);K.prev=ST}
    if(caught!==K.c0){K.c0=caught;K.cap.push(+now.toFixed(2))}
    return {st:ST,d:+dF().toFixed(3),a:+aF().toFixed(3),spd:FE.spd,vs:len(FE.vs),fx:FE.p[0],fz:FE.p[2],fy:FE.p[1],ex:EYE_P.p[0],yaw:cat.yaw,hy:S.hy.x,ey:S.ey.x,urge,caught,reN,miss,t:now,pet:!!petP,vx:FE.v[0],vz:FE.v[2],pup:S.pup.x}};
};
const stat=a=>a.length?{n:a.length,min:Math.min(...a),max:Math.max(...a),avg:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3)}:{n:0};
const rng=a=>+(Math.max(...a)-Math.min(...a)).toFixed(3);
async function start(seed){const g=await H.open({seed,...(process.env.FILE?{file:process.env.FILE}:{})});await g.ev(()=>G.noDemo());await g.step(720);await g.ev(hook);return g} // 12秒待って idle にしてから始める
// 往復。押す/離すは実マウス。動きは REAL=1 なら実マウス、既定はページ内で同じ pointermove を送る（20秒の比較で結果は完全に一致）
async function wag(g,c,sec,o={}){const a=o.a??A,f=o.f??F,out=[];if(process.env.REAL){for(let i=1;i<=sec*60;i++){await g.move(c[0]+a*Math.sin(2*Math.PI*f*i/60),c[1]);const s=await g.ev(()=>kstep());out.push(s);if(o.stop&&s.caught>o.stop.c)break}return out}
 for(let i=1;i<=sec*60;i+=60){const q=await g.ev(([c,a,f,i,stop])=>{const r=[];for(let j=i;j<i+60;j++){cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:pid,clientX:c[0]+a*Math.sin(2*Math.PI*f*j/60),clientY:c[1],bubbles:true}));const s=kstep();r.push(s);if(stop&&s.caught>stop.c)break}return r},[c,a,f,i,o.stop||null]);out.push(...q);if(o.stop&&q[q.length-1].caught>o.stop.c)break}return out}
async function rest(g,n){await g.ev(n=>{for(let i=0;i<n;i++)kstep()},n)}
(async()=>{const[,,mode,pos='front',seed='1',sec='60']=process.argv;
 if(mode==='geo'){const g=await start(1);console.log(JSON.stringify(await g.ev(P=>({cat:[cat.px,cat.pz,cat.yaw],head:project(cat.headW),body:project([cat.px,.25,cat.pz]),pos:Object.fromEntries(Object.entries(P).map(([k,v])=>{const w=toWorld(v[0],v[1]-lift());return[k,{w:w.map(q=>+q.toFixed(2)),d:+Math.hypot(w[0]-cat.px,w[2]-cat.pz).toFixed(2),onCat:onCat(v[0],v[1])}]}))}),POS)),null,1);await g.close()}
 if(mode==='hold'){const g=await start(+seed),c=POS[pos],T0=Date.now();await g.down(c[0],c[1]);const t0=(await g.state()).now;const o=await wag(g,c,+sec);const k=await g.ev(()=>K);await g.up();
   const seq=[];for(const s of o)if(!seq.length||seq[seq.length-1][0]!==s.st)seq.push([s.st,s.t-1/60,0]);seq.forEach((s,i)=>s[2]=(i+1<seq.length?seq[i+1][1]:o[o.length-1].t)-s[1]);
   const cnt={},dur={};seq.forEach(s=>{cnt[s[0]]=(cnt[s[0]]||0)+1;dur[s[0]]=+((dur[s[0]]||0)+s[2]).toFixed(2)});
   const caps=k.cap.map(t=>+(t-t0).toFixed(2));
   console.log(JSON.stringify({pos,seed,sec,wall:((Date.now()-T0)/1000).toFixed(1),err:g.errors.length,first:k.tr.slice(0,14).map(q=>(q[0]-t0).toFixed(2)+' '+q[1]+' d'+q[2]+' u'+q[3]),last:k.tr.slice(-8).map(q=>(q[0]-t0).toFixed(2)+' '+q[1]+' d'+q[2]+' u'+q[3]),cnt,dur,caps,capGap:caps.map((x,i)=>i?+(x-caps[i-1]).toFixed(2):x),bat:{judge:stat(k.hits),hit:k.hits.filter(x=>x<.36).length,swingMin:stat(k.min),reach:k.min.filter(x=>x<.36).length},
     batDur:seq.filter(s=>s[0]==='bat').map(s=>+s[2].toFixed(2)),spd:stat(o.map(s=>s.spd)).avg,spdMax:stat(o.map(s=>s.spd)).max.toFixed(2),feW:rng(o.slice(60).filter(s=>s.st==='watch'||s.st==='bat'||s.st==='crouch').map(s=>s.fx)),flick:(await g.log(400)).filter(l=>/flick/.test(l)).length,pet:o.filter(s=>s.pet).length,
     // 10秒ごとの目・顔・向きの振れ幅と urge
     win:Array.from({length:Math.floor(sec/10)},(_,w)=>{const q=o.slice(w*600,w*600+600),b=q.filter(s=>s.st==='bat'||s.st==='watch'||s.st==='crouch');return b.length>30?{s:w*10,watch:q.filter(s=>s.st==='watch').length,bat:q.filter(s=>s.st==='bat').length,hyAvg:+(b.reduce((x,s)=>x+s.hy,0)/b.length).toFixed(2),hySd:sd(b.map(s=>s.hy)),aAvg:+(b.reduce((x,s)=>x+s.a,0)/b.length).toFixed(2),pup:+(b.reduce((x,s)=>x+s.pup,0)/b.length).toFixed(3),d:+(b.reduce((x,s)=>x+s.d,0)/b.length).toFixed(2)}:{s:w*10}})}));
   await g.close()}
 if(mode==='map'){ // 画面の格子の各点で25秒往復。何回捕まえるか・猫パンチの当たり数
   for(const y of pos.split(',').map(Number))for(const x of [430,560,683,800,920,1040,1160]){const g=await start(1);const on=await g.ev(([x,y])=>onCat(x,y),[x,y]);await g.down(x,y);const o=await wag(g,[x,y],25);const k=await g.ev(()=>K);console.log(JSON.stringify({x,y,onCat:on,w:[...await g.ev(([x,y])=>toWorld(x,y-lift()).map(v=>+v.toFixed(2)),[x,y])],pet:o.filter(s=>s.pet).length,caps:k.cap.length,capT:k.cap[0]?+(k.cap[0]-o[0].t).toFixed(1):null,bat:k.hits.length,hit:k.hits.filter(x=>x<.36).length,dEnd:+o[o.length-1].d.toFixed(2)}));await g.close()}}
 if(mode==='bat'){ // 振りの中の時刻 u ごとの 足先-羽根の距離（正面）と、揺らし方ごとの当たり率
   const g=await start(1);await g.down(...POS.front);await wag(g,POS.front,3);const T=await g.ev(([c,A,F])=>{const b={};for(let j=1;j<=60*12;j++){cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:pid,clientX:c[0]+A*Math.sin(2*Math.PI*F*j/60),clientY:c[1]}));kstep();if(ST==='bat'&&sT>.12){const k=(sT-.12)/.42,n=Math.floor(k),u=k-n,i=(sD.i+n)%2,t=rig.toes[i],q=Math.floor(u*20)/20;(b[q]=b[q]||[]).push([len(sub(t,FE.p)),t[1]-FE.p[1],Math.hypot(t[0]-FE.p[0],t[2]-FE.p[2])])}}return Object.entries(b).sort((a,b)=>a[0]-b[0]).map(([u,v])=>[+u,...[0,1,2].map(i=>+(v.reduce((x,y)=>x+y[i],0)/v.length).toFixed(3))])},[POS.front,A,F]);console.log('u / 距離 / 縦の差 / 横の差');T.forEach(r=>console.log(r.join('  ')));await g.close();
   for(const[a,f]of[[0,0],[20,4],[45,3],[45,5],[90,2.2],[140,1.5]]){const g=await start(1);await g.down(...POS.front);const o=await wag(g,POS.front,30,{a,f});const k=await g.ev(()=>K);console.log(JSON.stringify({A:a,F:f,caps:k.cap.length,capT:k.cap[0]?+(k.cap[0]-o[0].t).toFixed(1):null,bat:k.hits.length,hit:k.hits.filter(x=>x<.36).length,judge:stat(k.hits),last:o[o.length-1].st}));await g.close()}}
 if(mode==='sig'){ // 手口の記録に使えそうな信号：羽根の速度 FE.v が逆向きになった回数（1秒あたり）と、判定時の羽根の高さ
   for(const p of ['front','rfront','far','wall']){const g=await start(1);await g.down(...POS[p]);const o=await wag(g,POS[p],30);const w=o.filter((s,i)=>i>120&&(s.st==='watch'||s.st==='bat'||s.st==='crouch'));let n=0,L=null;for(const s of w){if(Math.hypot(s.vx,s.vz)<.25)continue;if(L&&s.vx*L.vx+s.vz*L.vz<0){n++;L=s}else L=L||s;L=s}const k=await g.ev(()=>K);
     console.log(JSON.stringify({p,secs:+(w.length/60).toFixed(1),revPerSec:+(n/(w.length/60)).toFixed(2),spd:stat(w.map(s=>s.spd)),vs:stat(w.map(s=>s.vs)),fy:stat(o.filter(s=>s.st==='bat').map(s=>s.fy)),judge:stat(k.hits),caps:k.cap.length}));await g.close()}}
 if(mode==='sheet'){const {execFileSync}=require('child_process');const crop=(b,v)=>execFileSync('ffmpeg',['-loglevel','error','-i','-','-vf',v,'-f','image2pipe','-c:v','mjpeg','-q:v','2','-'],{input:b,maxBuffer:1<<26});
   const shot=async(g,c,i)=>{g.fin=[c[0]+A*Math.sin(2*Math.PI*F*i/60),c[1]];g.rec(1);await g.step(1);const b=g.frames[0];g.frames=null;return b};
   // 毎フレーム往復しながら、条件が真になったら止まる
   const run=async(g,c,i,cond,max)=>{const r=await g.ev(([c,a,f,i,cond,max])=>{for(let j=i;j<i+max;j++){cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:pid,clientX:c[0]+a*Math.sin(2*Math.PI*f*j/60),clientY:c[1]}));kstep();if(eval(cond))return j+1}return i+max},[c,A,F,i,cond,max]);return r};
   if(pos!=='right'){const g=await start(1),c=POS.front,fr=[];await g.quality(.75,14);await g.down(...c);let i=1;const swing=async()=>{for(const u of[.2,.5,.62,.8]){i=await run(g,c,i,`ST==='bat'&&(sT-.12)/.42>=1+${u}`,600);fr.push(crop(await shot(g,c,i),'crop=iw*.42:ih*.42:iw*.30:ih*.50'));i++;console.log(JSON.stringify(await g.ev(()=>({st:ST,sT:+sT.toFixed(2),now:+now.toFixed(2),q:sD.n!==undefined?rig.toes.slice(0,2).map(t=>+len(sub(t,FE.p)).toFixed(2)):0}))))}};
     await swing();i=await run(g,c,i,"ST==='watch'",300);i=await run(g,c,i,'0',55*60);i=await run(g,c,i,"ST==='watch'",300);await swing();H.sheet(fr,IMG+'K05_front_1st_vs_60s.jpg',4,1600);await g.close()}
   if(pos!=='front'){const g=await start(1),c=POS.rfront,fr=[];await g.down(...c);let i=1;for(const t of[2,3.6,4.45,6.2,10.2,20.2,40.2,58.2]){i=await run(g,c,i,'0',Math.round(t*60)-i);fr.push(await shot(g,c,i));i++;console.log(t,(await g.state()).st)}H.sheet(fr,IMG+'K05_right_60s.jpg',4,1600);await g.close()}}
 if(mode==='rounds'){const g=await start(+seed),c=POS[pos],R=[];for(let r=0;r<+sec;r++){const k0=await g.ev(()=>{K.hits.length=0;K.tr.length=0;return{caught,now,cat:[cat.px,cat.pz,cat.yaw].map(v=>+v.toFixed(2)),st:ST}});await g.down(c[0],c[1]);const o=await wag(g,c,8,{stop:{c:k0.caught}});const k=await g.ev(()=>({hits:K.hits,tr:K.tr}));const got=o[o.length-1].caught>k0.caught;await g.up();
     const at=n=>{const q=k.tr.find(q=>q[1]===n);return q?+(q[0]-k0.now).toFixed(2):null};
     R.push({r:r+1,caught0:k0.caught,st0:k0.st,cat:k0.cat,notice:at('notice'),watch:at('watch'),bat:at('bat'),crouch:at('crouch'),pounce:at('pounce'),got:got?+(o.length/60).toFixed(2):'なし',batN:k.hits.length,hit:k.hits.filter(x=>x<.36).length,seq:k.tr.map(q=>q[1]).join('>'),pet:o.some(s=>s.pet)});
     await rest(g,240)}
   console.log(pos,'seed',seed);R.forEach(r=>console.log(JSON.stringify(r)));await g.close()}
})().catch(e=>{console.error(e);process.exit(1)});
function sd(a){const m=a.reduce((x,y)=>x+y,0)/a.length;return+Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length).toFixed(3)}
