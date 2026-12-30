// the water runs here, away from the drawing: solver (WebAssembly), terrain changes, wetness and growth of the soil, and the numbers the game rules look at
let e,mem,nx,ny,n,L,on=false,speed=1,iters=3,last=0,acc=0,T=0,k=0,pool=[],pours=[],pid=0,emitRate=100,wet,grow,sand,own,tick=0,lk=0,boost=[];
const ms={step:0,surf:0,late:0};
const U8=(p,l)=>new Uint8Array(mem.buffer,p,l),F=(p,l)=>new Float32Array(mem.buffer,p,l),smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
function spring(r){emitRate=r;e.emitter(0,3.0,8.62,5.9,.38,0,-.25,-.5,r);}
function start(full){e.init(nx,ny,L.cell,L.d);F(e.base_ptr(),n).set(L.base);F(e.soft_ptr(),n).set(L.soft);e.ground_reset();e.limit(L.limit||14500);spring(100);
  e.sink(0,-.1,5,0,.15,9,9);e.sink(1,17,-1,-2,20,.15,5);e.sink(2,30.7,4,-2,40,8,5);e.sink(3,24,-1,-2,27,.15,5);
  const w=L.wheel;e.wheel(w.c[0],w.c[1],w.c[2],w.R,w.Ri,w.hw,w.n,26,1.2);if(full)for(let i=0;i<L.start.length;i+=3)e.add(L.start[i],L.start[i+1],L.start[i+2],0,0,0,0);
  wet=new Float32Array(n);grow=new Float32Array(n);sand=new Uint8Array(n);own=new Uint8Array(n);for(let i=0;i<n;i++)sand[i]=L.soft[i]>.03?1:0;T=0;pours=[];boost=[];}
// soil: water darkens it at once and for good reason dries only slowly; green spreads from wet soil about a metre and never goes back
function soil(){const s=F(e.surface_ptr(),n*4),half=tick++&1;for(let j=1;j<ny-1;j++){if((j&1)!==half)continue;for(let i=1;i<nx-1;i++){const c=j*nx+i,p=s[c*4+3]>=20?1:0;let m=Math.max(wet[c-1],wet[c+1],wet[c-nx],wet[c+nx])*.905;if(p)m=1;const w=wet[c];wet[c]=w+(m-w)*(m>w?.30:.02);const g=smooth(.22,.62,wet[c]);if(g>grow[c])grow[c]=Math.min(g,grow[c]+.035);}}
  for(const b of boost){b.r=Math.min(b.R,b.r+.35);const i0=Math.max(1,Math.floor((b.x-b.r)/L.cell)),i1=Math.min(nx-2,Math.ceil((b.x+b.r)/L.cell)),j0=Math.max(1,Math.floor((b.y-b.r)/L.cell)),j1=Math.min(ny-2,Math.ceil((b.y+b.r)/L.cell));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*L.cell-b.x,j*L.cell-b.y)/b.r;if(d<1){const c=j*nx+i;grow[c]=Math.min(Math.max(grow[c],b.g*(1-d*d)),grow[c]+.07);}}}boost=boost.filter(b=>b.r<b.R||b.t-->0);}
function send(){const t0=performance.now(),nl=e.surface(.55);e.pack();ms.surf+=(performance.now()-t0-ms.surf)*.05;if(!pool.length){ms.late++;return;}
  const b=pool.pop(),h=new Uint16Array(b.h);h.set(new Uint16Array(mem.buffer,e.half_ptr(),n*4));const m=new Uint8Array(b.m),fo=U8(e.foam_ptr(),n),B=F(e.dug_ptr(),n);for(let i=0;i<n;i++){m[i*4]=fo[i];m[i*4+1]=wet[i]*255;m[i*4+2]=grow[i]*255;m[i*4+3]=Math.min(255,Math.max(0,(L.base[i]-B[i])*400));}
  const loose=new Float32Array(b.l);const cnt=Math.min(nl,loose.length/8);loose.set(F(e.out_ptr(),cnt*8));const s=F(e.stat_ptr(),32),w=F(e.wheel_ptr(),12);const S={T,N:s[0],nb:s[1],err:s[2],loose:cnt,wheelW:w[7],wheelA:w[8],torque:s[6],wetCells:s[7],sinks:[...s.subarray(8,16)],emitted:s[4],removed:s[5],step:ms.step,surf:ms.surf,late:ms.late,iters,T_real:0,fall:lk,beds:L.beds.map(q=>e.inside(q[0],q[1],q[2])),pool:e.level(3,7,.6),river:e.level(13.4,4.35,.35),race:e.level(15.2,6.85,.3),lake:e.level(25.6,5.7,.8),lakeN:e.inside(26.3,5.9,2.6)};
  // green share of the whole valley and of each bed
  if((k&31)===0||!L.gv){let g=0;for(let i=0;i<n;i+=7)g+=grow[i];L.gv=g/(n/7);L.gb=L.beds.map(q=>{let a=0,c=0;for(let j=0;j<8;j++)for(let i=0;i<8;i++){a+=grow[Math.round((q[1]+(j-3.5)*.09)/L.cell)*nx+Math.round((q[0]+(i-3.5)*.09)/L.cell)];c++;}return a/c;});}S.green=L.gv;S.bedGreen=L.gb;
  postMessage({t:'f',b,S},[b.h,b.m,b.l]);}
function one(){for(const p of pours){p.a+=p.rate/60;while(p.a>=1&&p.n>0){p.a--;p.n--;const r=.05*Math.sqrt(Math.random()),a=Math.random()*6.283;e.add(p.x+r*Math.cos(a),p.y+r*Math.sin(a),p.z,p.vx,p.vy,p.vz,0);}}pours=pours.filter(p=>p.n>0);const t0=performance.now();e.step(1/60,iters);ms.step+=(performance.now()-t0-ms.step)*.03;T+=1/60;k++;if(k%6===0)soil();if(k%8===0)lk=e.falling();}
function loop(){if(!on)return;const now=performance.now();acc=Math.min(acc+(now-last)/1000*speed,(speed>1?8:3)/60);last=now;let did=0;while(acc>=1/60){one();acc-=1/60;if(k%2===0)did=1;if(performance.now()-now>30)break;}if(did)send();/* a slow machine gets two passes instead of three */if(k%120===0&&!L.fix){if(iters===3&&ms.step>11.5)iters=2;else if(iters===2&&ms.step<7.5)iters=3;}setTimeout(loop,did?2:3);}
onmessage=async ev=>{const m=ev.data;switch(m.t){
  case'init':{L=m.level;nx=L.nx;ny=L.ny;n=nx*ny;const w=await WebAssembly.instantiate(m.wasm,{});e=w.instance.exports;mem=e.memory;for(let i=0;i<3;i++)pool.push({h:new ArrayBuffer(n*8),m:new ArrayBuffer(n*4),l:new ArrayBuffer(6000*32)});start(true);for(let i=0;i<30;i++)one();send();postMessage({t:'ready'});break;}
  case'go':on=true;last=performance.now();loop();break; case'stop':on=false;break; case'buf':pool.push(m.b);break;
  case'dig':e.dig(m.x,m.y,m.r,m.d);break; case'stone':e.stone(m.k,m.x,m.y,m.r,m.h,m.on);break; case'gate':e.gate(m.k,m.x,m.y,m.ax,m.ay,m.hl,m.hw,m.top,m.on);break;
  case'push':e.push(m.x,m.y,m.z,m.vx,m.vy,m.vz,m.r,m.on);break; case'scoop':postMessage({t:'scooped',id:m.id,n:e.scoop(m.x,m.y,m.z,m.r,m.n)});break;
  case'pour':pours.push({...m,a:0});break; case'sink':e.sink(m.i,...m.b);break; case'rate':spring(m.v);break; case'limit':e.limit(m.n);break; case'iters':iters=m.n;break; case'speed':speed=m.v;break;
  case'bloom':boost.push({x:m.x,y:m.y,r:.2,R:m.r,g:m.g??1,t:12});break;
  case'run':{const t0=performance.now();for(let i=0;i<m.n;i++)one();send();postMessage({t:'ran',id:m.id,ms:(performance.now()-t0)/m.n});break;}
  case'reset':start(true);send();break;}};
