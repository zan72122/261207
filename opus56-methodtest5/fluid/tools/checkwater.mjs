// checkwater: decode packed water frames and count open edges (holes) after welding by position. node checkwater.mjs water.json water.bin [frame...]
import fs from 'fs'; import zlib from 'zlib'; import {MeshoptDecoder as D} from 'meshoptimizer'; await D.ready;
const [,,mj,wb,...fr]=process.argv; const M=JSON.parse(fs.readFileSync(mj)),B=fs.readFileSync(wb); const F=M.frames.map((_,i)=>i).filter(i=>!fr.length||fr.includes(''+i));
for(const k of F){ const f=M.frames[k]; const r=zlib.inflateRawSync(B.subarray(f.o,f.o+f.b)); const [a,b,c]=f.l; const P=new Uint8Array(f.nv*8),I=new Uint8Array(f.ni*4); D.decodeVertexBuffer(P,f.nv,8,r.subarray(0,a)); D.decodeIndexBuffer(I,f.ni,4,r.subarray(a+b,a+b+c));
  const p=new Uint16Array(P.buffer),ix=new Uint32Array(I.buffer); const id=new Map(),w=new Uint32Array(f.nv); for(let i=0;i<f.nv;i++){const q=p[i*4]*16384*16384+p[i*4+1]*16384+p[i*4+2]; if(!id.has(q))id.set(q,i); w[i]=id.get(q);}
  const E=new Map(); let dg=0; for(let i=0;i<ix.length;i+=3){const t=[w[ix[i]],w[ix[i+1]],w[ix[i+2]]]; if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2]){dg++;continue;} for(let j=0;j<3;j++){const u=t[j],v=t[(j+1)%3]; const q=u<v?u*1e7+v:v*1e7+u; E.set(q,(E.get(q)||0)+(u<v?1:-1));}}
  let open=0; const S=[]; for(const [q,n] of E)if(n!==0){open++; const u=Math.floor(q/1e7); S.push([0,1,2].map(c=>(M.lo[c]+p[u*4+c]/16383*M.ex).toFixed(2)));}
  console.log('frame',k,'tris',f.ni/3,'degenerate',dg,'open edges',open, S.filter((_,i)=>i%Math.max(1,Math.floor(S.length/14))===0).map(s=>s.join(',')).join(' | ')); }
