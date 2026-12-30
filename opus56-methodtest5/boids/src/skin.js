// 肌・目・細い毛の質感。模様はすべて安静座標（姿勢を付ける前の体の座標）で描くので、動いても流れない
import{V}from'./color.js';
export const BONE=`uniform mat4 uB[13];uniform vec4 uMo;mat4 bone(vec4 j,vec4 w){return uB[int(j.x)]*w.x+uB[int(j.y)]*w.y+uB[int(j.z)]*w.z+uB[int(j.w)]*w.w;}`;
export const skinV=BONE+`in vec4 aN,aR,aJ,aW,aM,m0,m1,m2;out vec3 vP,vN,vR;out vec4 vM;out float vA,vB;uniform float uMS;void main(){vec3 p=position+(m0.xyz*uMo.x+m1.xyz*uMo.y+m2.xyz*uMo.z)*uMS;mat4 b=bone(aJ,aW);vec4 w=modelMatrix*(b*vec4(p,1.));vP=w.xyz;vN=mat3(modelMatrix)*(mat3(b)*aN.xyz);vR=aR.xyz*2.;vB=aR.w;vM=aM;vA=aN.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const skinF=`in vec3 vP,vN,vR;in vec4 vM;in float vA,vB;uniform vec4 uFaceL;
float gs(vec3 p,vec3 c,vec3 r){p.x=abs(p.x);vec3 d=(p-c)/r;return exp(-dot(d,d));}
vec3 bmp(vec3 P,vec3 n,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
// 皮膚の下の散乱：波長ごとに光の回り込みを変える（赤が最も遠くへ）
vec3 sss(float nl,vec3 w){vec3 a=clamp((vec3(nl)+w)/((1.+w)),0.,1.);return a*a*(1.+w)*.5+a*.5;}
void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;if(!gl_FrontFacing)n=-n;vec3 g=n;float px=d*uPix;vec3 q=vR;vec3 p=q-vec3(0.,uFaceL.x,0.);float ax=abs(p.x);float face=smoothstep(1.42,1.45,p.y)*smoothstep(.03,.07,p.z);float fd=1.-smoothstep(.0004,.0016,px),fm=1.-smoothstep(.002,.008,px);
  float mot=(fbm(p.xy*90.+p.z*70.)-.47)*fm,m3=fbm(p.xy*26.+p.z*21.+5.)-.47;
  vec3 al=${V(.795,.066,54)}*(1.+.10*mot);al=mix(al,${V(.70,.095,42)},clamp(.10+.13*m3,0.,.26));
  float bl=gs(p,vec3(.046,1.508,.108),vec3(.027,.020,.05))*.44+gs(p,vec3(0.,1.511,.155),vec3(.011,.010,.014))*.34+gs(p,vec3(0.,1.455,.135),vec3(.014,.008,.02))*.16+gs(p,vec3(.030,1.558,.13),vec3(.017,.007,.03))*.20+gs(p,vec3(.074,1.525,.035),vec3(.012,.034,.026))*.5+vM.x*.55;
  al=mix(al,${V(.70,.125,24)},clamp(bl*(.86+mot*.5),0.,.80)*.9);
  float fk=smoothstep(.72,.86,vn(p.xy*560.+3.)*(.75+.4*vn(p.xy*70.)))*gs(p,vec3(.024,1.516,.13),vec3(.034,.016,.06))*fd;al=mix(al,al*vec3(.80,.66,.54),fk*.30);
  // まぶた：細い陰影と、まつ毛の生え際
  vec2 e2=(vec2(ax,p.y)-vec2(uFaceL.y,uFaceL.z-uFaceL.x))/vec2(1.,.50);float er=length(e2);float lid=gs(p,vec3(uFaceL.y,uFaceL.z-uFaceL.x+.0015,.140),vec3(.0170,.0088,.024));al*=mix(vec3(1.),vec3(.90,.79,.78),lid*.62);
  al=mix(al,${V(.50,.060,52)},sat(vB)*.62);
  // 唇
  float ml=uFaceL.w-uFaceL.x+9.*p.x*p.x;float up=ml+.0078+.0009*smoothstep(.0,.0045,ax)-.0021*smoothstep(.006,.0245,ax)*smoothstep(.006,.0245,ax)-9.*p.x*p.x;float lo=ml-.0112-9.*p.x*p.x+.0165*pow(clamp(ax/.0245,0.,1.),2.6);
  float wob=(vn(vec2(p.x*700.,p.y*300.))-.5)*.0008*fd;float inF=step(.118,p.z)*step(1.455,p.y)*step(p.y,1.505);float lp=smoothstep(-.0010,.0008,min(up-p.y,p.y-lo)+wob)*(1.-smoothstep(.0222,.0260,ax))*inF;float seam=exp(-pow((p.y-ml)/.0014,2.))*lp;
  vec3 lc=mix(${V(.62,.120,18)},${V(.47,.115,18)},clamp(.30*vn(vec2(p.x*1100.,p.y*160.))*fd+seam*.75,0.,1.));lc*=mix(vec3(1.),vec3(1.20,1.15,1.12),gs(p,vec3(0.,lo+.0045,.14),vec3(.012,.0038,.05))*.8);al=mix(al,lc,lp*.86);
  float nail=smoothstep(.4,.7,vM.y);al=mix(al,${V(.82,.070,18)},nail*.85);al*=1.-.42*smoothstep(.10,.40,vM.y)*smoothstep(.80,.45,vM.y);al*=1.-vec3(.16,.30,.32)*min(1.,vM.w)*fm*.9;
  al=mix(${V(.42,.050,60)},al,smoothstep(.12,1.,vA));
  // きめ：毛穴・唇の縦じわ
  float h=((vn(p.xy*2300.+p.z*900.)-.5)*.00002+(fbm(p.xy*620.+p.z*300.)-.5)*.00004)*(1.-lp)*(1.-nail)+lp*((vn(vec2(p.x*1500.+2.*vn(p.xy*300.),p.y*150.))-.5)*.00007+(vn(vec2(p.x*620.,p.y*90.+7.))-.5)*.00006);n=bmp(vP,n,h*fd*2.2-vM.w*.00022*fm);
  float tz=gs(p,vec3(0.,1.52,.15),vec3(.05,.05,.06));float ro=mix(.53,.45,tz*face)+.03*mot;ro=mix(ro,.32,lp);ro=mix(ro,.22,nail);
  float sv=sunVis(vP,g,gl_FragCoord.xy);float nl=dot(n,uSun);float thin=max(vM.z,gs(p,vec3(0.,1.512,.150),vec3(.016,.026,.05)));vec3 w=mix(vec3(.28,.13,.08),vec3(.46,.19,.11),thin);vec3 sv3=vec3(sv);if(uPhoto<.5)sv3=pow(vec3(sv),vec3(.62,1.,1.14));else{vec2 s2=h22(gl_FragCoord.xy+uSeed*37.7);float a2=s2.x*6.28318;vec3 t1=normalize(cross(g,vec3(.31,.85,.42))),t2=cross(g,t1);vec3 of_=(t1*cos(a2)+t2*sin(a2))*sqrt(-log(1.-s2.y*.96));sv3=vec3(sunVis(vP+of_*.0028,g,gl_FragCoord.xy),sunVis(vP+of_*.0012,g,gl_FragCoord.xy),sunVis(vP+of_*.0007,g,gl_FragCoord.xy));}vec3 c=al/PI*uSunC*sss(nl,w)*sv3;
  float ao=mix(.45,1.,vA);vec3 A;if(uPhoto>.5){float vis=skyVis(vP,g);A=uSkyL*sss(dot(n,uSkyD),w)*mix(vec3(vis),vec3(1.),0.)+uSkyL.g*vec3(.17,.10,.075)*(1.-vis)*max(dot(n,uSkyD),0.)+GB(n)*(.35+.65*ao);}else{A=shE(n)*ao+uSH[0]*.28*vec3(.20,.09,.05)*(1.-ao);}
  A*=vec3(1.15,1.,.80);c+=al*A;c+=al*uGB*.62*sat(.55-n.y*.45)*ao;
  // 薄い所（耳・指・小鼻）は、裏からの日が赤く透ける
  c+=uSunC/PI*vec3(.62,.13,.045)*sat(-nl*.8+.25)*vM.z*(uPhoto>.5?mix(.35,1.,sunVis(vP-g*.004-uSun*-.006,-g,gl_FragCoord.xy)):.75)*.30;
  vec3 f0=vec3(.028);c+=(spec(n,v,uSun,f0,ro)*.85+spec(n,v,uSun,f0,ro*.7)*.07+spec(n,v,uSun,vec3(.03),.24)*lp*.35+spec(n,v,uSun,vec3(.045),.20)*nail*.6)*uSunC*sv;c+=envS(n,v,f0,ro,ao)*vec3(.44,.38,.30);
  float nv=max(dot(n,v),0.);c+=(uSunC*sv*sat(nl*.6+.4)*.030+uSH[0]*.012)*pow(1.-nv,4.)*(1.-lp); // 産毛のにじみ
  o=vec4(fog(c,vP),1.);}`;
export const skinGrid=skinF.replace('float mot=','vec2 g1=abs(fract(q.xy/.005+.5)-.5)*.005/fwidth(q.xy),g2=abs(fract(q.xy/.02+.5)-.5)*.02/fwidth(q.xy);float mot=').replace(/o=vec4\(fog\(c,vP\),1\.\);\}$/,'c=mix(vec3(.0,.1,.9),c,smoothstep(.3,.9,min(g1.x,g1.y)));c=mix(vec3(.9,.0,.0),c,smoothstep(.4,1.2,min(g2.x,g2.y)));o=vec4(c,1.);}');
// 目：角膜で屈折して奥の虹彩を見る。安静の形は半径 1、+z が視線
export const eyeV=`uniform mat4 uE;out vec3 vP,vN,vR;void main(){vec4 w=modelMatrix*(uE*vec4(position,1.));vP=w.xyz;vR=position;vec3 n=normalize(position*vec3(1.));float r=length(position.xy);if(position.z>0.&&r<.60){n=normalize(vec3(position.xy,sqrt(max(.36-r*r,0.))+.02)*mix(1.,1.,1.));n=normalize(mix(n,normalize(position),smoothstep(.40,.56,r)));}vN=normalize(mat3(modelMatrix)*(mat3(uE)*n));gl_Position=projectionMatrix*viewMatrix*w;}`;
export const eyeF=`in vec3 vP,vN,vR;uniform mat3 uQ;uniform vec4 uLid;void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;const float RI=.455;vec3 vl=normalize(v*uQ),nl0=normalize(n*uQ),L=normalize(uSun*uQ);vec3 p=vR;float r=length(p.xy);
  float co=smoothstep(.35,.95,abs(p.x));float ve=smoothstep(.58,.72,fbm(vec2(p.x*7.,p.y*26.+2.*vn(p.xy*6.))))*co;vec3 al=mix(${V(.86,.014,60)},${V(.62,.12,26)},clamp(ve*.30+co*.12,0.,.6));float lb=smoothstep(RI+.055,RI-.035,r);
  vec3 rd=refract(-vl,nl0,1./1.336);float zi=.855;float t=(p.z-zi)/max(1e-3,-rd.z);vec2 q=p.xy+rd.xy*t;float ri=length(q)/RI,a=atan(q.y,q.x);float pu=.34;float uu=clamp((ri-pu)/(1.-pu),0.,1.);
  float f1=vn(vec2(a*22.,ri*2.2))*.55+vn(vec2(a*55.,ri*3.+4.))*.45,f2=vn(vec2(a*11.+7.,ri*5.));
  vec3 ir=mix(${V(.40,.070,238)},${V(.66,.062,222)},smoothstep(.35,.85,f1)*(1.-uu*.5));ir=mix(ir,${V(.60,.080,78)},smoothstep(.36,.0,uu)*(.35+.5*f2)*.8);ir*=.75+.55*smoothstep(.3,.9,f2)*(1.-uu);ir=mix(ir,${V(.23,.045,255)},smoothstep(.70,1.,uu)*.88);ir=mix(vec3(.004,.003,.006),ir,smoothstep(pu-.03,pu+.035,ri+(f1-.5)*.05));
  float la=mix(.30,1.,smoothstep(uLid.x+.10,uLid.x-.55,p.y))*mix(.72,1.,smoothstep(-.80,-.35,p.y));float sv=sunVis(vP,n*2.,gl_FragCoord.xy);vec3 iN=uQ*normalize(vec3(-q*.25,1.));float ca=.75+.9*max(0.,dot(normalize(q+1e-4),-normalize(L.xy+1e-4)))*smoothstep(.2,.9,ri);
  vec3 E=uPhoto>.5?uSkyL*max(dot(iN,uSkyD),0.)*skyVis(vP,n)*1.+GB(iN)*.5:shE(iN);vec3 Es=uPhoto>.5?amb(vP,n,n,.7):shE(n);
  vec3 c=mix(al/PI*uSunC*max(dot(n,uSun)*.85+.15,0.)*sv+al*Es*vec3(1.,.96,.93),ir/PI*uSunC*max(dot(iN,uSun),0.)*sv*ca+ir*E*1.25,lb)*la;
  vec3 R=reflect(-v,n);vec3 e=textureLod(uSky,R*vec3(-1,1,1),mix(3.5,.5,lb)).rgb;e=mix(e,uGB*.35,smoothstep(.06,-.10,R.y));float fr=.026+.974*pow(1.-max(dot(n,v),0.),5.);c+=e*fr*mix(.5,1.6,lb)*la;c+=min(spec(n,v,uSun,vec3(.028),mix(.22,.07,lb))*uSunC*max(sv,.25),vec3(9.));{vec3 k1=normalize(v+normalize(vec3(uSun.x*.80,.70,uSun.z*.80)+v*.6));float a=dot(n,k1);c+=vec3(1.,.90,.74)*(4.2*smoothstep(.9865,.9925,a)+.35*smoothstep(.955,.985,a))*lb*mix(.6,1.,sv);}c*=mix(.62,1.,smoothstep(uLid.x+.02,uLid.x-.30,p.y));o=vec4(fog(c,vP),1.);}`;
// 眉とまつ毛
export const fzV=BONE+`in vec4 aO,aT,aU,aJ,aW,m0;uniform float uMS;out vec3 vP,vT,vN;out vec3 vU;void main(){vec3 p=position+m0.xyz*uMo.x*uMS;mat4 b=bone(aJ,aW);vec4 w=modelMatrix*(b*vec4(p,1.));mat3 m=mat3(modelMatrix)*mat3(b);vec3 o_=m*aO.xyz;float r=aO.w*.0002;r=max(r,uPix*length(w.xyz-uCam)*.20*step(.00001,r));w.xyz+=o_*r;vP=w.xyz;vT=m*aT.xyz;vN=o_;vU=vec3(aT.w*127.,aU.xy);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const fzF=`in vec3 vP,vT,vN;in vec3 vU;void main(){vec3 T=normalize(vT),v=normalize(uCam-vP);vec3 al=vU.x<.5?mix(${V(.36,.050,56)},${V(.47,.062,62)},vU.y*.6+vU.z*.4):${V(.17,.028,45)};float sv=sunVis(vP,normalize(vN)*.6,gl_FragCoord.xy);float tl=dot(T,uSun),tv=dot(T,v);float kd=sqrt(max(1.-tl*tl,0.));float ks=pow(max(kd*sqrt(max(1.-tv*tv,0.))-tl*tv,0.),40.);vec3 n=normalize(v-T*tv);vec3 c=al/PI*uSunC*kd*sv*.55+uSunC*ks*sv*.018+al*amb(vP,n,n,.8);o=vec4(fog(c,vP),1.);}`;
