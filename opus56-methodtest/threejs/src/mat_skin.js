import * as THREE from 'three';
import { oklch } from './color.js';
export function skinMat(E, { clay, grid } = {}) {
  return E.opaque({
    defs: { HAS_REST: 1, HAS_MASK: 1, ...(grid ? { GRID: 1 } : {}), ...(clay ? { CLAY: 1 } : {}) },
    u: { cBase: { value: oklch(.80, .066, 52) }, cDeep: { value: oklch(.69, .098, 40) }, cBlush: { value: oklch(.72, .115, 22) }, cLip: { value: oklch(.635, .115, 16) }, cLipD: { value: oklch(.46, .11, 17) }, cNail: { value: oklch(.80, .062, 18) } },
    frag: /* glsl */`
in vec3 vW,vN,vR;in vec4 vM;uniform vec3 cBase,cDeep,cBlush,cLip,cLipD,cNail;
float gs(vec3 p,vec3 c,vec3 r){p.x=abs(p.x);vec3 d=(p-c)/r;return exp(-dot(d,d));}
float lipLine(float x){return 1.4834+9.*x*x;}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;vec3 Ng=N;
#ifdef CLAY
 vec3 alb=vec3(.52,.47,.45);
#ifdef GRID
 vec2 g=abs(fract(vR.xy/.005+.5)-.5)*.005/fwidth(vR.xy);vec2 g2=abs(fract(vR.xy/.01+.5)-.5)*.01/fwidth(vR.xy);alb=mix(vec3(.1,.2,.9),alb,smoothstep(.3,.9,min(g.x,g.y)));alb=mix(vec3(.9,.05,.05),alb,smoothstep(.4,1.2,min(g2.x,g2.y)));if(abs(vR.x)<.0004||abs(vR.y-1.5)<.0003)alb=vec3(.0,.6,.0);
#endif
 Lit l=lightStd(vW,N,N,V,.5,vec3(.04));emit(alb*l.diff+l.spec*.6,vW);
#else
 vec3 p=vR;float ax=abs(p.x);float face=smoothstep(1.42,1.45,p.y)*smoothstep(.03,.07,p.z);float px=length(fwidth(p));
 // 色: 低周波のまだら + 血色 + そばかす程度の微細むら
 float mot=fbm(p*vec3(90.),3)-.44,mot2=vnoise(p*420.)-.5,mot3=fbm(p*28.+5.,3)-.45;
 vec3 alb=cBase*(1.+.09*mot+.05*mot2);alb=mix(alb,cDeep,clamp(.10+.20*mot3,0.,.3));
 float blush=gs(p,vec3(.046,1.506,.108),vec3(.022,.016,.05))*.56+gs(p,vec3(0.,1.508,.155),vec3(.010,.009,.012))*.32+gs(p,vec3(0.,1.455,.135),vec3(.014,.008,.02))*.14+gs(p,vec3(.030,1.558,.13),vec3(.017,.007,.03))*.24;
 blush+=gs(p,vec3(.074,1.525,.035),vec3(.012,.034,.026))*.5;blush+=vM.x*.55+gs(p,vec3(0.,1.36,.09),vec3(.09,.05,.05))*.08;
 alb=mix(alb,cBlush,clamp(blush*(.85+mot),0.,.85));
 {float fk=smoothstep(.80,.90,vnoise(p*310.+3.)*(.75+.4*vnoise(p*40.)))*gs(p,vec3(.022,1.515,.13),vec3(.034,.018,.06));alb=mix(alb,alb*vec3(.80,.66,.54),fk*.55);alb*=1.-.04*smoothstep(.55,.8,vnoise(p*150.+9.))*face;}
 {float ed=length((vec2(ax,p.y)-vec2(.0300,1.5449))/vec2(1.,.46))-.0118;float ln=smoothstep(.0024,.0002,abs(ed-.0005))*smoothstep(-.0005,.0022,p.y-1.5449)*step(.118,p.z);alb=mix(alb,vec3(.075,.045,.045),ln*.92);}
 // 目のくぼみ・まぶたの縁
 float lid=gs(p,vec3(.0300,1.5450,.140),vec3(.0165,.0085,.022));alb*=mix(vec3(1.),vec3(.93,.84,.84),lid*.55);
 // 唇
 float m=lipLine(p.x);float up=1.4908+.0009*smoothstep(.0,.0045,ax)-.0021*smoothstep(.006,.0245,ax)*smoothstep(.006,.0245,ax);float lo=1.4722+.0165*pow(clamp(ax/.0245,0.,1.),2.6);
 float wob=(vnoise(p*vec3(700.,300.,300.))-.5)*.0008;float inF=step(.118,p.z)*step(1.462,p.y)*step(p.y,1.5);
 float lip=smoothstep(-.0009,.0007,min(up-p.y,p.y-lo)+wob)*(1.-smoothstep(.0225,.0262,ax))*inF;float seam=exp(-pow((p.y-m)/.0014,2.))*lip;float lipC=smoothstep(-.0017,.0019,min(up-p.y,p.y-lo)+wob*1.6)*(1.-smoothstep(.0205,.0270,ax))*inF;
 vec3 lc=mix(cLip,cLipD,clamp(.35*vnoise(p*vec3(1100.,160.,200.))+seam*.8,0.,1.));lc=mix(lc,lc*vec3(1.20,1.16,1.13),gs(p,vec3(0.,1.4785,.14),vec3(.012,.0038,.05))*.8);lc=mix(lc,lc*vec3(.86,.76,.78),smoothstep(.012,.024,ax)*.6);alb=mix(alb,lc,lipC*.86);
 // 爪
 float nail=smoothstep(.4,.7,vM.y);alb=mix(alb,cNail,nail*.75);
 // 微細凹凸
 float fade=max(1.-smoothstep(.00042,.0013,px),.02);float body=1.-lip;
 vec2 c1=cell(p*1050.);float tz=.55+.45*gs(p,vec3(0.,1.52,.15),vec3(.05,.05,.06));
 float h=(-smoothstep(.42,.05,c1.x)*.000046*tz*face+ (vnoise(p*2600.)-.5)*.000022+ (c1.y-c1.x)*.000016+(fbm(p*560.,2)-.5)*.000125+(vnoise(p*230.)-.5)*.00010*face)*body*(1.-nail);
 h+=lip*(-.00006*pow(abs(sin(p.x*2100.+3.*vnoise(p*vec3(300.,220.,200.)))),6.)+.00007*vnoise(p*vec3(1500.,350.,300.)))*1.3;
 float hand=step(.3,ax);h+=hand*(1.-nail)*(-.00004*pow(vnoise(p*vec3(900.,900.,2400.)),3.));
 // 指の関節のしわ(背側は細い複数本、掌側は深い1本)と手の甲のきめ
 if(hand>.5){float z=(vM.z-.5)*.024+(vnoise(p*330.)-.5)*.0011;float dw=max(0.,vM.w-.5)*2.,pw=max(0.,.5-vM.w)*2.;float cr=0.;for(int i=0;i<6;i++){float o=-.0042+.00165*float(i)+.0004*sin(float(i)*4.7);float wd=.00030+.00012*sin(float(i)*2.3);cr+=exp(-pow((z-o)/wd,2.))*(.55+.45*vnoise(vec3(p.yz*260.,float(i)*9.)))*exp(-o*o/.000012);}
  float pc=exp(-pow(z/.00055,2.))+.5*exp(-pow((z-.0016)/.0004,2.));float hf=(1.-smoothstep(.0009,.0024,px))/max(fade,.05);h-=(cr*dw*.00034+pc*pw*.00055)*(1.-nail)*hf;alb*=1.-vec3(.13,.25,.27)*min(1.,cr*dw+pc*pw*1.2)*(1.-nail);
  vec2 c2=cell(p*820.);h+=(c2.y-c2.x)*.00005*(1.-nail);float vein=smoothstep(.10,.0,abs(fbm(p*vec3(26.,26.,26.)+4.,2)-.5))*(1.-dw)*(1.-pw);alb=mix(alb,alb*vec3(.93,.965,1.0),vein*.5);}
 N=bump(vW,N,h*fade*2.3);
 float rough=mix(.46,.36,tz*face)+.12*mot+.08*mot3;rough=mix(rough,.285+.10*vnoise(p*vec3(900.,200.,200.)),lip);rough=mix(rough,.18,nail);
 float wet=smoothstep(.0022,.0,abs(length((vec2(ax,p.y)-vec2(.0300,1.5449))/vec2(1.,.46))-.0118))*step(.118,p.z);rough=mix(rough,.2,wet*.6);
 // 2ローブ鏡面 + SSS 拡散
 Lit a=lightStd(vW,N,Ng,V,rough,mix(vec3(.030),vec3(.045),lip));vec3 sp2=vec3(0.);
 float ko=keyOcc(vW+Ng*.0015+uKeyDir*.0015),kv=ko<.001?1.:0.;{float hw=max(smoothstep(.045,.068,ax),smoothstep(1.462,1.445,p.y))*step(ax,.2);a.diff+=step(.001,ko)*step(0.,dot(Ng,uKeyDir))*uKeyCol/PI*max(dot(N,uKeyDir),0.)*hw*exp(-pow(ko/.009,2.))*.55;}sp2=uKeyCol*specGGX(N,V,uKeyDir,rough*.62,vec3(.028))*kv*step(0.,dot(Ng,uKeyDir));
 vec3 spec=mix(a.spec,sp2,.18)+a.spec*nail*.5;
 // 産毛のにじみ(グレージング)
 float nv=max(dot(N,V),0.);vec3 kd=uKeyCol/PI*max(dot(N,uKeyDir),0.)*kv;/* 影側: 血の色を通った散乱で寒色の環境光が中和される */vec3 diff=(a.diff+max(a.diff-kd,vec3(0.))*vec3(.13,-.03,-.11))*(1.-.028);spec+=a.diff*pow5(1.-nv)*.10*vec3(1.,.93,.86)*(1.-lip);
 // 透過: 耳・指・小鼻
 float thin=clamp(gs(p,vec3(.074,1.525,.010),vec3(.014,.040,.030))*1.6+gs(p,vec3(.012,1.508,.145),vec3(.010,.010,.02))+smoothstep(.25,.35,ax),0.,1.);
 {float th=keyOcc(vW-Ng*.0022);float back=max(0.,-dot(N,uKeyDir)*.8+.2);vec3 T=exp(-th/vec3(.0062,.0021,.0012));diff+=uKeyCol/PI*back*T*.55*thin;}
 for(int i=0;i<2;i++){float th=envOcc(i,vW-Ng*.0022);float back=max(0.,-dot(N,uEnvDir[i])*.8+.2);vec3 T=exp(-th/vec3(.0062,.0021,.0012));diff+=uEnvCol[i]/PI*back*T*.4*thin;
  // 塞がれた方向から来るのは闇ではなく、照らされた肌・髪・布の照り返し(暖色)
  float nl=max(dot(N,uEnvDir[i]),0.);float oc=envOcc(i,vW+Ng*.0015+uEnvDir[i]*.003);float hw=max(smoothstep(.045,.068,ax),smoothstep(1.462,1.445,p.y))*step(ax,.2);float tr=hw*exp(-pow(oc/.022,2.))*.94;/* 肌に沿う数本の髪は光を通す */diff+=step(.003,oc)*nl/PI*mix(uEnvCol[i].g*vec3(.60,.38,.30)*(1.-thin*.5),uEnvCol[i]*vec3(1.,.90,.80),tr);}
 {float dn=clamp(.42-.62*N.y,0.,1.)*smoothstep(1.62,1.40,p.y);diff+=uKeyCol/PI*vec3(.120,.070,.052)*dn;}
 emitSss(spec,diff,min(alb,vec3(.95)),1.-.55*nail-.35*lip,vW);
#endif
}` });
}
// 眼球: 角膜で屈折して奥の虹彩を見る。vR は半径1の局所座標(+Z が視線)
export function eyeMat(E, hue = 235) {
  return E.opaque({
    defs: { HAS_REST: 1 }, u: { uQ: { value: new THREE.Matrix3() }, c1: { value: oklch(.40, .058, hue) }, c2: { value: oklch(.64, .050, hue - 25) }, c3: { value: oklch(.21, .042, hue + 20) }, c4: { value: oklch(.56, .075, 72) }, cS: { value: oklch(.845, .017, 55) }, cV: { value: oklch(.62, .13, 25) }, cP: { value: oklch(.12, .03, 290) } },
    frag: /* glsl */`
in vec3 vW,vN,vR;uniform mat3 uQ;uniform vec3 c1,c2,c3,c4,cS,cV,cP;
const float RI=.445;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);vec3 Vl=normalize(V*uQ),Nl=normalize(N*uQ);vec3 p=vR;float r=length(p.xy);
 vec3 Lk=normalize(uKeyDir*uQ);
 // 強膜
 float ang=atan(p.y,p.x);float corner=smoothstep(.35,.95,abs(p.x));float vein=smoothstep(.60,.72,fbm(vec3(p.xy*vec2(7.,26.)+vec2(0.,2.*vnoise(p*6.)),p.z*7.),4))*corner;
 vec3 alb=mix(cS,cV,clamp(vein*.35+corner*.12+smoothstep(.5,.9,-p.y)*.1,0.,.6));
 float limb=smoothstep(RI+.055,RI-.035,r);
 // 角膜の屈折 → 虹彩面
 vec3 d=refract(-Vl,Nl,1./1.336);float zi=.855;float t=(p.z-zi)/max(1e-3,-d.z);vec2 q=p.xy+d.xy*t;float ri=length(q)/RI;float a=atan(q.y,q.x);
 float pup=.36;float u=clamp((ri-pup)/(1.-pup),0.,1.);
 float fib=vnoise(vec3(a*22.,ri*2.2,1.))*.55+vnoise(vec3(a*55.,ri*3.,4.))*.45;float fib2=vnoise(vec3(a*11.+7.,ri*5.,9.));
 vec3 ir=mix(c1,c2,smoothstep(.35,.85,fib)*(1.-u*.55));ir=mix(ir,c4,smoothstep(.34,.0,u)*(.35+.5*fib2)*.75);ir*=.72+.55*smoothstep(.3,.9,fib2)*(1.-u);
 ir=mix(ir,c3,smoothstep(.70,1.,u)*.88);ir*=.55+.45*smoothstep(0.,.10,u);ir=mix(cP*.25,ir,smoothstep(pup-.03,pup+.035,ri+(fib-.5)*.05));
 // 虹彩の照明: 光と反対側が明るい(コースティクス)
 vec3 Nw=N;float ca=.75+.9*max(0.,dot(normalize(q+1e-4),-normalize(Lk.xy+1e-4)))*smoothstep(.2,.9,ri);
 float hb=(vnoise(p*30.)-.5)*.0009+(vnoise(p*9.)-.5)*.002;vec3 Ns=normalize(mix(bump(vW,N,hb*.014*(1.-limb)),N,limb));
 Lit s=lightStd(vW,Ns,N,V,mix(.16,.045,limb),vec3(.028));
 vec3 irisN=uQ*normalize(vec3(-q*.25,1.));vec3 id=vec3(0.);float kv=keyOcc(vW+N*.002+uKeyDir*.002)<.001?1.:0.;id+=uKeyCol/PI*kv*max(0.,dot(irisN,uKeyDir))*ca;for(int i=0;i<2;i++){float v=envOcc(i,vW+N*.002+uEnvDir[i]*.002)<.003?1.:0.;id+=uEnvCol[i]/PI*v*max(0.,dot(irisN,uEnvDir[i]));}
 float lidAO=mix(.34,1.,smoothstep(.62,.02,p.y))*mix(.75,1.,smoothstep(-.75,-.35,p.y));vec3 Rv=reflect(-V,N);/* まつげの隙間から届く窓明かり: 影は半分だけ効かせる */vec3 spec=uKeyCol*specGGX(N,V,normalize(uKeyDir+(vec3(rnd(),rnd(),rnd())-.5)*vec3(.10,.22,.10)),.085,vec3(.030))*max(kv,.6)*2.2+textureLod(uEnvCube,Rv,mix(3.,.6,limb)).rgb*envBRDF(vec3(.028),.06,max(dot(N,V),0.))*mix(.5,1.5,limb)*lidAO;
 // アイライト: 撮影用に置いた小さな尖頭窓。角膜の丸みで実際に反射させる(向きは空間に固定)
 {const vec3 V0=vec3(.53,.03,.847);vec3 Nc=normalize(uQ*vec3(.02,.215,1.)+V0*.12),L0=reflect(-V0,Nc),Rr=reflect(-V,normalize(N+(vec3(rnd(),rnd(),rnd())-.5)*.015));vec3 X=normalize(cross(vec3(0.,1.,0.),L0)),Y=cross(L0,X);float k=dot(Rr,L0);if(k>.3){vec2 w=vec2(dot(Rr,X),dot(Rr,Y))/k;float hw=.17*(w.y>.06?max(0.,1.-pow((w.y-.06)/.26,1.6)):1.);float m=step(abs(w.x),hw)*step(-.27,w.y)*step(.018,abs(w.x))*step(.016,abs(w.y+.07));spec+=vec3(4.7,4.0,3.2)*m*envBRDF(vec3(.028),.05,max(dot(N,V),0.))*7.5*limb;}}
 vec3 irisOut=ir*id*1.05*lidAO;
 emitSss(spec+irisOut*limb,s.diff*(1.-limb)*lidAO,alb,.7,vW);
 if(limb>.98)oSss=vec4(0.);
}` });
}
