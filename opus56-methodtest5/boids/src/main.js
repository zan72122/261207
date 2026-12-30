// 画面：カメラ・操作・品質の自動調整・写真モード・計測
import{build,T,u,DT}from'./scene.js';import{DEFAULTS}from'./flock.js';import{setLoader}from'./load.js';
const $=q=>document.querySelector(q),Q=new URLSearchParams(location.search),cv=$('#v'),bar=$('#bar i'),msg=$('#msg');
const touch=matchMedia('(pointer:coarse)').matches,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
setLoader((f,n)=>{bar.style.transform=`scaleX(${f})`;if(n)msg.textContent=n});
const TIER={low:{density:.34,n:3000,max:1.15,min:.7,hair:.8,every:[2,8]},mid:{density:.5,n:4500,max:1.6,min:.8,hair:1,every:[2,6]},high:{density:1,n:7000,max:2,min:1,hair:1.4,every:[1,3]}};
let geo0=1;let tier=Q.get('q')||(touch?'mid':'high');const N0=+(Q.get('n')||TIER[tier].n);
const VIEWS={
  丘:{p:[2.2,1.05,5.4],t:[-2.6,6.7,-21.8],fov:62,tall:{p:[2.2,1.2,7.4],t:[-2.6,7.4,-21.8],fov:78},o:[0,1.2,0]},
  風車:{p:[-3.5,.95,8.6],t:[3.75,6.85,-20],fov:54,o:[0,1.4,0]},
  姫:{p:[-1.05,1.58,2.05],t:[-.20,1.36,.08],fov:33,tall:{p:[-1.05,1.60,2.25],t:[-.16,1.42,.08],fov:46},o:[-.16,1.42,.05]},
  後ろ姿:{p:[2.0,1.35,2.8],t:[-.1,1.95,.0],fov:34,tall:{p:[2.0,1.35,2.8],t:[.05,2.05,.0],fov:58},o:[0,1.4,0]},
  指の一羽:{p:[-.945,1.505,.895],t:[-.195,1.572,.06],fov:30,tall:{p:[-1.05,1.505,1.06],t:[-.25,1.60,.06],fov:50},o:[-.30,1.52,.10]},
  群れの中:{ride:true,fov:62},
  谷:{p:[7,13,13],t:[-25,11.5,-70],fov:48,o:[4,3,-20]}};
build(cv,{keep:false,msaa:4,shadow:tier==='low'?1536:2048,density:TIER[tier].density}).then(S=>{const{eng,F,W,P,B,show}=S;
  if(Q.has('bench'))return bench(S);if(Q.has('geo'))geo0=+Q.get('geo');
  let scale=Math.min(devicePixelRatio||1,TIER[tier].max*.8),paused=false,speed=1,acc=0,last=0,photo=false,ui=true;
  const fit=()=>eng.resize(innerWidth,innerHeight,scale);fit();addEventListener('resize',()=>{fit();stopPhoto()});
  F.reset(N0,7);S.run(9,20);
  let geo=geo0;const apply=()=>{const t=TIER[tier],g=1/Math.sqrt(geo);W.density=t.density*geo;W.treeK=geo>.7?1:.5+.5*geo/.7;P.hairQ=t.hair*geo;eng.every=geo<.7?[t.every[0]+1,t.every[1]+4]:t.every;B.th=(tier==='high'?[190,54,13]:[220,66,16]).map(x=>x*g)};apply();
  // ---- カメラ：注視点のまわりを回る。姫・一羽・群れの中・風車・谷 ----
  const C={o:new T.Vector3(),yaw:0,pit:0,d:1,fov:50,to:null,mode:'丘',cruise:!Q.has('still')};const pos=new T.Vector3(),tgt=new T.Vector3();
  const off=new T.Vector3();
  // 見る向きは注視点の方向とは別に持つ（構図をそのまま守る）
  const setView=(name,cut)=>{const v=VIEWS[name];C.mode=name;show.look=name==='指の一羽'?'bird':'';$$('#views button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===name));if(v.ride){C.ride={i:pickRide(),k:0};C.rp=null;C.pv=C.rv=C.rl=null;return}C.ride=null;const q=innerHeight>innerWidth*1.1&&v.tall||v;const p=new T.Vector3(...q.p),t=new T.Vector3(...q.t),o=new T.Vector3(...v.o);const g={p:p.clone(),dir:t.sub(p).normalize(),fov:innerHeight>innerWidth*1.1?(v.tall?q.fov:q.fov*1.35):Math.atan(Math.tan(q.fov*Math.PI/360)*Math.min(1.3,Math.max(1,1.78*innerHeight/innerWidth))**.7)*360/Math.PI,o,yaw:0,pit:0,z:1};C.from={p:pos.clone(),dir:new T.Vector3(0,0,-1).applyQuaternion(eng.cam.quaternion),fov:eng.cam.fov};C.g=g;C.k=cut?1:0;C.t0=F.t};
  // 乗る一羽：群れの芯の少し後ろにいて、芯へ向かって飛ぶ鳥。前に群れが見える
  const pickRide=()=>{const c=show.c;let b=0,m=1e9;for(let i=0;i<F.n;i+=3){const l=1/Math.hypot(F.vx[i],F.vy[i],F.vz[i]),x=F.x[i]-c.x,y=F.y[i]-c.y,z=F.z[i]-c.z,a=(x*F.vx[i]+y*F.vy[i]+z*F.vz[i])*l,r=Math.sqrt(Math.max(0,x*x+y*y+z*z-a*a)),e=Math.abs(a+11)+r+Math.max(0,W.H(F.x[i],F.z[i])+7-F.y[i])*2+Math.max(0,y+3)*1.2;if(e<m){m=e;b=i}}return b};
  const $$=q=>[...document.querySelectorAll(q)];
  const camera=dt=>{const c=eng.cam;if(C.ride){// 群れの中：一羽の斜め後ろを、同じ速さで飛ぶ
      if((C.ride.k+=dt)>1){C.ride.k=0;const i=C.ride.i;if(i>=F.n||Math.hypot(F.x[i]-show.c.x,F.y[i]-show.c.y,F.z[i]-show.c.z)>26){C.ride.i=pickRide();C.pv=C.rv=C.rp=null}}
      const i=C.ride.i,x=new T.Vector3(F.x[i],F.y[i],F.z[i]);C.pv=C.pv||x.clone();const v=x.clone().sub(C.pv);if(v.length()>3)v.set(0,0,0);C.pv.copy(x);C.rv=C.rv||v.clone();C.rv.lerp(v,1-Math.exp(-dt*3.7));const f=C.rv.clone().normalize();if(!C.rp)C.rp=x.clone();const want=x.clone().addScaledVector(f,-2.6).add(new T.Vector3(f.z*1.0,.75,-f.x*1.0));C.rp.add(C.rv);C.rp.lerp(want,1-Math.exp(-dt*2.2));if(C.rp.distanceTo(want)>9)C.rp.copy(want);const y0=W.H(C.rp.x,C.rp.z)+1;if(C.rp.y<y0)C.rp.y=y0;c.position.copy(C.rp);const lk=show.c.clone().sub(C.rp).normalize().add(x.clone().sub(C.rp).normalize().multiplyScalar(.6)).addScaledVector(f,.45).normalize();const ly=Math.atan2(lk.x,lk.z),lp=Math.max(-.17,Math.min(.5,Math.asin(lk.y)));if(!C.rl)C.rl=[ly,lp];{const k=1-Math.exp(-dt*1.7),d=ly-C.rl[0];C.rl[0]+=Math.atan2(Math.sin(d),Math.cos(d))*k;C.rl[1]+=(lp-C.rl[1])*k} // 向きは左右と上下の角度で回す（ベクトルのまま混ぜると、反転の途中で真下を向く）
      const ld=new T.Vector3(Math.sin(C.rl[0])*Math.cos(C.rl[1]),Math.sin(C.rl[1]),Math.cos(C.rl[0])*Math.cos(C.rl[1]));c.fov=C.g?C.g.fov+(62-C.g.fov):62;c.lookAt(C.rp.clone().add(ld));c.updateProjectionMatrix();pos.copy(c.position);return}
    C.pv=null;C.rv=null;C.rl=null;const g=C.g;C.k=Math.min(1,C.k+dt/2.4);const k=C.k*C.k*C.k*(C.k*(C.k*6-15)+10);let yaw=g.yaw,pit=g.pit;if(C.cruise&&!paused){const a=F.t-C.t0;const amp=C.mode==='姫'||C.mode==='指の一羽'?.10:.16;yaw+=amp*Math.sin(a*.085);pit+=.03*Math.sin(a*.11)}
    const qy=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);const rel=g.p.clone().sub(g.o),dir=g.dir.clone();const side=new T.Vector3().crossVectors(new T.Vector3(0,1,0),rel).normalize();const qp=new T.Quaternion().setFromAxisAngle(side,-pit);rel.applyQuaternion(qp).applyQuaternion(qy).multiplyScalar(g.z);dir.applyQuaternion(qp).applyQuaternion(qy);const p=g.o.clone().add(rel);const y0=W.H(p.x,p.z)+.35;if(p.y<y0)p.y=y0;
    pos.copy(k<1?C.from.p.clone().lerp(p,k):p);const D=k<1?C.from.dir.clone().lerp(dir,k).normalize():dir;const yb=W.H(pos.x,pos.z)+.3;if(pos.y<yb)pos.y=yb;c.position.copy(pos);c.fov=k<1?C.from.fov+(g.fov-C.from.fov)*k:g.fov;c.lookAt(tgt.copy(pos).add(D));c.updateProjectionMatrix()};
  $('#views').innerHTML=Object.keys(VIEWS).map(k=>`<button>${k}</button>`).join('');$$('#views button').forEach(b=>b.onclick=()=>{stopPhoto();setView(b.textContent)});setView(Q.get('v')||'丘',true);
  const pt=new Map();let pinch=0,idle;const wake=()=>{document.body.classList.add('on');clearTimeout(idle);idle=setTimeout(()=>document.body.classList.remove('on'),4200)};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;wake()});
  cv.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a){wake();return}const dx=e.clientX-a[0],dy=e.clientY-a[1];pt.set(e.pointerId,[e.clientX,e.clientY]);if(C.ride)return;stopPhoto();const g=C.g;if(pt.size===1){const s=.0052*g.fov/50;g.yaw-=dx*s*1.2;g.pit=Math.max(-.75,Math.min(1.1,g.pit+dy*s))}else{const v=[...pt.values()],d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);if(pinch)g.z=Math.max(.42,Math.min(4.5,g.z*pinch/d));pinch=d}});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{pt.delete(e.pointerId);pinch=0});
  cv.addEventListener('wheel',e=>{e.preventDefault();if(!C.ride){stopPhoto();C.g.z=Math.max(.42,Math.min(4.5,C.g.z*Math.exp(e.deltaY*.0011)))}},{passive:false});
  // ---- 操作 ----
  $('#call').onclick=()=>{show.callNow();wake()};$('#falcon').onclick=()=>{show.falconNow();wake()};const pb=$('#pause');pb.onclick=()=>{paused=!paused;pb.textContent=paused?'動かす':'止める';if(!paused)stopPhoto()};
  $('#more').onclick=()=>{const p=$('#panel');p.hidden=!p.hidden;$('#more').setAttribute('aria-expanded',!p.hidden)};
  const rule={sep:['W_SEP'],ali:['W_ALI'],coh:['W_COH'],ext:['W_EXTRA']};for(const k in rule)$('#r_'+k).onchange=e=>{for(const n of rule[k])F.set({[n]:e.target.checked?DEFAULTS[n]:0})};
  const nr=$('#n'),no=$('#no');nr.value=N0;const nn=()=>no.textContent=(+nr.value).toLocaleString('ja-JP')+' 羽';nn();nr.oninput=nn;nr.onchange=()=>F.resize(+nr.value);
  $$('input[name=tier]').forEach(r=>{r.checked=r.value===tier;r.onchange=()=>{tier=r.value;geo=1;apply();scale=Math.min(devicePixelRatio||1,TIER[tier].max*.8);fit()}});
  addEventListener('keydown',e=>{if(e.key===' '&&e.target===document.body){e.preventDefault();pb.click()}if(e.key==='h')document.body.classList.toggle('bare')});
  // ---- 写真：今の一瞬を止め、光と画素の位置をずらして積み重ねる ----
  let pn=0,PN=+(Q.get('pn')||96);const ph=$('#photo'),save=$('#save');function stopPhoto(){if(!photo)return;photo=false;W.photo=false;ph.textContent='写真を撮る';save.hidden=true;fit()}
  ph.onclick=()=>{if(photo){stopPhoto();return}photo=true;pn=0;W.photo=true;const s=Math.min(devicePixelRatio||1,2);eng.resize(innerWidth,innerHeight,s);S.update()};save.onclick=()=>{eng.post(eng.acc[0]);cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='princess-murmuration.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)})};
  // ---- 毎枚 ----
  let ft=33,cool=0,busy=false;const info=$('#info');let it=0;
  const tick=async now=>{requestAnimationFrame(tick);if(busy)return;const dt=Math.min(.1,(now-last)/1000||.016);last=now;
    if(photo){if(pn<PN){busy=true;await eng.photo(pn+1,{k0:pn,ap:C.mode==='指の一羽'?.0035:C.mode==='姫'?.004:0,fd:C.mode==='指の一羽'?1.05:2.2});pn++;ph.textContent=`写真 ${Math.round(pn/PN*100)}%`;if(pn===PN){ph.textContent='戻る';save.hidden=false}busy=false}return}
    if(!paused){acc+=dt*speed;let n=0;while(acc>=DT&&n<4){S.step();acc-=DT;n++}if(n===4)acc=0}
    camera(dt);S.update(acc,dt);eng.r.info.reset();eng.frame();
    // 品質：一枚の時間をならし、遅ければ画素を減らし、余れば増やす
    ft+=(dt*1000-ft)*.06;cool-=dt;const t=TIER[tier],mx=Math.min(devicePixelRatio||1,t.max);if(cool<0&&!document.hidden){if(ft>46&&(scale>t.min||geo>.22)){scale=Math.max(t.min,scale*.8);geo=Math.max(.22,geo*.62);cool=1.1;ft=33;apply();fit()} // ひどく遅い時は、画素と細かさをまとめて落とす
      else if(ft>30&&scale>t.min){scale=Math.max(t.min,scale*.88);cool=1.6;fit()}
      // 画素を減らしきってもまだ遅い時は、草・毛・鳥の細かさを一段ずつ落とす（戻さない：行き来のちらつきを避ける）
      else if(ft>34&&geo>.22){geo=Math.max(.22,geo*.78);cool=3;apply()}else if(ft<19&&scale<mx){scale=Math.min(mx,scale*1.08);cool=2.5;fit()}}
    if(++it%30===0&&!$('#panel').hidden)info.textContent=`${(1000/ft).toFixed(0)} fps ／ 三角形 ${(eng.r.info.render.triangles/1e4).toFixed(0)} 万 ／ ${eng.w}×${eng.h}`};
  S.api={C,setView,VIEWS,tick,camera};globalThis.S=S;$('#load').classList.add('done');setTimeout(()=>$('#load').remove(),1400);wake();requestAnimationFrame(tick);
}).catch(e=>{console.error(e);msg.textContent='読み込めませんでした。'+(location.protocol==='file:'?'フォルダをウェブサーバーで開いてください。':e.message);globalThis.S={fail:1}});
// 計測： ?bench=500,2000,8000  同じカメラで羽数だけを替え、fps と三角形数を測る
async function bench(S){const{eng,F,W,P,B}=S,geo=+(Q.get('geo')||1),ns=(Q.get('bench')||'1000,4000,8000').split(',').map(Number),R=[];const t=TIER[tier],g=1/Math.sqrt(geo);W.density=t.density*geo;W.treeK=geo>.7?1:.5+.5*geo/.7;P.hairQ=t.hair*geo;eng.every=geo<.7?[t.every[0]+1,t.every[1]+4]:t.every;B.th=(tier==='high'?[190,54,13]:[220,66,16]).map(x=>x*g);eng.resize(+(Q.get('w')||innerWidth),+(Q.get('h')||innerHeight),+(Q.get('s')||1));$('#load').remove();const v=VIEWS.丘;
  for(const n of ns){F.reset(n,7);S.run(8);S.look(v.p,v.t,v.fov);S.draw();const px=new Uint8Array(4),gl=eng.r.getContext();const sec=+(Q.get('sec')||6);let k=0,tri=0,t0=performance.now(),sim=0;while(performance.now()-t0<sec*1000){const a=performance.now();S.step();sim+=performance.now()-a;S.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);tri+=eng.r.info.render.triangles;k++;await new Promise(requestAnimationFrame)}const T=performance.now()-t0;R.push({n,frames:k,fps:+(k*1000/T).toFixed(2),ms:+(T/k).toFixed(1),simMs:+(sim/k).toFixed(2),tri:Math.round(tri/k),birdTri:S.B.triangles(),w:eng.w,h:eng.h})}
  globalThis.S={bench:R};const e=document.createElement('pre');e.id='bench';e.textContent='羽数  fps  一枚ms  群れms  三角形\n'+R.map(r=>[r.n,r.fps,r.ms,r.simMs,r.tri].join('  ')).join('\n');document.body.append(e)}
