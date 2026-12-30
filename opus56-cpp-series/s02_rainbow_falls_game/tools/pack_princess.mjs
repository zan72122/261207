// pack_princess.mjs — reduces the exported princess (meshopt edge collapse, original vertices kept so skin weights and morphs stay exact)
// and writes the deflated asset the game inlines.   node tools/pack_princess.mjs <princess.bin> <out.bin> [node_modules dir]
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {pathToFileURL} from 'url';
const nm=process.argv[4]||path.resolve('node_modules');const imp=async p=>import(pathToFileURL(path.join(nm,p)));
const {MeshoptSimplifier:S}=await imp('meshoptimizer/meshopt_simplifier.js');const {deflateSync}=await imp('fflate/esm/browser.js');await S.ready;
const buf=fs.readFileSync(process.argv[2]);const n=buf.readUInt32LE(0);const J=JSON.parse(buf.subarray(4,4+n).toString());const B=buf.subarray(4+n);
const get=(b,T)=>{const a=new Uint8Array(b[1]);a.set(B.subarray(b[0],b[0]+b[1]));return new T(a.buffer);};
const chunks=[];let off=0;const put=t=>{const u=new Uint8Array(t.buffer,t.byteOffset,t.byteLength);while(off&3){chunks.push(new Uint8Array(1));off++;}const r=[off,u.length];chunks.push(u);off+=u.length;return r;};
const target={skin:54000,gown:18000,hair:112000,orn:30000,lash:12000},err={skin:.004,gown:.01,hair:.0004,orn:.02,lash:.01};
for(const k of ['skin','gown','hair','orn','lash']){const m=J[k],q=get(m.pos,Uint16Array),N=m.n;const P=new Float32Array(N*3);for(let i=0;i<N;i++)for(let c=0;c<3;c++)P[i*3+c]=m.lo[c]+q[i*4+c]/65535*m.ext[c];
  let I=m.i16?Uint32Array.from(get(m.idx,Uint16Array)):get(m.idx,Uint32Array);const t0=I.length/3;
  if(I.length>target[k]*3){const nor=get(m.nor,Int8Array),col=m.col?get(m.col,Uint8Array):null;const A=new Float32Array(N*(col?6:3));const st=col?6:3;for(let i=0;i<N;i++){for(let c=0;c<3;c++)A[i*st+c]=nor[i*4+c]/127;if(col)for(let c=0;c<3;c++)A[i*st+3+c]=col[i*4+c]/255;}
    const w=col?[.5,.5,.5,k==='skin'?.35:.2,.2,.2]:[.5,.5,.5];const lock=null;let r=S.simplifyWithAttributes(I,P,3,A,st,w,lock,target[k]*3,k==='orn'?.2:.05,k==='skin'?['LockBorder']:[]);I=r[0];if(k==='orn'&&I.length>target[k]*3*1.05){r=S.simplifySloppy?S.simplify(I,P,3,target[k]*3,.5,[]):r;I=r[0];}}
  // compact
  const map=new Int32Array(N).fill(-1);const keep=[];const I2=new Uint32Array(I.length);for(let i=0;i<I.length;i++){const v=I[i];if(map[v]<0){map[v]=keep.length;keep.push(v);}I2[i]=map[v];}
  const sub=(b,T,s)=>{const a=get(b,T),o=new T(keep.length*s);for(let i=0;i<keep.length;i++)for(let c=0;c<s;c++)o[i*s+c]=a[keep[i]*s+c];return put(o);};
  m.pos=sub(m.pos,Uint16Array,4);m.nor=sub(m.nor,Int8Array,4);if(m.col)m.col=sub(m.col,Uint8Array,4);if(m.uv&&k!=='gown')m.uv=sub(m.uv,Uint16Array,2);else delete m.uv;if(m.tan)m.tan=sub(m.tan,Int8Array,4);if(m.mr)m.mr=sub(m.mr,Uint8Array,4);if(m.si){m.si=sub(m.si,Uint8Array,4);m.sw=sub(m.sw,Uint8Array,4);}
  if(m.morph)for(const e in m.morph){const o=m.morph[e],id=get(o.id,Uint32Array),d=get(o.d,Int16Array);const a=[],b=[];for(let i=0;i<id.length;i++)if(map[id[i]]>=0){a.push(map[id[i]]);b.push(d[i*3],d[i*3+1],d[i*3+2]);}o.id=put(Uint32Array.from(a));o.d=put(Int16Array.from(b));}
  m.n=keep.length;m.tris=I2.length/3;m.i16=keep.length<65536?1:0;m.idx=put(m.i16?Uint16Array.from(I2):I2);console.log(k,N,'->',m.n,'verts',t0,'->',m.tris,'tris');}
let js=JSON.stringify(J);while(js.length&3)js+=' ';const all=new Uint8Array(4+js.length+off);new DataView(all.buffer).setUint32(0,js.length,true);all.set(Buffer.from(js),4);let o=4+js.length;for(const c of chunks){all.set(c,o);o+=c.length;}
const z=deflateSync(all,{level:9});fs.writeFileSync(process.argv[3],z);console.log('raw',all.length,'deflated',z.length);
