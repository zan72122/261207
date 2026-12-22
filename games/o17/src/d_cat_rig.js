/* ============ 子猫の骨組み：姿勢パラメータ → 28ボーン ============ */
//            腰高  腰前後 背傾き 背丸  首角  後足x 後足z 前足x 前足z かかと 尾角 尾曲げ
const PK=['hip','hz','pit','arc','nek','bx','bz','fx','fz','met','tE','tC'];
const POSE={
 stand:[.50,-.30,0,0,.95,.13,-.27,.115,.34,0,.95,.16],
 alert:[.52,-.30,.05,.02,1.12,.13,-.27,.105,.34,0,1.15,.10],
 sit:[.215,-.27,.50,.17,1.18,.185,-.04,.075,.30,1,-.35,.04],
 sitlow:[.21,-.27,.42,.24,.75,.185,-.04,.075,.31,1,-.35,.04],
 groom:[.21,-.27,.50,.20,.86,.185,-.04,.08,.30,1,-.35,.04],
 crouch:[.45,-.28,-.36,-.10,.42,.15,-.27,.135,.42,0,.62,-.10],
 ready:[.45,-.25,-.40,.08,.34,.15,-.27,.135,.42,0,.50,-.06],
 stalk:[.36,-.30,-.09,-.10,.36,.14,-.29,.12,.36,.1,.02,.05],
 run:[.46,-.30,-.02,0,.66,.12,-.27,.10,.34,0,.42,-.02],
 brace:[.33,-.30,.16,.12,1.0,.17,-.10,.155,.52,.35,.75,.10],
 loaf:[.185,-.27,.03,.10,.95,.16,-.14,.075,.25,1,-.42,.02],
 sleep:[.175,-.27,.0,.12,.10,.17,-.14,.10,.30,1,-.42,.02],
 bow:[.50,-.26,-.50,-.22,.62,.14,-.30,.115,.66,0,1.2,.18],
 bite:[.27,-.28,-.02,.10,.42,.18,-.12,.085,.46,.8,.55,.10],
 back:[.215,-.27,.10,.26,-.35,.13,-.1,.08,.3,.6,.2,.12],
 pet:[.235,-.27,.52,.12,1.32,.185,-.04,.08,.30,1,.1,.16],
 land:[.33,-.30,-.18,.22,.50,.14,-.12,.13,.42,.2,.9,.12],
};
const BINDP=[.50,-.30,0,0,atan2(BJ.hea[1]-BJ.nec[1],BJ.hea[2]-BJ.nec[2]),.13,-.27,.12,.34,0,TE,0];
const S={};PK.forEach((k,i)=>S[k]=new Sp(POSE.sit[i],9));
for(const[k,x,w,z]of[['roll',0,7,.9],['bend',0,8,1],['sw',0,34,1],['prl',0,26,1],['hy',0,11,.82],['hp',0,11,.85],['ti',0,8,.8],['mou',0,16,1],['ton',0,20,1],['jaw',0,16,1],['up',1,30,1],['lo',1,24,1],['cur',-1,20,1],['pup',.34,9,.9],
 ['ey',0,42,.9],['ep',0,42,.9],['eLo',0,16,.6],['eRo',0,16,.6],['eLt',0,14,.65],['eRt',0,14,.65],['eb',0,14,.8],['tY',0,6,.8],['puf',0,12,.7],['lift',0,14,.8],['nx',0,10,.9],['spit',0,16,.9]])S[k]=new Sp(x,w,z);
S.big=new Sp(0,20,.55);
const cat={px:0,pz:.1,py:0,yaw:.35,yv:0,spd:0,vx:0,vz:0,air:null,phase:0,gait:'walk',hold:null,F:null,noseW:[0,.8,.5],headW:[0,.83,.53],pawW:[0,.05,.4],eyeW:[0,.85,.6]};
/* 足：0,1=前  2,3=後 ／ 偶数=+x側 */
const feet=[0,1,2,3].map(i=>({s:i&1?-1:1,h:i>=2,x:0,y:0,z:0,sw:false,sx:0,sz:0,u:0,w:0,loc:[0,0,0],yaw:0,pt:0,tw:0}));
const OFF={walk:[.25,.75,0,.5],trot:[.5,0,0,.5],gallop:[.46,.58,0,.10],stalk:[.25,.75,0,.5]};
const gOff=OFF.walk.slice();
const l2w=(x,z)=>{const c=cos(cat.yaw),s=sin(cat.yaw);return[cat.px+x*c+z*s,cat.pz-x*s+z*c]};
const homeOf=f=>l2w(f.s*(f.h?S.bx.x:S.fx.x),f.h?S.bz.x:S.fz.x);
function plantAll(){for(const f of feet){const h=homeOf(f);f.x=h[0];f.z=h[1];f.y=0;f.yaw=cat.yaw;f.sw=false}}
let stepCb=()=>{};
function updFeet(dt,X){const v=hypot(cat.vx,cat.vz);let far=0;for(const f of feet){const h=homeOf(f);f.err=hypot(f.x-h[0],f.z-h[1]);if(f.w<.3)far=max(far,f.err)}
 let g=X.gait||(v<.95?'walk':v<1.9?'trot':'gallop');cat.gait=g;
 let fr,du,li;if(g==='stalk'){fr=.9+v*1.1;du=.74;li=.075}else if(g==='walk'){fr=1.7+v*1.25;du=.64;li=.07}else if(g==='trot'){fr=2.3+v*.45;du=.50;li=.09}else{fr=2.5+v*.32;du=.36;li=.12}
 if(v<.06&&abs(cat.yv)>1.2)fr=max(fr,3.4);if(X.quick)fr=max(fr,4.6);
 for(let i=0;i<4;i++)gOff[i]+=angd((OFF[g][i]-gOff[i])*TAU)/TAU*min(1,dt*9);
 const anySw=feet.some(f=>f.sw),need=!cat.air&&(v>.05||far>.055||anySw);
 if(need)cat.phase+=fr*dt;cat.moving=need;
 for(let i=0;i<4;i++){const f=feet[i];
  if(X.free&&X.free[i]||cat.air){const q=(X.free&&X.free[i])||f.loc;const k=min(1,dt*(X.freeK||16));if(f.w<.02&&!cat.air){const c=cos(cat.yaw),s=sin(cat.yaw),dx=f.x-cat.px,dz=f.z-cat.pz;f.loc=[dx*c-dz*s,f.y-cat.py,dx*s+dz*c]}f.loc=mix3(f.loc,q,k);f.w=min(1,f.w+dt*(cat.air?14:7));if(f.w>.7){const p=l2w(f.loc[0],f.loc[2]);f.x=p[0];f.z=p[1];f.y=0;f.sw=false;f.yaw=cat.yaw}f.pt+=((f.h?-.5:-.7)*(cat.air?1:.7)-f.pt)*min(1,dt*10);continue}
  f.w=max(0,f.w-dt*(cat.justLand?16:6));
  const u=(cat.phase+gOff[i])%1,sf=1-du;
  if(need&&u<sf){const h=homeOf(f);const rem=(sf-u)/fr,st=du/fr;let tx=h[0]+cat.vx*(rem+st*.5),tz=h[1]+cat.vz*(rem+st*.5);const ya=cat.yv*(rem+st*.35);if(abs(ya)>.02){const c=cos(ya),s=sin(ya),dx=tx-cat.px,dz=tz-cat.pz;tx=cat.px+dx*c+dz*s;tz=cat.pz-dx*s+dz*c}
   if(!f.sw&&u<sf*.6&&(hypot(tx-f.x,tz-f.z)>.028)){f.sw=true;f.sx=f.x;f.sz=f.z;f.u0=u}
   if(f.sw){const k=clamp((u-f.u0)/(sf-f.u0),0,1),e=g==='stalk'?sst(.1,.85,k):k*k*(3-2*k);f.x=lerp(f.sx,tx,e);f.z=lerp(f.sz,tz,e);f.y=sin(PI*min(1,k*1.02))*li*(g==='stalk'?1.1:min(1,.45+f.err*3));f.y=max(0,f.y);f.yaw+=angd(cat.yaw-f.yaw)*min(1,dt*16);f.pt=-.9*sin(PI*k)*(k<.6?1:.4)}}
  else{if(f.sw){f.sw=false;if(v>.1||far>.05)stepCb(f,v)}f.y+=(0-f.y)*min(1,dt*30);f.pt+=(0-f.pt)*min(1,dt*20)}
  // 接地中に置いていかれすぎたら引きずる（IKの保険）
  if(!f.sw&&f.err>.34){const h=homeOf(f),k=1-.34/f.err;f.x+=(h[0]-f.x)*k;f.z+=(h[1]-f.z)*k}
 }}
function ik(a,c,l1,l2,pole){let d=sub(c,a),D=len(d);const mx=(l1+l2)*.998;if(D>mx){c=add(a,mul(d,mx/D));d=sub(c,a);D=mx}D=max(D,abs(l1-l2)+.01);const u=norm(d);let p=sub(pole,mul(u,dot(pole,u)));p=norm(p);const x=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-x*x));return[add(add(a,mul(u,x)),mul(p,h)),c]}
const frS=(p,d,side)=>frame(p,d,cross(norm(d),side));
let bindInv=null;
const tailC=new Array(TN).fill([0,0,0]);
function solve(V,R0,roll,bind){ // V: 数値の姿勢
 const F=new Array(NB),RR=roll?mm(R0,mm(T4(0,V.hip,0),mm(RZ(roll),T4(0,-V.hip,0)))):R0;
 const ya=-V.bend*.5-V.sw*1.78,yb=V.bend*.5-V.sw*1.78,pa=V.pit+V.arc+.10673,pb=V.pit-V.arc-.10673;
 const pel=[V.sw,V.hip+V.lift,V.hz],d1=[sin(ya)*cos(pa),sin(pa),cos(ya)*cos(pa)],mid=add(pel,mul(d1,L1)),d2=[sin(yb)*cos(pb),sin(pb),cos(yb)*cos(pb)],che=add(mid,mul(d2,L2));
 const W=p=>mp(RR,p),D=d=>md(RR,d),r1=V.prl;
 F[0]=mm(RR,frame(pel,d1,[sin(r1),cos(r1),0]));F[1]=mm(RR,frame(mid,mix3(d1,d2,.5),[sin(r1*.4),cos(r1*.4),0]));F[2]=mm(RR,frame(che,d2,[0,1,0]));
 const A=(m,bi,p)=>mp(m,mp(bi,p));const bi=bind||bindInv;
 const nec=bind?BJ.nec:A(F[2],bi[2],BJ.nec);
 const nyw=V.hy*.42+V.bend*.5,nd=[sin(nyw)*cos(V.nek),sin(V.nek),cos(nyw)*cos(V.nek)],hea=add(nec,mul(D(nd),LN+V.nx));
 F[3]=frame(nec,D(nd),D([0,sin(V.nek)>.9?.3:1,-1]));
 const RH=roll?mm(R0,RZ(roll*.86)):R0;let hm=mm(RH,mm(RY(V.hy),mm(RX(-V.hp),RZ(V.ti))));hm=hm.slice();hm[12]=hea[0];hm[13]=hea[1];hm[14]=hea[2];F[4]=hm;
 F[5]=mm(hm,mm(T4(0,-.06,.03),RX(V.jaw*.62)));
 for(const s of[1,-1]){const i=s>0?0:1;F[6+i]=mm(hm,mm(T4(EARB[0]*s,EARB[1],EARB[2]),mm(RZ(-s*V[i?'eRo':'eLo']),mm(RY(s*V[i?'eRt':'eLt']),RX(-V.eb)))))}
 // しっぽ
 let p=bind?BJ.t0:A(F[0],bi[0],BJ.t0),side=D([1,0,0]),tb=p,dy=V.tY*.25;for(let i=0;i<TN;i++){const el=V.tE+V.tC*i,sway=V.tY*.5+V.tW*sin(V.tP-i*.75)*(.25+.17*i)+dy*i;let d=D([sin(sway)*cos(el),sin(el),-cos(sway)*cos(el)]);
  if(!bind){{const w=sst(.05,1.0,abs(roll));if(w>0)d=norm([d[0],d[1]*lerp(1,.3,w),d[2]])}const lo=p[1]+d[1]*TL-.062;if(lo<0){d[1]-=lo/TL;d=norm(d)}
   // しっぽが箱・丸いすを突き抜けないよう、面にそわせる（付け根のある側の面へ）
   let g=d;for(const o of OBJ){const M=RY(o.yaw),l=mdT(M,sub(add(p,mul(d,TL)),o.c)),hw=o.w+.06,hd=o.d+.06;if(abs(l[0])<hw&&abs(l[2])<hd&&l[1]<o.h*.5+.05){const b=mdT(M,sub(tb,o.c)),q=abs(b[0])-hw>abs(b[2])-hd?0:2;l[q]=Math.sign(b[q])*(q?hd:hw);g=norm(sub(add(o.c,md(M,l)),p))}}
   const e=tailC[i]=mix3(tailC[i],sub(g,d),.09);if(len(e)>1e-4)d=norm(add(d,e))}
  side=norm(sub(side,mul(d,dot(side,d))));F[8+i]=frame(p,d,cross(d,side));p=add(p,mul(d,TL))}
 // 足
 const sd=D([1,0,0]);const toes=[];
 for(let i=0;i<4;i++){const f=V.feet[i],s=f.s,j=i&1;const fw=f.w<1?[f.x,f.y,f.z]:null,fl=f.w>0?mp(RR,f.loc):null,P=fw&&fl?mix3(fw,fl,sst(0,1,f.w)):fw||fl;
  if(P[1]<0)P[1]=0;const yw=bind?0:f.w>.5?cat.yaw:f.yaw,rot=q=>md(RY(yw),q);let back=f.h?mix3([0,.095,-.11],[0,.012,-.145],V.met):[0,.045,-.07];back=md(RX(f.h?-f.pt*.7:-f.pt),back);
  if(f.w>.5&&abs(roll)>.3)back=mul(md(RR,[back[0],-back[1]*.4,back[2]]),1);else back=rot(back);
  const toe=add(P,[0,.045,0]);let wr=add(toe,back);const an=A(F[f.h?0:2],bi?bi[f.h?0:2]:null,f.h?mir(BJ.hu,s):mir(BJ.fu,s));
  if(!f.h){const[el,c]=bind?[mir(BJ.fl,s),mir(BJ.fw,s)]:ik(an,wr,LFU,LFL,D([s*.25,.25,-1]));const t2=bind?mir(BJ.ft,s):sub(c,back);F[14+j]=frS(an,sub(el,an),sd);F[16+j]=frS(el,sub(c,el),sd);F[18+j]=frame(c,mul(back,-1),[0,1,.001]);toes[i]=t2}
  else{const[kn,c]=bind?[mir(BJ.hl,s),mir(BJ.hh,s)]:ik(an,wr,LHU,LHL,D([s*(.22+V.met*.5),.35,1]));const t2=bind?mir(BJ.ht,s):sub(c,back);F[20+j]=frS(an,sub(kn,an),sd);F[22+j]=frS(kn,sub(c,kn),sd);F[24+j]=frS(c,sub(t2,c),sd);const fd=f.w>.5&&abs(roll)>.3?D([0,-.6,.6]):rot([0,sin(-f.pt*-.35),1]);F[26+j]=frame(t2,bind?[0,0,1]:fd,bind||abs(roll)<.3?[0,1,.001]:D([0,-1,0]));toes[i]=t2}}
 return{F,toes,hm,RR}}
{const V={bend:0,sw:0,lift:0,prl:0,hy:0,hp:0,ti:0,nx:0,jaw:0,eLo:0,eRo:0,eLt:0,eRt:0,eb:0,tY:0,tW:0,tP:0};PK.forEach((k,i)=>V[k]=BINDP[i]);V.feet=feet.map(f=>({...f,x:f.s*(f.h?.13:.12),z:f.h?-.27:.34}));
 // 2段階：胴→アンカーの順で同じ計算式を通す
 const id=new Array(NB).fill(I4());const r=solve(V,I4(),0,id);
 // アンカーは素の座標
 for(let j=0;j<2;j++){const s=j?-1:1,X=[1,0,0];r.F[14+j]=frS(mir(BJ.fu,s),sub(mir(BJ.fl,s),mir(BJ.fu,s)),X);r.F[16+j]=frS(mir(BJ.fl,s),sub(mir(BJ.fw,s),mir(BJ.fl,s)),X);r.F[18+j]=frame(mir(BJ.fw,s),[0,-.045,.07],[0,1,.001]);
  r.F[20+j]=frS(mir(BJ.hu,s),sub(mir(BJ.hl,s),mir(BJ.hu,s)),X);r.F[22+j]=frS(mir(BJ.hl,s),sub(mir(BJ.hh,s),mir(BJ.hl,s)),X);r.F[24+j]=frS(mir(BJ.hh,s),sub(mir(BJ.ht,s),mir(BJ.hh,s)),X);r.F[26+j]=frame(mir(BJ.ht,s),[0,0,1],[0,1,.001])}
 bindInv=r.F.map(rinv)}
const boneU=new Float32Array(NB*12);let rig=null,tailP=0;
const VV={feet,tW:.3,tP:0};
function solveCat(){for(const k in S)VV[k]=S[k].x;VV.tP=tailP;VV.hp=S.hp.x;VV.pit=S.pit.x+S.spit.x;
 rig=solve(VV,mm(T4(cat.px,cat.py,cat.pz),RY(cat.yaw)),S.roll.x,null);
 for(let i=0;i<NB;i++){const m=mm(rig.F[i],bindInv[i]);for(let r=0;r<3;r++)for(let c=0;c<4;c++)boneU[i*12+r*4+c]=m[c*4+r]}
 cat.headW=[rig.hm[12],rig.hm[13],rig.hm[14]];cat.eyeW=mp(rig.hm,[0,.01,.2]);cat.noseW=mp(rig.hm,[0,-.10,.29]);cat.pawW=mul(add(rig.toes[0],rig.toes[1]),.5)}
