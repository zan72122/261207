// 配置データの詰め方と戻し方。長さは 0.1m、角度は 1/100 rad の整数にして JSON 化する
const q=(v,k=10)=>Math.round(v*k);
export const PROP_R={barrel:.45,crate:.55,bench:.75,pot:.4,stall:1.5,cart:1.25,well:1.2,hay:.8,jar:.42,signpost:.3,birdbath:.5,laundry:.4};
export const PROPS=Object.keys(PROP_R), TREES=['round','palm','bush','olive'], ROOFS=['gable','hip','dome','flat','turret'];
export function pack(t){ return { v:1, seed:t.seed,
  f:Object.fromEntries(Object.entries(t.fac).map(([k,f])=>[k,[q(f.x),q(f.z),q(f.r,100),q(f.w),q(f.d)]])),
  h:t.houses.map(b=>[q(b.x),q(b.z),q(b.r,100),q(b.w),q(b.d),b.fl,b.roof,b.wc,b.rc,b.s,b.far?1:0]),
  b:t.bridges.map(b=>[q(b.x),q(b.z),q(b.r,100),q(b.w),q(b.d)]), l:t.lamps.map(l=>[q(l.x),q(l.z),q(l.r,100)]),
  t:t.trees.map(p=>[p.k,q(p.x),q(p.z),q(p.s),p.far?1:0]), p:t.props.map(p=>[p.k,q(p.x),q(p.z),q(p.r,100)]), d:t.drifts.map(d=>[q(d.x),q(d.z),q(d.s)]) }; }
export function unpack(j){ const D=v=>v/10,A=v=>v/100; return { seed:j.seed,
  fac:Object.fromEntries(Object.entries(j.f).map(([k,a])=>[k,{x:D(a[0]),z:D(a[1]),r:A(a[2]),w:D(a[3]),d:D(a[4])}])),
  houses:j.h.map(a=>({x:D(a[0]),z:D(a[1]),r:A(a[2]),w:D(a[3]),d:D(a[4]),fl:a[5],roof:a[6],wc:a[7],rc:a[8],s:a[9],far:!!a[10]})),
  bridges:j.b.map(a=>({x:D(a[0]),z:D(a[1]),r:A(a[2]),w:D(a[3]),d:D(a[4])})), lamps:j.l.map(a=>({x:D(a[0]),z:D(a[1]),r:A(a[2])})),
  trees:j.t.map(a=>({k:a[0],x:D(a[1]),z:D(a[2]),s:D(a[3]),far:!!a[4]})), props:j.p.map(a=>({k:a[0],x:D(a[1]),z:D(a[2]),r:A(a[3]),c:PROP_R[PROPS[a[0]]]})), drifts:j.d.map(a=>({x:D(a[0]),z:D(a[1]),s:D(a[2])})) }; }
