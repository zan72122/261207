// 網の正しさ：穴が無い・向きがそろう・区画の継ぎ目がずれない・部分再生成＝全体再生成
import {Field} from '../src/core/field.js';import {Mesher} from '../src/core/mc.js';
import {SIZE,OX,OY,OZ,buildField,ground} from '../src/game/layout.js';import {rng} from '../src/core/noise.js';
const N=+(process.argv[2]||64);const F=new Field(N,SIZE,OX,OY,OZ);let t=performance.now();buildField(F);console.log('buildField',(performance.now()-t).toFixed(0),'ms');
const M=new Mesher(F,16);M.skin=(x,y,z)=>0;
const store=new Map();const bld=id=>{const m=M.m,x=id%m,y=((id/m)|0)%m,z=(id/m/m)|0;const r=M.build(x,y,z);store.set(id,{pos:M.pos.slice(0,r.nv*3),nor:M.nor.slice(0,r.nv*4),idx:M.idx.slice(0,r.ni)});return r};
const all=()=>{let v=0,n=0;for(let i=0;i<M.m**3;i++){const r=bld(i);v+=r.nv;n+=r.ni}return[v,n/3]};
all();t=performance.now();const[v,tr]=all();console.log('all',(performance.now()-t).toFixed(2),'ms',v,'verts',tr,'tris');
const R=rng(5);const key=(p,i)=>`${Math.round(p[i*3]*2e3)},${Math.round(p[i*3+1]*2e3)},${Math.round(p[i*3+2]*2e3)}`;
function check(){const edges=new Map();let flip=0,degen=0,tot=0;
  for(const{pos,nor,idx}of store.values())for(let t=0;t<idx.length;t+=3){
    const a=idx[t],b=idx[t+1],c=idx[t+2];const P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],A=P(a),B=P(b),C=P(c);
    const u=B.map((q,i)=>q-A[i]),w=C.map((q,i)=>q-A[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    const ar=Math.hypot(...n);tot++;if(ar<1e-7)degen++;else{const d=[0,1,2].reduce((s,k)=>s+n[k]*(nor[a*4+k]+nor[b*4+k]+nor[c*4+k]),0);if(d<0)flip++}
    const k=[key(pos,a),key(pos,b),key(pos,c)];for(let e=0;e<3;e++){const p=k[e],q=k[(e+1)%3];if(p===q)continue;const kk=p<q?p+'|'+q:q+'|'+p;edges.set(kk,(edges.get(kk)||0)+(p<q?1:-1))}}
  let open=0;const lim=v=>v/2e3;for(const[k,n]of edges)if(n!==0){const p=k.split('|')[0].split(',').map(lim);const e=.01;if(Math.abs(p[0]-OX)<e||Math.abs(p[2]-OZ)<e||Math.abs(p[0]-OX-SIZE)<e||Math.abs(p[2]-OZ-SIZE)<e||Math.abs(p[1]-OY)<e)continue;open++}
  return{tris:tot,open,flip,degen}}
console.log('初期',check());
let us=0,cnt=0,ch=0;const D=200;for(let k=0;k<D;k++){let p=null;while(!p){const x=(R()-.5)*18,z=(R()-.5)*18;const y=F.ground(x,9.5,z);if(y!=null){const n=F.normal(x,y,z);p=[x-n[0]*.5,y-n[1]*.5,z-n[2]*.5]}}
  const t0=performance.now();const b=F.dig(...p,1.3,{seed:k});const s=new Set();M.dirty(b,s);for(const id of s)bld(id);us+=performance.now()-t0;cnt++;ch+=s.size}
console.log('部分再生成 平均',(us/cnt).toFixed(3),'ms 区画',(ch/cnt).toFixed(1));console.log('200回掘ったあと',check());
const part=new Map([...store].map(([k,v])=>[k,v]));all();let diff=0;for(const[k,v]of store){const p=part.get(k);if(p.pos.length!==v.pos.length||p.pos.some((q,i)=>q!==v.pos[i])||p.nor.some((q,i)=>q!==v.nor[i])||p.idx.some((q,i)=>q!==v.idx[i]))diff++}
console.log('部分＝全体の食いちがい区画',diff);
