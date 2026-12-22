/* K04「隠した側と逆から出す」診断（ゲーム本体は読むだけ）
 使い方: node K04.js controlled|natural|hold|sheet|sheet2 [seed]
  controlled: 毎回ねこを同じ位置・向きへ戻す（変わるのは回数だけ）。左出し6回→右出し1回→左出し1回
  natural   : 位置を戻さず、指を押したまま同じ手口を8回続ける
  hold      : 隠す長さを変えて、出てから気づくまでの遅れを見る
  sheet     : controlled の1回目(上段)と7回目(下段)を、同じ時刻の5コマずつ並べる。sheet2 は natural の1回目と8回目
              コマ: 隠して約0.5秒 / 出す直前 / 出して0.33秒 / 0.67秒 / 2秒
 時刻の基準 t=0 は「羽根が箱でさえぎられた最初のコマ」、V は「さえぎりが外れたコマ」 */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const mode=process.argv[2]||'controlled',seed=+(process.argv[3]||1),IMG='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
// 目標はワールド座標（床上の点）で決め、その時のカメラで指の位置に直す（ねこが動くとカメラも動くため）
const R=[-1.0,.17,.2],HID=[-1.72,.17,-1.14],OUTL=[-2.55,.17,.12],OUTU=[-2.1,1.35,-1.42];
const deg=180/Math.PI;
(async()=>{
 const g=await H.open({seed});let rows=[];const frames=[];
 await g.ev(()=>{G.noDemo()});
 const samp=()=>g.ev(()=>{const hx=rig.hm[8],hz=rig.hm[10],w=(x,z)=>Math.atan2(x-cat.headW[0],z-cat.headW[2]),h=Math.atan2(hx,hz);
   return{now,st:ST,sT,see:EYE_P.see,hid:EYE_P.hid,blk:!!blocked(cat.eyeW,FE.p),fx:FE.p[0],fy:FE.p[1],fz:FE.p[2],ex:EYE_P.p[0],gx:X.gaze?X.gaze[0]:null,gz:X.gaze?X.gaze[2]:null,
     head:h,hyT:S.hy.t,hy:S.hy.x,ey:S.ey.x,yaw:cat.yaw,px:cat.px,pz:cat.pz,
     eR:angd(h-w(-1.26,-.62)),eL:angd(h-w(-2.3,-.62)),eF:angd(h-w(FE.p[0],FE.p[2])),af:angd(Math.atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz)-cat.yaw),pose:X.pose,urge,miss,caught}});
 const st=async(n=1)=>{for(let i=0;i<n;i++){await g.step(1);rows.push(await samp())}};
 const fing=w=>g.ev(w=>{const q=project(w);return[Math.max(10,Math.min(innerWidth-10,q[0])),q[1]+lift()]},w);
 const mv=async(w,n)=>{const s=g.fin,p=await fing(w);for(let i=1;i<=n;i++){await g.move(s[0]+(p[0]-s[0])*i/n,s[1]+(p[1]-s[1])*i/n);await st(1)}};
 const reset=()=>g.ev(R=>{cat.hold=null;cat.air=null;cat.py=0;cat.px=.6;cat.pz=.3;cat.yaw=-1.2;cat.yv=0;cat.spd=0;cat.vx=cat.vz=0;cat.turning=false;cat.sit=false;plantAll();go('watch');urge=.1;bored=0;reN=0;for(const k in S)S[k].v=0;for(const[k,v]of[['d',5.05],['x',.3],['y',1.02]]){camS[k].x=v;camS[k].v=0}camUpd(.001);FE.p=R.slice();FE.v=[0,0,0];FE.vs=[0,0,0];FE.spd=0;FE.bat=[0,0,0];FE.flickCd=0;EYE_P.p=R.slice();EYE_P.last=R.slice();EYE_P.lv=[0,0,0];EYE_P.hid=0;EYE_P.see=true;pBuf.length=0},R);
 async function round(i,{out,ctrl,shoot,hold=78}){
   rows=[];await mv(R,30);
   if(ctrl){for(let k=0;k<400;k++){const r=rows[rows.length-1];if(r&&r.see&&r.hid===0&&k>30&&['watch','stalk','crouch','chase'].includes(r.st))break;await st(1)}await reset();await mv(R,2);await st(34)}else await st(30);
   if(!ctrl){ // ねこが羽根を見ていて、つかまえていない時まで待つ（最大6秒）
     for(let k=0;k<360;k++){const r=rows[rows.length-1];if(r.see&&['watch','stalk','crouch','chase'].includes(r.st)&&r.px>-1.0)break;await st(1)}}
   const pre=rows[rows.length-1];
   rows=[];await mv(HID,14);if(shoot){await st(30);frames.push(await shot());await st(hold-30)}else await st(hold);const h0=rows.length,k0=rows.findIndex(r=>r.blk);                 // hold コマ隠す
   if(shoot)frames.push(await shot());
   await mv(out,8);await st(12);if(shoot)frames.push(await shot());
   await st(20);if(shoot)frames.push(await shot());await st(80);if(shoot)frames.push(await shot());
   if(k0<0)return{i,pre:pre.st,ng:'隠れず',fe:[rows[h0-1].fx,rows[h0-1].fy,rows[h0-1].fz].map(x=>+x.toFixed(2)).join(),flow:rows.map(r=>r.st).filter((x,i,a)=>x!==a[i-1]).join('>')};
   const t0=rows[k0].now,hid=rows.slice(k0,h0),lo=hid.find(r=>r.st==='lost'),A=rows.slice(h0),v=A.find(r=>!r.blk),se=A.find(r=>r.see),fo=A.find(r=>r.st==='found');
   const T=x=>x?+(x.now-t0).toFixed(2):null,av=(a,f)=>a.length?a.reduce((s,r)=>s+f(r),0)/a.length:NaN;
   const L=hid.filter(r=>r.st==='lost'),e1=L.filter(r=>r.sT<.65),e2=L.filter(r=>r.sT>=.65);
   const hs=A.find(r=>v&&r.now>=v.now&&Math.abs(r.eF)<.2),yw0=rows[h0-1].yaw,bt=A.find(r=>Math.abs(angd(r.yaw-yw0))>.15),bf=A.find(r=>v&&r.now>=v.now&&Math.abs(r.af)<.3);
   const flow=[];for(const r of rows)if(flow[flow.length-1]!==r.st)flow.push(r.st);
   const D=x=>x?+(x.now-(v?v.now:t0)).toFixed(2):null;
   return{i,out:out===OUTL?'左':out===R?'右':'上',pre:pre.st,pos:[pre.px,pre.pz,pre.yaw].map(x=>+x.toFixed(2)).join(','),lost:T(lo),
     gaze1:+av(e1,r=>r.gx).toFixed(2),gaze2:+av(e2,r=>r.gx).toFixed(2),gazeMin:L.length?+Math.min(...L.filter(r=>r.gx!==null).map(r=>r.gx)).toFixed(2):null,head1:Math.round(av(e1.slice(-12),r=>r.head)*deg),head2:Math.round(av(e2.slice(-12),r=>r.head)*deg),
     dirR:Math.round((rows[h0-1].head-rows[h0-1].eR)*deg),dirL:Math.round((rows[h0-1].head-rows[h0-1].eL)*deg),hyT:+rows[h0-1].hyT.toFixed(2),
     yawHid:[hid[0].yaw,rows[h0-1].yaw].map(x=>Math.round(x*deg)).join('→'),fing:g.fin.map(Math.round).join(),fe:[rows[rows.length-1].fx,rows[rows.length-1].fy,rows[rows.length-1].fz].map(x=>+x.toFixed(2)).join(),hidAtV:v?+v.hid.toFixed(2):null,V:T(v),see_V:D(se),found_V:D(fo),head_V:D(hs),bodyStart_V:D(bt),bodyFace_V:D(bf),yawEnd:Math.round(rows[rows.length-1].yaw*deg),flow:flow.join('>'),miss:rows[rows.length-1].miss,caught:rows[rows.length-1].caught}}
 function angd(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a}
 const shot=async()=>Buffer.from((await g.page.evaluate(f=>{G.render();const c=document.getElementById('c'),o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.drawImage(c,0,0);const k=c.width/innerWidth;x.beginPath();x.arc(f[0]*k,f[1]*k,26*k,0,7);x.fillStyle='rgba(255,255,255,.45)';x.fill();x.lineWidth=4*k;x.strokeStyle='rgba(40,40,60,.8)';x.stroke();return o.toDataURL('image/jpeg',.85)},g.fin)).split(',')[1],'base64');
 const pr=o=>console.log(JSON.stringify(o));
 await g.down(...await fing(R));await g.step(40);
 if(mode==='controlled'){for(let i=1;i<=6;i++)pr(await round(i,{out:OUTL,ctrl:1}));pr(await round(7,{out:R,ctrl:1}));pr(await round(8,{out:OUTL,ctrl:1}));pr(await round(9,{out:OUTU,ctrl:1}))}
 if(mode==='natural')for(let i=1;i<=8;i++){pr(await round(i,{out:OUTL}))}
 if(mode==='hold')for(const h of[20,48,78,150,300])pr({hold:h,...await round(h,{out:OUTL,ctrl:1,hold:h})});
 if(mode==='sheet2'){await g.quality(.6,14);for(let i=1;i<=8;i++){const r=await round(i,{out:OUTL,shoot:i===1||i===8});if(i===1||i===8)pr(r)}H.sheet(frames,IMG+'K04_tsuzuke-1kai-vs-8kai.jpg',5,2000)}
 if(mode==='sheet'){await g.quality(.6,14);pr(await round(1,{out:OUTL,ctrl:1,shoot:1}));for(let i=2;i<=6;i++)await round(i,{out:OUTL,ctrl:1});pr(await round(7,{out:OUTL,ctrl:1,shoot:1}));H.sheet(frames,IMG+'K04_onaji-ichi-1kai-vs-7kai.jpg',5,2000)}
 if(g.errors.length)console.log('errors',g.errors);await g.close()})().catch(e=>{console.error(e);process.exit(1)});
