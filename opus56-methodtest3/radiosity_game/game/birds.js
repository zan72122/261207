// 白い鳩：胴・頭・扇の尾・二節の翼。とまる、ついばむ、歩く、飛ぶ
'use strict';
const BVS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;uniform mat4 uVP;uniform mat4 uM;uniform vec4 uB;uniform vec4 uH;out vec3 vP,vN,vL;out vec4 vA;
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
void main(){vec3 p=aP,n=aN;vL=aP;int k=int(aA.x+.5);
 if(k==1||k==2){float sg=k==1?1.:-1.,s=aA.y,c=aA.z;float f=uB.x,fo=uB.y;float a1=f*(.75+.25*s),a2=f*1.15-uB.z*.8;vec3 q=vec3(p.x,p.y,p.z);float el=.42;vec3 e=vec3(el*.36,0.,0.);vec3 w=q;w.x-=.030;mat3 A=rz(a1),B=rz(a2);float o=smoothstep(.30,.62,s);vec3 inn=A*w,out_=A*vec3(.36*.36,0.,0.)+B*(w-vec3(.36*.36,0.,0.));w=mix(inn,out_,o);w.x+=.030;n=mix(A*n,B*n,o);w.z-=.05*o*abs(f)*.6;
  // たたんだ翼：胴の丸みに沿わせ、先は尾の上で重ねる
  float gz=.076-.232*s,rb=max(.0555*sqrt(clamp(1.-pow((gz+.004)/.130,2.),0.,1.)),.019)+.0035+.0030*(1.-c)*smoothstep(0.,.12,s),wd=pow(max(0.,1.-pow(s,3.2)),.6),lo=mix(1.72,.86,smoothstep(.05,1.,s))+.30*sin(s*3.1)*(1.-s),th=mix(lo,.30,c*wd+(1.-wd)*.35);
  vec3 g=vec3(sin(th)*rb,mix(-.006,.010,smoothstep(.02,.076,gz))+.006*smoothstep(-.09,-.15,gz)+cos(th)*rb*.88-.018,gz-.020*sin(c*3.14)*(1.-s)-.012*c);vec3 gn=normalize(vec3(sin(th),cos(th),.12*(1.-s)));p=mix(w,g,fo);n=normalize(mix(n,gn,fo));p.x*=sg;n.x*=sg;p.y+=.018;}
 else if(k==3){float s=uB.w;p.x*=mix(.32,1.35,s);p=rx(-.10+.25*s)*(p-vec3(0.,0.,-.10))+vec3(0.,0.,-.10);}
 else if(k==4){vec3 o=vec3(0.,.040,.085);p-=o;p=ry(uH.y)*rx(uH.x)*p;n=ry(uH.y)*rx(uH.x)*n;p+=o+vec3(0.,uH.z,uH.w);}
 else if(k==5){float t=1.-uB.y;p.y=mix(p.y,-.055+(p.y+.055)*.25,t);p.z-=.05*t;}
 vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vA=aA;if(k==1||k==2)vA.w=uB.y;gl_Position=uVP*w;}`;
const BFS=`in vec3 vP,vN,vL;in vec4 vA;out vec4 o;float k_(vec4 a){int k=int(a.x+.5);return k==1||k==2?smoothstep(.22,.80,a.y)*.85+.15*smoothstep(.3,.9,a.z):k==3?smoothstep(.15,.9,a.z):k==0?.16:0.;}uniform vec3 uEye;uniform float uOut;uniform vec4 uDb;${G_COL}${G_NOISE}${G_SUN}${G_AMB}void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;int k=int(vA.x+.5);vec3 A=lch(.93,.010,85.);float ao=1.;
 if(k==1||k==2){float s=vA.y,c=vA.z;float f=abs(fract(s*13.+c*.35)-.5)*2.;float w=fwidth(s*13.);A*=1.-.16*smoothstep(.72,1.,f)*smoothstep(.30,.55,c)*clamp(1.5-w*2.,0.,1.);A*=1.-.10*smoothstep(.28,.33,c)*(1.-smoothstep(.33,.42,c));A*=mix(1.,.92,c);if(vA.w>.5){float q=c*6.+s*2.2,h=abs(fract(q)-.5)*2.,hw=fwidth(q);A=lch(.93,.010,85.)*(1.-.17*smoothstep(.70,1.,h)*smoothstep(.32,.60,s)*clamp(1.4-hw*1.6,0.,1.))*(1.-.10*smoothstep(.0,.10,c)*(1.-smoothstep(.10,.22,c))*0.)*(1.-.16*(1.-smoothstep(.0,.07,c)));}}
 else if(k==3){float f=abs(fract(vA.y*7.)-.5)*2.;A*=1.-.18*smoothstep(.7,1.,f);}
 else if(k==4){if(vA.w>1.5)A=lch(.74,.075,35.);else if(vA.w>.5)A=lch(.20,.03,30.);}
 else if(k==5)A=lch(.62,.11,25.);else ao=.72+.28*smoothstep(-.05,.03,vL.y);
 if(uDb.a>.003){float k=k_(vA)*uDb.a;A*=mix(vec3(1.),uDb.rgb,k*.90);}A*=1.+.05*(vn(vL*260.)-.5);vec3 S=uSunC*statVis(vP,N)*silkT(vP);S*=herVis(vP,N);float nl=dot(N,uSunD);float tr=(k==1||k==2||k==3)?.42:.0;vec3 c=A*(amb(vP,N)*ao*(1.-tr*.4)+amb(vP,-N)*tr*.5+S*(max(nl*.85+.15,0.)*(1.-tr*.3)+max(-nl,0.)*tr));c+=A*amb(vP,N)*pow(1.-max(dot(N,V),0.),3.)*.3;o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
const BTF=`out vec4 o;void main(){o=vec4(.42,.43,.48,gl_FragCoord.z);}`;
class Birds{
  constructor(W,n=6){this.W=W;const G=W.G,g=W.g,P=[],N=[],A=[],I=[];const grid=(nu,nv,f,k,close)=>{const b=P.length/3;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),[p,a]=f(u,v),e=.002,pu=v3.sub(f(Math.min(1,u+e),v)[0],f(Math.max(0,u-e),v)[0]),pv=v3.sub(f(u,Math.min(1,v+e))[0],f(u,Math.max(0,v-e))[0]);let nn=v3.nrm(v3.cross(pu,pv));if(!isFinite(nn[0])||v3.len(nn)<.1)nn=[0,1,0];P.push(...p);N.push(...nn);A.push(k,...a);}for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=b+j*nu+i;I.push(a,a+1,a+nu,a+1,a+nu+1,a+nu);}};
    // 胴：喉から尾の付け根まで
    const bz=[-.125,-.10,-.06,-.01,.04,.075,.10,.118],br=[.012,.026,.042,.054,.052,.041,.028,.012],by=[.006,.004,-.004,-.012,-.006,.010,.028,.040];const lk=(a,t)=>{const q=t*(a.length-1),i=Math.min(a.length-2,q|0),f=q-i,g_=i=>a[clamp(i,0,a.length-1)];const p0=g_(i-1),p1=g_(i),p2=g_(i+1),p3=g_(i+2);return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f);};
    grid(17,20,(u,v)=>{const a=u*2*Math.PI,r=Math.max(.002,lk(br,v));return[[Math.sin(a)*r*.94,lk(by,v)+Math.cos(a)*r*(Math.cos(a)>0?.86:1.04),lk(bz,v)],[u,v,0]];},0);
    // 頭・くちばし・目
    const hc=[0,.066,.118];grid(15,12,(u,v)=>{const a=u*2*Math.PI,t=v*Math.PI,r=.0235;return[[hc[0]+Math.sin(a)*Math.sin(t)*r*.90,hc[1]+Math.cos(t)*r,hc[2]+Math.cos(a)*Math.sin(t)*r*1.12],[u,v,0]];},4);
    grid(13,8,(u,v)=>{const a=u*2*Math.PI,r=lerp(.028,.0185,v);return[[Math.sin(a)*r,lerp(.024,.064,v)+Math.cos(a)*r*.75*(1-v*.5),lerp(.086,.112,v)+Math.cos(a)*r*.5],[u,v,0]];},4);
    grid(8,6,(u,v)=>{const a=u*2*Math.PI,r=.0062*(1-v)**.8+.0006;return[[Math.sin(a)*r,hc[1]-.002-.006*v*v+Math.cos(a)*r*.75,hc[2]+.021+.021*v],[u,v,2]];},4);
    for(const s of[-1,1])grid(8,5,(u,v)=>{const a=u*2*Math.PI,t=v*Math.PI/2,r=.0036;return[[s*(.0186+Math.cos(t)*r*.8),hc[1]+.005+Math.sin(a)*Math.sin(t)*r,hc[2]+.0085+Math.cos(a)*Math.sin(t)*r],[u,v,1]];},4);
    // 翼：s=付け根から先、c=前縁から後ろ
    for(const k of[1,2])grid(27,8,(s,c)=>{const ld=.050+.030*Math.sin(Math.min(1,s*1.35)*Math.PI*.8)-.11*Math.pow(s,2.6),sc=.006*Math.abs(Math.sin(s*13*Math.PI))*c,ch=(.128*(1-.22*s)*Math.pow(Math.max(0,1-Math.pow(s,3.4)),.55)+.004)+sc;return[[.030+.345*s,.012*Math.sin(c*2.6)*(1-s*.6),ld-ch*c],[s,c,0]];},k);
    grid(22,5,(u,v)=>{const a=(u-.5)*1.25,l=.105+.004*Math.abs(Math.sin(u*7*Math.PI));return[[Math.sin(a)*v*l,.004-.010*v+.004*Math.cos(a*3),-.098-Math.cos(a)*v*l],[u,v,0]];},3);
    for(const s of[-1,1]){grid(6,4,(u,v)=>{const a=u*2*Math.PI,r=.0028;return[[s*.018+Math.sin(a)*r,-.045-.030*v,.004+Math.cos(a)*r+.006*v],[u,v,0]];},5);for(const t of[-.5,0,.5])grid(4,3,(u,v)=>{const l=.022*v;return[[s*.018+Math.sin(t)*l+(u-.5)*.004,-.0745,.010+Math.cos(t)*l],[u,v,0]];},5);}
    this.n=I.length;this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(new Float32Array(P)),3,g.FLOAT,false);G.attr(1,G.buf(new Float32Array(N)),3,g.FLOAT,false);G.attr(2,G.buf(new Float32Array(A)),4,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);this.p=G.prog(BVS,BFS);this.pt=G.prog(BVS,BTF);this.pd=G.prog(BVS,'void main(){}');
    // とまる所：[x,y,z,向き]
    this.sp=[[1.02,.513,.62,-2.2],[2.72,.513,.62,2.2],[1.875,1.765,.92,0],[4.30,.503,.45,-1.6],[-.3,.503,4.30,3],[-4.72,.503,1.6,1.4],[-4.72,.503,-1.0,1.7],[-1.2,0,-2.2,.4],[.4,0,-2.6,2],[-2.6,0,.4,1],[-.6,0,1.9,2.2],[-3.0,0,-2.8,.6],[2.6,0,-2.9,-1],[-2.4,0,2.8,2.6],[1.875,1.766,1.58,3.1]];
    this.b=[];const st=[0,2,5,7,8,9];for(let i=0;i<n;i++){const s=this.sp[st[i]];this.b.push({i,p:[s[0],s[1],s[2]],yaw:s[3],at:st[i],mode:'sit',t:Math.random()*4,fold:1,flap:0,ph:Math.random()*6,pit:0,rol:0,hx:0,hy:0,hz:0,hw:0,tail:0,v:[0,0,0],nt:2+Math.random()*5,sc:i?1:1.12});}
    this.lead=this.b[0];this.onFly=null;}
  spot(b,f){let best=null,bs=1e9;for(let i=0;i<this.sp.length;i++){if(this.b.some(o=>o!==b&&o.at===i))continue;const s=f(this.sp[i],i)+Math.random()*.6;if(s<bs){bs=s;best=i;}}return best;}
  // 道すじを飛ぶ。pts: 通る点、dur: 秒
  fly(b,pts,dur,end){if(b.mode!=='fly')this.onFly&&this.onFly(b);b.mode='fly';b.path=[b.p.slice(),...pts];b.dur=dur;b.t=0;b.end=end;b.at=-1;}
  to(b,i){const s=this.sp[i],d=v3.len(v3.sub(b.p,s)),m=v3.mix(b.p,s,.5);m[1]+=.5+d*.16;const a=v3.mix(b.p,s,.86);a[1]=Math.max(a[1],s[1])+.22;this.fly(b,[m,a,[s[0],s[1],s[2]]],.7+d/2.6,()=>{b.at=i;});b.at=i;b.ly=s[3];}
  crv(P,u){const n=P.length-1,q=clamp(u,0,1)*n,i=Math.min(n-1,q|0),f=q-i,g=k=>P[clamp(k,0,n)],o=[0,0,0];const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<3;k++)o[k]=.5*(2*b[k]+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f*f*f);return o;}
  update(dt,her,held){for(const b of this.b){b.t+=dt;b.ph+=dt*(b.mode==='fly'?b.rate||22:0);const k=1-Math.exp(-dt*9);
      if(b.mode==='fly'){const u=b.t/b.dur,e=u<.12?u*u/.24:u>.86?1-(1-u)*(1-u)/.28*.86:null;const w=b.even?clamp(u,0,1):sstep(0,1,u)*.6+clamp(u,0,1)*.4;const p=this.crv(b.path,w),v=v3.mul(v3.sub(p,b.p),1/Math.max(dt,.001));b.v=v3.mix(b.v,v,Math.min(1,dt*7));b.p=p;const sp=Math.hypot(b.v[0],b.v[2]);if(sp>.25){const y=Math.atan2(b.v[0],b.v[2]),d=wrapA(y-b.yaw);b.yaw+=d*(1-Math.exp(-dt*7));b.rol+=(clamp(-d*1.6,-.75,.75)-b.rol)*k;}b.pit+=(clamp(-Math.atan2(b.v[1],Math.max(sp,.7))*.62-(u>.86?.75*(u-.86)/.14:0),-1,.6)-b.pit)*k;b.fold+=((u>.97?1:0)-b.fold)*(1-Math.exp(-dt*(u>.97?8:20)));const gl=b.glide&&_s(b.t*1.9)>.35&&u>.1&&u<.85;b.rate=gl?3:u>.8||u<.15?30:21;b.amp=(b.amp||.8)+((gl?.12:u>.84?1.05:.85)-(b.amp||.8))*k;b.tail+=((u>.84?1:.30)-b.tail)*k;if(u>=1){b.mode='sit';b.t=0;b.nt=2+Math.random()*4;b.glide=b.even=false;const f=b.end;b.end=null;f&&f();}}
      else if(b.mode==='sit'||b.mode==='hand'){b.fold+=(1-b.fold)*k;b.pit+=(-.10-b.pit)*k;b.rol+=(0-b.rol)*k;b.tail+=(0-b.tail)*k;if(b.ly!==undefined){const d=wrapA(b.ly-b.yaw);b.yaw+=d*(1-Math.exp(-dt*3));if(Math.abs(d)<.05)b.ly=undefined;}
        if(b.mode==='hand'){const q=held();b.p=q.p;b.yaw+=wrapA(q.yaw-b.yaw)*Math.min(1,dt*6);}
        b.nt-=dt;if(b.nt<0){b.nt=1.2+Math.random()*3.5;const r=Math.random();if(b.mode==='sit'&&b.p[1]<.05&&r<.55){b.act='hop';const a=b.yaw+(Math.random()-.5)*2.2,l=.10+Math.random()*.20,x=b.p[0]+Math.sin(a)*l,z=b.p[2]+Math.cos(a)*l;b.hop=NAV.d(x,z)>.0?{a,x0:b.p[0],z0:b.p[2],x,z,t:0}:null;}else if(b.mode==='sit'&&b.p[1]<.05&&r<.85)b.peck=1.6;else b.lk=[(Math.random()-.5)*1.7,(Math.random()-.5)*.5];}
        if(b.hop){const h=b.hop;h.t+=dt/.55;const u=Math.min(1,h.t);b.yaw+=wrapA(h.a-b.yaw)*Math.min(1,dt*10);b.p[0]=lerp(h.x0,h.x,u);b.p[2]=lerp(h.z0,h.z,u);b.p[1]=Math.abs(_s(u*Math.PI*2))*.012;b.hw=.012*_s(u*Math.PI*4);if(u>=1){b.hop=null;b.p[1]=0;}}
        b.peck=Math.max(0,(b.peck||0)-dt);const pk=b.peck>0?Math.max(0,_s((1.6-b.peck)*Math.PI*2.5))*1:0;b.pit+=pk*.30*k;const L=b.lk||[0,0];b.hx+=((L[1]+pk*.9)-b.hx)*k;b.hy+=(L[0]-b.hy)*k;b.hz+=((-.022*pk)-b.hz)*k;
        if(b.mode==='sit'&&her&&b.at!==undefined&&Math.hypot(her[0]-b.p[0],her[2]-b.p[2])<.80&&!b.tame&&b.p[1]<1){const i=this.spot(b,(s)=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2.4)+(Math.hypot(s[0]-her[0],s[2]-her[2])<1.6?9:0));if(i!==null)this.to(b,i);}}
      b.flap=b.mode==='fly'?_s(b.ph)*(b.amp||.8)+.18:0;}}
  mat(b){const cy=Math.cos(b.yaw),sy=Math.sin(b.yaw),R=m3.mul([cy,0,-sy,0,1,0,sy,0,cy],m3.mul(m3.rot([1,0,0],b.pit),m3.rot([0,0,1],b.rol))),s=b.sc;const y=b.mode==='fly'?b.p[1]+.075*s+(-_s(b.ph)*.010):b.p[1]+.075*s;return new Float32Array([R[0]*s,R[1]*s,R[2]*s,0,R[3]*s,R[4]*s,R[5]*s,0,R[6]*s,R[7]*s,R[8]*s,0,b.p[0],y,b.p[2],1]);}
  all(P,...u){const g=this.W.g,G=this.W.G;G.use(P,...u);g.bindVertexArray(this.v);for(const b of this.b){G.use(P,{uM:this.mat(b),uB:[b.flap,b.fold,b.mode==='fly'?Math.cos(b.ph)*(b.amp||.8)*.55:0,b.tail],uH:[b.hx-b.pit*.8,b.hy,b.hz,b.hw],uDb:b.dye||[1,1,1,0]});g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);}}
  draw(W,VP,cam){this.all(this.p,W.common(),{uVP:VP,uEye:cam.e,uOut:0});}
  mirror(W,VP,e){this.all(this.p,W.common(),{uVP:VP,uEye:e,uOut:1});}
  tint(W,M,m){if(m)this.all(this.pt,{uVP:M});}
  small(W,M){this.all(this.pd,{uVP:M});}
}
