/* K08「空振り後にもう一度誘う」の計測。使い方（NODE_PATH=$(npm root -g) を付ける）:
   node K08.js repeat <pingpong|same> <seed> <回数> <reaction秒> [ampPx=45] [period秒=1.05]
        実マウス。誘う→飛んだ瞬間に逃がす→あれ?→また誘う、を繰り返す。pingpong=逃がした先で誘う / same=いつも最初の場所で誘う
   node K08.js hold <seed>          空振り後の誘い直し方の比較（振る / あれ?の最初から振る / 押したまま静止 / 指を離す）
   node K08.js sweep [seed]         ページ内で合成 PointerEvent。飛ばずに往復し続ける条件（距離×振り幅×周期、各20秒）
   node K08.js sweep2 [seed]        crouch⇔chase 往復が出やすい帯（振り幅±130px）だけ細かく
   node K08.js real <seed>          crouch⇔chase / crouch⇔bat 往復を、実マウスの空振りの直後から再現
   node K08.js sheet1 <out.jpg>     1回目と6回目の空振りを並べる
   node K08.js sheet2 <out.jpg>     1段目 crouch⇔chase、2段目 crouch⇔bat、3段目 miss>=4 の遠い捕獲 */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),fs=require('fs'),os=require('os');
const [,,mode,...a]=process.argv;
/* 1フレームごとに見た目と判定の値を拾う */
const install=()=>{const o=G.step;window.M={};window.RS=()=>{window.M={pd:99,hp:9,ti:0,paw:0,crT:0,pup:0,sw:0,T:0,dist:0,ey:0,hit:null}};RS();
 G.step=(n,dt)=>{for(let i=0;i<n;i++){const held=!!cat.hold;o(1,dt);const m=M;
  if(ST==='pounce'){const u=(sT-.1)/(sD.T||1),pd=Math.min(len(sub(cat.pawW,FE.p)),len(sub(cat.noseW,FE.p)));if(u>.38&&!cat.hold)m.pd=Math.min(m.pd,pd);if(cat.hold&&!held)m.hit=m.lastPd;m.lastPd=pd;m.dist=sD.dist}
  if(ST==='missed'){m.hp=Math.min(m.hp,S.hp.x);m.ti=Math.max(m.ti,Math.abs(S.ti.x));m.paw=Math.max(m.paw,rig.toes[sD.i??0][1])}
  if(ST==='crouch'){m.crT+=1/60;m.pup=Math.max(m.pup,S.pup.x);m.T=sD.T;m.sw=Math.max(m.sw,Math.abs(S.sw.x))}}}};
const path=(L,t0)=>L.filter(l=>+l.split(' ')[0]>=t0-.001&&l.includes('>')).map(l=>l.split('>')[1]).join('>');
/* 誘う点: 猫から見て side(±1) 側、距離 d の床 → 指の座標（指は羽根より画面高の5.5%下） */
const spot=(g,side,d=1.45)=>g.ev(([s,d])=>{let x=cat.px+s*d*.93,z=Math.min(1.2,cat.pz+d*.36);if(Math.abs(x)>2.3)x=Math.sign(x)*2.3;const q=G.project([x,.17,z]);return[q[0],q[1]+innerHeight*.055]},[side,d]);
let ph=0;
async function wig(g,p,amp,per,maxS,stop){const t0=g.t;while(g.t-t0<maxS){ph+=2*Math.PI/per/60;await g.move(p[0]+amp*Math.sin(ph),p[1]);await g.step(1);if(await g.ev(stop))return +(g.t-t0).toFixed(2)}return -1}
async function begin(seed){const g=await H.open({seed});await g.ev(install);await g.step(30);return g}
async function repeat(g,{kind='pingpong',n=8,rea=.12,amp=45,per=1.05,snap=null,stopAt=null}={}){
 const rows=[];let tM=null,first=true;const A=await spot(g,1),B0=await spot(g,-1,1.7);let p=A;
 for(let i=1;i<=n;i++){
  if(kind==='same')p=A;
  await g.ev(()=>RS());const s0=await g.state();
  if(first){await g.down(p[0],p[1]);first=false}else if(kind==='same')await g.drag(p[0],p[1],12);
  if(snap){await wig(g,p,amp,per,25,()=>ST==='pounce'||ST==='crouch'&&sT>sD.T-.35);await snap(i,'crouch')}
  await wig(g,p,amp,per,25,()=>ST==='pounce'||ST==='play');
  let s=await g.state();
  if(s.st!=='pounce'){rows.push({i,res:s.st==='play'?'batで捕獲':'25秒飛ばず',miss:s.miss,path:path(await g.log(80),s0.now)});if(s.st!=='play')break;await wig(g,p,0,1,9,()=>ST==='watch'||ST==='idle');tM=null;continue}
  const missB=s.miss,tp=s.now;await g.step(Math.round(rea*60));
  const side=await g.ev(()=>FE.p[0]-cat.px>0?-1:1),q=kind==='same'?B0:await spot(g,side,1.9);
  await g.drag(q[0],q[1],5);
  if(stopAt===i)return;
  await g.until("ST!=='pounce'",80);s=await g.state();const res=s.st;
  if(res==='missed'){if(snap){await g.until("sT>.65",60);await snap(i,'missed .65s');await g.until("sT>1.3",60);await snap(i,'missed 1.3s')}
   await g.until("ST!=='missed'||sT>1.0",120);if(kind==='pingpong')p=q;await wig(g,p,amp,per,3,()=>ST!=='missed');if(snap){await wig(g,p,amp,per,.35,()=>false);await snap(i,'watch')}}
  const m=await g.ev(()=>({...M}));const f=v=>v===null||v===undefined?null:+v.toFixed(3);
  rows.push({i,res,missBefore:missB,R:+(.33+.09*Math.min(4,missB)).toFixed(2),landToNextPounce:tM===null?null:+(tp-tM).toFixed(2),path:path(await g.log(80),s0.now),crouchT:f(m.T),dist:f(m.dist),nearest:f(m.pd),hitDist:f(m.hit),pup:f(m.pup),wigAmp:f(m.sw),missedHpMin:f(m.hp),missedTilt:f(m.ti),missedPaw:f(m.paw),caught:s.caught});
  tM=res==='missed'?s.now:null;
  if(res==='play'){p=q;await wig(g,p,0,1,9,()=>ST==='watch'||ST==='idle')}
 }
 return rows}
/* ページ内の高速版: 空振り直後の猫(.9,0)から、距離 dist の床で左右 ±amp px・周期 per 秒に振る */
const fast=({dist,amp,per,secs,stopOnPounce=true})=>{const cv=document.getElementById('c'),ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true}));
 ev('pointerup',0,0);cat.air=null;cat.hold=null;cat.py=0;go('idle');plantAll();for(let i=0;i<40;i++)G.step(1);
 cat.px=.9;cat.pz=0;cat.yaw=-1.2;cat.spd=0;cat.sit=false;cat.hold=null;stim=0;reN=0;miss=1;bored=0;urge=0;FE.flickCd=0;EYE_P.hid=0;EYE_P.see=true;plantAll();
 const c=G.project([cat.px-dist*.93,.17,cat.pz+dist*.36]),p=[c[0],c[1]+innerHeight*.055];
 ev('pointerdown',p[0],p[1]);if(petP){petP=null;put(p[0],p[1])}go('missed');LOG.length=0;let t=0,end=null;
 while(t<secs){ev('pointermove',p[0]+amp*Math.sin(t*2*Math.PI/per),p[1]);G.step(1);t+=1/60;if(stopOnPounce&&(ST==='pounce'||ST==='play')){end=+t.toFixed(1);break}}
 const n=k=>LOG.filter(l=>l[1]===k).length;return{dist,amp,per,end,cc:n('crouch>chase'),cb:n('crouch>bat'),st:ST,d:+dF().toFixed(2),reN,fin:fin.map(Math.round)}};
(async()=>{
 if(mode==='repeat'){const g=await begin(+a[1]||1);for(const x of await repeat(g,{kind:a[0],n:+a[2]||8,rea:+(a[3]??.12),amp:+(a[4]||45),per:+(a[5]||1.05)}))console.log(JSON.stringify(x));console.log('errors',g.errors);await g.close()}
 if(mode==='hold')for(const k of['振る(1.0秒から)','振る(着地直後から)','押したまま静止','指を離す']){const g=await begin(+a[0]||1),A=await spot(g,1);await g.down(...A);await wig(g,A,45,1.05,25,()=>ST==='pounce');await g.step(7);const q=await spot(g,-1,1.9);await g.drag(q[0],q[1],5);await g.until("ST!=='pounce'",80);const s0=await g.state();
   const f=()=>ST==='pounce';if(k[0]==='振'){if(k.includes('1.0'))await g.step(60);await wig(g,q,45,1.05,14,f)}else{if(k==='指を離す')await g.up();await g.until("ST==='pounce'",840)}
   const e=await g.state(),L=await g.log(80);console.log(k,s0.st,'次に飛ぶまで',e.st==='pounce'?(e.now-s0.now).toFixed(2):'14秒なし',path(L,s0.now));await g.close()}
 if(mode==='sweep'){const g=await begin(+a[0]||1),r=[];for(const dist of[1.0,1.3,1.6,1.9,2.2])for(const amp of[45,60,90,110,130,150,170])for(const per of[.5,.6,.7,.79,.9,1.05,1.3])r.push(await g.ev(fast,{dist,amp,per,secs:20}));
  for(const x of r)if(x.end===null||x.end>8)console.log(JSON.stringify(x));
  for(const d of[1.0,1.3,1.6,1.9,2.2]){const q=r.filter(x=>x.dist===d),v=q.map(x=>x.end??99).sort((x,y)=>x-y);console.log('dist',d,'n',q.length,'20秒飛ばず',q.filter(x=>x.end===null).length,'中央値',v[v.length>>1])}await g.close()}
 if(mode==='sweep2'){const g=await begin(+a[0]||1);let n=0,bad=0;for(const amp of[110,130,150])for(let dist=1.4;dist<2.45;dist+=.1){let row='';for(const per of[.6,.65,.7,.75,.79,.85,.9,.95]){const x=await g.ev(fast,{dist,amp,per,secs:20});n++;if(x.cc>=5)bad++;row+=(x.end===null?'>20':String(x.end)).padStart(6)+'('+x.cc+')'}console.log('amp',amp,'dist',dist.toFixed(1),row)}console.log('往復5回以上',bad,'/',n);await g.close()}
 const real=async(seed,c)=>{const g=await begin(seed),A=await spot(g,1);ph=0;await g.down(...A);await wig(g,A,45,1.05,25,()=>ST==='pounce');await g.step(3);let q=await spot(g,-1,1.9);await g.drag(...q,5);await g.until("ST!=='pounce'",80);const first=(await g.state()).st;await g.step(60);q=await spot(g,-1,c.d);await g.drag(...q,8);ph=0;return{g,q,first}};
 const count=async g=>{const L=await g.log(300),n=k=>L.filter(l=>l.endsWith(' '+k)).length;return{cc:n('crouch>chase'),cb:n('crouch>bat'),飛んだ:n('crouch>pounce')-1,cat:(await g.state()).cat}};
 if(mode==='real')for(const c of a[1]==='bat'?[{d:1.0,amp:110,per:.79},{d:1.0,amp:110,per:1.05}]:[{d:1.6,amp:130,per:.6},{d:1.9,amp:130,per:.9},{d:1.9,amp:130,per:.79},{d:1.7,amp:130,per:.85}]){const{g,q,first}=await real(+a[0]||1,c);const w=await wig(g,q,c.amp,c.per,20,()=>ST==='pounce'||ST==='play');console.log(JSON.stringify({...c,first,飛ぶまで:w,...await count(g)}));await g.close()}
 const tmp=fs.mkdtempSync(os.tmpdir()+'/k08-');let k=0;const shot=async g=>{const f=tmp+'/'+(k++)+'.jpg';await g.still(f,{scale:.45,shells:12});return fs.readFileSync(f)};
 if(mode==='sheet1'){const g=await begin(1),fr=[];const r=await repeat(g,{n:6,rea:.05,snap:async(i,l)=>{if(i===1||i===6){console.log(i,l,JSON.stringify(await g.state()));fr.push(await shot(g))}}});for(const x of r)console.log(JSON.stringify(x));H.sheet(fr,a[0],4,1600);await g.close()}
 if(mode==='sheet2'){const fr=[],only=a[2]||'';
  for(const c of[{d:1.9,amp:130,per:.9},{d:1.0,amp:110,per:1.05}]){if(only&&c.d<1.5)continue;const{g,q}=await real(1,c);for(let i=0;i<4;i++){await wig(g,q,c.amp,c.per,4.8,()=>false);console.log(JSON.stringify(c),(i+1)*4.8,JSON.stringify(await count(g)));fr.push(await shot(g))}await g.close()}
  if(only){H.sheet(fr,a[0],4,1600);return}
  const h=await begin(1);await repeat(h,{n:6,rea:.12,stopAt:+(a[1]||6)});let prev=null;for(let i=0;i<60;i++){if(await h.ev(()=>!!cat.hold))break;const s=await h.ev(()=>ST);if(s!=='pounce')break;const f=await h.ev(()=>[sT,sD.T]);if(f[0]>.1+.30*f[1]&&!prev){prev=1;fr.push(await shot(h))}await h.step(1)}
  console.log('hit',JSON.stringify(await h.ev(()=>({st:ST,hold:cat.hold,hit:M.hit,miss,caught}))));fr.push(await shot(h));await h.step(3);fr.push(await shot(h));await h.step(12);fr.push(await shot(h));H.sheet(fr,a[0],4,1600);await h.close()}
 fs.rmSync(tmp,{recursive:true});
})();
