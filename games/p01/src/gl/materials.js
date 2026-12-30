import * as THREE from 'three';
import { pair } from './view.js';
import { G, CFG, COMMON, SEE, PROBE_LIGHT, shared, defs } from './shared.js';
// ---------- 神殿：素材テクスチャ × 焼き込みの光 ----------
const TV = /* glsl */`
attribute vec2 uv1; varying vec2 vUv,vUv1; varying vec3 vW,vN;
void main(){vUv=uv;vUv1=uv1;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const TF = /* glsl */`
uniform sampler2D tA,tN,tLA,tLB; uniform vec2 uLamp; uniform float uMetal,uGloss,uNs,uMacro; varying vec2 vUv,vUv1; varying vec3 vW,vN;
vec3 bump(vec3 n,vec3 t){vec3 p1=dFdx(vW),p2=dFdy(vW);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 a=cross(p2,n),b=cross(n,p1);vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(T*k*t.x+B*k*t.y+n*t.z);}
void main(){
  float see=1.;
#ifdef SEEON
  see=seeThrough(vW,gl_FragCoord,cameraPosition,smoothstep(.75,.45,abs(vN.y)));
#endif
  vec3 ng=normalize(vN);
#ifndef ROCK
  vec3 alb=texture2D(tA,vUv).rgb; vec3 nr=texture2D(tN,vUv).rgb; vec2 xy=(nr.xy*2.-1.)*uNs;
#endif
  vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; if(dot(ng,V)<0.&&!gl_FrontFacing)ng=-ng;
#ifdef ROCK
  float xz=vW.x+vW.z; /* 層をゆるくうねらせる：6m ごとのくり返しが、同じ高さに並ばない */ vec3 pw=vW/6.;pw.y+=.115*sin(xz*.21+.6)+.045*sin(xz*.47+vW.y*.12);
  /* 本当の面とほとんど直角になる貼り方は使わない（絵が引きのびて、毛の筋に見えるのを防ぐ） */ vec3 gn=cross(dFdx(vW),dFdy(vW));gn*=inversesqrt(max(dot(gn,gn),1e-24));
  vec3 dX=dFdx(pw),dY=dFdy(pw),an=normalize(abs(ng)*smoothstep(.10,.50,abs(gn))+1e-4); vec2 u1,u2,x1,y1,x2,y2; vec3 t1,b1,t2,b2; float wa,wb;
  bool ax=an.x>=an.y&&an.x>=an.z, ay=!ax&&an.y>=an.z; const vec3 EX=vec3(1.,0.,0.),EY=vec3(0.,1.,0.),EZ=vec3(0.,0.,1.);
  if(ax){u1=pw.zy;x1=dX.zy;y1=dY.zy;t1=EZ;b1=EY;wa=an.x;}else if(ay){u1=pw.xz;x1=dX.xz;y1=dY.xz;t1=EX;b1=EZ;wa=an.y;}else{u1=pw.xy;x1=dX.xy;y1=dY.xy;t1=EX;b1=EY;wa=an.z;}
  bool sx=!ax&&(ay?an.x>=an.z:an.x>=an.y), sy=!ay&&(ax?an.y>an.z:an.y>an.x);
  if(sx){u2=pw.zy;x2=dX.zy;y2=dY.zy;t2=EZ;b2=EY;wb=an.x;}else if(sy){u2=pw.xz;x2=dX.xz;y2=dY.xz;t2=EX;b2=EZ;wb=an.y;}else{u2=pw.xy;x2=dX.xy;y2=dY.xy;t2=EX;b2=EY;wb=an.z;}
  vec2 wq=clamp((vec2(wa,wb)-.5773)/(1.-.5773)+.02,0.,1.); wq/=wq.x+wq.y; vec3 a1=textureGrad(tA,u1,x1,y1).rgb,a2=textureGrad(tA,u2,x2,y2).rgb,r1=textureGrad(tN,u1,x1,y1).rgb,r2=textureGrad(tN,u2,x2,y2).rgb;
  // 2方向の絵は、出っぱっている方を手前に出して切りかえる（半分ずつ混ぜると、ぼけて毛のように見える）。b は高さ
  float k2=smoothstep(.34,.66,wq.y+(r2.b-r1.b)*.30); wq=vec2(1.-k2,k2); vec3 alb=a1*wq.x+a2*wq.y; float hh=r1.b*wq.x+r2.b*wq.y;
  vec2 e1=(r1.xy*2.-1.)*uNs*wq.x,e2=(r2.xy*2.-1.)*uNs*wq.y; float flat1=1.-.55*smoothstep(.55,.95,ng.y); vec3 n=normalize(ng+(t1*e1.x+b1*e1.y+t2*e2.x+b2*e2.y)*1.5*flat1); float rough=.93-.10*hh;
  if(dist<7.){ /* 近くで見た時だけ、同じ絵を細かく重ねて石の肌を出す。細かい絵は、面の本当の向きで貼る（のびない） */
    float nk=smoothstep(7.,2.5,dist);vec3 ag=abs(gn);bool gx=ag.x>=ag.y&&ag.x>=ag.z,gy=!gx&&ag.y>=ag.z;vec3 q=pw*4.7+.37,qx=dX*4.7,qy=dY*4.7;
    vec3 d=(gx?textureGrad(tN,q.zy,qx.zy,qy.zy):gy?textureGrad(tN,q.xz,qx.xz,qy.xz):textureGrad(tN,q.xy,qx.xy,qy.xy)).rgb;d.xy=(d.xy*2.-1.)*.55*nk;
    n=normalize(n+(gx?EZ:EX)*d.x+(gy?EZ:EY)*d.y);alb*=mix(1.,.66+.68*d.b,nk*.8);}
  // 大きな色の層：横に長く引きのばした同じ絵で、6m より大きい濃淡を作る
  vec3 big=texture2D(tA,vec2(xz*.017+vW.x*.011+.31,pw.y*.36+.12)).rgb; float mac=big.g*1.35;
  alb*=mix(vec3(1.),mix(vec3(big.g/.294),big/vec3(.322,.294,.229),.15),.60);
  // 上を向いた所には淡い砂、下を向いた所とくぼみには青緑のかげ
  float upk=smoothstep(.30,.80,n.y*.55+ng.y*.55+(hh-.5)*.25), dnk=smoothstep(.05,-.55,ng.y)*.55+smoothstep(.42,.10,hh)*.35;
  alb=mix(alb,vec3(.50,.45,.35)*(.75+.5*big.g/.294*.5),upk*.46); alb*=mix(vec3(1.),vec3(.62,.76,.76),dnk);
#else
  vec3 n=bump(ng,vec3(xy,sqrt(max(1.-dot(xy,xy),.05)))); float rough=nr.b;
  float mac=texture2D(tA,vUv*.173+.31).g;
#endif
  alb*=mix(1.,.62+.85*mac/.42*.42,uMacro); 
  vec3 LA=max(sq(texture2D(tLA,vUv1).rgb)*2.4,vec3(.085,.105,.112))*uAmbT; /* 光の届かない所も、まっ黒にしない */ vec3 LB=sq(texture2D(tLB,vUv1).rgb)*vec3(2.4,2.4,1.2);
  float occ=sat(dot(LA,vec3(.34))*1.25);
  float under; vec3 wl=vec3(0.);
#ifdef USE_WATERLIGHT
  wl=waterLight(vW,ng,alb,rough,LB.b,under);
#endif
  float gl=max(dot(ng,uSunDir),.12); float ratio=clamp(max(dot(n,uSunDir),0.)/gl,0.,2.2); float sh=heroShadow(vW,ng); float ca=seaCaustic(vW);
  vec3 sun=uSunCol*LB.b*ratio*ca*sh/3.14159; 
  vec3 sky=LA*clamp(1.+(n.y-ng.y)*.75+dot(n-ng,vec3(-.1,0.,.25)),.35,1.7)*heroAO(vW,ng);
  float lk=LB.r*uLamp.x+LB.g*uLamp.y; lk=min(lk,.45)+.50*(1.-exp(-max(lk-.45,0.)/.50)); /* 灯りのすぐそばの石が白く飛ばないように、なだらかに頭うち */ vec3 lamp=uLampCol*lk*clamp(1.+dot(n-ng,V)*.6,.5,1.5);
  vec3 col=alb*(sky+sun+lamp+wl);
  float f0=.04;float fr=f0+(1.-f0)*pow(1.-sat(dot(n,V)),5.)*(1.-rough)*(1.-rough*.6);
  vec3 R=reflect(-V,n); vec3 env=mix(seaBase(R.y*.8+.12),vec3(.16,.33,.36),rough*.8)*(.25+.75*occ)+uLampCol*lk*.35; col+=env*fr*(.4+occ*.8);
  col+=uSunCol*LB.b/gl*sh*ca*ggx(n,V,uSunDir,max(rough,.12))*.35*f0*2.2;
  col=applySea(col,vW,cameraPosition); gl_FragColor=vec4(col,see);
}`;
export function templeMat(tex, lm, area, o = {}) {
  const uniforms = shared({ tA: { value: tex.a }, tN: { value: tex.n }, tLA: { value: lm.a }, tLB: { value: lm.b }, uLamp: G.uLamps.value[area] ? { value: G.uLamps.value[area] } : { value: new THREE.Vector2() }, uMetal: { value: 0 }, uGloss: { value: 0 }, uNs: { value: o.ns ?? 1 }, uMacro: { value: o.macro ?? .55 } });
  return pair(see => new THREE.ShaderMaterial({ uniforms, vertexShader: COMMON + TV, fragmentShader: defs({ USE_WATERLIGHT: area < 4, USE_HEROSHADOW: true, ROCK: !!o.rock, SEEON: see, A2C: see && CFG.a2c }) + COMMON + (see ? SEE : '') + TF, side: THREE.DoubleSide, alphaToCoverage: see && CFG.a2c }));
}
// ---------- 部品：頂点色 × 光の地図 ----------
const PV = /* glsl */`
attribute vec4 color; varying vec3 vW,vN,vC,vL; varying float vA; varying vec2 vUv;
#ifdef FLOWER
attribute vec4 aux; attribute float open;
#endif
#ifdef CRAB
attribute vec4 aux; attribute float walk;
#endif
#ifdef SWAY
uniform float uSway;
#endif
/*ATTR*/
#ifdef SEEON
uniform vec4 uBall; uniform float uBTop; varying vec4 vO; varying float vT;
#endif
void main(){
  vec3 p=position,n=normal; vC=color.rgb*color.rgb; vA=color.a; vUv=uv; vL=p;
  mat4 M=modelMatrix;
#ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
#endif
  vec3 o=M[3].xyz;
#ifdef SEEON
  vO=vec4((M*vec4(uBall.xyz,1.)).xyz,uBall.w*length(M[0].xyz)); vT=(M*vec4(uBall.x,uBTop,uBall.z,1.)).y;
#endif
#ifdef FLOWER
  float op=open; vA=op;
  if(aux.w>.5){float br=.5+.5*sin(uTime*.9+o.x*2.+o.z);float th=mix(1.50,.24+.50*aux.z+.06*br,op)*(.62+.38*aux.y)+(1.-op)*aux.y*.35;float c=cos(th),s=sin(th);float cl=1.-smoothstep(.18,.78,op),v=aux.y;vec3 bud=vec3(p.x*(.62-.34*v),p.z*(1.16-.16*aux.z),mix(.115,.004,v)+.135*sin(3.14159*pow(v,.80))*(1.-.22*aux.z)-p.x*p.x*2.2),bn=normalize(vec3(p.x*6.,.9*(v-.35),1.)); p=vec3(p.x*mix(.62,1.,op),p.y*c+p.z*s,p.z*c-p.y*s+.10*op+.05);n=vec3(n.x,n.y*c+n.z*s,n.z*c-n.y*s); p=mix(p,bud,cl);n=mix(n,bn,cl);float a=aux.x;float ca=cos(a),sa=sin(a);p=vec3(p.x*ca+p.z*sa,p.y+.23,p.z*ca-p.x*sa);n=vec3(n.x*ca+n.z*sa,n.y,n.z*ca-n.x*sa);}
  p*=mix(.72,1.,op);
#endif
#ifdef CRAB
  if(abs(aux.x)>.5){float ph=uTime*11.+aux.x*2.1;p.y+=max(sin(ph),0.)*.035*walk*step(.16,abs(p.x));p.z+=cos(ph)*.03*walk*step(.16,abs(p.x));} if(abs(aux.y)>.5){p.y+=(.5+.5*sin(uTime*3.+o.x))*.03+walk*.02;}
#endif
  /*HOOK*/
  vec4 w=M*vec4(p,1.);
#ifdef SWAY
  float k=color.a*uSway*length(M[1].xyz); w.x+=k*(sin(uTime*.8+o.x*.7+o.z*.35+w.y*.35)+.4*sin(uTime*1.7+o.z)); w.z+=k*.7*cos(uTime*.67+o.z*.6+w.y*.3);
#endif
  vW=w.xyz; vN=normalize(mat3(M)*n); gl_Position=projectionMatrix*viewMatrix*w;
}`;
const PF = /* glsl */`
#ifdef SEEON
varying vec4 vO; varying float vT;
#endif
uniform float uRough,uSpec,uIri,uTrans,uGlow,uMetal,uRipple; uniform vec3 uTint; varying vec3 vW,vN,vC,vL; varying float vA; varying vec2 vUv;
#ifdef DETAIL
uniform sampler2D tN; uniform float uDs;
#ifdef DETALB
uniform sampler2D tA;
#endif
#endif
void main(){
  float see=1.;
#ifdef SEEON
  see=seeThing(vO,vT,gl_FragCoord,cameraPosition);
#endif
  vec3 n=normalize(vN); vec3 V=cameraPosition-vW;float dist=length(V);V/=dist; if(dot(n,V)<-.05)n=-n; vec3 alb=vC*uTint;float rough=uRough;
#ifdef DETAIL
  vec3 an=abs(n);vec2 duv=(an.y>.6?vL.xz:(an.x>an.z?vL.zy:vL.xy))*uDs;vec3 d=texture2D(tN,duv).rgb;
#ifdef DETALB
  vec3 da=texture2D(tA,duv).rgb;alb*=mix(vec3(1.),da/vec3(.42,.38,.32),.75);
#endif
 n=normalize(n+(vec3(d.x,d.y,d.x)-.5)*.55*(1.-an*.6)); rough=clamp(rough*(.6+d.b*.6),.12,1.);
#endif
  Lit L=probeLit(vW); float under; vec3 wl=waterLight(vW,n,alb,rough,L.sun*uSunDir.y,under);
  float nl=dot(n,uSunDir); float ca=seaCaustic(vW); float sh=heroShadow(vW,n); float wrap=uTrans*.6; float dif=max((nl+wrap)/(1.+wrap),0.)+uTrans*.35*max(-nl,0.);
  vec3 amb=L.amb*mix(.42,1.12,n.y*.5+.5); vec3 lamp=L.lamp*(.75+.35*sat(dot(n,V)));
  vec3 lit=amb+uSunCol*L.sun*dif*ca*sh/3.14159+lamp+wl; vec3 col=alb*lit*(1.-uMetal*.75);
  vec3 R=reflect(-V,n); float nv=sat(dot(n,V)); vec3 f0=mix(vec3(.04+.05*uIri),alb,uMetal); vec3 F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-rough*.7);
  vec3 env=mix(seaBase(R.y*.85+.10)*1.15,L.amb*.8,rough)+L.lamp*.6; 
  if(uIri>0.){float t=nv*1.6+.35*sin(vL.x*2.1+vL.y*3.)+vL.z*.4;vec3 ir=.5+.5*cos(6.2831*(t+vec3(.0,.33,.60)));col*=mix(vec3(1.),.72+.56*ir,uIri*.55);env*=mix(vec3(1.),.55+.9*ir,uIri);F+=uIri*.10;}
  col+=env*F*uSpec*(.35+.65*sat(L.amb.g)); col+=uSunCol*L.sun*sh*ca*ggx(n,V,uSunDir,max(rough,.10))*F*uSpec*.55;
  col+=alb*uGlow; col=applySea(col,vW,cameraPosition); gl_FragColor=vec4(col,see);
}`;
export function propMat(o = {}) {
  const u = { uRough: { value: o.rough ?? .6 }, uSpec: { value: o.spec ?? 1 }, uIri: { value: o.iri ?? 0 }, uTrans: { value: o.trans ?? 0 }, uGlow: { value: o.glow ?? 0 }, uMetal: { value: o.metal ?? 0 }, uRipple: { value: 0 }, uTint: { value: o.tint ?? new THREE.Vector3(1, 1, 1) }, uSway: { value: o.sway ?? 0 }, uBall: { value: new THREE.Vector4(0, 0, 0, .5) }, uBTop: { value: .5 } };
  if (o.detail) { u.tN = { value: o.detail }; u.uDs = { value: o.ds ?? 1 }; } if (o.da) u.tA = { value: o.da };
  const uniforms = shared({ ...u, ...(o.u ?? {}) }), mk = see => new THREE.ShaderMaterial({ uniforms, vertexShader: defs({ FLOWER: o.flower, CRAB: o.crab, SWAY: !!o.sway, SEEON: see }) + COMMON + PV.replace('/*ATTR*/', o.attr ?? '').replace('/*HOOK*/', o.hook ?? ''), fragmentShader: defs({ USE_WATERLIGHT: true, USE_HEROSHADOW: true, DETAIL: !!o.detail, DETALB: !!o.da, SEEON: see, PROBE_WIDE: o.wide, A2C: see && CFG.a2c }) + COMMON + (see ? SEE : '') + PROBE_LIGHT + PF, side: o.side ?? THREE.DoubleSide, alphaToCoverage: see && CFG.a2c });
  return o.nosee ? mk(false) : pair(mk);
}
// 床に重ねる、やわらかい足もとの暗がり（かけ算）。a,b=だ円の半径、k=濃さ、far=姫から遠い所だけの日かげ
export function contactMat(a, b, k, far = 0) {
  const f = v => v.toFixed(3); return new THREE.ShaderMaterial({ uniforms: shared(), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: COMMON + `varying vec2 q;varying vec3 vW;varying float vS;void main(){vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.y=floor(o.y*5.+.05)/5.+.016;q=position.xz;vS=smoothstep(2.0,2.6,length(o.xz-uHero.xz))*step(.01,length(instanceMatrix[0].xyz));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: COMMON + `varying vec2 q;varying vec3 vW;varying float vS;void main(){float sun=sat(probeB(vW.xz).z);float r=length(q/vec2(${f(a)},${f(b)}));float k=${f(k)}*smoothstep(1.25,.25,r)+${f(far)}*sun*vS*smoothstep(1.,.5,r*.71);k*=exp(-length(vW-cameraPosition)*.03);if(k<.004)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.26,.34,.42),k),1.);}` });
}
// ---------- 真珠と灯り ----------
export function pearlMat(o = {}) {
  return new THREE.ShaderMaterial({ uniforms: shared({ uLampK: { value: o.lamp ?? 0 }, uHue: { value: o.hue ?? 0 }, uSel: { value: 1 } }), vertexShader: COMMON + `
  varying vec3 vW,vN,vL; varying float vG; 
#ifdef USE_INSTANCING
  attribute float glow;
#endif
  void main(){mat4 M=modelMatrix; vG=1.;
#ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix; vG=glow;
#endif
  vec4 w=M*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(M)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: COMMON + PROBE_LIGHT + `
  uniform float uLampK,uHue; varying vec3 vW,vN,vL; varying float vG;
  void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);Lit L=probeLit(vW);float nv=sat(dot(n,V));vec3 R=reflect(-V,n);
   vec3 ir=.5+.5*cos(6.2831*(nv*.9+uHue+vec3(0.,.30,.62)));vec3 alb=mix(vec3(.90,.86,.80),ir,.20);
   vec3 c=alb*(L.amb*mix(.55,1.1,n.y*.5+.5)+uSunCol*L.sun*max((dot(n,uSunDir)+.3)/1.3,0.)/3.14159+L.lamp);
   c+=seaBase(R.y*.9+.1)*(.10+.75*pow(1.-nv,4.)); c+=uSunCol*L.sun*(ggx(n,V,uSunDir,.18)*.07); vec3 h=normalize(V+vec3(-.2,.9,.4));c+=vec3(1.,.97,.9)*pow(sat(dot(n,h)),90.)*.9;
   float g=uLampK*vG; vec3 em=uLampCol*(.80+.85*pow(nv,1.5))*mix(vec3(1.),.70+.60*ir,.35); c=mix(c,em*.95+c*.30,min(g,1.25));
   gl_FragColor=vec4(applySea(c,vW,cameraPosition),1.);}` });
}
