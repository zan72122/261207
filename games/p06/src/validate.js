// 生成後の検査。配置データだけを見て、必須施設・最低数・重なり・到達可能性を確かめる
import {FACILITIES,MIN,CANAL_W,canalAt,terrain,towerH,bridgeH,TOWN_R,TERRACE_R,stairT,ST_LEN,BEDS,ROADS} from './plan.js';
import {obbHit,inObb,toWorld,clamp,polyDist} from './util.js';
import {PROPS,PROP_R,TREES} from './layout.js';
export const CELL=.5, N=Math.ceil((TOWN_R*2+8)/CELL), OFF=-(TOWN_R+4);
export const cellOf=(x,z)=>{ const i=Math.floor((x-OFF)/CELL),j=Math.floor((z-OFF)/CELL); return i<0||j<0||i>=N||j>=N?-1:j*N+i; };
const SOLID={fountain:3.1,timetree:1.35,watergate:[4.6,3],mill:1,bakery:1,glassworks:1,home:1,table:[4.8,2.5]};
export function solids(t){ // 通れないもの（円と矩形）
  const o=[]; for(const b of t.houses)if(!b.far)o.push({x:b.x,z:b.z,r:b.r,w:b.w+.5,d:b.d+.5});
  for(const k in t.fac){ const f=t.fac[k],s=SOLID[k]; if(!s)continue; if(s===1)o.push({x:f.x,z:f.z,r:f.r,w:f.w-.6,d:f.d-.6}); else if(s.length)o.push({x:f.x,z:f.z,r:f.r,w:s[0],d:s[1]}); else o.push({x:f.x,z:f.z,c:s}); }
  if(t.fac.garden){ const f=t.fac.garden; const [a,b]=toWorld(f,0,-3.4); o.push({x:a,z:b,r:f.r,w:8.8,d:5.4}); for(const q of BEDS){ const[u,v]=toWorld(f,q[0],q[1]); o.push({x:u,z:v,c:.34}); } }
  if(t.fac.gate)for(const s of[-1,1]){ const [a,b]=toWorld(t.fac.gate,s*4.1,0); o.push({x:a,z:b,r:0,w:2.8,d:2.8}); }
  for(const p of t.trees)if(!p.far)o.push({x:p.x,z:p.z,c:.42}); for(const l of t.lamps)o.push({x:l.x,z:l.z,c:.3});
  for(const p of t.props)o.push({x:p.x,z:p.z,c:p.c||.5}); return o; }
export function buildNav(t){ // 0.5m 格子。h=歩く高さ, NaN=通れない
  const h=new Float32Array(N*N); const sol=solids(t), grid=new Map(); const G=6;
  for(const s of sol){ const R=s.c?s.c+.4:Math.hypot(s.w,s.d)/2+.4; for(let i=Math.floor((s.x-R)/G);i<=Math.floor((s.x+R)/G);i++)for(let j=Math.floor((s.z-R)/G);j<=Math.floor((s.z+R)/G);j++){ const k=i*1000+j; if(!grid.has(k))grid.set(k,[]); grid.get(k).push(s); } }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){ const x=OFF+(i+.5)*CELL,z=OFF+(j+.5)*CELL,r=Math.hypot(x,z); let y; const k=j*N+i;
    if(r>TOWN_R-1.6){ h[k]=NaN; continue; }
    const th=r<14.5?towerH(x,z):null;
    if(th!==null){ // 塔柱と砂時計の台座は通れない
      if(r<TERRACE_R&&(r>TERRACE_R-.75&&!onLanding(x,z)||r<4.4||(Math.abs(z)<2.6&&Math.abs(x)>6.6)))y=NaN; else if(r>=TERRACE_R&&(r>STAIR_IN_MAX||(r<TERRACE_R+.35&&!onLanding(x,z))))y=NaN; else y=th; h[k]=y; continue; }
    let br=null; for(const b of t.bridges){ const q=bridgeH({...b,d:b.d-.7},x,z); if(q!==null){br=q;break;} }
    if(br!==null){ h[k]=br; continue; }
    if(canalAt(x,z).d<CANAL_W/2+.75){ h[k]=NaN; continue; }
    y=terrain(x,z); const cand=grid.get(Math.floor(x/G)*1000+Math.floor(z/G)); if(cand)for(const s of cand){ if(s.c?Math.hypot(x-s.x,z-s.z)<s.c+.28:inObb(s,x,z,.28)){ y=NaN; break; } } h[k]=y; }
  return h; }
const STAIR_IN_MAX=13.05;
export const onLanding=(x,z)=>{ const t=stairT(x,z); return t>.995&&t<1+.42/ST_LEN; };
export const STEP=.52;
export function flood(h,start){ const seen=new Uint8Array(N*N); if(start<0||isNaN(h[start]))return seen; const q=[start]; seen[start]=1; while(q.length){ const c=q.pop(),i=c%N,j=(c/N)|0; for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){ const u=i+a,v=j+b; if(u<0||v<0||u>=N||v>=N)continue; const k=v*N+u; if(!seen[k]&&!isNaN(h[k])&&Math.abs(h[k]-h[c])<STEP){ seen[k]=1; q.push(k); } } } return seen; }
export function nearestFree(h,x,z,max=6,seen=null){ const i0=Math.floor((x-OFF)/CELL),j0=Math.floor((z-OFF)/CELL); let b=-1,bd=1e9; const R=Math.ceil(max/CELL); for(let j=j0-R;j<=j0+R;j++)for(let i=i0-R;i<=i0+R;i++){ if(i<0||j<0||i>=N||j>=N)continue; const k=j*N+i; if(isNaN(h[k])||(seen&&!seen[k]))continue; const d=(OFF+(i+.5)*CELL-x)**2+(OFF+(j+.5)*CELL-z)**2; if(d<bd){bd=d;b=k;} } return b>=0&&Math.sqrt(bd)<=max?b:-1; }
export function validate(t,nav=null){ // 戻り {ok, errors:[], checks:{}, nav}
  const e=[]; const ck={};
  const miss=Object.keys(FACILITIES).filter(k=>!t.fac[k]); ck.facilities=Object.keys(FACILITIES).length-miss.length; for(const k of miss)e.push('missing:'+k);
  for(const k in t.fac)if(FACILITIES[k]){ const f=t.fac[k]; if(![f.x,f.z,f.r,f.w,f.d].every(Number.isFinite))e.push('broken:'+k); else if(Math.hypot(f.x,f.z)>TOWN_R+3)e.push('outside:'+k); }
  const near=t.houses.filter(h=>!h.far); const cnt={house:near.length,bridge:t.bridges.length,lamp:t.lamps.length,tree:t.trees.filter(p=>!p.far).length,drift:t.drifts.length}; ck.counts=cnt; for(const k in MIN)if(cnt[k]<MIN[k])e.push(`few:${k}:${cnt[k]}<${MIN[k]}`);
  // 触れる小物・木は、どの種類も町に1つは要る（意味マップの登録表と同じ約束）
  const mk=missingKinds(t); ck.kinds=PROPS.length+TREES.length-mk.length; for(const[,n]of mk)e.push('missing-kind:'+n);
  const L=Object.entries(t.fac).filter(([k])=>k!=='plaza'&&k!=='fountain'&&k!=='table'&&k!=='timetree').map(([k,f])=>({n:k,...f})); let ov=0;
  for(let i=0;i<near.length;i++){ for(const f of L)if(obbHit(near[i],f,-.15)){ov++;e.push('overlap:house'+i+':'+f.n);} for(let j=i+1;j<near.length;j++)if(obbHit(near[i],near[j],-.15)){ov++;e.push('overlap:house'+i+':house'+j);} } 
  for(let i=0;i<L.length;i++){ if(!['watergate','mill','gate'].includes(L[i].n))for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]]){ const[x,z]=toWorld(L[i],u*L[i].w/2,v*L[i].d/2); if(canalAt(x,z).d<CANAL_W/2+.1){ e.push('in-canal:'+L[i].n); break; } } for(let j=i+1;j<L.length;j++)if(obbHit(L[i],L[j],-.1)){ov++;e.push('overlap:'+L[i].n+':'+L[j].n);} } ck.overlaps=ov;
  if(e.some(s=>s.startsWith('broken')))return {ok:false,errors:e,checks:ck};
  const h=nav||buildNav(t); const s0=t.fac.home?nearestFree(h,...FACILITIES.home.use):nearestFree(h,0,31); const seen=flood(h,s0); ck.reach={};
  for(const k in FACILITIES){ if(!t.fac[k])continue; const c=nearestFree(h,...FACILITIES[k].use,1.6,seen); ck.reach[k]=c>=0; if(c<0)e.push('unreachable:'+k); }
  const ter=nearestFree(h,0,7.4,1.5,seen); ck.reach.terrace=ter>=0&&Math.abs(h[ter]-10)<.1; if(!ck.reach.terrace)e.push('unreachable:terrace');
  let hr=0; for(const b of near){ const [x,z]=toWorld(b,0,b.d/2+1.1); if(nearestFree(h,x,z,2.2,seen)>=0)hr++; } ck.houseReach=hr+'/'+near.length; if(hr<near.length*.95)e.push('houses-unreachable:'+(near.length-hr));
  let lr=0; for(const l of t.lamps)if(nearestFree(h,l.x,l.z,2.2,seen)>=0)lr++; ck.lampReach=lr+'/'+t.lamps.length; if(lr<t.lamps.length)e.push('lamps-unreachable:'+(t.lamps.length-lr)); let dr=0; for(const l of t.drifts)if(nearestFree(h,l.x,l.z,2,seen)>=0)dr++; ck.driftReach=dr+'/'+t.drifts.length; if(dr<t.drifts.length)e.push('drifts-unreachable:'+(t.drifts.length-dr));
  return {ok:!e.length,errors:e,checks:ck,nav:h,seen}; }
export const missingKinds=t=>[...PROPS.map((n,i)=>['props',n,i]).filter(([,,i])=>!t.props.some(p=>p.k===i)),...TREES.map((n,i)=>['trees',n,i]).filter(([,,i])=>!t.trees.some(p=>p.k===i&&!p.far))];
// 足りない種類を、広場に近い空き地から順に探して置く（乱数を使わない）
export function ensureKinds(t){ const out=[]; for(const[L,n,k]of missingKinds(t)){ const m=(L==='props'?PROP_R[n]:.8)+.55; const sol=solids(t); let done=false; for(let r=14.5;r<46&&!done;r+=.8)for(let a=0;a<48;a++){ const w=a/48*Math.PI*2+r,x=Math.cos(w)*r,z=25+Math.sin(w)*r,R=Math.hypot(x,z); if(R>TOWN_R-5||R<16||canalAt(x,z).d<CANAL_W/2+1.2+m||t.bridges.some(b=>inObb(b,x,z,1.4))||ROADS.some(q=>polyDist(q[1],x,z).d<q[0]/2+m*.6)||sol.some(s=>s.c?Math.hypot(s.x-x,s.z-z)<s.c+m+.5:inObb(s,x,z,m+.5))||t.houses.some(h=>{ if(h.far)return false; const[u,v]=toWorld(h,0,h.d/2+.9); return Math.hypot(u-x,v-z)<1.6+m; }))continue; t[L].push(L==='props'?{k,x,z,r:w,c:PROP_R[n]}:{k,x,z,s:1,far:false}); done=true; break; } out.push((done?'':'失敗:')+n); } return out; }
// 欠けた必須施設を表から補い、ぶつかる家をどける。実行時の最後の安全網
export function repair(t){ const fixed=[]; for(const k in FACILITIES){ const f=t.fac[k]; if(!f||![f.x,f.z,f.r,f.w,f.d].every(Number.isFinite)||Math.hypot(f.x,f.z)>TOWN_R+3){ t.fac[k]={...FACILITIES[k]}; fixed.push(k); } }
  if(fixed.length){ const n=t.houses.length; t.houses=t.houses.filter(h=>h.far||!Object.entries(t.fac).some(([k,f])=>!['plaza','fountain','table','timetree'].includes(k)&&obbHit(h,f,.3))); if(n!==t.houses.length)fixed.push('houses-moved:'+(n-t.houses.length)); } fixed.push(...ensureKinds(t)); return fixed; }
