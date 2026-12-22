/* ============ 描画 ============ */
FE.next=1.6;
const T0=performance.now(),room=buildRoom(),catM=buildCat(),hair=hairTex();
const eyeM=new Mesh().sph([0,0,0],[1,1,1],[1,1,1],0,36,24).vao();
/* 顔の小物：体の表面に投影して置く */
const surf=(x,y)=>{let z=.42;for(let i=0;i<60;i++){const d=sdf([x+BJ.hea[0],y+BJ.hea[1],z+BJ.hea[2]]);if(d<.0008)break;z-=d*.7}return z};
const NZ=surf(0,-.055);
const noseM=new Mesh().grid((u,v)=>{const a=u*TAU,b=(v-.5)*PI,x=cos(b)*cos(a),y=sin(b),z=-cos(b)*sin(a);return[x*.027*(1+.45*y),-.052+y*.0175,NZ-.004+z*.017]},24,14,[.98,.47,.50],0).vao();
const lipM=(()=>{const m=new Mesh(),q=(pts)=>m.tube(t=>{const n=pts.length-1,k=min(n-1,floor(t*n)),f=t*n-k,x=lerp(pts[k][0],pts[k+1][0],f),y=lerp(pts[k][1],pts[k+1][1],f);return[x,y,surf(x,y)+.0085]},16,t=>.0048*(.55+.45*sin(PI*clamp(t,.05,.95))),[.36,.13,.12],0,6);
 q([[0,-.066],[0,-.082],[0,-.097]]);for(const s of[1,-1]){const p=[];for(let i=0;i<=8;i++){const a=i/8;p.push([s*(.066*a),-.097-.020*sin(a*2.6)+.006*a])}q(p)}return m.vao()})();
const MZ=surf(0,-.125);
const mouthM=new Mesh().sph([0,-.5,0],[.5,.62,.42],[.42,.09,.13],0,22,14).sph([0,-.86,.14],[.33,.24,.36],[1,.45,.50],0,18,10).vao();
const toothM=new Mesh();for(const s of[1,-1])toothM.tube(t=>[s*.026,-.112-.022*t,MZ+.020],3,t=>.0055*(1.02-t),[1,1,.97],0,7);const toothV=toothM.vao();
const tongM=new Mesh().sph([0,0,0],[.022,.034,.011],[1,.46,.52],0,16,10).vao();
const bellM=new Mesh().sph([0,0,0],[.034,.034,.034],[1,.78,.28],0,18,12).sph([0,.034,0],[.012,.012,.012],[1,.85,.4],0,8,6).box([0,-.012,0],[.036,.0035,.036],.003,[.75,.5,.15]).vao();
const pomM=new Mesh().sph([0,0,0],[.045,.04,.045],[1,.93,.90],0,16,10).vao();
const yarnM=(()=>{const m=new Mesh().sph([0,0,0],[.15,.15,.15],[.55,.74,.90],0,28,18);for(let k=0;k<9;k++){const q=norm([sin(k*2.1),cos(k*1.3),sin(k*3.7+1)]),x=norm(cross(q,[.3,1,.2])),y=cross(q,x);for(const o of[-.045,-.015,.015,.045]){const r=sqrt(.153*.153-o*o);m.tube(t=>add(mul(q,o),add(mul(x,cos(t*TAU)*r),mul(y,sin(t*TAU)*r))),26,.0085,k%3?[.58,.78,.94]:[.50,.69,.88],0,5)}}return m.vao()})();
const YA={p:[-.95,.155,1.0],v:[0,0],m:I4()};
const feG=(()=>{const p=[],ix=[];for(let j=0;j<=14;j++)for(let i=0;i<5;i++)p.push(i/2-1,j/14);for(let j=0;j<14;j++)for(let i=0;i<4;i++){const a=j*5+i;ix.push(a,a+1,a+5,a+1,a+6,a+5)}return vao([[new Float32Array(p),2,0]],new Uint32Array(ix))})();
/* 影 */
const SM=2048,shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
const shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
const LP=mm(ortho(3.9,.5,14),look(add([0,.3,-.3],mul(SUN,7)),[0,.3,-.3],[0,1,0]));
/* 動的バッファ */
const dyn=(sz,at)=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,sz*4,gl.DYNAMIC_DRAW);let o=0;const st=at.reduce((x,y)=>x+y,0)*4;at.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st,o);o+=n*4});gl.bindVertexArray(null);return{a,b,d:new Float32Array(sz),n:0}};
const LN_=dyn(7*6*500,[3,4]),PT=dyn(10*340,[4,4,2]);
function ribbon(pts,w,col){const D=LN_.d;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],t0=i/(pts.length-1),t1=(i+1)/(pts.length-1),d=norm(sub(b,a)),sd=norm(cross(d,sub(camS.p,a))),wa=mul(sd,w(t0)),wb=mul(sd,w(t1)),q=[[add(a,wa),t0],[sub(a,wa),t0],[add(b,wb),t1],[sub(a,wa),t0],[sub(b,wb),t1],[add(b,wb),t1]];if(LN_.n+42>D.length)return;for(const[p,t]of q){D.set(p,LN_.n);D.set(col(t),LN_.n+3);LN_.n+=7}}}
const dust=Array.from({length:46},()=>[rnd(-3.5,3.5),rnd(.2,3),rnd(-2,2.4),rnd(TAU),rnd(.4,1)]);
let Q={dpr:1,sh:22,ft:16,n:0,cool:0};
function resize(){const w=innerWidth,h=innerHeight,d=min(window.devicePixelRatio||1,Q.dpr);camS.W=w;camS.H=h;camS.asp=w/h;cv.width=max(2,Math.round(w*d));cv.height=max(2,Math.round(h*d));camS.px=cv.height;camS.f=camS.asp>1.2?.62:2*Math.atan(Math.tan(.31)*1.25/camS.asp)}
Q.dpr=1.6;addEventListener('resize',resize);resize();
function camUpd(dt){const calm=!FE.down&&['idle','nap','pet'].includes(ST),pl=['play','joy','pet'].includes(ST);camS.d.t=calm?4.25:pl?4.2:5.05;camS.x.t=clamp(cat.px*(calm||pl?.75:.50),-1.4,1.4);camS.y.t=calm||pl?.80:1.02;if(ST==='ambush'||ST==='mHide'||ST==='lost')camS.x.t=clamp(cat.px*.80,-1.4,1.4);if(REC.hid&&FE.down){const h=REC.hid;h.cx=h.cx??camS.x.x;camS.x.t=clamp(camS.x.t,h.cx-.32,h.cx+.32)} // かくしている間に部屋が流れて、指の下から箱が ずれないように
 if(ST==='got')camS.d.t=4.5;if(FE.down&&!pl){camS.d.t=5.05}
 const n=max(1,floor(dt/.02));for(let i=0;i<n;i++)for(const s of[camS.d,camS.x,camS.y])s.u(dt/n);
 const x=camS.x.x+.03*sin(now*.23),d=camS.d.x;camS.t=[x,camS.y.x,-.05+(d<5?(5-d)*.4*cat.pz:0)];camS.p=[x*.82,camS.y.x-.22+.27*d+.02*sin(now*.31),d];camS.vp=mm(persp(camS.f,camS.asp,.3,40),look(camS.p,camS.t,[0,1,0]))}
function yarn(dt){const f=[...feet.map((q,i)=>rig?[rig.toes[i][0],rig.toes[i][2]]:[9,9]),[cat.headW[0],cat.headW[1]<.5?cat.headW[2]:99],[cat.px,cat.pz],FE.p[1]<.4&&!cat.hold?[FE.p[0],FE.p[2]]:[99,99]];f.forEach((q,i)=>{const r=i===5?.38:i===4?.36:.2,dx=YA.p[0]-q[0],dz=YA.p[2]-q[1],d=hypot(dx,dz)||.01;if(d<r){YA.v[0]+=dx/d*(r-d)*(i===6?9:22)*dt*8;YA.v[1]+=dz/d*(r-d)*(i===6?9:22)*dt*8}});
 for(const o of OBST){const dx=YA.p[0]-o.x,dz=YA.p[2]-o.z,d=hypot(dx,dz);if(d<.76){YA.v[0]+=dx/d*dt*9;YA.v[1]+=dz/d*dt*9}}
 if(abs(YA.p[0])>2.4)YA.v[0]-=Math.sign(YA.p[0])*dt*4;if(YA.p[2]>1.35)YA.v[1]-=dt*4;if(YA.p[2]<-1.6)YA.v[1]+=dt*4;
 const s=hypot(...YA.v);if(s>1.8){YA.v[0]*=1.8/s;YA.v[1]*=1.8/s}const k=exp(-dt*1.1);YA.v[0]*=k;YA.v[1]*=k;YA.p[0]+=YA.v[0]*dt;YA.p[2]+=YA.v[1]*dt;YA.r=mm(mm(RX(YA.v[1]*dt/.155),RZ(-YA.v[0]*dt/.155)),YA.r||I4());YA.m=mm(T4(...YA.p),YA.r)}
function particles(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.v[1]-=p.g*dt;p.v=mul(p.v,exp(-dt*1.3));p.p=add(p.p,mul(p.v,dt));if(p.k===3)p.p[0]+=sin(now*2+p.r)*dt*.15;p.r+=p.w*dt}
 if(petals>0&&(petals-=dt)>0&&Math.random()<dt*26)parts.push({p:[rnd(-3,3),3.2,rnd(-1.6,1.6)],v:[0,-.5,0],k:3,c:[[1,.72,.80],[1,.88,.66],[.80,.88,1]][(Math.random()*3)|0],s:rnd(.07,.12),l:4.5,t:0,r:rnd(TAU),w:rnd(-2,2),g:.75})}
let petals=0,lit=0;const bulb=new Float32Array(8);
const BC=[[1,.45,.55],[1,.72,.32],[1,.92,.45],[.55,.92,.55],[.45,.82,1],[.62,.62,1],[.86,.58,1],[1,.62,.82]];
function simulate(dt){if(FE.down&&fin&&pid!==null)FE.t=toWorld(fin[0],fin[1]-lift()); // カメラが動いても羽根は指についてくる
 const n=max(1,Math.ceil(dt/.0125));for(let i=0;i<n;i++){feather(dt/n);brain(dt/n);yarn(dt/n)}particles(dt);camUpd(dt);
 if(cwin!==lit){lit=cwin;if(lit%8===0)petals=6}const on=lit===0?0:((lit-1)%8)+1;for(let i=0;i<8;i++)bulb[i]+=((i<on?1:0)-bulb[i])*min(1,dt*4);
 if(noInput>40&&ST==='nap'){}if(tap&&now-tap.t>.12)tap=null;PB+=((paying()?1:0)-PB)*min(1,dt*5);const L=finOn()&&(paying()||ST==='got'&&sT<.5)?1:0;FL+=(L-FL)*min(1,dt*9)}
let PB=0,FL=0; // PB=役が入れかわっている間（棒とひもは引っこむ） FL=指先のひかり
const setU=(P,VP)=>{gl.useProgram(P.p);const u=P.u;if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,VP);if(u.uLP)gl.uniformMatrix4fv(u.uLP,false,LP);if(u.uEye)gl.uniform3fv(u.uEye,camS.p);if(u.uT)gl.uniform1f(u.uT,now);if(u.uT2)gl.uniform1f(u.uT2,now);if(u.uSh)gl.uniform1i(u.uSh,0);if(u.uHair)gl.uniform1i(u.uHair,1)};
const draw=(m,inst)=>{gl.bindVertexArray(m.a);inst?gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,inst):gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
const W3=[1,1,1];
function render(){
 /* 影 */
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
 setU(pCatSh);gl.uniform4fv(pCatSh.u.uB,boneU);draw(catM);setU(pObjSh);const ob=(m,M)=>{gl.uniformMatrix4fv(pObjSh.u.uM,false,M);draw(m)};ob(room,I4());ob(yarnM,YA.m);
 const fd=norm([FE.p[0]-FE.rod[0],FE.p[1]-FE.rod[1],FE.p[2]-FE.rod[2]]);let up=mul(norm(add(mul(fd,.45),[0,-1,0])),-1);const fz=norm(cross([1,0,.15],up)),fx=norm(cross(up,fz));FE.m=[fx[0],fx[1],fx[2],0,up[0],up[1],up[2],0,fz[0],fz[1],fz[2],0,FE.p[0],FE.p[1]+.12,FE.p[2],1];
 const PM=T4(FE.p[0],FE.p[1]+.13,FE.p[2]);ob(pomM,mm(FE.m,S4(1.5,1.5,1.5)));gl.disable(gl.POLYGON_OFFSET_FILL);
 /* 本番 */
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.95,.88,.8,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,hair);
 const VP=camS.vp;
 setU(pObj,VP);const u=pObj.u;const b0=[cat.headW[0],.34,cat.headW[2],.34*sst(.95,.3,cat.headW[1])],pz=rig.F[0],cz=rig.F[2],ao=new Float32Array([pz[12],.33,pz[14],.52*sst(.9,.15,pz[13]),cz[12],.31,cz[14],.50*sst(.9,.15,cz[13]),...b0,...rig.toes.flatMap(t=>[t[0],.085,t[2],.55*sst(.22,.04,t[1])])]);
 gl.uniform4fv(u.uAO,ao);const dr=(m,M,t=W3,g=0)=>{gl.uniformMatrix4fv(u.uM,false,M);gl.uniform3fv(u.uTint,t);gl.uniform1f(u.uGloss,g);draw(m)};
 /* 子猫が先（手前なので描画が軽くなる） */
 setU(pEye,VP);for(const s of[1,-1]){const M=mm(rig.hm,mm(T4(EYE[0]*s,EYE[1],EYE[2]),mm(RY(s*.20),S4(ER_,ER_,ER_))));gl.uniformMatrix4fv(pEye.u.uM,false,M);const y=S.ey.x-s*.20+s*.035,p=S.ep.x;gl.uniform3f(pEye.u.uLook,sin(y)*cos(p),sin(p),cos(y)*cos(p));gl.uniform4f(pEye.u.uLid,clamp(S.up.x,0,1.25),clamp(S.lo.x,0,1.2)*sst(-.04,.55,S.up.x),S.cur.x,0);gl.uniform1f(pEye.u.uPup,clamp(S.pup.x,.2,.58));gl.uniform1f(pEye.u.uSide,s);draw(eyeM)}
 setU(pObj,VP);const hm=rig.hm,mo=clamp(S.mou.x,0,1);
 dr(noseM,hm,W3,.5);dr(lipM,hm);
 if(mo>.03){dr(mouthM,mm(hm,mm(T4(0,-.098,MZ+.004),mm(RX(mo*.50),S4(.112*min(1,.45+mo),.150*mo,.056)))));if(mo>.3)dr(toothV,hm)}
 if(S.ton.x>.08&&mo<.3){const k=clamp(S.ton.x,0,1);dr(tongM,mm(hm,mm(T4(0,-.112-.024*k,MZ+.012+.012*k),RX(.35))),W3,.3)}
 dr(bellM,mm(FE.m,T4(0,.075,0)),W3,1);dr(pomM,FE.m);dr(yarnM,YA.m);
 setU(pCat,VP);{const c=pCat.u;gl.uniform4fv(c.uB,boneU);gl.uniform1f(c.uPuff,S.puf.x);gl.uniform1f(c.uBreath,cat.breath);const lv=ST==='pounce'&&cat.air?[0,-(4*sD.H||0)*(1-2*clamp((sT-.1)/(sD.T||1),0,1))*.10,0]:[-cat.vx*.10,0,-cat.vz*.10];gl.uniform3fv(c.uLag,lv);
  gl.uniform1f(c.uShells,Q.sh);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);draw(catM,Q.sh);gl.disable(gl.BLEND)}
 setU(pFe,VP);gl.uniformMatrix4fv(pFe.u.uM,false,FE.m);gl.uniform3fv(pFe.u.uBend,mdT(FE.m,FE.bend));draw(feG,5);
 setU(pObj,VP);gl.uniform4fv(u.uAO,ao);dr(room,I4());
 /* 線 */
 LN_.n=0;const top=add(FE.p,mul(up,.16)),R=add(FE.rod,[1.2*PB,3.1*PB*PB,0]),sg=[];const slack=max(.02,.30-len(sub(R,top))*.25);for(let i=0;i<=12;i++){const t=i/12;sg.push(add(mix3(top,R,t),[sin(now*2+t*4)*.012*sin(PI*t),-slack*.5*sin(PI*t),0]))}ribbon(sg,()=>.005,()=>[.98,.93,.90,max(0,1-PB*2.2)]);
 const rd=norm([.62+R[0]*.05,1.15,1.05]),rp=[];for(let i=0;i<=8;i++){const t=i/8;rp.push(add(add(R,mul(rd,t*3.4)),[0,-.10*sin(PI*min(1,t*1.6))*(1-t),0]))}ribbon(rp,t=>.013+.010*t,()=>[.55,.33,.20,1]);ribbon(rp.map(p=>add(p,mul(norm(sub(camS.p,p)),.01))),t=>.006+.005*t,()=>[.86,.62,.42,1]);
 const wk=.10*sin(now*9)*sst(.5,1,sin(now*.8))+.08*S.mou.x;for(const s of[1,-1])for(let i=0;i<4;i++){const y=-.078-.014*i+(i%2)*.004,x=s*(.066+.010*(i%2)),z=.205;const L=.25-.02*i,a=(.20-.17*i)+wk*(i%2?1:.6),pts=[];for(let k=0;k<=6;k++){const t=k/6;pts.push(mp(hm,[x+s*L*t*.93,y+L*(sin(a)*t-.22*t*t),z-.03*t-.16*t*t*(.4+.2*(i%2))]))}ribbon(pts,t=>.0030*(1-t*.8),t=>[1,.98,.95,.85*(1-t*.5)])}
 gl.useProgram(pLn.p);gl.uniformMatrix4fv(pLn.u.uVP,false,VP);gl.bindVertexArray(LN_.a);gl.bindBuffer(gl.ARRAY_BUFFER,LN_.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,LN_.d,0,LN_.n);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,LN_.n/7);
 /* 粒 */
 let n=0;const D=PT.d,pt=(p,s,c,a,k,r)=>{if(n>=340)return;D.set([p[0],p[1],p[2],s,c[0],c[1],c[2],a,k,r],n*10);n++};
 for(const d of dust)pt([d[0]+.4*sin(now*.11+d[3]),d[1]+.3*sin(now*.17+d[3]*2),d[2]+.2*cos(now*.13+d[3])],.045*d[4],[1,.86,.62],.20+.14*sin(now*.9+d[3]),0,0);
 BULBS.forEach((b,i)=>{const e=bulb[i],w=petals>0?.75+.35*sin(now*8+i):.92+.08*sin(now*2+i);if(e>.02){pt(add(b,[0,0,.06]),.75*(1+(1-e)*e*2),BC[i],.55*e*w,0,0);pt(add(b,[0,0,.07]),.18,mix3(BC[i],[1,1,1],.5),.95*e,0,0)}else pt(add(b,[0,0,.07]),.10,BC[i],.22,0,0)});
 // 羽根の淡いひかり（さそう合図）
 if(PB>.3)hints(pt);else if(!cat.hold){const g=FE.down?.08:.15+.10*sin(now*3);pt(FE.p,.85,[1,.80,.50],g,0,0)}
 for(const p of parts){const q=p.t/p.l;pt(p.p,p.s*2*(p.k===2?min(1,q*7):1)*(p.k===1?1-q*.6:1),p.c,min(1,(1-q)*2.5)*min(1,q*12),p.k,p.r+(p.k===2?.25*sin(now*3+p.r*9):0))}
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(pPt.p);gl.uniformMatrix4fv(pPt.u.uVP,false,VP);gl.uniform1f(pPt.u.uPx,camS.px/(2*Math.tan(camS.f/2)));gl.bindVertexArray(PT.a);gl.bindBuffer(gl.ARRAY_BUFFER,PT.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,D,0,n*10);gl.drawArrays(gl.POINTS,0,n);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
/* 役が入れかわっている間の合図：指先はやわらかく光り、羽根には光の輪があつまる。さわっていない時は、光が羽根まで動いて「さわってみて」 */
const atPx=(x,y,d)=>add(camS.p,mul(rayAt(x,y),d));
function hints(pt){const a=sst(.3,.9,PB),C=[1,.86,.55],w=.5+.5*sin(now*5);
 pt(FE.p,.95,[1,.80,.45],(.16+.12*w)*a,0,0);if(catchable()){const k=(now*.8)%1,q=project(FE.p);pt(atPx(q[0],q[1],2.4),lerp(.40,.20,sst(0,1,k)),[1,.90,.60],.42*sin(PI*k)*a,4,0)}
 if(FL>.02&&fin){const q=atPx(fin[0],fin[1],2.3);pt(q,.34,C,.50*FL,0,0);pt(q,.13,[1,1,.92],.85*FL,0,0);pt(q,.15+.012*w,[1,.97,.8],.80*FL,4,0);for(let i=0;i<3;i++){const b=now*2.2+i*TAU/3;pt(atPx(fin[0]+cos(b)*camS.H*.055,fin[1]+sin(b)*camS.H*.055,2.3),.045,[1,.9,.6],.75*FL,1,b)}}
 else if(!FE.down&&catchable()&&noInput>.5){const k=((sD.pt+.2)%1.6)/1.6,q=project(FE.p),m=sst(0,.5,k),p=[q[0]+lerp(camS.H*.14,0,m),q[1]+lerp(camS.H*.24,0,m)],v=sst(0,.1,k)*sst(.95,.75,k)*a,t=atPx(p[0],p[1],2.3);pt(t,.26,C,.45*v,0,0);pt(t,.10,[1,1,.92],.85*v,0,0);pt(t,.13*(1-.25*sst(.5,.56,k)*sst(.7,.62,k)),[1,.97,.8],.8*v,4,0)}}
/* ============ 入力（タップとドラッグだけ） ============ */
let pid=null;const lift=()=>camS.H*.055;
function onCat(x,y){const h=project(cat.headW),b=project([cat.px,.25+cat.py,cat.pz]),r=camS.H*.5/Math.tan(camS.f/2);return hypot(x-h[0],y-h[1])<r*.31/h[2]||hypot((x-b[0])*.8,y-b[1])<r*.32/b[2]}
let fin=null;function put(x,y){fin=[x,y];FE.t=toWorld(x,y-lift());FE.down=true;FE.demo=0}
/* 指が何本ふれても、いま動かしている1本を聞く。はなれたら、残った指へもどす */
const ptr=new Map();const say=()=>{noInput=0;FE.idle=0};
function take(id,x,y,first){pid=id;const f=project(FE.p),nf=hypot(x-f[0],y-f[1]);if(first&&onCat(x,y)&&nf>camS.H*.10&&!cat.air&&!cat.hold){petP={x,y};return}petP=null;put(x,y)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();AU.on();say();const x=e.clientX,y=e.clientY,a=ptr.get(pid);ptr.set(e.pointerId,{x,y,t:now,x0:x,y0:y});
 if(pid!==null&&a&&now-a.t<.5)return;take(e.pointerId,x,y,true);try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(paying()){tap={x,y,t:now};finMv=now}else if(!petP)spark(FE.t,3,1,null,.4,.06,.5)});
cv.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId),x=e.clientX,y=e.clientY;if(q){if(hypot(x-q.x,y-q.y)>1.5)q.t=now;q.x=x;q.y=y}
 if(e.pointerId!==pid){const a=ptr.get(pid);if(!q||a&&now-a.t<.35||hypot(x-q.x0,y-q.y0)<camS.H*.03)return;take(e.pointerId,x,y,false)}
 say();if(fin&&hypot(x-fin[0],y-fin[1])>2)finMv=now;
 if(petP){petP={x,y};if(!onCat(x,y)){const h=project(cat.headW);if(hypot(x-h[0],y-h[1])>camS.H*.20){petP=null;put(x,y)}}}else put(x,y)});
const upF=e=>{ptr.delete(e.pointerId);if(e.pointerId!==pid)return;let n=null;for(const[i,q]of ptr)if(!n||q.t>n[1].t)n=[i,q];if(n){take(n[0],n[1].x,n[1].y,false);recReset();return}
 pid=null;petP=null;upAt=e.type==='pointercancel'?-9:now;if(FE.down){FE.down=false;FE.idle=0;FE.next=9;FE.rest=[clamp(FE.t[0],camS.t[0]-1.5,camS.t[0]+1.5),max(FE.t[1],.2),FE.t[2]]}FE.next=max(9,FE.idle+7)};
for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,upF);
for(const k of['touchstart','touchmove','touchend','gesturestart','gesturechange','contextmenu','dblclick','selectstart'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(AU.c)document.hidden?AU.c.suspend():AU.c.resume();last=0});
/* ============ ループ ============ */
const LOADMS=performance.now()-T0;let last=0,manual=false;
function loop(t){requestAnimationFrame(loop);if(manual)return;const raw=last?t-last:16;last=t;const dt=clamp(raw/1000,.001,.05);simulate(dt);render();AU.upd();
 // 重いときは自動で軽く
 if(raw<900){Q.ft+=(raw-Q.ft)*.04;if(++Q.n>90&&Q.ft>21&&Q.cool<=0){Q.cool=90;if(Q.dpr>1.05){Q.dpr=max(1,Q.dpr-.2);resize()}else if(Q.sh>12)Q.sh-=2;Q.ft=16}Q.cool--}}
plantAll();cat.sit=true;simulate(.02);
if(location.hash==='#dbg'){manual=true;window.G={step(n,dt=1/60){for(let i=0;i<n;i++)simulate(dt)},render,go,cat,FE,S,LOG,EYE_P,feet,camS,ACT,Q,resize,pet:p=>petP=p,put:p=>{FE.t=p;FE.down=true;FE.idle=0;noInput=0;FE.demo=0},rel(){FE.down=false},get st(){return ST},get sT(){return sT},get sD(){return sD},act(a){go('idle');sD.act=a;sD.at=0},get rig(){return rig},project,toWorld,set caught(v){caught=v},get caught(){return caught},cam(p,t,f=.5){camS.p=p;camS.t=t;camS.vp=mm(persp(f,camS.asp,.1,40),look(p,t,[0,1,0]))},noDemo(){FE.next=1e9;FE.demo=0;FE.rest=[2.2,.62,1.2]}}}
requestAnimationFrame(loop);
