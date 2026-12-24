// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
#define hairSig hairSigmaFromColor
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
vec3 gCrystalAbovePalm(-.520f,1.775f,.360f); // the newborn pearl she is greeting (character space); moved onto the real palm once the arm is posed
static const vec3 PALM(-.500f,1.668f,.350f);
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.35f);T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  #include "face_shape.inc"
  H.rig();
  H.world=xfT({.02f,0,-.02f})*xfR({0,1,0},-34*PI/180)*xfR({0,0,1},-1.5f*PI/180)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);H.world=H.world*xfT({0,-ymin+.62f,0});
  // pose: turning on the ball of the foot, spine in a soft S-curve, chin lifted toward the falling crystal
  H.rot("spine04",{0,0,1},2.0f);H.rot("spine03",{0,1,0},-7);H.rot("spine03",{0,0,1},3.5f);H.rot("spine02",{1,0,0},-3.5f);H.rot("spine02",{0,0,1},2.5f);H.rot("spine01",{1,0,0},-3.0f);H.rot("spine01",{0,1,0},-4);H.rot("neck01",{1,0,0},3);H.rot("neck01",{0,0,1},-2);H.rot("neck02",{0,1,0},-3);H.rot("neck03",{0,1,0},-2);H.rot("head",{0,1,0},2.f);H.rot("head",{0,0,1},-6.0f);H.rot("head",{1,0,0},-6.0f);
  H.rot("clavicle.R",{0,0,1},-9);H.rot("clavicle.R",{0,1,0},10);H.rot("clavicle.L",{0,0,1},-1);H.rot("clavicle.L",{0,1,0},6);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  // right hand: open palm under the crystal, fingers softly fanned
  {vec3 pn=normalize(vec3(.10f,.94f,.30f));vec3 fd=normalize(vec3(-.80f,.22f,.42f));fd=normalize(fd-pn*dot(fd,pn));vec3 wr=PALM-fd*.085f-pn*.012f;armIK(H,".R",wi.pt(wr),wd({-.10f,-.95f,-.10f}),wd(fd),wd(pn));curl(H,".R",2,4,10,8,4);curl(H,".R",3,12,16,10,1);curl(H,".R",4,14,18,12,-3);curl(H,".R",5,8,14,10,-8);curl(H,".R",1,6,8,12);}
  // left hand: extended low and away, a ballet hand leading the turn
  {vec3 S=H.world.pt(H.jpos("upperarm01.L"));vec3 wr=S+vec3(.415f,-.205f,.110f);armIK(H,".L",wi.pt(wr),wd({.20f,.10f,-.95f}),wd({.90f,.10f,.42f}),wd({-.02f,-.93f,.36f}));curl(H,".L",2,-2,8,6,3);curl(H,".L",3,10,14,10,0);curl(H,".L",4,12,18,12,-2);curl(H,".L",5,2,10,8,-7);curl(H,".L",1,14,8,8,0);}
  H.skin();
  {auto J=[&](const char*n){return H.world.pt(H.jpos(n));};vec3 w=J("wrist.R"),k=(J("finger2-1.R")+J("finger3-1.R")+J("finger4-1.R")+J("finger5-1.R"))*.25f;vec3 palm=mix(w,k,.72f);printf("palm %.3f %.3f %.3f\n",palm.x,palm.y,palm.z);gCrystalAbovePalm=palm+vec3(-.012f,.098f,.012f);}
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  vec3 look=gCrystalAbovePalm+vec3(.0f,-.012f,.0f);for(int e=0;e<2;e++){p->eyeAxis[e]=normalize(look-p->eyeC[e]);}
  return *p;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
float scalpMask(vec3 Q);
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
// height of the lash line (rest space, dm) under/over a point near the eye; returns t = 0 inner canthus .. 1 outer canthus
struct LidQ{float t=-9,y=0;bool ok=false;};
static LidQ lidLine(const Human&H,vec3 Q,bool upper){LidQ r;const int off=Q.x>0?0:125;const int*L=upper?LID_UP:LID_LO;const int n=upper?12:9;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float ax=std::fabs(Q.x),x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.42f||ax<x0-.10f||ax>x1+.16f||Q.z<b.z-.12f)return r;
  auto X=[&](int i){return std::fabs(H.P[L[i]+off].x);};auto Y=[&](int i){return H.P[L[i]+off].y;};float y=ax<X(0)?Y(0):Y(n-1);for(int i=0;i+1<n;i++){float u=X(i),v=X(i+1);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(Y(i),Y(i+1),sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}}
  if(ax>x1)y=b.y-.30f*(ax-x1);r.t=(ax-x0)/(x1-x0);r.y=y;r.ok=true;return r;}
// the double eyelid: skin above the crease rolls over the tarsal platform. x = push along the normal, y = sag along -Y (dm)
static vec2 lidFold(const Human&H,vec3 Q){LidQ l=lidLine(H,Q,true);if(!l.ok)return {0,0};float t=l.t;float yc=l.y+.013f+.036f*std::pow(std::max(0.f,std::sin(PI*sat(t*.80f+.12f))),.8f);float d=Q.y-yc;float m=smooth(-.06f,.14f,t)*smooth(1.24f,1.0f,t);if(d<-.06f||d>.22f)return {0,0};
  float roll=smooth(-.0045f,.0045f,d)*std::exp(-std::max(0.f,d)/.050f),plat=(1-smooth(-.0045f,.0045f,d))*std::exp(-sqr((d+.010f)/.020f));return {m*(.0105f*roll-.0085f*plat),m*.0110f*smooth(-.004f,.006f,d)*std::exp(-std::max(0.f,d)/.045f)};}
static float browY(float ey,float t){return ey+.224f+.056f*std::sin(sat(t*1.12f)*PI*.60f)-.066f*smooth(.60f,1.05f,t);} // rest space, t 0 head .. 1 tail
static void buildSkinMat(World&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.22f,.74f,lips+.10f*noise(mm*1.5f));
    // --- albedo painting (all OKLCH)
    float liner=0,lidv=0;float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.838f+.014f*mot+.010f*fine,.047f+.007f*mot,47.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.60f,noseT.y+.085f,eL.z-.06f},{.25f,.185f,.36f});
    {float ala=0;for(int sg=-1;sg<=1;sg+=2)ala+=G({sg*.20f,noseT.y-.02f,eL.z+.22f},{.13f,.20f,.30f});cheek*=1-.75f*sat(ala);} // keep the blush off the wings of the nose
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.50f+nose*.20f+chin*.20f+ear*.45f+lid*.06f,0,1);
    lab.x-=.050f*red;lab.y+=.046f*red;lab.z-=24*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye make-up: a veil of rose-mauve on the platform, shade in the crease, a fine line that thickens toward the outer corner
    if(Q.z>.5f&&std::fabs(Q.y-eL.y)<.45f){LidQ l=lidLine(princess().H,Q,true);if(l.ok){float d=Q.y-l.y,t=l.t,m=smooth(-.05f,.12f,t)*smooth(1.28f,.98f,t);float yc=.013f+.036f*std::pow(std::max(0.f,std::sin(PI*sat(t*.80f+.12f))),.8f);
        float veil=m*smooth(-.012f,.004f,d)*(1-smooth(yc+.01f,yc+.085f,d));lidv=std::max(lidv,veil);lab.x-=.040f*veil;lab.y-=.016f*veil;lab.z+=3*veil;float cr=m*std::exp(-sqr((d-yc)/.0075f));lidv=std::max(lidv,cr);lab.x-=.115f*cr;lab.y-=.012f*cr;lab.z+=6*cr;
        float th=mix(.0065f,.0160f,smooth(.05f,.90f,t))*smooth(1.09f,.98f,t);float ln=smooth(-.02f,.10f,t)*smooth(1.08f,1.01f,t)*(1-smooth(th*.7f,th*1.3f,d))*smooth(-.034f,-.022f,d);liner=ln*.80f;}
      LidQ k=lidLine(princess().H,Q,false);if(k.ok&&k.t>0&&k.t<1.05f){float d=Q.y-k.y;float sh=std::exp(-sqr((d+.006f)/.010f))*smooth(.35f,.95f,k.t);lab.x-=.10f*sh;lab.y+=.012f*sh;lab.z-=10*sh;float bag=std::exp(-sqr((d+.070f)/.020f))*smooth(.0f,.3f,k.t)*smooth(1.f,.7f,k.t);lab.x-=.020f*bag;lab.z-=8*bag;}}
    if(Q.z>.5f){float t=(ax-std::fabs(eL.x)+.175f)/.445f;if(t>-.1f&&t<1.1f){float th=mix(.040f,.010f,smooth(.42f,1.f,t));float d=(Q.y-browY(eL.y,sat(t)))/th;float pw=std::exp(-d*d*1.1f)*smooth(-.04f,.34f,t)*smooth(1.04f,.86f,t);lab.x-=.150f*pw;lab.y-=.012f*pw;lab.z+=18*pw;}}
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.6f,.34f,.28f,.62f,1),.7f*fk(2.6f,.36f,.18f,.36f,2))*zone;lab.x-=.040f*fr;lab.y+=.014f*fr;lab.z+=5*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.014f*al;lab.y+=.005f*al;lab.z-=2*al;}} // alar crease: only a hint, the light already draws it
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.605f+.03f*fine+.03f*noise(mm*.35f),.108f,16.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.42f,.12f,16),.45f*seam);};col=mix(col,lipc,lips*.86f);col=mix(col,oklch(.30f,.035f,38),liner);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.50f,.075f,55),.75f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.12f,.46f,.27f),vec3(.95f,.34f,.25f),lips)*(.001f*(1-.45f*lidv));
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.62f+.38f*tz+.25f*sat(cheek);s.coatRough=.235f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000062f*sat(.30f+tz+.8f*cheek);static const float calm0=E("SKB",.35f);float calm=mix(calm0,1.f,lips);/* the fine cells and folds glitter like wrinkled film where a highlight sits on them, so the bare skin keeps a third of them */float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=calm*(.000034f*(v2.f2-v2.f1)+.000060f*fbm(q*.8f,3));if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<vec2> dz(pm.P.size());vec3 dn=normalize((H.world*H.B[H.b("head")].G).vec({0,-1,0}));pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidFold(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i].x!=0||dz[i].y!=0)pm.P[i]+=tm.N[i]*(dz[i].x*.1f)+dn*(dz[i].y*.1f);}
  auto sd=std::make_shared<SkinData>();sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->Q.swap(Q);sd->M.swap(M);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0060f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.38f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      vec3 inner=oklch(.52f,.050f,95),mid=oklch(.50f+.17f*fib+.12f*fib2,.046f,236),outer=oklch(.235f,.050f,262);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c*mix(1.f,.50f,smooth(-.05f,.95f,p.y/ri));s.rough=.6f;s.spec=.3f;return;} // the lid and lashes shade the upper iris
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.865f,.010f,75),oklch(.76f,.038f,32),smooth(.62f,1.25f,ang)*.75f);c=c*mix(1.f,.62f,smooth(.10f,.62f,p.y/R));c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.glint=getenv("GL")?atof(getenv("GL")):6.f;co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
  // eyeball: sclera sphere, sunk iris bowl. local +z = gaze
  auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
  std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;float r=ri*(1-t);float z=zl-.0016f*smooth(0,.12f,t)-.0009f*smooth(.1f,.66f,t);p1.push_back({std::max(1e-6f,r),z});t1.push_back(1);}Mesh ball=prof(p1,t1);
  // cornea cap: sphere bulge meeting the limbus, plus back closing disc just inside
  std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.05f,zc=std::sqrt(R*R-rc*rc)-.00012f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=40;i++){float r=rc*(1-i/40.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
  // tear meniscus is approximated by the coat; caruncle by a small pink bead at the inner corner
  int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});
  for(int e=0;e<2;e++){vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);S.inst(ob,xfBasis(x,y,z,P.eyeC[e]));}
}
static void buildLashes(World&w){Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> up,lo;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})up.push_back(H.W[i+off]);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    // upper: ~150 lashes in two rows, gathered three or four to a point as mascara does; 4 mm at the nose, up to 12 mm at the outer third
    const int NC=44;for(int c0=0;c0<NC;c0++){float tc=sat((c0+r.f(-.3f,.3f)+.5f)/NC);if(tc<.05f&&r.f()<.5f)continue;int nl=3+(r.f()<.5f);float L=mix(.0038f,.0116f,smooth(.02f,.72f,tc))*(1-.12f*smooth(.90f,1.f,tc))*r.f(.80f,1.12f);float fan=mix(-.55f,1.45f,std::pow(tc,1.05f))+r.f(-.07f,.07f),lift=r.f(-.04f,.06f),curl=r.f(.22f,.30f);
      vec3 pc=catmull(up,tc);vec3 dc=normalize(fwd*.95f+out*fan*.55f+upv*(-.02f+lift));auto path=[&](vec3 p,vec3 d,float len,float cu){std::vector<vec3> s;vec3 q=p;for(int i=0;i<12;i++){s.push_back(q);q+=d*(len/11);d=normalize(d+upv*(cu*(.35f+.09f*i))+out*fan*.045f);}return s;};auto lead=path(pc,dc,L,curl);
      for(int k=0;k<nl;k++){float t=sat(tc+(k-(nl-1)*.5f)*.0062f+r.f(-.002f,.002f));vec3 p=catmull(up,t)+normalize(C-pc)*.0001f+upv*(k%2?.00045f:.0001f)+upv*r.f(-.0001f,.0002f);float ln=r.f(.72f,1.04f);vec3 dd=normalize(dc+vec3(r.n(),r.n(),r.n())*.045f);auto own=path(p,dd,L*ln,curl*r.f(.85f,1.15f));for(int i=0;i<12;i++){float u=i/11.f;own[i]=mix(own[i],catmull(lead,u*ln),.72f*smooth(.10f,.95f,u));}c.strand(own,[&](float x){return .000072f*(1-std::pow(x,1.6f)*.90f);},r.f());}}
    // lower: ~75, finer, sparse, splaying down and out
    for(int c0=0;c0<30;c0++){float tc=mix(.10f,1.f,sat((c0+r.f(.1f,.9f))/30.f));int nl=2+(r.f()<.45f);float L=mix(.0028f,.0056f,smooth(0.f,.8f,tc))*r.f(.75f,1.1f);vec3 dc=normalize(fwd*.80f-upv*.42f+out*mix(-.35f,.75f,tc)+vec3(r.n(),r.n(),r.n())*.06f);for(int k=0;k<nl;k++){float t=sat(tc+(k-(nl-1)*.5f)*.012f);vec3 p=catmull(lo,t);vec3 d=normalize(dc+vec3(r.n(),r.n(),r.n())*.05f),q=p,tip=catmull(lo,tc)+dc*L;std::vector<vec3> s;for(int i=0;i<8;i++){float u=i/7.f;s.push_back(mix(q,tip,.5f*u*u));q+=d*(L/7);d=normalize(d+upv*.05f);}c.strand(s,[&](float x){return .000040f*(1-x*.92f);},r.f());}}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0040f)+upv*(k.x*(.0030f-.0008f*k.y))+fwd*(k.z*.0010f-.0010f*std::max(0.f,k.y));float n=noise(k*2.3f+vec3(.4f))*.00034f+noise(k*5.1f+vec3(.7f))*.00012f;q+=normalize(q)*n;q+=ci+out*.0021f-fwd*.0033f+upv*.0002f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.725f+.05f*noise(h.po*900.f),.048f,28);s.rough=.45f;s.coat=.7f;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<980;k++){float t=r.f()*.97f;float w=r.f(-1,1);float th=mix(.040f,.010f,smooth(.42f,1.f,t))*smooth(-.16f,.10f,t+.02f);if(r.f()<.45f*smooth(.72f,1.f,t)||r.f()<.70f*smooth(.17f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.175f,.27f,t)),browY(eL.y,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.1f,.12f,smooth(0,.35f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0046f,.0068f,smooth(0,.3f,t))*(1-.50f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000036f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,60);s.hairSigma=hairSig(oklch(.25f,.018f,75));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,int){buildSkin(w);buildEyes(w);buildLashes(w);bool bald=getenv("NOHAIR"),bare=getenv("FACEONLY");if(!bare)buildDress(w);if(!bald){if(!bare)buildOrnaments(w);buildHair(w);}
}
