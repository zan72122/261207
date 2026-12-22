/* K07 捕まえた直後に引く — 計測と撮影
 node K07.js run  <seed> <回数> <left|right|none|left6right|lift|late|yank>  … 数値だけ（描画なし）
 node K07.js shot <seed> [none] を2種 → node K07.js sheets … 一覧画像 2枚（描画20コマ、一時置き場は K07TMP）
 left6right=6回左のあと右 / lift=引いてすぐ指を離す / late=play 1.9秒から引く / yank=引く・戻すを .2秒ごと
 1回 = 誘う(±25px 往復)→ crouch で指を止める → cat.hold が付いた直後の1コマから 6step で引く → 押したまま放すまで待つ → joy と watch を 90step 見る */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),fs=require('fs');
const PULL={left:[60,840],right:[1306,840]};
const REC=()=>{ // ページ内の1コマ記録。描画しない
  window.K={r:[],step(n){for(let i=0;i<n;i++){G.step(1);const w=project(FE.p),h=project(cat.headW);
    this.r.push({t:now,st:ST,sT,hold:cat.hold||null,v:sD.v||null,T:sD.T||0,pl:sD.pl||0,pull:hypot(FE.t[0]-FE.p[0],FE.t[1]-FE.p[1],FE.t[2]-FE.p[2]),fx:w[0],fy:w[1],hx:h[0],hy:h[1],
      ax:FE.p[0]-cat.px,az:FE.p[2]-cat.pz,tx:FE.t[0]-FE.p[0],tz:FE.t[2]-FE.p[2],wx:cat.headW[0]-cat.px,wz:cat.headW[2]-cat.pz,px:cat.px,pz:cat.pz,yaw:cat.yaw,Shy:S.hy.x,Shp:S.hp.x,ey:S.ey.x,ep:S.ep.x,up:S.up.x,mou:S.mou.x,roll:S.roll.x,pup:S.pup.x,cur:S.cur.x,eL:S.eLt.x,eR:S.eRt.x,urge,stim,miss,caught,reN,spd:FE.spd,dF:hypot(FE.p[0]-cat.px,FE.p[2]-cat.pz)})}}}};
const st=g=>g.ev(()=>({st:ST,hold:cat.hold||null,sT}));
async function kstep(g,n){await g.ev(n=>K.step(n),n);g.t+=n/60}
async function go(g,x,y,n){const s=g.fin||[x,y];for(let i=1;i<=n;i++){await g.move(s[0]+(x-s[0])*i/n,s[1]+(y-s[1])*i/n);await kstep(g,1)}}
/* 誘って捕まえさせる。戻り: 捕獲までの step 数、-1=時間切れ */
// 誘う場所は毎回「子猫から部屋の中央側へ横1.3・手前0.6」(床の上)。近すぎると bat になるため画面固定にしない
const spot=g=>g.ev(()=>{const s=cat.px>.1?-1:1,q=project([cat.px+s*1.3,.17,clamp(cat.pz+.6,.2,1.5)]);return[q[0],q[1]+innerHeight*.055]});
async function lure(g,max=1200){let k=0;const[lx,ly]=await spot(g);const n=g.fin?12:0;if(!n)await g.down(lx,ly);else await go(g,lx,ly,n);k+=n;
  while(k<max){const s=await st(g);if(s.hold)return k;const q=['crouch','pounce','bat','reaim','missed'].includes(s.st);
    await g.move(q?lx:lx+25*Math.sin(k/5),ly);await kstep(g,2);k+=2}
  return -1}
/* ふるえ: 13コマ移動平均を引いた残りの振れ幅(rad)。lean: 羽根/頭が体の中心から指の方向へどれだけ出ているか(m) */
const shake=(a,k)=>{const v=a.map(r=>r[k]);let m=0;for(let i=6;i<v.length-6;i++){let s=0;for(let j=-6;j<=6;j++)s+=v[i+j];m=Math.max(m,Math.abs(v[i]-s/13))}return m*2};
const lean=(a,x,z)=>a.reduce((s,r)=>{const l=Math.hypot(r.tx,r.tz)||1;return s+(r[x]*r.tx+r[z]*r.tz)/l},0)/a.length;
/* 目と顔が指の方を向いているか: 体の向き+首の向き と 指の方向 の差(度) */
const look=a=>a.reduce((s,r)=>{let d=Math.atan2(r.tx,r.tz)-r.yaw-r.Shy;d=Math.atan2(Math.sin(d),Math.cos(d));return s+Math.abs(d)},0)/a.length*57.3;
const rng=(a,k)=>{const q=a.map(r=>r[k]);return Math.max(...q)-Math.min(...q)},avg=(a,k)=>a.reduce((s,r)=>s+r[k],0)/a.length,f=(v,n=2)=>+v.toFixed(n);
async function one(g,i,mode,after=90){
  const r0=await g.ev(()=>{K.r=[];return now});const k=await lure(g);if(k<0)return{i,fail:await g.log(6)};
  const n0=await g.ev(()=>K.r.length);
  const m=mode==='left6right'?(i<=6?'left':'right'):['lift','late'].includes(mode)?'left':mode;
  if(mode==='late')await g.ev(()=>{while(!(ST==='play'&&sT>1.9))K.step(1)});const at=[...g.fin];
  if(mode==='yank'){for(let j=0;(await st(g)).hold&&j<30;j++)await go(g,...(j%2?at:PULL.left),12)}
  if(PULL[m])await go(g,...PULL[m],6);if(mode==='lift'){await g.up();g.fin=null}
  await g.ev(()=>{let n=0;while(cat.hold&&n++<400)K.step(1)});
  const n1=await g.ev(()=>K.r.length);await kstep(g,after);
  const r=await g.ev(()=>K.r),seq=[];for(const q of r)if(seq[seq.length-1]!==q.st)seq.push(q.st);
  const pre=r.slice(0,n0),h=r.slice(n0-1,n1),play=h.filter(q=>q.st==='play'),mid=play.filter(q=>q.sT>.5&&q.sT<1.0),tug=play.filter(q=>q.sT>1.25&&q.sT<1.9),post=r.slice(n1);
  const o={i,cap:f(n0/60),pre:pre.reduce((a,q)=>(a[a.length-1]!==q.st&&a.push(q.st),a),[]).join('>'),how:pre[pre.length-1].st,v:play[0]&&play[0].v,
    holdS:f(h.length/60),play:f(play[play.length-1].sT),plMax:f(Math.max(...play.map(q=>q.pl))),pull0:f(Math.max(...play.map(q=>q.pull))),
    bodyMove:f(Math.hypot(play[play.length-1].px-play[0].px,play[play.length-1].pz-play[0].pz),3),
    shake:[f(shake(mid,'Shy'),3),f(shake(tug,'Shy'),3)],feaLean:[f(lean(mid,'ax','az'),3),f(lean(tug,'ax','az'),3)],headLean:[f(lean(mid,'wx','wz'),3),f(lean(tug,'wx','wz'),3)],lookOff:f(look(tug),0),
    tug:['up','pup','mou','roll','eL','eR','Shp','cur'].map(k=>k+f(avg(tug,k))).join(' '),
    post:post.reduce((a,q)=>(a[a.length-1]!==q.st&&a.push(q.st),a),[]).join('>'),near:f(Math.min(...post.map(q=>q.dF))),back:post.findIndex(q=>q.pull<.1),flew:f(Math.max(...post.slice(0,40).map(q=>q.spd))),miss:r[n0-1].miss,urgeCap:f(r[n0-1].urge),catEnd:[f(r[r.length-1].px),f(r[r.length-1].pz)]};
  return o}
/* 1コマ描く（1step 進む） */
const snap=async g=>{g.rec(1);await g.step(1);const q=g.frames[0];g.frames=null;return q};
const upto=(g,e)=>g.ev(e=>{let n=0;while(!eval(e)&&n++<400)K.step(1)},e);
/* 横4コマ: 引いて .6秒 / 引っぱりっこ中 1.7秒 / 放した .15秒後 / 放した .6秒後。縦: 引いた1・4回目(back)と引かない1回目(back) → K07_repeat.jpg、2回目 bite・3回目 proud → K07_types.jpg */
async function shotOne(g,m,draw){await lure(g);const fr=[];if(PULL[m])await go(g,...PULL[m],6);
  if(draw){await upto(g,"ST==='play'&&sT>.6");fr.push(await snap(g));await upto(g,"ST==='play'&&sT>1.7");fr.push(await snap(g))}
  await upto(g,"!cat.hold");await kstep(g,8);if(draw)fr.push(await snap(g));await kstep(g,27);if(draw)fr.push(await snap(g));await kstep(g,50);return fr}
const TMP=process.env.K07TMP||require('os').tmpdir();
async function shot(seed,part){const g=await H.open({seed,scale:.6,shells:12});await g.ev(REC);const put=(k,fr)=>fr.forEach((b,j)=>fs.writeFileSync(`${TMP}/K07_${k}_${j}.jpg`,b));
  try{if(part==='none')put('n',await shotOne(g,'none',true));else for(let i=1;i<=4;i++){put(i,await shotOne(g,'left',true));console.log(i,(await g.state()).caught)}}finally{await g.close()}}
function sheets(){const dir=__dirname+'/../img/',get=ks=>ks.flatMap(k=>[0,1,2,3].map(j=>fs.readFileSync(`${TMP}/K07_${k}_${j}.jpg`)));
  H.sheet(get([1,4,'n']),dir+'K07_repeat.jpg',4,2000);H.sheet(get([2,3]),dir+'K07_types.jpg',4,2000)}
(async()=>{const[,,cmd='run',seed='1',N='9',mode='left']=process.argv;
  if(cmd==='shot')return shot(+seed,N);if(cmd==='sheets')return sheets();
  const g=await H.open({seed:+seed});await g.ev(REC);
  try{
  if(cmd==='run'){const out=[];for(let i=1;i<=+N;i++){const o=await one(g,i,mode);out.push(o);console.log(JSON.stringify(o));if(o.fail)break}
    console.log('LOG',(await g.log(90)).join(' | '))}
  console.log('errors',g.errors.length,g.errors.slice(0,3))
  }finally{await g.close()}
})();
