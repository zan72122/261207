export const NOISE = /* glsl */`
uint uhash(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
uint gSeed;
void seedRand(){gSeed=uhash(uint(gl_FragCoord.x)+uhash(uint(gl_FragCoord.y)+uhash(uint(uFrame)*7919u+13u)));}
float rnd(){if(gSeed==0u)seedRand();gSeed=uhash(gSeed+0x9e3779b9u);return float(gSeed>>8)*(1./16777216.);}
uint h3(ivec3 p){return uhash(uint(p.x)*73856093u^uint(p.y)*19349663u^uint(p.z)*83492791u);}
float hf(uint h){return float(h>>8)*(1./16777216.);}
vec3 hash33(ivec3 p){uint h=h3(p);uint a=uhash(h+1u),b=uhash(h+2u);return vec3(hf(h),hf(a),hf(b));}
float vnoise(vec3 x){vec3 f=floor(x);ivec3 i=ivec3(f);vec3 u=x-f;u=u*u*(3.-2.*u);
 return mix(mix(mix(hf(h3(i)),hf(h3(i+ivec3(1,0,0))),u.x),mix(hf(h3(i+ivec3(0,1,0))),hf(h3(i+ivec3(1,1,0))),u.x),u.y),
 mix(mix(hf(h3(i+ivec3(0,0,1))),hf(h3(i+ivec3(1,0,1))),u.x),mix(hf(h3(i+ivec3(0,1,1))),hf(h3(i+ivec3(1,1,1))),u.x),u.y),u.z);}
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vnoise(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 cell(vec3 x){vec3 f=floor(x);ivec3 i=ivec3(f);vec3 u=x-f;float d1=9.,d2=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){ivec3 o=ivec3(a,b,c);vec3 r=vec3(o)+hash33(i+o)-u;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return sqrt(vec2(d1,d2));}
`;
export const COMMON = /* glsl */`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;
#define PI 3.14159265359
uniform float uFrame;uniform vec2 uRes;uniform vec3 uCam;uniform mat4 uVP;uniform mat4 uV;
uniform vec3 uKeyDir,uKeyCol;uniform mat4 uKeyM,uKeyBM;uniform sampler2D uKeyMap,uKeyBMap;
uniform vec3 uEnvDir[2],uEnvCol[2];uniform mat4 uEnvM[2];uniform sampler2D uEnvMap0,uEnvMap1;
uniform float uKeyRange,uKeyBRange,uEnvRange;
precision highp samplerCube;uniform samplerCube uPmrem,uEnvCube;const vec3 uFlip=vec3(1.,1.,1.);
${NOISE}
vec3 hemi(vec2 u){float r=sqrt(u.x),p=6.2831853*u.y;return vec3(r*cos(p),r*sin(p),sqrt(max(0.,1.-u.x)));}
mat3 basis(vec3 n){float s=n.z>=0.?1.:-1.;float a=-1./(s+n.z),b=n.x*n.y*a;return mat3(vec3(1.+s*n.x*n.x*a,s*b,-s*n.x),vec3(b,s+n.y*n.y*a,-n.y),n);}
float pow5(float x){float y=x*x;return y*y*x;}
`;
export const LIGHT = /* glsl */`
#define ENVMAP_MAX_LOD 5.0
float roughnessToMip(float r){r=clamp(r,0.,1.);return ENVMAP_MAX_LOD*r*(2.-r);}
vec3 envL(vec3 d,float rough){return textureLod(uPmrem,uFlip*d,roughnessToMip(rough)).rgb;}
vec3 envIrr(vec3 n){return textureLod(uPmrem,uFlip*n,ENVMAP_MAX_LOD).rgb*PI;}
// 影: 戻り値 = 光の手前にある厚み(m)。0なら直射
float shDepthR(sampler2D m,mat4 M,vec3 P,float range,float R){vec4 c=M*vec4(P,1.);vec3 q=c.xyz*.5+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.||q.z>=1.)return -1.;vec2 tj=(vec2(rnd(),rnd())-.5)*R/vec2(textureSize(m,0));return max(0.,(q.z-textureLod(m,q.xy+tj,0.).r)*range);}
float shDepth(sampler2D m,mat4 M,vec3 P,float range){return shDepthR(m,M,P,range,2.2);}
float keyOcc(vec3 P){float d=shDepth(uKeyMap,uKeyM,P,uKeyRange);float b=shDepthR(uKeyBMap,uKeyBM,P,uKeyBRange,9.);return max(d,b>.02?b:0.);}
float envOcc(int i,vec3 P){return max(0.,i==0?shDepth(uEnvMap0,uEnvM[0],P,uEnvRange):shDepth(uEnvMap1,uEnvM[1],P,uEnvRange));}
float D_GGX(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_Smith(float nv,float nl,float a){float a2=a*a;return .5/max(1e-5,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));}
vec3 specGGX(vec3 N,vec3 V,vec3 L,float rough,vec3 f0){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3);float a=max(rough*rough,.002);return D_GGX(max(dot(N,H),0.),a)*V_Smith(nv,nl,a)*(f0+(1.-f0)*pow5(1.-max(dot(V,H),0.)))*nl;}
vec3 envBRDF(vec3 f0,float rough,float nv){vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 ab=vec2(-1.04,1.04)*a+r.zw;return f0*ab.x+ab.y;}
vec3 bump(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g);}
struct Lit{vec3 diff;vec3 spec;float ao;};
// 標準ライティング: diff は放射照度/PI、spec は放射輝度
Lit lightStd(vec3 P,vec3 N,vec3 Ng,vec3 V,float rough,vec3 f0){Lit r;r.diff=vec3(0.);r.spec=vec3(0.);float bias=.0015;
 vec3 Pn=P+Ng*bias;
 float kv=keyOcc(Pn+uKeyDir*bias)<.001?1.:0.;float nl=dot(N,uKeyDir);if(dot(Ng,uKeyDir)<=0.)kv=0.;
 r.diff+=uKeyCol*max(nl,0.)*kv/PI;r.spec+=uKeyCol*specGGX(N,V,uKeyDir,rough,f0)*kv;
 vec3 irr=max(envIrr(N),vec3(1e-4));float ao=0.;float il=dot(irr,vec3(.3333));
 for(int i=0;i<2;i++){vec3 L=uEnvDir[i];float c=max(dot(N,L),0.);if(c<=0.)continue;float v=dot(Ng,L)>0.&&envOcc(i,Pn+L*bias*2.)<.003?1.:0.;vec3 e=uEnvCol[i]*c*v;r.diff+=e/PI;ao+=dot(e,vec3(.3333))/il;}
 r.ao=ao;vec3 R=reflect(-V,N);float so=min(ao,4.);r.spec+=envL(R,rough)*envBRDF(f0,rough,max(dot(N,V),0.))*so;return r;}
`;
export const VERT = /* glsl */`
precision highp float;
out vec3 vW,vN,vR;
#ifdef HAS_MASK
in vec4 mask;out vec4 vM;
#endif
#ifdef HAS_MASK2
in vec4 mask2;out vec4 vM2;
#endif
#ifdef HAS_UV
out vec2 vUv;
#endif
#ifdef HAS_TAN
in vec3 tang;out vec3 vT;
#endif
#ifdef HAS_REST
in vec3 rest;
#endif
#ifdef USE_INSTANCING_COLOR
out vec3 vIC;
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vIC=instanceColor;
#endif
 vec4 w=modelMatrix*p;vW=w.xyz;vN=mat3(modelMatrix)*n;
#ifdef HAS_REST
 vR=rest;
#else
 vR=position;
#endif
#ifdef HAS_MASK
 vM=mask;
#endif
#ifdef HAS_MASK2
 vM2=mask2;
#endif
#ifdef HAS_UV
 vUv=uv;
#endif
#ifdef HAS_TAN
 vT=mat3(modelMatrix)*tang;
#endif
 gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const OUT = /* glsl */`
layout(location=0) out vec4 oCol;layout(location=1) out vec4 oSss;layout(location=2) out vec4 oAlb;
void emit(vec3 c,vec3 W){float z=-(uV*vec4(W,1.)).z;oCol=vec4(min(c,vec3(200.)),z);oSss=vec4(0.);oAlb=vec4(0.);}
void emitSss(vec3 c,vec3 irr,vec3 alb,float scale,vec3 W){float z=-(uV*vec4(W,1.)).z;oCol=vec4(min(c,vec3(200.)),z);oSss=vec4(irr*sqrt(alb),scale);oAlb=vec4(sqrt(alb),1.);}
`;
