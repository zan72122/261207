// ============================================================
// 90_render : WebGL2 遅延描画と蓄積
// 1フレーム = 影(太陽2枚 + 乱択光源) → 鏡映 → 本描画 → 蓄積 → 仕上げ
// ============================================================
const cv=document.querySelector('canvas'),g=cv.getContext('webgl2',{antialias:!1});/*GLHASH*/['EXT_color_buffer_float','OES_texture_float_linear'].map(e=>g.getExtension(e));
const FULL='void main(){gl_Position=vec4(gl_VertexID%2*4-1,gl_VertexID/2*4-1,0,1);}';
const prog=(v,f)=>{let p=g.createProgram();[v,f].map((s,i)=>{let h=g.createShader(35633-i);g.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2D;'+s);g.compileShader(h);
    /*DEV*/if(!g.getShaderParameter(h,35713))console.log(g.getShaderInfoLog(h));/*END*/g.attachShader(p,h)});g.linkProgram(p);
  let U={};J(g.getProgramParameter(p,35718),i=>{let a=g.getActiveUniform(p,i),l=g.getUniformLocation(p,a.name);U[a.name.split('[')[0]]=v=>{let t=a.type;t==35676?g.uniformMatrix4fv(l,!1,v):t==35666?g.uniform4fv(l,v):t==35665?g.uniform3fv(l,v):t==5126?g.uniform1f(l,v):g.uniform1i(l,v)}});
  return(o)=>{g.useProgram(p);for(let k in o)U[k]&&U[k](o[k])}};
const pgeo=prog(COMMON+GEOV,COMMON+GEOF),pdep=prog(COMMON+GEOV,'in float vA;out vec4 o;void main(){o=vec4(1);}'),
  plit=prog(FULL,COMMON+LIGHTF),pacc=prog(FULL,'uniform sampler2D g0,g1;uniform float uZ;out vec4 o;void main(){ivec2 I=ivec2(gl_FragCoord.xy);o=mix(texelFetch(g1,I,0),texelFetch(g0,I,0),uZ);}'),ppost=prog(FULL,COMMON+POSTF);
// ---- 行列 ----
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{let l=hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),m4=(A,B)=>{let r=[];J(16,i=>{let s=0;J(4,k=>s+=A[k*4+i%4]*B[(i>>2)*4+k]);r.push(s)});return r};
const basis=d=>{let f=nrm(d),s=nrm(cross(f,abs(f[1])>.99?[0,0,1]:[0,1,0]));return[s,cross(s,f),f]};
const view=(e,b)=>{let[s,u,f]=b;return[s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,e),-dot(u,e),dot(f,e),1]};
const pers=(e,b,t,A,n,f,jx=0,jy=0)=>m4([1/t/A,0,0,0,0,1/t,0,0,jx,jy,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],view(e,b));
const orth=(c,d,r,z=700)=>m4([1/r,0,0,0,0,1/r,0,0,0,0,-1/z,0,0,0,0,1],view(c,basis(d.map(v=>-v))));
// ---- 転送: 部品×区域(距離リング×方位)ごとに VAO を作り、錐台外は描かない ----
const vb=parts=>parts.map(p=>{if(!p[4]){let v=g.createBuffer(),i=g.createBuffer();g.bindVertexArray(null);g.bindBuffer(34962,v);g.bufferData(34962,new Float32Array(p[0]),35044);g.bindBuffer(34963,i);g.bufferData(34963,new Uint32Array(p[1]),35044);
  let r=0;J(p[0].length/7,j=>r=max(r,hypot(p[0][j*7],p[0][j*7+1],p[0][j*7+2])));p[4]=[v,i,p[1].length,r]}return p[4]});
const up_=inst=>{let D=[];vb(parts);inst.map((L,k)=>{let G={};L.map(a=>{let r=hypot(a[9],a[11]),q=a[20]?99:r<34?0:(r<80?1:r<220?2:3)*8+(atan2(a[11],a[9])/PI*4+4&7);(G[q]??=[]).push(a)});
  for(let q in G){let L=G[q],n=L.length,F=new Float32Array(n*20),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],[v,i,c,pr]=parts[k][4],mr=0;
    L.map((a,j)=>{F.set(a.slice(0,20),j*20);let r=pr*max(hypot(a[0],a[1],a[2]),hypot(a[3],a[4],a[5]),hypot(a[6],a[7],a[8]));mr=max(mr,r);J(3,x=>{lo[x]=min(lo[x],a[9+x]-r);hi[x]=max(hi[x],a[9+x]+r)})});
    let A=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(A);g.bindBuffer(34962,v);[[3,0],[3,12],[1,24]].map(([s,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,s,5126,!1,28,o)});
    g.bindBuffer(34962,b);g.bufferData(34962,F,35044);[0,12,24,36,48,64].map((o,i)=>{g.enableVertexAttribArray(i+3);g.vertexAttribPointer(i+3,i<4?3:4,5126,!1,80,o);g.vertexAttribDivisor(i+3,1)});g.bindBuffer(34963,i);
    D.push([A,c,n,lo.map((v,i)=>(v+hi[i])/2),hypot(...lo.map((v,i)=>hi[i]-v))/2,parts[k],q==99,b,mr])}});return D};
let draws=[],dd=[],noHero=0;
const draw=(p,M,sh)=>{p({uV:M});let rx=hypot(M[0],M[4],M[8]),ry=hypot(M[1],M[5],M[9]),rw=hypot(M[3],M[7],M[11]);
  draws.concat(dd).map(([A,c,n,o,r,pt,h,_,mr])=>{if(sh&&!pt[3]||h&&noHero)return;let f=i=>M[i]*o[0]+M[i+4]*o[1]+M[i+8]*o[2]+M[i+12],w=f(3);if(mr*ry<.0014*(w-r*rw)||abs(f(0))>w+r*(rx+rw)||abs(f(1))>w+r*(ry+rw))return;
    p({uB:pt[2]});g.bindVertexArray(A);g.drawElementsInstanced(4,c,5125,0,n)})};
// ---- 描画先 ----
const tex=(w,h,f,l=0,mip=1)=>{let t=g.createTexture(),T=l?35866:3553;g.bindTexture(T,t);l?g.texStorage3D(T,1,f,w,h,l):g.texStorage2D(T,mip,f,w,h);
  g.texParameteri(T,10241,mip>1?9987:f==34836?9728:9729);g.texParameteri(T,10240,f==34836?9728:9729);g.texParameteri(T,10242,33071);g.texParameteri(T,10243,33071);if(f==36012)g.texParameteri(T,34892,34894);t.T=T;return t};
const fbo=(w,h,ts,d)=>{let f=g.createFramebuffer();g.bindFramebuffer(36160,f);ts.map((t,i)=>g.framebufferTexture2D(36160,36064+i,3553,t,0));g.drawBuffers(ts.map((_,i)=>36064+i));
  if(d){let r=g.createRenderbuffer();g.bindRenderbuffer(36161,r);g.renderbufferStorage(36161,36012,w,h);g.framebufferRenderbuffer(36160,36096,36161,r)}return{f,t:ts,w,h}};
const gb=(w,h)=>fbo(w,h,[34842,34842,34836,34842].map(f=>tex(w,h,f)),1);
const layers=(n,l)=>{let t=tex(n,n,36012,l);t.f=[...Array(l)].map((_,i)=>{let f=g.createFramebuffer();g.bindFramebuffer(36160,f);g.framebufferTextureLayer(36160,36096,t,0,i);g.drawBuffers([0]);return f});t.n=n;return t};
const bindT=ts=>ts.map((t,i)=>{g.activeTexture(33984+i);g.bindTexture(t.T,t)});
const on=(b,w=b.w,h=b.h)=>{g.bindFramebuffer(36160,b.f??b);g.viewport(0,0,w,h);g.enable(2929)};
let W,H,MW,MH,GB,GM,LT,LM,AC,sunT,skyN,skyF,NL=16;
const size=(w,h,q=1)=>{W=cv.width=w;H=cv.height=h;MW=w*.6|0;MH=h*.6|0;GB=gb(W,H);GM=gb(MW,MH);LT=fbo(W,H,[tex(W,H,34842)]);LM=fbo(MW,MH,[tex(MW,MH,34842)]);AC=[0,1].map(()=>fbo(W,H,[tex(W,H,34842,0,9)]));
  sunT=layers(4096*q,2);skyN=layers(2048*q,NL);skyF=layers(1024*q,NL)};
const rsm=gb(64,64),topB=gb(1024,1024);
const geo=(b,M,o)=>{on(b);[0,1,2,3].map(i=>g.clearBufferfv(6144,i,[0,0,0,0]));g.clearBufferfv(6145,0,[1]);pgeo(o);draw(pgeo,M)};
const depth=(f,n,M,o)=>{g.bindFramebuffer(36160,f);g.viewport(0,0,n,n);g.enable(2929);g.clearBufferfv(6145,0,[1]);pdep(o);draw(pdep,M,1)};
const read=(b,i,w)=>{g.bindFramebuffer(36160,b.f);g.readBuffer(36064+i);let a=new Float32Array(w*w*4);g.readPixels(0,0,w,w,6408,5126,a);return a};
// ---- 過程 t: 太陽の移動・灯・影の先端 ----
let t=.9,S0,sunC,uM=[],haze=0;
const sunDir=t=>{let e=mix(62,12.5,t**.8)*PI/180,a=mix(238,199,t)*PI/180;return[cos(a)*cos(e),sin(e),-sin(a)*cos(e)]};
const tip=t=>{let d=sunDir(t),k=TWH/d[1];return[TWX-d[0]*k,TWZ-d[2]*k,atan2(-d[2],-d[0]),t]};
const setT=v=>{t=v;S0=sunDir(t);sunC=lch(.93-.08*t,.045+.085*t,84-22*t).map(v=>v*mix(4.2,4.6,t));uM=MT.flatMap(tip);
  dd.map(d=>{g.deleteVertexArray(d[0]);g.deleteBuffer(d[7])});let o=inst.slice();o.map((_,i)=>inst[i]=[]);dyn.map(f=>f(t));while(o.length<inst.length)o.push([]);dd=up_(inst);o.map((v,i)=>inst[i]=v)};
const dyn=[];                                                   // 時間で動く部品（針・水滴）
// ---- 1フレーム ----
let fr=0,ac=0,tm=0,cam,lights=[],rs;
const hal=(i,b)=>{let f=1,r=0;for(;i;i=i/b|0)r+=(f/=b)*(i%b);return r};
const setCam=c=>{cam=c;fr=ac=0;lights=[]};
// cam=[視点,注視点,縦画角(度),近景影の半径,絞り,露出]
const frame=(n,fresh=2)=>{let[e,c,fov,rad,ap=0,ex=1]=cam,A=W/H,tn=Math.tan(fov*PI/360),i=fr+1,jx=(hal(i,2)-.5)*2/W,jy=(hal(i,3)-.5)*2/H,b=basis(add(c,e,-1)),fd=hypot(...add(c,e,-1));
  let q=sqrt(hal(i,5))*ap,w=hal(i,7)*2*PI,E=add(add(e,b[0],cos(w)*q),b[1],sin(w)*q),dx=-cos(w)*q/fd/tn/A,dy=-sin(w)*q/fd/tn,M=pers(E,b,tn,A,.05+fd*.004,9000,jx-dx,jy-dy);
  let o={uS:S0,uE:E,uT:t,uD:tm,uJ:fr%997,uM};
  // 太陽の影（円盤内で揺らして半影にする）
  let sb=basis(S0),h=sqrt(hal(i,3))*.012,a=hal(i,2)*2*PI,sd=nrm(add(add(S0,sb[0],cos(a)*h),sb[1],sin(a)*h)),off=add(add(c,sb[0],(hal(i,5)-.5)*rad/500),sb[1],(hal(i,7)-.5)*rad/500),
    O=[orth(off,sd,rad),orth(add([-20,0,0],sb[0],hal(i,7)*.3),sd,420)];
  O.map((m,k)=>(fr<2||fr%2==k)&&(depth(sunT.f[k],sunT.n,m,o),sunT[k]=m));
  // 日なたの標本（照り返しの光源候補）
  if(!fr){geo(rsm,orth(c,S0,max(rad,12)),{...o,uR:0});rs=[0,1,2].map(k=>read(rsm,k,64))}
  // 光源の乱択更新
  J(NL,k=>{if(lights[k]&&(k-fr*fresh%NL+NL)%NL>=fresh)return;let j=fr*fresh/NL*1|0,sq=k+j*NL+1,l;
    if(k%8>4){let z=-1,s=max(rad,12);J(40,()=>{let y=(hal(sq*41+z*7,2)*4096+rnd()*4096|0)%4096;if(z<0&&rs[2][y*4+3]>.5&&rs[2][y*4+3]!=11)z=y});if(z<0)z=0;let v=(b,s)=>[b[z*4],b[z*4+1],b[z*4+2]],p=v(rs[2]),nn=v(rs[1]);
      l={I:[...add(p,nn,.15),s*s*.03],K:[...nn,0],H:v(rs[0]).map((v,i)=>v*sunC[i]*4*s*s/PI/6*.8),M:pers(add(p,nn,.1),basis(nn),2.6,1,.25,400)};depth(skyN.f[k],skyN.n,l.M,o);l.F=l.M}
    else{let a=hal(sq,2)*2*PI,y=hal(sq,3),r=sqrt(1-y*y),d=[cos(a)*r,y,sin(a)*r];l={I:[...d,0],K:[0,0,0,0],H:[.2,.2,.2],M:orth(add(c,[hal(i,3)*.02*rad,0,0]),d,rad),F:orth([-20,0,0],d,420)};depth(skyN.f[k],skyN.n,l.M,o);depth(skyF.f[k],skyF.n,l.F,o)}lights[k]=l});
  let L=LAMPS.map(p=>[...p,hypot(...add(p,c,-1))]).sort((a,b)=>a[3]-b[3]).slice(0,24).flatMap(p=>[p[0],p[1],p[2],lampOn(p)*3.2]);while(L.length<96)L.push(0);
  let lit=(src,dst,cm,z,bs,E)=>{on(dst);g.disable(2929);bindT([...src.t,LM.t[0],sunT,skyN,skyF]);plit({...o,uE:E,g0:0,g1:1,g2:2,g3:3,uX:z?0:4,uG:5,uA:6,uF:7,uO:[...sunT[0],...sunT[1]],uN:lights.flatMap(l=>l.M),uW:lights.flatMap(l=>l.F),uI:lights.flatMap(l=>l.I),uK:lights.flatMap(l=>l.K),uH:lights.flatMap(l=>l.H),
    uL:L,uC:sunC,uP:[...bs[0].map(v=>v*tn*A),...bs[1].map(v=>v*tn),...bs[2]],uZ:z,uY:cm,uQ:haze,uR:wp+100});g.drawArrays(4,0,3)};
  // 鏡映（広場の濡れ石 y=0。川を見下ろす画角では川面の高さ。水面下の鏡像視点から描く）
  let wp=c[1]<-8?WY:0,e2=[e[0],2*wp-e[1],e[2]],b2=basis([b[2][0],-b[2][1],b[2][2]]),M2=pers(e2,b2,tn,A,.1,9000,jx,jy);geo(GM,M2,{...o,uE:e2,uR:wp+100});lit(GM,LM,M2,1,b2,e2);
  geo(GB,M,{...o,uR:0});lit(GB,LT,M2,0,b,E);
  let s=AC[ac&1],d=AC[1-(ac&1)];on(d);g.disable(2929);bindT([LT.t[0],s.t[0]]);pacc({g0:0,g1:1,uZ:1/min(++ac,n)});g.drawArrays(4,0,3);
  bindT([d.t[0]]);g.generateMipmap(3553);g.bindFramebuffer(36160,null);g.viewport(0,0,W,H);ppost({g0:0,uZ:ex*1.05});g.drawArrays(4,0,3);fr++};
// 塔の影に入った街灯から点る（影の到達の痕跡）。日没近くで全灯
const lampOn=p=>{let on=clamp((t-.62)*5+h2(p[0],p[2])*.6-.3),k=0;J(12,i=>{let u=t*(i+1)/12,d=tip(u),x=d[0]-TWX,z=d[1]-TWZ,l=hypot(x,z),s=((p[0]-TWX)*x+(p[2]-TWZ)*z)/l;if(s>0&&s<l&&abs((p[0]-TWX)*z-(p[2]-TWZ)*x)/l<6)k=1});return max(on,k)};
