/* K02 飛ぶ直前に羽根を反対側へ移す — 同じ手口（右→左）を続けて繰り返す計測
 node K02.js run  <mode> <seed> [回数=8]   数値（JSON 1行/回）
 node K02.js sheet <mode> <出力jpg> <移動開始からのコマ番号,…>  一覧画像（上段=1回目 下段=8回目）
 mode: late   = 残り0.15秒で8コマ(0.13秒)かけて左へ  / early = 残り0.40秒で左へ
       kid<ms>= お尻ふりふり開始(crouch 開始+0.2秒)から <ms> ミリ秒後に左へ動かし始める(12コマ)
       every  = crouch に入るたび反対側へ（残り0.40秒）/ stay = 動かさない対照
       lateB  = 7回 late のあと、最後の1回だけ動かさない（裏をかく）
 入力は実マウス。各回の始めに猫の位置だけ中央へ戻す（記憶・状態・向きは触らない）。
 環境変数 NAT=1 なら位置も戻さず、猫のいる所から同じ手口を続ける（自然な続け方の確認）。*/
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const R=.95,DZ=.75;                       // 猫から見た羽根の左右/手前の距離(m)。距離 1.21
async function setup(seed,o={}){const g=await H.open({seed,...o});
  await g.ev(()=>{G.noDemo();window.K={rows:[],
    snap(){const d=atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz);return{t:+now.toFixed(3),st:ST,sT:+sT.toFixed(3),T:sD.T,yaw:cat.yaw,look:angd(cat.yaw+S.hy.x+S.ey.x),fa:d,reN,miss,caught,dir:sD.dir,
      pd:min(len(sub(cat.pawW,FE.p)),len(sub(cat.noseW,FE.p))),px:cat.px,pz:cat.pz,py:cat.py,ex:+S.ti.x.toFixed(3)}},
    run(n,stop){for(let i=0;i<n;i++){if(stop&&stop())return i;G.step(1);K.rows.push(K.snap())}return n}}});
  g.scr=(x,z)=>g.ev(([x,z])=>{const q=project([x,FH,z]);return[q[0],q[1]+lift()]},[x,z]);
  // 実マウスで動かしながら1コマずつ記録。録画用の g.onStep があれば呼ぶ
  g.mv=async(x,y,n)=>{const s=g.fin;for(let i=1;i<=n;i++){await g.move(s[0]+(x-s[0])*i/n,s[1]+(y-s[1])*i/n);await g.ev(()=>K.run(1));g.onStep&&await g.onStep()}};
  g.hold=async(n,cond)=>{if(!g.onStep)return g.ev(([n,c])=>K.run(n,c?new Function('return '+c):null),[n,cond]);for(let i=0;i<n;i++){if(cond&&await g.ev(cond))return i;await g.ev(()=>K.run(1));await g.onStep()}return n};
  return g}
const NAT=!!process.env.NAT;let PR=[R,.1+DZ],PL=[-R,.1+DZ],PR2=[R+.22,.1+DZ];   // 羽根のワールド座標 (x,z)。猫は毎回 (0,.1)
async function trial(g,mode,i,n){
  const go=async(p,k)=>{const q=await g.scr(...p);if(!g.fin)await g.down(...q);await g.mv(...q,k)};
  // 前の回の「あれ？」の間に羽根を右へ戻し、猫が見つめる状態に戻ったら中央へ置き直して始める
  if(g.fin){await g.hold(30);await go(PR,20);await g.hold(700,"ST==='watch'||ST==='idle'")}
  if(NAT){await g.ev(()=>{K.rows=[]});const[x,z]=await g.ev(()=>[cat.px,cat.pz]),c=(v,a)=>Math.max(-a,Math.min(a,v));PR=[c(x+R,2.9),c(z+DZ,1.6)];PL=[c(x-R,2.9),PR[1]];PR2=[c(x+R+.22,2.95),PR[1]]}
  else await g.ev(()=>{cat.px=0;cat.pz=.1;plantAll();K.rows=[]});
  if(i===0){await go(PR,1);await g.hold(60)}
  const t0=await g.ev(()=>now);let c=0;
  while(c<900&&(await g.ev("ST"))!=='crouch'){await go(((c/8)|0)%2?PR:PR2,8);c+=8}
  await go(PR,2);
  const c0=await g.ev(()=>({now:now-sT,T:sD.T,reN}));
  const feint=!(mode==='stay'||mode==='lateB'&&i===n-1),every=mode==='every',m=mode==='lateB'?'late':mode;
  let side=1,moves=0,lead=null,at=null,mv=feint?(every?9:1):0;
  const wait="ST==='pounce'||ST==='crouch'&&"+(m.startsWith('kid')?`sT>=${.2+(+m.slice(3))/1000}`:`sT>.1&&sD.T-sT<=${m==='late'?.15:.40}`);
  while(mv-->0){await g.hold(240,wait+"||ST==='watch'||ST==='bat'");
    const s=await g.ev(()=>({st:ST,l:sD.T-sT,n:K.rows.length}));if(s.st!=='crouch')break;
    if(lead===null){lead=s.l;at=s.n;if(g.onFeint)await g.onFeint()}moves++;side=-side;await go(side<0?PL:PR,m.startsWith('kid')?12:8);
    if(every)await g.hold(120,"ST==='pounce'||ST==='crouch'&&sT<.1&&reN>0||ST==='play'||ST==='missed'")}
  await g.hold(400,"ST==='play'||ST==='missed'||ST==='watch'||ST==='bat'");
  const r=await g.ev(({c0,t0,at})=>{const q=K.rows,pi=q.findIndex(a=>a.st==='pounce'),p=q[pi],e=q[q.length-1],seq=[];for(const a of q)if(seq[seq.length-1]!==a.st)seq.push(a.st);
    const A=at===null?pi:at,pre=q.slice(Math.max(0,A-30),A),re=(q,o)=>q.filter((a,i)=>i>=o&&i&&a.st==='reaim'&&q[i-1].st!=='reaim').length,ri=q.findIndex((a,i)=>i>=A&&a.st==='reaim'),f2=v=>+v.toFixed(2);
    const lk=q.findIndex((a,i)=>i>=A&&a.look<0);
    return{誘い秒:f2(c0.now-t0),T:f2(c0.T),流れ:seq.join('>'),直し_移す前:re(q.slice(0,A),0),直し_後:re(q,A),移して向き直る秒:ri<0?null:f2(q[ri].t-q[A].t),移して目が左へ秒:at===null||lk<0?null:f2(q[lk].t-q[A].t),
      構えから飛ぶ秒:p?f2(p.t-c0.now):null,飛ぶ向き:p?f2(p.dir):null,飛んだ時の羽根:p?f2(p.fa):null,着地時の羽根:f2(e.fa),結果:e.st,捕獲判定中の最小距離:p?f2(Math.min(...q.slice(pi).filter(a=>a.st==='pounce'&&(a.sT-.1)/a.T>.38).map(a=>a.pd))):null,捕獲半径:p?f2(.33+.09*Math.min(4,p.miss)):null,
      移す前05秒の視線ずれ左:f2(Math.min(...pre.map(a=>a.look-a.fa))),miss:e.miss,caught:e.caught}},{c0,t0,at});
  r.残り秒=lead===null?null:+lead.toFixed(2);r.移動=moves;r.回=i+1;if(NAT)r.猫の位置=await g.ev(()=>[cat.px,cat.pz].map(v=>+v.toFixed(2)));return r}
module.exports={setup,trial};
if(require.main===module)(async()=>{const[,,cmd,mode,seed=1,n=8]=process.argv;
  if(cmd==='run'){const g=await setup(+seed);for(let i=0;i<+n;i++)console.log(JSON.stringify(await trial(g,mode,i,+n)));console.log('errors',g.errors.length);await g.close()}
  if(cmd==='sheet'){const fs=require('fs'),os=require('os'),out=process.argv[4],at=process.argv[5].split(',').map(Number),g=await setup(1),fr=[],tmp=os.tmpdir()+'/k02_'+process.pid+'.jpg';let k=-1;
    const shot=async()=>{await g.still(tmp,{scale:.6,shells:14});fr.push(fs.readFileSync(tmp));console.log(JSON.stringify(await g.ev(()=>({st:ST,sT:+sT.toFixed(2),yaw:+cat.yaw.toFixed(2),look:+angd(cat.yaw+S.hy.x+S.ey.x).toFixed(2),dir:sD.dir}))))};
    for(let i=0;i<8;i++){if(i===0||i===7){k=-1;g.onFeint=async()=>{k=0;g.onStep=async()=>{k++;if(at.includes(k))await shot()};if(at.includes(0))await shot()}}else{g.onFeint=null}
      const r=await trial(g,mode,i,8);while(g.onStep&&k<Math.max(...at)){await g.hold(1)}g.onStep=null;console.log(r.回,r.流れ,r.結果)}
    H.sheet(fr,out,at.length,2000);fs.unlinkSync(tmp);await g.close()}
})();
