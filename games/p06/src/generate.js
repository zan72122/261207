// 配置の生成。種から町を1つ作る。建物の形は作らず「どこに何を置くか」だけを決める
import {ensureKinds} from './validate.js'; import {rng,TAU,obbHit,polyAt,polyLen,toWorld,inObb,ss} from './util.js';
import {FACILITIES,ROADS,CANAL,CANAL_W,canalAt,PLAZA,TOWN_R,ground,STAIR_R,OASIS_C} from './plan.js';
import {PROP_R,PROPS} from './layout.js';
export function generate(seed,opt={}){ const R=rng(seed); const t={seed,fac:{},houses:[],bridges:[],lamps:[],trees:[],props:[],drifts:[]};
  for(const k in FACILITIES)if(!(opt.drop||[]).includes(k)){ const {x,z,r,w,d}=FACILITIES[k]; t.fac[k]={x,z,r,w,d}; }
  const roads=ROADS.map(([w,p])=>({w,p,L:polyLen(p)}));
  const roadD=(x,z)=>{ let b=1e9; for(const q of roads){ for(let i=0;i+3<q.p.length;i+=2){ const ax=q.p[i],az=q.p[i+1],dx=q.p[i+2]-ax,dz=q.p[i+3]-az,L=dx*dx+dz*dz,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)),d=Math.hypot(x-ax-dx*u,z-az-dz*u)-q.w/2; if(d<b)b=d; } } return b; };
  // 橋: 道と水路の交点
  for(const q of roads)for(let i=0;i+3<q.p.length;i+=2)for(let j=0;j+3<CANAL.length;j+=2){ const x1=q.p[i],z1=q.p[i+1],x2=q.p[i+2],z2=q.p[i+3],x3=CANAL[j],z3=CANAL[j+1],x4=CANAL[j+2],z4=CANAL[j+3],D=(x1-x2)*(z3-z4)-(z1-z2)*(x3-x4); if(Math.abs(D)<1e-6)continue; const u=((x1-x3)*(z3-z4)-(z1-z3)*(x3-x4))/D,v=((x1-x3)*(z1-z2)-(z1-z3)*(x1-x2))/D; if(u<0||u>1||v<0||v>1)continue; const x=x1+u*(x2-x1),z=z1+u*(z2-z1); if(Math.hypot(x,z)>TOWN_R-4||t.bridges.some(b=>Math.hypot(b.x-x,b.z-z)<5))continue; const cr=Math.abs(D)/(Math.hypot(x2-x1,z2-z1)*Math.hypot(x4-x3,z4-z3)); t.bridges.push({x,z,r:-Math.atan2(z2-z1,x2-x1),w:Math.min(12.5,(CANAL_W+3.4)/Math.max(.55,cr)),d:q.w+.5}); }
  const cs=(o)=>{ const a=[]; for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0],[0,0]])a.push(toWorld(o,u*o.w/2,v*o.d/2)); return a; };
  const free=(o,m=.7)=>{ for(const[x,z]of cs(o)){ if(Math.hypot(x,z)>TOWN_R-3||Math.hypot(x,z)<STAIR_R+3.4||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r+.9||canalAt(x,z).d<CANAL_W/2+1.5||roadD(x,z)<.35)return false; } for(const k in t.fac)if(k!=='plaza'&&obbHit(o,t.fac[k],k==='garden'||k==='watergate'?1.2:.9))return false; for(const b of t.bridges)if(obbHit(o,b,.8))return false; for(const h of t.houses)if(!h.far&&obbHit(o,h,m))return false; return true; };
  const house=(o,far)=>{ const fl=far?1+R.i(2):o.w<5.4?2+R.i(2):1+R.i(3), rt=R(); return {...o,fl:Math.max(1,Math.min(3,fl)),roof:rt<.52?0:rt<.74?1:rt<.86?3:rt<.94?2:4,wc:R.i(6),rc:R.i(5),s:R.i(9999),far}; };
  // 広場を囲む家
  for(let a=-.4;a<Math.PI*2-.4;a+=.02){ if(a>Math.PI+.25&&a<TAU-.25)continue; const w=R.r(5,7.4),d=R.r(5,6.6),r=PLAZA.r+1.2+d/2; const o={x:PLAZA.x+Math.cos(a)*r,z:PLAZA.z+Math.sin(a)*r,r:Math.atan2(-Math.cos(a),-Math.sin(a)),w,d}; if(free(o,.35))t.houses.push(house(o)); }
  // 道に沿って両側に並べる
  for(const q of roads)for(const sd of[-1,1]){ let s=R.r(1,3); while(s<q.L-1){ let w=R.r(4.8,8.6),ok=false; for(let k=0;k<3&&!ok;k++){ const d=R.r(4.8,7.2),p=polyAt(q.p,s+w/2),nx=-p.dz*sd,nz=p.dx*sd,off=q.w/2+R.r(.5,1.3)+d/2,o={x:p.x+nx*off,z:p.z+nz*off,r:Math.atan2(-nx,-nz)+R.r(-.03,.03),w,d}; if(free(o,.45)){ t.houses.push(house(o)); s+=w+(R.b(.72)?R.r(.5,1.1):R.r(2,4)); ok=true; } w*=.86; } if(!ok)s+=1.3; } }
  // 街灯
  for(const q of roads){ let sd=1; for(let s=3.5;s<q.L-2;s+=11.5){ const p=polyAt(q.p,s); sd=-sd; for(const k of[sd,-sd]){ const x=p.x-p.dz*k*(q.w/2+.1),z=p.z+p.dx*k*(q.w/2+.1); if(canalAt(x,z).d<CANAL_W/2+1.1||Math.hypot(x,z)<STAIR_R+1.5||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r-.4)continue; if(t.houses.some(h=>!h.far&&inObb(h,x,z,.55))||Object.entries(t.fac).some(([n,f])=>n!=='plaza'&&inObb(f,x,z,.4))||t.bridges.some(b=>inObb(b,x,z,.5))||t.lamps.some(l=>Math.hypot(l.x-x,l.z-z)<7.5))continue; t.lamps.push({x,z,r:Math.atan2(p.dz*k,-p.dx*k)}); break; } } }
  for(let i=0;i<8;i++){ const a=i/8*TAU+.39,x=PLAZA.x+Math.cos(a)*(PLAZA.r-.7),z=PLAZA.z+Math.sin(a)*(PLAZA.r-.7); if(z<15||t.houses.some(h=>inObb(h,x,z,.5))||Object.entries(t.fac).some(([n,f])=>n!=='plaza'&&inObb(f,x,z,.5))||t.lamps.some(l=>Math.hypot(l.x-x,l.z-z)<4))continue; t.lamps.push({x,z,r:Math.atan2(-Math.cos(a),-Math.sin(a))}); }
  const clear=(x,z,m)=>Math.hypot(x,z)<TOWN_R-2.6&&Math.hypot(x,z)>STAIR_R+1.4+m&&canalAt(x,z).d>CANAL_W/2+.8+m&&!t.houses.some(h=>!h.far&&inObb(h,x,z,m))&&!Object.entries(t.fac).some(([n,f])=>n!=='plaza'&&inObb(f,x,z,m+.2))&&!t.bridges.some(b=>inObb(b,x,z,m+.6))&&!t.lamps.some(l=>Math.hypot(l.x-x,l.z-z)<m+.6)&&!t.trees.some(p=>Math.hypot(p.x-x,p.z-z)<m+1.1)&&!t.props.some(p=>Math.hypot(p.x-x,p.z-z)<m+.7);
  const door=(x,z,m)=>t.houses.some(h=>{ if(h.far)return false; const[a,b]=toWorld(h,0,h.d/2+.9); return Math.hypot(a-x,b-z)<m; });
  // 木
  let n=0; for(let i=0;i<4000&&n<58;i++){ const a=R()*TAU,r=Math.sqrt(R())*(TOWN_R-4),x=Math.cos(a)*r,z=Math.sin(a)*r,inP=Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r; if(inP||roadD(x,z)<.6||!clear(x,z,1.25)||door(x,z,1.7))continue; const k=R(); t.trees.push({k:k<.42?0:k<.62?1:3,x,z,s:R.r(.8,1.25),far:false}); n++; }
  for(let i=0,m=0;i<3000&&m<46;i++){ const a=R()*TAU,r=Math.sqrt(R())*(TOWN_R-4),x=Math.cos(a)*r,z=Math.sin(a)*r; if(Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r||roadD(x,z)<.35||!clear(x,z,.55)||door(x,z,1.5))continue; t.trees.push({k:2,x,z,s:R.r(.7,1.2),far:false}); m++; }
  // 小物: 家の前や脇
  for(const h of t.houses){ if(h.far)continue; const m=1+R.i(3); for(let i=0;i<m;i++){ const kn=R.p(['barrel','crate','pot','pot','jar','bench','hay','jar','laundry']),c=PROP_R[kn],sx=R.b(.5)?1:-1,side=R.b(.62); const[x,z]=side?toWorld(h,sx*R.r(h.w*.27,h.w*.46),h.d/2+.35+c):toWorld(h,sx*(h.w/2+.35+c),R.r(-.3,.4)*h.d); if(roadD(x,z)<-.35||!clear(x,z,c*.6)||door(x,z,.75+c)||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r-1)continue; t.props.push({k:PROPS.indexOf(kn),x,z,r:h.r+R.r(-.25,.25),c}); } }
  for(const[kn,x,z,r]of[['stall',-9.5,22,1.9],['stall',9.8,20.6,-1.7],['cart',-31.4,-6.6,.4],['well',-26,-12.5,0],['well',22,-32,0],['cart',19.5,-20.6,1.2],['birdbath',17,36.6,0],['bench',-4.6,16.6,0],['bench',4.6,16.6,0],['bench',4.4,35.3,Math.PI],['signpost',-14,8,0],['signpost',3.6,40,0],['cart',4.4,58,2.6]]){ if(clear(x,z,PROP_R[kn]*.7))t.props.push({k:PROPS.indexOf(kn),x,z,r,c:PROP_R[kn]}); }
  ensureKinds(t);
  // 砂だまり
  for(const q of roads)for(let s=6+R()*5;s<q.L-3;s+=R.r(11,17)){ const p=polyAt(q.p,s),sd=R.b(.5)?1:-1,x=p.x-p.dz*sd*(q.w/2-.55),z=p.z+p.dx*sd*(q.w/2-.55); if(!clear(x,z,.3)||t.drifts.some(d=>Math.hypot(d.x-x,d.z-z)<9)||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r)continue; t.drifts.push({x,z,s:R.r(.8,1.3)}); }
  // 砂の海の村（遠景だけで済む家）
  const V=[[120,-40,14],[-125,-30,15],[60,-135,13],[-80,-120,13],[-105,95,14],[150,85,12],[20,150,12],[-10,-190,10],[205,-5,10],[-200,40,10]];
  for(const[cx,cz,k]of V)for(let i=0,m=0;i<200&&m<k;i++){ const a=R()*TAU,r=4+R()*(7+k),o={x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r*.8,r:R()*TAU,w:R.r(5,8.5),d:R.r(5,7.5)}; if(t.houses.some(h=>h.far&&obbHit(o,h,.8)))continue; t.houses.push(house(o,true)); m++; if(R.b(.6)){ const b=R()*TAU; t.trees.push({k:1,x:o.x+Math.cos(b)*7,z:o.z+Math.sin(b)*7,s:R.r(.9,1.4),far:true}); } }
  for(let i=0;i<34;i++){ const a=R()*TAU,r=R.r(19,30); t.trees.push({k:R.b(.8)?1:2,x:OASIS_C[0]+Math.cos(a)*r,z:OASIS_C[1]+Math.sin(a)*r,s:R.r(.9,1.5),far:true}); }
  for(let i=0;i<30;i++){ const a=R()*TAU,r=R.r(73,82); t.trees.push({k:R.b(.7)?1:2,x:Math.cos(a)*r,z:Math.sin(a)*r,s:R.r(.8,1.4),far:true}); }
  t.trees=t.trees.filter(p=>!p.far||!t.houses.some(h=>h.far&&inObb(h,p.x,p.z,1.2))); return t; }
