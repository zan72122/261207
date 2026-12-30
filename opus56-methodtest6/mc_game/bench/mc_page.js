// ブラウザの計測ページ。WebGL2 を直に使い、地形だけを簡単な色で描く（本番の材質ではない。塗る時間を小さくして、作り直しの費用を見るため）。
// 1 回の読み込みで 1 条件だけ測る。window.mcCase(条件) → 結果。
import {World,makeField,makeSites,runTight,calib,stat,rd,Log,FRAMES,now} from './mc_core.js';import {LightVolume} from '../src/core/light.js';
const VS=`#version 300 es
in vec3 p;in vec4 n;in vec4 a;uniform mat4 m;out vec3 c;void main(){c=mix(vec3(.30,.17,.09),vec3(.25,.42,.12),a.y)*(.25+.75*max(0.,dot(n.xyz,vec3(.4,.8,.45))))*(.4+.6*a.x);gl_Position=m*vec4(p,1.);}`;
const FS=`#version 300 es
precision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}`;
// 転送の受け口：本番の terrain.js と同じく、手元の配列に写してから bufferSubData で送る。足りなくなったら 1.35 倍の大きさで取り直す
export class GLSink{
  constructor(gl){this.gl=gl;this.c=new Map();const s=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
    const p=this.p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,VS));gl.attachShader(p,s(gl.FRAGMENT_SHADER,FS));['p','n','a'].forEach((k,i)=>gl.bindAttribLocation(p,i,k));gl.linkProgram(p);this.m=gl.getUniformLocation(p,'m');this.calls=0}
  has(id){const c=this.c.get(id);return!!c&&c.ni>0}
  put(id,M,nv,ni){const gl=this.gl;let c=this.c.get(id);const E=M.idx.BYTES_PER_ELEMENT;
    if(!c||c.cv<nv||c.ci<ni){if(c){gl.deleteVertexArray(c.v);c.b.forEach(b=>gl.deleteBuffer(b))}
      const cv=Math.ceil(nv*1.35)+64,ci=Math.ceil(ni*1.35)+192,arr=[new Float32Array(cv*3),new Int8Array(cv*4),new Uint8Array(cv*4),new M.idx.constructor(ci)],v=gl.createVertexArray();gl.bindVertexArray(v);
      const b=arr.map((x,i)=>{const b=gl.createBuffer(),t=i<3?gl.ARRAY_BUFFER:gl.ELEMENT_ARRAY_BUFFER;gl.bindBuffer(t,b);gl.bufferData(t,x.byteLength,gl.DYNAMIC_DRAW);if(i<3){gl.enableVertexAttribArray(i);i?gl.vertexAttribPointer(i,4,i===1?gl.BYTE:gl.UNSIGNED_BYTE,true,0,0):gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}return b});
      gl.bindVertexArray(null);c={cv,ci,arr,b,v};this.c.set(id,c)}
    c.nv=nv;c.ni=ni;c.T=E===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;if(!ni)return 0;
    const src=[M.pos,M.nor,M.aux,M.idx],num=[nv*3,nv*4,nv*4,ni];
    gl.bindVertexArray(c.v);for(let i=0;i<4;i++){c.arr[i].set(src[i].subarray(0,num[i]));const t=i<3?gl.ARRAY_BUFFER:gl.ELEMENT_ARRAY_BUFFER;gl.bindBuffer(t,c.b[i]);gl.bufferSubData(t,0,c.arr[i],0,num[i])}
    gl.bindVertexArray(null);return nv*20+ni*E}
  draw(mat){const gl=this.gl;gl.useProgram(this.p);gl.uniformMatrix4fv(this.m,false,mat);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.5,.7,.9,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let k=0;
    for(const c of this.c.values())if(c.ni){gl.bindVertexArray(c.v);gl.drawElements(gl.TRIANGLES,c.ni,c.T,0);k++}gl.bindVertexArray(null);this.calls=k}
  total(){let v=0,i=0,k=0;for(const c of this.c.values())if(c.ni){v+=c.nv;i+=c.ni;k++}return{verts:v,tris:i/3,chunks:k}}
  dispose(){const gl=this.gl;for(const c of this.c.values()){gl.deleteVertexArray(c.v);c.b.forEach(b=>gl.deleteBuffer(b))}this.c.clear();gl.deleteProgram(this.p)}
}
// 丘の全体が入るカメラ
export function camera(asp,dist=26,fov=.9){const f=1/Math.tan(fov/2),n=.5,F=80,e=[-dist*.35,dist*.42,dist*.84],l=Math.hypot(...e),z=e.map(v=>v/l),x=[z[2],0,-z[0]],k=Math.hypot(...x),X=x.map(v=>v/k),Y=[z[1]*X[2]-z[2]*X[1],z[2]*X[0]-z[0]*X[2],z[0]*X[1]-z[1]*X[0]],d=v=>-(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]);
  const a=(F+n)/(n-F),b=2*F*n/(n-F),V=[X[0],Y[0],z[0],0,X[1],Y[1],z[1],0,X[2],Y[2],z[2],0,d(X),d(Y),d(z),1],P=[f/asp,0,0,0,0,f,0,0,0,0,a,-1,0,0,b,0],o=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let q=0;q<4;q++)s+=P[q*4+r]*V[c*4+q];o[c*4+r]=s}return o}
export function canvasGL(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;document.body.appendChild(c);const gl=c.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 が使えない');return gl}
const raf=()=>new Promise(r=>requestAnimationFrame(r));
// requestAnimationFrame に合わせて掘り続け、コマの間隔と、コマの中の処理時間を分けて測る
export async function runRaf(W,sites,mat,{limit=9000,dig=true,warm=2}={}){
  const L=new Log(),gap=[],busy=[],t0=now();let last=await raf(),i=0,k=0,c=0;
  while(now()-t0<limit&&i<sites.length){
    const a=now();let r=null;if(dig){if(k===0)W.begin(sites[i],i);r=W.frame(++k);if(k===FRAMES){k=0;i++}}else if(++k===FRAMES){k=0;i++}
    const b=now();W.sink.draw(mat);const e=now(),t=await raf();c++;
    if(i>=warm){gap.push(t-last);busy.push(e-a);if(r)L.frame(r);L.add('draw',e-b)}last=t}
  const o=L.out();o.gap=stat(gap);o.busy=stat(busy);o.fps=rd(1000/o.gap.mean,1);o.late=rd(gap.filter(v=>v>25).length/gap.length,3);o.frames=c;o.digs=i;o.scene=W.sink.total();o.calls=W.sink.calls;return o}
// 時計の刻み（ms）
export const clockStep=()=>{let m=1e9;for(let i=0;i<50;i++){const a=now();let b=a;while(b===a)b=now();m=Math.min(m,b-a)}return rd(m)};
const bin=async u=>new Float32Array(await(await fetch(u)).arrayBuffer());
if(!window.__ipad)window.mcCase=async c=>{
  const gl=canvasGL(c.w||256,c.h||180),mat=camera((c.w||256)/(c.h||180)),sites=await(await fetch('/work/bench/sites.json')).json(),raw=await bin(`/work/bench/field_${c.n}.bin`);
  const c0=calib(),W=new World({...c,raw,sink:new GLSink(gl)});W.sink.draw(mat);await raf();await raf();let r;
  if(c.kind==='raf')r=await runRaf(W,sites,mat,c);
  else if(c.kind==='light'){ // 参考：地形のほかに、掘っているあいだ毎コマ走る光の格子の費用
    const V=new LightVolume(W.F,32);V.open();V.set('a',0,3,0,8,6,3);for(let i=0;i<30;i++)V.step(true);const A=[],B=[];
    for(let i=0;i<30;i++){W.begin(sites[i],i);for(let k=1;k<=FRAMES;k++){W.frame(k,false);const a=now();V.open(W.op.b);const b=now();V.step();const e=now();if(i>=6){A.push(b-a);B.push(e-b)}}}
    r={open:stat(A),step:stat(B)}}
  else r=runTight(W,sites.slice(0,c.digs||sites.length),{...c,after:c.sync?null:()=>gl.flush()});
  r.calib=[rd(c0),rd(calib())];r.glError=gl.getError();r.res=clockStep();return r};
window.__ready=true;
