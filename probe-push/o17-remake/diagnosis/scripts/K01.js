/* K01 羽根を静止から動かす：同じ場所で止めて、同じ方向へ急に動かすのを繰り返す
   node K01.js fixed  [seed] [reps]  … 猫の位置・向きだけ毎回そろえる（記憶になりうる変数 miss/caught/urge/bag などは残す）
   node K01.js watch  [seed] [reps]  … fixed と同じだが、すでに見つめている状態（つかまえた後の urge=.25）から始める
   node K01.js free   [seed] [reps]  … 猫はそのまま。指をはなして同じ場所を押し直し、2秒止めて急に動かす
   node K01.js settle [seed]         … 押したまま静止を続けたとき、猫が落ち着く（idle）までの流れ
   node K01.js back / bathit         … 背中を向けた子猫でも気づくか / ちょいちょいの当たり判定
   node K01.js image                … 1回目 / 8回目 / 8回目で逆へ動かした場合 の比較画像（image2 は止めたままの8コマ） */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const DIR='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
const A=[760,980],B=[1060,980],Bx=[460,980];         // 子猫の正面で止める場所 → 動かす先（右へ300px）、Bx は逆（左へ300px）
const [,,mode='fixed',seed='1',reps='8']=process.argv;
const deg=r=>Math.round(r*180/Math.PI);
// ページ内で n 回進め、1コマずつ記録
const run=(g,n,stop)=>g.ev(([n,stop])=>{const out=[];for(let i=0;i<n;i++){G.step(1);
  const hy=atan2(rig.hm[8],rig.hm[10]),b=q=>angd(atan2(q[0]-cat.headW[0],q[2]-cat.headW[2])-hy);
  out.push({t:+now.toFixed(3),st:ST,act:ST==='idle'?sD.act||'':'',stim,spd:FE.spd,fx:FE.p[0],sx:FE.down&&fin?fin[0]:null,fz:FE.p[2],ex:EYE_P.p[0],hy,ey:S.ey.x,err:b(FE.p),yaw:cat.yaw,cs:cat.spd,up:S.up.x,pup:S.pup.x,urge,miss,caught,hit:ST==='bat'?sD.c:null,toe:Math.min(len(sub(rig.toes[0],FE.p)),len(sub(rig.toes[1],FE.p))),d:dF(),px:cat.px,pz:cat.pz,near:len(sub(FE.p,cat.headW))});
  if(stop&&(0,eval)(stop))break}return out},[n,stop]);
const bear=(g,p)=>g.ev(p=>{const q=toWorld(p[0],p[1]-lift());return{w:q.map(v=>+v.toFixed(2)),b:atan2(q[0]-cat.headW[0],q[2]-cat.headW[2])}},p); // 頭から見た方角
const seq=r=>{const s=[];let p='';for(const f of r)if(f.st!==p){s.push(f.st+'@'+(f.t-r[0].t).toFixed(2));p=f.st}return s.join(' ')};
const jerk=async(g,to,n=4)=>{const s=g.fin.slice(),out=[];for(let i=1;i<=n;i++){await g.move(s[0]+(to[0]-s[0])*i/n,s[1]);out.push(...await run(g,1))}return out};
// 猫の位置・向き・足だけ初期にもどし、羽根を A で完全に止めて idle から始める
const reset=(g,st='idle',u=0)=>g.ev(([st,u])=>{cat.hold=null;cat.air=null;cat.px=0;cat.pz=.1;cat.yaw=.35;cat.yv=0;cat.spd=0;cat.py=0;cat.sit=true;plantAll();camS.d.x=5.05;camS.x.x=0;camS.y.x=1.02;camS.d.v=camS.x.v=camS.y.v=0;camUpd(1e-6);
  const T=toWorld(fin[0],fin[1]-lift());FE.p=T.slice();FE.t=T.slice();FE.v=[0,0,0];FE.vs=[0,0,0];FE.spd=0;EYE_P.p=T.slice();EYE_P.last=T.slice();EYE_P.lv=[0,0,0];pBuf.length=0;stim=0;bored=0;urge=u;G.go(st)},[st,u]);
// 「静止(0.4秒以上 spd<.1)→動き出し(spd>.3)」を記録信号として拾えるか。手口を数える候補
const onsets=r=>{const o=[];let q=0;for(let i=0;i<r.length;i++){if(r[i].spd<.1)q++;else if(r[i].spd>.3){if(q>=24){const k=r[Math.min(r.length-1,i+6)];o.push(r[i].t.toFixed(1)+'s '+(k.fx>r[i].fx+.02?'右':k.fx<r[i].fx-.02?'左':'上下')+' '+r[i].st+(r[i].tag?'['+r[i].tag+']':''))}q=0}}return o};
// 同じことを羽根の速さでなく指の画面座標で拾う（0.4秒以上 指が止まる→1コマ8px以上動く）
const fonsets=r=>{const o=[];let q=0;for(let i=1;i<r.length;i++){const a=r[i-1].sx,b=r[i].sx;if(a===null||b===null){q=0;continue}if(Math.abs(b-a)<1)q++;else{if(q>=24&&Math.abs(b-a)>8)o.push(r[i].t.toFixed(1)+'s '+(b>a?'右':'左')+' '+r[i].st);q=0}}return o};
async function trial(g,to,hold=60){ // 止める(hold)→急に動かす→8秒見る
  const pre=await run(g,hold);const bA=(await bear(g,A)).b,bB=(await bear(g,B)).b;const mv=await jerk(g,to);const post=mv.concat(await run(g,480));return{pre,post,bA,bB}}
function sum(i,{pre,post,bA,bB}){const t0=pre[pre.length-1].t,f=s=>{const k=post.find(s);return k?+(k.t-t0).toFixed(2):null};const l=pre[pre.length-1];
  const n=post.find(x=>x.st==='notice'),aft=post.filter(x=>x.st!=='idle'&&x.st!=='notice'&&x.st!=='watch');
  const ey=post.find(x=>Math.abs(x.ey-l.ey)>.06),hd=post.find(x=>Math.abs(x.hy-l.hy)>.09),gz=post.find(x=>hd&&x.t>=hd.t&&Math.abs(x.err)<.1);
  const lean=bB===undefined?null:Math.round(100*pre.slice(-30).reduce((a,x)=>a+(x.hy+x.ey-bA)/(bB-bA),0)/30); // 動かす直前0.5秒、視線がどれだけ先回りしてB寄りか（0=A,100=B）
  return{回:i,前の姿:l.act||l.st,直前の頭と羽根のずれ度:deg(l.err),動き出し:f(x=>x.spd>.3),気づく:f(x=>x.st==='notice'),'先回り%':lean,目が動く:ey?+(ey.t-t0).toFixed(2):null,顔が動く:hd?+(hd.t-t0).toFixed(2):null,顔が羽根へ:gz?+(gz.t-t0).toFixed(2):null,見つめる:f(x=>x.st==='watch'),次の行動:aft[0]?aft[0].st+'@'+(aft[0].t-t0).toFixed(2):'-',結果:(()=>{const e=post.find(x=>x.st==='play'||x.st==='missed');return e?e.st+'@'+(e.t-t0).toFixed(2):'-'})(),urge前:+l.urge.toFixed(2),miss前:l.miss,caught前:l.caught}}
(async()=>{
 const g=await H.open({seed:+seed});
 try{
 if(mode==='fixed'||mode==='watch'){const FROM=mode==='watch'?'watch':'idle';await g.ev(()=>G.noDemo());await g.down(...A);console.log('A',await bear(g,A),'B',await bear(g,B));const tb=[];
  const plan=[...Array(+reps).fill(B),Bx];                // 最後に1回だけ逆へ（裏をかく）
  for(let i=0;i<plan.length;i++){await g.move(...A);await reset(g,FROM,FROM==='idle'?0:.25);const r=await trial(g,plan[i],60);tb.push(sum(plan[i]===Bx?'逆':i+1,r));
   console.log(plan[i]===Bx?'逆':i+1,seq(r.post))}
  console.table(tb)}
 if(mode==='free'){const tb=[],all=[];const add=(r,tag)=>{r.forEach(x=>{x.tag=tag;all.push(x)});return r};
  for(let i=0;i<+reps;i++){await g.down(...A);const a0=await g.ev(()=>petP?'なでる':'羽根');const pre=add(await run(g,120),'押し直し');const mv=await jerk(g,B);const post=add(mv.concat(await run(g,150)),'ドラッグ');await g.up();add(await run(g,30),'離した後');
   const s=sum(i+1,{pre,post});s.押した対象=a0;s.直前の猫x=+pre[119].px.toFixed(2);s.羽根まで=+pre[119].d.toFixed(2);tb.push(s);console.log(i+1,'止めている2秒:',seq(pre),'｜動かした後:',seq(post))}
  console.table(tb);console.log('FE.spd で拾った動き出し',onsets(all).join(' / '));console.log('指の座標で拾った動き出し',fonsets(all).join(' / '));console.log('1回目、動かす直前0.4秒の羽根の速さ最大',Math.max(...all.slice(96,120).map(x=>x.spd)).toFixed(2))}
 if(mode==='settle'){await g.down(...A);const r=await run(g,60*90,"ST==='idle'&&stim===0&&FE.spd<.05&&now>3");console.log('押したまま静止',(r[r.length-1].t-r[0].t).toFixed(1)+'秒',seq(r));console.log('指は止めたままなのに検出された動き出し',onsets(r).join(' / '));const b=r.filter((x,i)=>i&&r[i-1].st==='bat'&&x.st!=='bat').length,h=r.filter((x,i)=>i&&x.st==='bat'&&x.hit>(r[i-1].hit||0)).length;const w=r.filter(x=>x.st==='bat');console.log('ちょいちょい',b,'回・羽根に当たった',h,'回・前足と羽根の最短',w.length?Math.min(...w.map(x=>x.toe)).toFixed(2):'-','（当たり判定 .36）・体から羽根',w.length?w[w.length>>1].d.toFixed(2):'-')}
 if(mode==='back'){await g.ev(()=>G.noDemo());await g.down(...A);for(const y of[.35,1.6,3.1]){await g.move(...A);await reset(g);await g.ev(y=>{cat.yaw=y;plantAll()},y);const r=await trial(g,B);const s=sum('体の向き'+deg(y)+'度',r);console.log(s.回,'頭と羽根のずれ',s.直前の頭と羽根のずれ度+'度','気づく',s.気づく)}}
 if(mode==='bathit'){await g.down(...A);const o=await g.ev(()=>{const o=[];let n=0;for(let i=0;i<60*36;i++){const st=ST,a=sD.n;G.step(1);if(ST==='bat'&&st==='bat'&&sD.n>0&&sD.n!==a){const k=(sD.i+sD.n-1)%2;o.push([+len(sub(rig.toes[k],FE.p)).toFixed(2)]);n=o.length;}else if(n&&ST==='bat'&&sD.n>0)o[n-1][1]=Math.min(o[n-1][1]??9,+len(sub(rig.toes[(sD.i+sD.n-1)%2],FE.p)).toFixed(2))}return o});console.log('前足1振りごとの [判定した瞬間の距離, そのあと届いた最短距離]',o.length+'振り',JSON.stringify(o))}
 // 画面を切り抜いて1コマ撮る（左上に経過秒。診断用の書きこみで、ゲームの表示ではない）
 const shot=(label,[cx,cy,cw,ch])=>g.ev(([label,cx,cy,cw,ch,f])=>{G.render();const c=document.getElementById('c'),k=c.width/innerWidth,o=document.createElement('canvas');o.width=cw*.75;o.height=ch*.75;const x=o.getContext('2d');x.drawImage(c,cx*k,cy*k,cw*k,ch*k,0,0,o.width,o.height);
   if(f){x.beginPath();x.arc((f[0]-cx)*.75,(f[1]-cy)*.75,20,0,7);x.fillStyle='rgba(255,255,255,.4)';x.fill();x.lineWidth=3;x.strokeStyle='#2a2a40';x.stroke()}
   x.font='bold 22px sans-serif';x.lineWidth=5;x.strokeStyle='#fff';x.strokeText(label,8,26);x.fillStyle='#203';x.fillText(label,8,26);return o.toDataURL('image/jpeg',.85)},[label,cx,cy,cw,ch,g.fin]).then(d=>Buffer.from(d.split(',')[1],'base64'));
 if(mode==='image'){await g.quality(.8,14);await g.ev(()=>G.noDemo());await g.down(...A);const fr=[],R=[420,430,720,594];
  for(let i=1;i<=9;i++){const to=i===9?Bx:B,on=i===1||i>=8,nm=i===9?'9 left ':'#'+i+' ';await g.move(...A);await reset(g,'watch',.25);await run(g,60);if(on)fr.push(await shot(nm+'0.00s watch',R));
   await jerk(g,to);let n=4;for(const t of[8,14,22,34,120]){await run(g,t-n);n=t;if(on)fr.push(await shot(nm+(t/60).toFixed(2)+'s '+await g.ev(()=>ST),R))}await run(g,240)}
  H.sheet(fr,DIR+'K01_compare.jpg',6,2040)}
 if(mode==='image2'){await g.quality(.8,14);await g.down(...A);const fr=[],R=[320,330,800,694];await run(g,750);
  for(let i=0;i<8;i++){fr.push(await shot((await g.ev(()=>now.toFixed(1)+'s '+ST+' hit '+(sD.c??'-'))),R));await run(g,i<4?18:138)}
  H.sheet(fr,DIR+'K01_hold.jpg',4,1920)}
 console.log('errors',g.errors);
 }finally{await g.close()}
})();
