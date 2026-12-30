// main thread side of the water: textures for the shaders, loose particles, the latest numbers, and a private copy of the ground so that digging shows at once
import * as THREE from 'three';
export class Water{constructor(R,U){this.R=R;this.U=U;this.S={beds:[0,0,0],sinks:new Array(8).fill(0),bedGreen:[0,0,0]};this.frames=0;this.cb={};this.id=0;}
 async load(url='data/'){const[J,b,w]=await Promise.all([fetch(url+'level.json').then(r=>r.json()),fetch(url+'level.bin').then(r=>r.arrayBuffer()),fetch(url+'water.wasm').then(r=>r.arrayBuffer())]);const a=new Float32Array(b),n=J.nx*J.ny;this.J=J;this.nx=J.nx;this.ny=J.ny;this.n=n;this.B0=a.slice(0,n);this.Sd=a.slice(n,2*n);this.B=this.B0.slice();
  const mk=(T,f,d,fil)=>{const t=new THREE.DataTexture(d,J.nx,J.ny,f,T);t.minFilter=t.magFilter=fil;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t;};
  this.sA=mk(THREE.HalfFloatType,THREE.RGBAFormat,new Uint16Array(n*4),THREE.LinearFilter);this.sB=mk(THREE.HalfFloatType,THREE.RGBAFormat,new Uint16Array(n*4),THREE.LinearFilter);this.mask=mk(THREE.UnsignedByteType,THREE.RGBAFormat,new Uint8Array(n*4),THREE.LinearFilter);
  Object.assign(this.U,{uSA:{value:this.sA},uSB:{value:this.sB},uSM:{value:0},uMask:{value:this.mask},uGrid:{value:new THREE.Vector4(1/(J.cell*J.nx),1/(J.cell*J.ny),.5/J.nx,.5/J.ny)}});
  this.w=new Worker(new URL('sim.worker.js',document.baseURI));this.loose=new Float32Array(0);this.nLoose=0;
  const level={...J,base:this.B0,soft:this.Sd,start:a.slice(2*n,2*n+J.start*3)};this.ready=new Promise(r=>this.cb.ready=r);this.w.onmessage=e=>this.msg(e.data);this.w.postMessage({t:'init',wasm:w,level});await this.ready;}
 msg(m){if(m.t==='f'){this.pend=this.pend||[];this.pend.push(m);if(this.pend.length>2)this.take();}else if(m.t==='ready')this.cb.ready();else if(m.t==='scooped'||m.t==='ran'){const f=this.cb[m.id];delete this.cb[m.id];f&&f(m.t==='ran'?m.ms:m.n);}}
 take(now){const m=this.pend&&this.pend.shift();if(!m)return false;// the older texture becomes the target of the new frame
  const t=this.sA;this.sA=this.sB;this.sB=t;t.image.data.set(new Uint16Array(m.b.h));t.needsUpdate=true;this.mask.image.data.set(new Uint8Array(m.b.m));this.mask.needsUpdate=true;this.U.uSA.value=this.sA;this.U.uSB.value=this.sB;const l=new Float32Array(m.b.l);this.nLoose=m.S.loose;if(this.loose.length<l.length)this.loose=new Float32Array(l.length);this.loose.set(l.subarray(0,m.S.loose*8));this.prevT=this.S.T||0;this.S=m.S;this.tIn=now??performance.now();this.frames++;this.w.postMessage({t:'buf',b:m.b},[m.b.h,m.b.m,m.b.l]);return true;}
 update(now){const per=1000/30;if(this.pend&&this.pend.length&&(!this.tIn||now-this.tIn>=per*.8||this.pend.length>1))this.take(now);this.age=Math.max(0,Math.min((now-(this.tIn||now))/1000,.08));this.U.uSM.value=Math.min(1,this.age*30);}
 send(t,o,tr){this.w.postMessage({t,...o},tr||[]);}
 ask(t,o){return new Promise(r=>{const id='q'+this.id++;this.cb[id]=r;this.w.postMessage({t,id,...o});});}
 // ground helpers (same formulas as in sim/water.cpp)
 bil(A,x,y){const c=this.J.cell;let u=Math.min(Math.max(x/c,0),this.nx-1.001),v=Math.min(Math.max(y/c,0),this.ny-1.001);const i=u|0,j=v|0;u-=i;v-=j;const p=j*this.nx+i;return(A[p]*(1-u)+A[p+1]*u)*(1-v)+(A[p+this.nx]*(1-u)+A[p+this.nx+1]*u)*v;}
 ground(x,y){return this.bil(this.B,x,y);} soft(x,y){return this.bil(this.Sd,x,y);}
 half(h){const s=h&0x8000?-1:1,e=(h>>10)&31,m=h&1023;return e?s*2**(e-15)*(1+m/1024):s*2**-14*m/1024;}
 at(x,y){const c=this.J.cell,i=Math.min(this.nx-1,Math.max(0,Math.round(x/c))),j=Math.min(this.ny-1,Math.max(0,Math.round(y/c))),q=(j*this.nx+i)*4,d=this.sB.image.data;return{h:this.half(d[q]),u:this.half(d[q+1]),v:this.half(d[q+2]),p:this.half(d[q+3])};}
 depth(x,y){const w=this.at(x,y);return w.p>.4?w.h-this.ground(x,y):0;}
 grow(x,y){const c=this.J.cell,i=Math.min(this.nx-1,Math.max(0,Math.round(x/c))),j=Math.min(this.ny-1,Math.max(0,Math.round(y/c)));return this.mask.image.data[(j*this.nx+i)*4+2]/255;}
 dig(x,y,r,depth){const g=this.J.cell,ig=1/g,nx=this.nx,ny=this.ny,B=this.B,B0=this.B0,Sd=this.Sd;let vol=0;const R=r*1.55,cl=(v,a,b)=>v<a?a:v>b?b:v;const i0=cl((x-R)*ig,1,nx-2)|0,i1=cl((x+R)*ig+1,1,nx-2)|0,j0=cl((y-R)*ig,1,ny-2)|0,j1=cl((y+R)*ig+1,1,ny-2)|0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*nx+i,m=Sd[c];if(m<=0)continue;const dx=(i*g-x)/r,dy=(j*g-y)/r,q=dx*dx+dy*dy;if(q<1){const w=1-q*q,t=B0[c]-Math.min(m,depth)*Math.min(1,w*1.35);if(t<B[c]){vol+=B[c]-t;B[c]=t;}}else if(q<2.4&&B[c]>=B0[c]-.01){const t=B0[c]+.045*Math.min(1,m*8)*(1-(q-1)/1.4);if(t>B[c])B[c]=t;}}
  if(vol>1e-4){this.send('dig',{x,y,r,d:depth});this.onDug&&this.onDug(i0,j0,i1,j1);}return vol*g*g;}
 reset(){this.B.set(this.B0);this.send('reset',{});this.onDug&&this.onDug(0,0,this.nx-1,this.ny-1);}
}
