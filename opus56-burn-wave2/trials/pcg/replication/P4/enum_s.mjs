import * as L from './lib.mjs';
const FEAS={}; 
export function enumS(){
  const {w,h}=L.CLASSES.S, n=w*h, cells=[]; for(let y=0;y<h;y++)for(let x=1;x<=w;x++)cells.push([x,y]);
  const flip=m=>{let o=0;for(let i=0;i<n;i++)if(m>>i&1){const y=Math.floor(i/w);o|=1<<((h-1-y)*w+i%w);}return o;};
  const LS=[[1,1],[1,2],[1,3],[2,3]]; // (2,2)(3,3) は岸から岸の5マスを絶対に渡れないので除く
  const seen=new Set(); let raw=0; const out=new Map();
  for(let m=0;m<1<<n;m++){ let c=0;for(let i=0;i<n;i++)c+=m>>i&1; if(c<4||c>5)continue; const f=flip(m); if(f<m)continue;
    const rocks=cells.filter((_,i)=>m>>i&1), cb0=L.compile({w,h,rocks,planks:[]}), sym=f===m;
    for(const lens of LS){ const P=lens.map(l=>['S',...cb0.slots.filter(s=>s.len===l)]);
      P[0].forEach((p,i)=>P[1].forEach((q,j)=>{ if(lens[0]===lens[1]&&j<i)return; if(p!=='S'&&q!=='S'&&(p.id===q.id||cb0.conflict[p.id].includes(q.id)))return;
        const board={w,h,rocks,planks:[p,q].map((s,k)=>({len:lens[k],at:s==='S'?'S':[s.x1,s.y1,s.x2,s.y2]}))}; raw++;
        const k=L.dupKey(board); if(sym){if(seen.has(k))return;seen.add(k);} 
        out.set(k,L.localOK(L.compile(board))); })); } }
  return {raw,out};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
let t=performance.now(); const {raw,out}=enumS(); console.log('boards',raw,out.size,performance.now()-t|0);
let st={all:0,loc:0,h:{},hl:{},states:0}; const D={},DL={}; L.DEFS.forEach(d=>{D[d]=new Set();DL[d]=new Set()});
for(const [k,loc] of out){const o=L.info(k); if(!o.ok||o.len<1)continue; st.all++; st.h[o.len]=(st.h[o.len]||0)+1; L.DEFS.forEach(d=>D[d].add(o[d])); if(loc){st.loc++;st.hl[o.len]=(st.hl[o.len]||0)+1;L.DEFS.forEach(d=>DL[d].add(o[d]));}}
console.log(st,L.DEFS.map(d=>d+':'+D[d].size+'/'+DL[d].size).join(' '),performance.now()-t|0);
}
