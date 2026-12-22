import * as THREE from 'three';
import { oklch, mul } from './color.js';
const HV = (floor) => /* glsl */`in vec3 irr,dom;${floor ? 'in vec2 spr;out vec2 vS;' : ''}${'\n#ifdef HAS_UV\nout vec2 vUv;\n#endif\n'}out vec3 vW,vN,vI,vD;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vI=irr*irr*16.;vD=dom;${floor ? 'vS=spr;' : ''}
#ifdef HAS_UV
vUv=uv;
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const SNOWLIB = /* glsl */`
in vec3 vW,vN,vI,vD;uniform vec3 uHeroC;uniform float uHeroR;uniform vec3 cSnow,cDeep;
vec2 cell2(vec2 x){vec2 f=floor(x);vec2 u=x-f;float d1=9.,d2=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(a,b);vec2 r=o+.5+.72*(hash33(ivec3(ivec2(f+o),7)).xy-.5)-u;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return vec2(d1,d2);}
vec3 dirIrr(vec3 n,vec3 N){float a=dot(n,vD),b=max(dot(N,vD),.12);return vI*clamp(mix(1.,a/b,.8),.12,2.4);}
// 雪粒のきらめき
float glint(vec3 P,vec3 H,float px){float s=max(px*1.6,.0016);s=exp2(ceil(log2(s)));vec3 q=P/s;ivec3 iq=ivec3(floor(q));vec3 r=hash33(iq);vec3 m=normalize(r*2.-1.);float a=abs(dot(m,H));vec3 f=fract(q)-.5-(hash33(iq+91)-.5)*.5;float d=length(f)*s;float rr=max(.00045,px*.30);return smoothstep(.9950,.9992,a)*smoothstep(rr*1.4,rr*.6,d);}
float heroAO(vec3 P,vec3 N,vec3 n){if(length(P-uHeroC)>uHeroR*.97)return 1.;float il=dot(max(envIrr(N),vec3(1e-4)),vec3(.3333)),ao=0.;for(int i=0;i<2;i++){float c=max(dot(N,uEnvDir[i]),0.);if(c<=0.)continue;ao+=dot(uEnvCol[i],vec3(.3333))*c*(envOcc(i,P+N*.003+uEnvDir[i]*.004)<.004?1.:0.)/il;}return mix(pow(clamp(ao,0.,1.1),1.35),1.,smoothstep(.62,.95,length(P-uHeroC)/uHeroR));}
uniform sampler2D uContact;uniform mat4 uContactM;
// 足元の遮蔽: 近いほど濃く、暗い青紫へ沈む
vec3 contactTint(vec3 P,float k){if(P.y>.12)return vec3(1.);vec2 u=(uContactM*vec4(P,1.)).xy*.5+.5;if(any(lessThan(u,vec2(.0)))||any(greaterThan(u,vec2(1.))))return vec3(1.);u+=(vec2(rnd(),rnd())-.5)*.004;float c=.30*textureLod(uContact,u,2.).r+.36*textureLod(uContact,u,4.).r+.46*textureLod(uContact,u,5.4).r+.62*textureLod(uContact,u,6.4).r;return mix(vec3(1.),vec3(.17,.20,.36),clamp(c*k,0.,.95)*(1.-smoothstep(.05,.12,P.y)));}
vec3 snowShade(vec3 N,vec3 n,vec3 alb,float rough,float gl){vec3 V=normalize(uCam-vW);float ao=heroAO(vW,N,n);vec3 e=dirIrr(n,N)*mix(vec3(.10,.13,.2)*0.+ao,vec3(1.),0.);
#ifdef FLOOR
 vec3 ct=contactTint(vW,1.7);e*=ct;
#else
 const vec3 ct=vec3(1.);
#endif

 float nl=dot(n,uKeyDir);float w=.22;float kv=dot(N,uKeyDir)>-.1&&keyOcc(vW+N*.004+uKeyDir*.004)<.004?1.:0.;vec3 k=uKeyCol*kv*vec3(max(nl,0.));k=mix(k,uKeyCol*kv*max((nl+w)/(1.+w),0.)/(1.+w)*vec3(1.,.93,.86),.35);k*=mix(vec3(1.),ct,.62);
#ifdef FLOOR
 k*=vec3(1.29,1.055,.985);/* 日なたの雪は生成り色へ: 寒色の反射率と打ち消し合って灰緑になるのを防ぐ */
#endif
 vec3 c=alb*(e+k)/PI;float px=length(fwidth(vW));vec3 H=normalize(V+uKeyDir);c+=gl*glint(vW,H,px)*uKeyCol*kv*5.*smoothstep(.02,.004,px);
 vec3 He=normalize(V+uEnvDir[0]);c+=gl*glint(vW+7.,He,px)*vI*1.2*smoothstep(.012,.003,px);
 float nv=max(dot(n,V),0.);c+=(e/PI)*envBRDF(vec3(.03),rough,nv)*.9;c+=uKeyCol*kv*specGGX(n,V,uKeyDir,max(rough,.45),vec3(.03));return c;}
`;
export function hallU(E, extra = {}) { return { uHeroC: { value: E.hero.c }, uHeroR: E.heroRU = E.heroRU || { value: 2.35 }, cSnow: { value: oklch(.945, .021, 210) }, cDeep: { value: oklch(.80, .055, 205) }, ...extra }; }
export function snowMat(E, kind) {
  const floor = kind === 'floor'; const scale = kind === 'wall';
  return E.mat({
    light: true, out: true, vert: HV(floor), side: THREE.DoubleSide, defs: { HAS_UV: 1, [kind.toUpperCase()]: 1 }, u: hallU(E, { cSoil: { value: oklch(.36, .045, 75) }, cMoss: { value: oklch(.50, .105, 128) } }), pre: SNOWLIB + `in vec2 vUv;${floor ? 'in vec2 vS;uniform vec3 cSoil,cMoss;' : ''}`,
    frag: floor ? /* glsl */`
float comb(vec2 p){vec2 w=vec2(vnoise(vec3(p*1.1,1.)),vnoise(vec3(p*1.1,2.)))-.5;float reg=vnoise(vec3(p*.7,5.));float a=(reg-.5)*1.1;float c=cos(a),s=sin(a);vec2 q=mat2(c,-s,s,c)*(p+w*.22);float ph=q.y+.016*sin(q.x*7.+w.x*8.)+.007*sin(q.x*27.);float g=abs(fract(ph/.050)-.5)*2.;float br=smoothstep(.30,.62,vnoise(vec3(q.x*2.6,q.y*9.,8.)));return g*g*(3.-2.*g)*br;}
void main(){vec3 N=normalize(vN);float px=length(fwidth(vW));seedRand();vec2 p=vW.xz;float sp=vS.x;
 float calm=smoothstep(.0,.35,sp);float near=smoothstep(.050,.012,px);
 float h=0.;h+=comb(p)*.0105*(1.-calm)*near;h+=(fbm(vec3(p*3.1,2.),3)-.5)*.045*smoothstep(.10,.03,px);h+=(fbm(vW*vec3(38.,38.,38.),3)-.5)*.010*(1.-.6*calm)*smoothstep(.03,.008,px);h+=(vnoise(vW*260.)-.5)*.0016*smoothstep(.004,.001,px);h+=(fbm(vW*7.,3)-.5)*.020;
 vec3 n=bump(vW,N,h);
 float nz=fbm(vec3(p*14.,3.),4);float soil=smoothstep(.52,.80,sp+(nz-.5)*.9);float slush=smoothstep(.02,.5,sp+(nz-.5)*.3);
 vec3 alb=mix(cSnow,cSnow*vec3(.80,.92,.96),slush*.75);alb*=1.-.09*(1.-comb(p))*(1.-calm)*near;
 vec3 ground=mix(cSoil,cMoss,smoothstep(.36,.62,fbm(vec3(p*24.,9.),3)));ground*=.6+.8*vnoise(vec3(p*160.,2.));alb=mix(alb,ground,soil*.94);
 float wet=smoothstep(.40,.62,vS.y+(nz-.5)*.10);float bed=smoothstep(.47,.66,vS.y+(nz-.5)*.16);vec3 ib=mix(vec3(.17,.35,.41),vec3(.055,.17,.24),fbm(vec3(p*5.,4.),4));ib*=.8+.4*smoothstep(.3,.7,fbm(vec3(p*21.,6.),3));alb=mix(alb,ib,bed*.9);alb*=mix(1.,.66,wet*soil*(1.-bed));
 vec3 c=snowShade(N,n,alb,mix(.65,.28,max(slush*.7,wet)),(1.-slush)*1.);emit(c,vW);}` : /* glsl */`
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float px=length(fwidth(vW));seedRand();float h=0.,cav=0.;
#ifdef WALL
 vec2 q=vUv+vec2(vnoise(vec3(vUv*1.3,2.)),vnoise(vec3(vUv*1.3,4.)))*.35;vec2 r=mat2(.86,-.5,.5,.86)*q;float fd=smoothstep(.05,.012,px);{vec2 w2=r/vec2(.120,.046);float s1=0.,sw=0.;vec2 f0=floor(w2);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=f0+vec2(a,b);vec2 d=o+.5+.8*(hash33(ivec3(ivec2(o),7)).xy-.5)-w2;float w=exp(-dot(d,d)*8.5);float th=hash33(ivec3(ivec2(o),13)).x;s1+=w*(d.y*.75+.35*(th-.5));sw+=w;}float sv=s1/max(sw,1e-3);h+=sv*.0145*fd;cav=smoothstep(.15,-.45,sv)*fd;}
 h+=(vnoise(vec3(r*vec2(9.,38.),3.))-.5)*.0042*fd;
 h+=(fbm(vW*26.,3)-.5)*.010*smoothstep(.03,.01,px);
#else
 h+=(fbm(vW*30.,3)-.5)*.0085*smoothstep(.025,.008,px);h+=(vnoise(vW*90.)-.5)*.0014*smoothstep(.008,.003,px);
#endif
 h+=(vnoise(vW*230.)-.5)*.0012*smoothstep(.004,.001,px);
 vec3 n=bump(vW,N,h);vec3 alb=cSnow*mix(vec3(1.),vec3(.90,.95,.97),fbm(vW*2.3,3))*mix(vec3(1.),vec3(.70,.82,.87),cav*.34)*mix(1.03,.90,smoothstep(.0,.55,fbm(vW*.9+3.,3)));emit(snowShade(N,n,alb,.62,.7),vW);}` });
}
export function brickMat(E) {
  return E.mat({ light: true, out: true, vert: HV(false).replace('void main(){', 'in vec4 mask;out vec4 vM;void main(){vM=mask;'), u: { cSky: { value: new THREE.Vector3(1.12, 1.62, 1.78) }, cE: { value: oklch(.80, .085, 205) } }, frag: /* glsl */`
in vec3 vW,vN,vI,vD;in vec4 vM;uniform vec3 cSky,cE;void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);float id=vM.z;vec2 q=vec2(min(vM.x,1.-vM.x)*vM.w*2.,min(vM.y,1.-vM.y)*.285);float e=min(q.x,q.y)+(fbm(vec3(vW.xy*13.,id*17.),3)-.5)*.010;
 float y=smoothstep(0.,3.6,vW.y);float g=mix(1.12,1.46,fract(id*7.31))*mix(.86,1.12,y);float cl=fbm(vec3(vW.x*2.2,vW.y*7.,id*40.),4);g*=mix(.80,1.14,smoothstep(.28,.72,cl));float st=vnoise(vec3(vW.x*3.,vW.y*90.,id*9.));g*=.93+.14*st;
 float fr=smoothstep(.55,.8,fbm(vec3(vW.xy*16.,id*30.),3));g*=1.-.16*fr;{vec2 w=(vW.xy-vec2(.62,2.35))/vec2(2.3,2.6);g*=mix(1.22,.60,smoothstep(.10,1.15,length(w)));}
 vec3 t=mix(vec3(1.),cE*1.12,mix(.06,.42,fract(id*13.7)*fract(id*3.3+.2)+.22*(1.-y)));float jn=smoothstep(.011,.000,e),jw=exp(-max(e,0.)/.026);float jv=smoothstep(.25,.70,vnoise(vec3(vW.xy*vec2(3.1,4.3),id*3.)));t=mix(t,cE*vec3(.84,.97,1.),jw*(.10+.26*jv));g*=(1.-.24*jn*jv)*(1.+.10*smoothstep(.008,.024,e)*exp(-max(e,0.)/.035));
 vec3 n=bump(vW,N,(fbm(vW*vec3(9.,20.,9.),3)-.5)*.02);vec3 c=cSky*g*t;c+=envL(reflect(-V,n),.35)*envBRDF(vec3(.02),.35,max(dot(n,V),0.))*.4;emit(c,vW);}` });
}
// レンガの隙間に詰まって凍った雪(光を通す目地)
export function mortarMat(E) { return E.mat({ light: true, out: true, side: THREE.DoubleSide, vert: 'out vec3 vW,vN;void main(){vW=position;vN=vec3(0.,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', u: { cSky: { value: new THREE.Vector3(1.12, 1.62, 1.78) }, cE: { value: oklch(.80, .085, 205) } }, frag: `in vec3 vW,vN;uniform vec3 cSky,cE;void main(){vec2 w=(vW.xy-vec2(.62,2.35))/vec2(2.3,2.6);float g=mix(1.42,.56,smoothstep(.10,1.15,length(w)))*(.50+.92*fbm(vec3(vW.xy*vec2(2.4,3.6),2.),3));g*=.80+.4*vnoise(vW*60.);emit(cSky*mix(vec3(1.),cE,.58)*g,vW);}` }); }
// 環境キャプチャ用: 焼き込み済みの放射輝度をそのまま発光で描く
export function envMat(E, { alb = [.86, .9, .92], emit = null, B = false } = {}) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { a: { value: new THREE.Vector3(...alb) }, e: { value: new THREE.Vector3(...(emit || [0, 0, 0])) }, uKeyCol: E.U.uKeyCol }, defines: { ...(B ? { HASB: 1 } : {}) }, vertexShader: `in vec3 irr;out vec3 vI,vP,vNn;\n#ifdef HASB\nin vec3 B;out vec3 vB;\n#endif\nvoid main(){vI=irr*irr*16.;vP=position;vNn=normal;\n#ifdef HASB\nvB=B;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;in vec3 vI,vP,vNn;uniform vec3 a,e;out vec4 o;\n#ifdef HASB\nin vec3 vB;\n#endif\nvoid main(){vec3 c=e*mix(.75,1.1,smoothstep(0.,3.5,vP.y))+a*vI/3.14159;\n#ifdef HASB\nc=vB;\n#endif\no=vec4(c,1.);}` }); }
