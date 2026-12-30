// 計測の共通部分。本番と同じ密度場（field.js）と網（mc.js）を、格子の細かさと作り直し方だけ変えて動かす。
// Node・ブラウザ・iPad の計測ページが、全部この一つを使う。描画の API には触らない（転送は sink が受け持つ）。
import {Field} from '../src/core/field.js';import {Mesher} from '../src/core/mc.js';
import {SIZE,OX,OY,OZ,buildField,ground} from '../src/game/layout.js';import {rng} from '../src/core/noise.js';
export const BITE=1.3, FRAMES=21, OPENED=4;   // 一口の半径 m、一口を育てるコマ数（60 fps で 0.35 秒）、たまご石は全部開いた丘（表面がいちばん多い）
export const now=()=>performance.now();
export const grow=k=>{const u=k/FRAMES;return 1-(1-u)*(1-u)}; // 育ち方：始めは速く、終わりはゆっくり
export function makeField(n,raw){
  const F=new Field(n,SIZE,OX,OY,OZ);
  if(raw){const c=F.s**3;F.d.set(raw.subarray(0,c));F.hard.set(raw.subarray(c,2*c));F.col=raw.slice(2*c,2*c+F.s*F.s)}else buildField(F,OPENED);
  return F}
export function packField(F){const c=F.s**3,o=new Float32Array(2*c+F.s*F.s);o.set(F.d);o.set(F.hard,c);o.set(F.col,2*c);return o}
// 掘る場所。64³ の丘を本当に掘りながら種つきで決め、どの細かさでも同じ一覧を使う。
// 約 2/3 は直前の穴から続けて掘り進み（洞窟）、残りは丘の表面の新しい所から掘り始める。
export function makeSites(count=120,seed=20,F=makeField(64)){
  const R=rng(seed),out=[];let last=null,guard=0;
  while(out.length<count&&guard++<count*60){
    let p=null;
    if(last&&R()<.68){const a=R()*6.2832,e=-.8+R()*1.1,d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],h=F.raycast(...last,...d,6);if(h&&!h.start)p=[h.x+d[0]*.45,h.y+d[1]*.45,h.z+d[2]*.45]}
    else{const x=(R()-.5)*18,z=(R()-.5)*18,y=F.ground(x,9.5,z);if(y!=null){const n=F.normal(x,y,z);p=[x-n[0]*.5,y-n[1]*.5,z-n[2]*.5]}}
    if(!p){last=null;continue}
    const op=F.beginDig(...p,BITE,{seed:out.length});F.stepDig(op,1);
    if(op.removed<25){ // かたい石や箱のふちで、ほとんど掘れなかった所は使わない（元に戻す）
      const{b,snap}=op,s=F.s;let q=0;for(let z=b[2];z<=b[5];z++)for(let y=b[1];y<=b[4];y++)for(let x=b[0];x<=b[3];x++)F.d[x+s*(y+s*z)]=snap[q++];last=null;continue}
    p=p.map(v=>Math.round(v*1e4)/1e4);out.push(p);last=F.sample(...p)<0?p:null}
  return out}
// 頂点ごとの「地表らしさ」「石らしさ」。
//   'prod' src/render/terrain.js と同じ式（地面の高さは表 F.col を内分して読む）／'calc' 高さを毎回 ground() で計算する前の式／'none' 計算しない（網だけ）
export const PROD_SRC=['const gy=(x,z)=>{const s=F.s,n=F.n;let a=(x-F.ox)/F.h,b=(z-F.oz)/F.h;const i=Math.min(n-1,a|0),j=Math.min(n-1,b|0),q=i+s*j,C=F.col;a-=i;b-=j;const u=C[q]+(C[q+1]-C[q])*a,v=C[q+s]+(C[q+s+1]-C[q+s])*a;return u+(v-u)*b};',
  'M.skin=(x,y,z)=>{const g=(gy(x,z)-y)/DEEP;return g<0?1:g>1?0:1-g};','M.stone=(x,y,z)=>{const b=Math.max(Math.abs(x)-10.35,Math.abs(z)-10.35,-11.55-y);return b<-.35?0:b>0?1:1+b/.35};','new Mesher(F,16)']; // 本番と食いちがっていないかの見張り（mc_node.mjs --prep が照らし合わせる）
const DEEP=1.6;
export function skins(M,F,kind='prod'){
  if(kind==='none'){M.skin=M.stone=null;return}
  const gy=(x,z)=>{const s=F.s,n=F.n;let a=(x-F.ox)/F.h,b=(z-F.oz)/F.h;const i=Math.min(n-1,a|0),j=Math.min(n-1,b|0),q=i+s*j,C=F.col;a-=i;b-=j;const u=C[q]+(C[q+1]-C[q])*a,v=C[q+s]+(C[q+s+1]-C[q+s])*a;return u+(v-u)*b};
  M.skin=(x,y,z)=>{const g=(gy(x,z)-y)/DEEP;return g<0?1:g>1?0:1-g};
  if(kind==='calc')M.skin=(x,y,z)=>{const g=(ground(x,z)-y)/DEEP;return g<0?1:g>1?0:1-g};
  M.stone=(x,y,z)=>{const b=Math.max(Math.abs(x)-10.35,Math.abs(z)-10.35,-11.55-y);return b<-.35?0:b>0?1:1+b/.35}}
// 方式：'whole' 全体を 1 枚の網で作り直す／'all' 全部の区画を作り直す／'part' 掘った周辺の区画だけ（本番）
export class World{
  constructor({n=64,mode='part',chunk=16,skin='prod',raw=null,sink=null}){
    this.n=n;this.mode=mode;this.chunk=mode==='whole'?n:chunk;this.F=makeField(n,raw);
    this.M=new Mesher(this.F,this.chunk);skins(this.M,this.F,skin);this.sink=sink||new NullSink();this.set=new Set();
    this.rec={dens:0,mesh:0,up:0,chunks:0,built:0,nv:0,ni:0,bytes:0};this.all=[];for(let i=0;i<this.M.m**3;i++)this.all.push(i);
    this.sink.begin?.();this.rebuild(this.all)}
  begin(p,seed){const t=now();this.op=this.F.beginDig(p[0],p[1],p[2],BITE,{seed});this.t0=now()-t}
  // 一口の k コマ目（1〜FRAMES）。mesh=false なら密度だけ進める
  frame(k,mesh=true){
    const r=this.rec,t=now(),b=this.F.stepDig(this.op,grow(k));r.dens=now()-t+(this.t0||0);this.t0=0;
    if(!mesh){r.mesh=r.up=r.chunks=r.built=r.nv=r.ni=r.bytes=0;return r}
    let l=this.all;if(this.mode==='part'){const t1=now();this.set.clear();this.M.dirty(b,this.set);l=this.set;this.rebuild(l);r.mesh+=0;r.wall=now()-t1}else this.rebuild(l);
    return r}
  rebuild(l){const r=this.rec,M=this.M,m=M.m,S=this.sink;r.mesh=r.up=0;r.chunks=r.built=r.nv=r.ni=r.bytes=0;let a=now();
    for(const id of l){const q=M.build(id%m,((id/m)|0)%m,(id/m/m)|0);r.chunks++;
      if(q.ni||S.has(id)){const b=now();r.mesh+=b-a;r.bytes+=S.put(id,M,q.nv,q.ni);a=now();r.up+=a-b}
      if(q.ni){r.built++;r.nv+=q.nv;r.ni+=q.ni}}
    r.mesh+=now()-a}
}
// 転送の代わりに、GPU へ渡す前の写しだけをする受け口（Node 用）
export class NullSink{
  constructor(){this.c=new Map()}
  has(id){const c=this.c.get(id);return!!c&&c.ni>0}
  put(id,M,nv,ni){let c=this.c.get(id);if(!c||c.cv<nv||c.ci<ni){const cv=Math.ceil(nv*1.35)+64,ci=Math.ceil(ni*1.35)+192;c={cv,ci,p:new Float32Array(cv*3),n:new Int8Array(cv*4),a:new Uint8Array(cv*4),i:new M.idx.constructor(ci)};this.c.set(id,c)}
    c.nv=nv;c.ni=ni;c.p.set(M.pos.subarray(0,nv*3));c.n.set(M.nor.subarray(0,nv*4));c.a.set(M.aux.subarray(0,nv*4));c.i.set(M.idx.subarray(0,ni));return nv*20+ni*M.idx.BYTES_PER_ELEMENT}
  total(){let v=0,i=0,k=0;for(const c of this.c.values())if(c.ni){v+=c.nv;i+=c.ni;k++}return{verts:v,tris:i/3,chunks:k}}
}
// いつでも同じ仕事。計測の前後に走らせ、ほかの仕事に邪魔されていないかを見る（ms）
export function calib(){let best=1e9;for(let r=0;r<5;r++){const t=now();let a=.5;for(let i=0;i<2e6;i++)a=a*1.0000001+Math.sqrt(a)*1e-7;const e=now()-t;if(a<0)console.log(a);if(e<best)best=e}return best}
export const quant=(a,q)=>{if(!a.length)return 0;const s=Float64Array.from(a).sort(),x=(s.length-1)*q,i=Math.floor(x);return i+1<s.length?s[i]+(s[i+1]-s[i])*(x-i):s[i]};
export const stat=a=>({med:rd(quant(a,.5)),p95:rd(quant(a,.95)),max:rd(quant(a,1)),mean:rd(a.reduce((p,c)=>p+c,0)/Math.max(1,a.length))});
export const rd=(v,d=4)=>Math.round(v*10**d)/10**d;
export class Log{constructor(){this.o={}}add(k,v){(this.o[k]||(this.o[k]=[])).push(v)}
  frame(r){this.add('dens',r.dens);this.add('mesh',r.mesh);this.add('up',r.up);this.add('total',r.dens+r.mesh+r.up);this.add('chunks',r.chunks);this.add('built',r.built);this.add('nv',r.nv);this.add('tris',r.ni/3);this.add('kb',r.bytes/1024)}
  out(){const s={};for(const k in this.o)s[k]=stat(this.o[k]);return s}}
// 休みなしで掘り続けて、1 コマの処理時間を測る。
//   warm 口は慣らし（数えない）。stride コマごとに網を作り直す（全体方式は毎コマほぼ同じ重さなので間引ける）。limit ms で打ち切る
export function runTight(W,sites,{warm=8,stride=1,limit=1e9,after=null}={}){
  const L=new Log(),bite=[],t0=now();let digs=0,frames=0;
  for(let i=0;i<sites.length;i++){W.begin(sites[i],i);let sum=0,c=0;
    for(let k=1;k<=FRAMES;k++){const m=(FRAMES-k)%stride===0;const r=W.frame(k,m);after?.(k);if(m&&i>=warm){L.frame(r);sum+=r.dens+r.mesh+r.up;c++;frames++}}
    if(i>=warm){bite.push(sum/c);digs++}
    if(now()-t0>limit&&digs>=6)break}
  const o=L.out();o.biteMean=stat(bite);o.digs=digs;o.frames=frames;o.ms=rd(now()-t0,0);o.scene=W.sink.total?.();return o}
