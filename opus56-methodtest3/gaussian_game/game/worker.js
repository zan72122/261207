// 並べ替え役（ワーカー）：場面ファイルの復号、かたまりごとの視錐台判定・段の選択（個数の予算つき）、奥→手前の並べ替え
'use strict';
let ex,mem,H,nc,N,nObj,obj,part,lvA,lvN,cx,cy,cz,cr,sz,st,pv,fd,vis,rg,rgP,mrg,flags,T=2.2,lastT=0,CAP=1100000,bedOfObj;
const pad=x=>(x+63)&~63;
function init(wasm,buf){const t0=performance.now(),dv=new DataView(buf);if(dv.getUint32(0,true)!==0x33505347)throw new Error('場面ファイルの印が違います');
  N=dv.getUint32(4,true);nc=dv.getUint32(8,true);const nb=dv.getUint32(12,true);nObj=dv.getUint32(16,true);let o=32;const ch=new Float32Array(buf,o,nc*18),cu=new Uint32Array(buf,o,nc*18);o+=nc*72;const obs=new Float32Array(buf.slice(o,o+nObj*48));o+=nObj*48;
  const u8=k=>{const r=new Uint8Array(buf,o,k);o+=k;return r;};const px=u8(N),py=u8(N),pz=u8(N),lxy=u8(N),lz=u8((N+1)>>1),q0=u8(N),q1=u8(N),q2=u8(N),s0=u8(N),s1=u8(N),s2=u8(N),tu=u8(N),a0=u8(N),a1=u8(N),a2=u8(N),mt=u8(N),sp=u8(N),ro=u8(N),sw=u8(N),ph=u8(N),cb=u8(nb*3);
  const need=1<<21;const S=[N*4+16,N*4+16,N*4+16,nc*24+64,CAP*4+64,CAP*4+64,CAP*4+64,64];const tot=S.reduce((a,x)=>a+pad(x),0)+need;
  mem=new WebAssembly.Memory({initial:Math.ceil(tot/65536)});ex=new WebAssembly.Instance(new WebAssembly.Module(wasm),{env:{memory:mem}}).exports;let b=pad(ex.__heap_base.value);const P=S.map(x=>{const r=b;b+=pad(x);return r;});H=P;
  const X=new Float32Array(mem.buffer,P[0],N),Y=new Float32Array(mem.buffer,P[1],N),Z=new Float32Array(mem.buffer,P[2],N);
  const rows=Math.ceil(N/2048),tex=new Uint32Array(rows*2048*8),tf=new Float32Array(tex.buffer);
  const EX=new Float32Array(512),SQ=new Float32Array(64);for(let i=0;i<512;i++)EX[i]=2**(i/511*17-12.3);for(let i=0;i<64;i++)SQ[i]=(i/63)**2;const c=[0,0,0];
  const e5=u=>{if((u&0x7fffff)===0)return 0;const m=EX[u&511],k=(u>>9)&3;c[k]=m;c[(k+1)%3]=m*SQ[(u>>11)&63];c[(k+2)%3]=m*SQ[(u>>17)&63];let e=Math.floor(Math.log2(m))+1;if(e<-15)e=-15;const s=2**(9-e);return((Math.min(511,c[0]*s+.5|0))|(Math.min(511,c[1]*s+.5|0))<<9|(Math.min(511,c[2]*s+.5|0))<<18|(e+15)<<27)>>>0;};
  obj=new Uint16Array(nc);part=new Uint16Array(nc);lvA=[0,1,2].map(()=>new Uint32Array(nc));lvN=[0,1,2].map(()=>new Uint32Array(nc));cx=new Float32Array(nc);cy=new Float32Array(nc);cz=new Float32Array(nc);cr=new Float32Array(nc);sz=[0,1,2].map(()=>new Float32Array(nc));
  // 裏色の列は「両面色あり」の順に詰まっているので、番号順に読む
  const LS=new Float32Array(256);for(let i=0;i<256;i++)LS[i]=Math.exp(i*13/255-11.5);
  const lo=new Float32Array(3),e=new Float32Array(3);let bi=0;
  for(let lv=0;lv<3;lv++)for(let k=0;k<nc;k++){const q=k*18;if(!lv){cx[k]=ch[q];cy[k]=ch[q+1];cz[k]=ch[q+2];cr[k]=ch[q+3];obj[k]=cu[q+10];part[k]=cu[q+11];for(let l=0;l<3;l++){lvA[l][k]=cu[q+12+l];lvN[l][k]=cu[q+15+l];}}
    const ob=obj[k],A=lvA[lv][k],E=A+lvN[lv][k];let sum=0;for(let i=A;i<E;i++){const t=i*8;
      const x=ch[q+4]+((px[i]<<4|lxy[i]&15)/4095)*ch[q+7],y=ch[q+5]+((py[i]<<4|lxy[i]>>4)/4095)*ch[q+8],z=ch[q+6]+((pz[i]<<4|(lz[i>>1]>>(4*(i&1))&15))/4095)*ch[q+9];
      tf[t]=X[i]=x;tf[t+1]=Y[i]=y;tf[t+2]=Z[i]=z;const Q=q0[i]|q1[i]<<8|q2[i]<<16;tex[t+3]=(Q&0x7fffff|(ob&511)<<23)>>>0;const A3=a0[i]|a1[i]<<8|a2[i]<<16,ca=e5(A3);let cB=ca;if(Q>>23){cB=e5(cb[bi]|cb[bi+1]<<8|cb[bi+2]<<16);bi+=3;}
      tex[t+4]=ca;tex[t+7]=cB;tex[t+5]=(s0[i]|s1[i]<<8|s2[i]<<16|tu[i]<<24)>>>0;const m=mt[i];tex[t+6]=((m&15)|(m>>4)<<4|(sp[i]>>3)<<8|(ro[i]>>3)<<13|sw[i]<<18|(ph[i]>>3)<<26|(ob>>9)<<31)>>>0;sum+=LS[s0[i]]*LS[s1[i]];}
    sz[lv][k]=E>A?Math.sqrt(sum/(E-A)):1e-4;}
  st=new Uint8Array(nc).fill(255);pv=new Uint8Array(nc);fd=new Float32Array(nc);vis=new Uint32Array(nc);flags=new Uint8Array(nObj);rg=new Uint32Array(mem.buffer,P[3],nc*6);
  return{N,nc,nObj,tex,rows,obs,ms:performance.now()-t0,lv:[0,1,2].map(l=>lvN[l].reduce((a,b)=>a+b,0))};}
const DIST=new Float32Array(1<<14);
function frustum(m,margin){// m={V,fx,fy,W,H}
  const V=m.V,tx=m.W*.5/m.fx*margin,ty=m.H*.5/m.fy*margin,nx=1/Math.hypot(1,tx),ny=1/Math.hypot(1,ty);let n=0;
  for(let k=0;k<nc;k++){const x=cx[k],y=cy[k],z=cz[k],r=cr[k]+.04;const w=-(V[2]*x+V[6]*y+V[10]*z+V[14]);if(w<-r+.05){continue;}const X=Math.abs(V[0]*x+V[4]*y+V[8]*z+V[12]);if((X-w*tx)*nx>r)continue;const Y=Math.abs(V[1]*x+V[5]*y+V[9]*z+V[13]);if((Y-w*ty)*ny>r)continue;
    const d=Math.sqrt(w*w+X*X+Y*Y)-r*.6;DIST[k]=m.fx/Math.max(d,.12);vis[n++]=k;}return n;}
let seen=null,frame=0;
function run(m){const t0=performance.now();if(!seen)seen=new Uint32Array(nc);frame++;if(m.flags)flags.set(m.flags);const n=frustum(m,1.04),budget=m.budget;
  // 予算におさまる最小の「まとめ具合」T を二分探索
  const want=(k,t)=>{const f=flags[obj[k]];if(f&2)return 3;const q=DIST[k];let l=sz[2][k]*q<t?2:sz[1][k]*q<t?1:0;if((f&1)&&l<1)l=1;if(part[k]&256)l=2;return l;};
  const cnt=t=>{let s=0;for(let i=0;i<n;i++){const k=vis[i],l=want(k,t);if(l<3)s+=lvN[l][k];}return s;};
  let lo=Math.log(m.tmin||1.1),hi=Math.log(40);let c=cnt(Math.exp(lo));if(c>budget){for(let i=0;i<9;i++){const md=(lo+hi)*.5;if(cnt(Math.exp(md))>budget)lo=md;else hi=md;}}else hi=lo;const tg=Math.exp(hi);T=m.snap||!lastT?tg:T+(tg-T)*(tg>T?.5:.12);
  const dt=m.snap?9:Math.min(.1,(m.time-lastT)||.016);lastT=m.time||.001;let nr=0,fading=0,tot=0;const step=dt/.32;
  for(let i=0;i<n;i++){const k=vis[i],l=want(k,T*1.0);if(l===3){st[k]=255;continue;}
    if(seen[k]!==frame-1||st[k]===255||m.snap){st[k]=l;fd[k]=1;}
    else if(fd[k]>=1&&l!==st[k]){const q=DIST[k];// 行きつ戻りつを防ぐ：はっきり越えたときだけ替える
      const h=st[k]<l?want(k,T*.88):want(k,T*1.12);if(h===l||Math.abs(l-st[k])>1||flags[obj[k]]){pv[k]=st[k];st[k]=l;fd[k]=0;}}
    seen[k]=frame;if(fd[k]<1){fd[k]=Math.min(1,fd[k]+step);fading++;}
    const w=fd[k]>=1?15:Math.max(1,Math.min(14,Math.round(fd[k]*15)));const s=st[k];
    if(tot+lvN[s][k]*2>CAP)break;if(lvN[s][k]){rg[nr*3]=lvA[s][k];rg[nr*3+1]=lvN[s][k];rg[nr*3+2]=w<<21;nr++;tot+=lvN[s][k];}
    if(w<15){const p=pv[k];if(lvN[p][k]&&p!==s){rg[nr*3]=lvA[p][k];rg[nr*3+1]=lvN[p][k];rg[nr*3+2]=(15-w)<<21;nr++;tot+=lvN[p][k];}else rg[(nr-1)*3+2]=15<<21;}}
  const go=(V,nr)=>{new Float32Array(mem.buffer,H[7],16).set(V);return ex.sort(H[0],H[1],H[2],H[3],nr,H[4],H[5],H[6],H[7],.07);};
  const cnt1=go(m.V,nr);const out=new Uint32Array(mem.buffer,H[6],cnt1);const V=m.V;const X=new Float32Array(mem.buffer,H[0],N),Y=new Float32Array(mem.buffer,H[1],N),Z=new Float32Array(mem.buffer,H[2],N);
  const dep=i=>{const q=out[i]&0x1fffff;return-(V[2]*X[q]+V[6]*Y[q]+V[10]*Z[q]+V[14]);};
  const sp=(m.split||[]).map(d=>{let a=0,b=cnt1;while(a<b){const h=(a+b)>>1;if(dep(h)>d)a=h+1;else b=h;}return a;});
  const res=m.buf&&m.buf.length>=cnt1?m.buf:new Uint32Array(Math.max(cnt1,1)+20000);res.set(out);
  let mir=null,nm=0;if(m.mir){const M=m.mir,nn=frustum(M,1.05);let r=0,t=0;for(let i=0;i<nn;i++){const k=vis[i];if(flags[obj[k]]&2||(part[k]&256)||cy[k]>M.ymax)continue;if(!lvN[2][k])continue;const l=2;rg[r*3]=lvA[l][k];rg[r*3+1]=lvN[l][k];rg[r*3+2]=15<<21;r++;t+=lvN[l][k];}
    nm=go(M.V,r);mir=m.mbuf&&m.mbuf.length>=nm?m.mbuf:new Uint32Array(nm+8000);mir.set(new Uint32Array(mem.buffer,H[6],nm));}
  return{order:res,n:cnt1,split:sp,mir,nm,T,fading,chunks:n,ms:performance.now()-t0,id:m.id};}
if(typeof importScripts!=='undefined'||typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const m=e.data;try{if(m.t==='init'){const r=init(m.wasm,m.buf);r.t='ready';postMessage(r,[r.tex.buffer,r.obs.buffer]);}else{const r=run(m);r.t='order';postMessage(r,r.mir?[r.order.buffer,r.mir.buffer]:[r.order.buffer]);}}catch(err){postMessage({t:'error',m:String(err&&err.stack||err)});}};
