// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
#include <fstream>
#include <cstring>
#define hairSig hairSigmaFromColor
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
// leg: two-bone IK with the knee pushed along `pole`, then an absolute foot orientation (all body space)
static void legIK(Human&H,const std::string&s,vec3 ankle,vec3 pole,vec3 fd,vec3 up,float toe){H.solve();auto&U=H.B[H.b("upperleg01"+s)];vec3 S=U.G.pt(U.h),S0=U.h,E0=H.B[H.b("lowerleg01"+s)].h,W0=H.B[H.b("foot"+s)].h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=ankle-S;float L=std::min(length(d),(l1+l2)*.998f);if(length(d)>L)printf("leg%s over-reach %.2f of %.2f dm\n",s.c_str(),length(d),l1+l2);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca)),W=S+d*L;
  vec3 f0(0,0,1);Xf R1=frameMap(E0-S0,f0,E-S,pp),R2=frameMap(W0-E0,f0,W-E,pp);H.rotG("upperleg01"+s,R1);H.rotG("upperleg02"+s,R1);H.rotG("lowerleg01"+s,R2);H.rotG("lowerleg02"+s,R2);
  vec3 tip(0);for(int k=1;k<=3;k++)tip+=H.B[H.b("toe"+std::to_string(k)+"-1"+s)].h/3.f;vec3 fd0=normalize(tip-W0);fd0.y=0;Xf RF=frameMap(normalize(fd0),{0,1,0},fd,up);H.rotG("foot"+s,RF);for(int k=1;k<=5;k++){vec3 ax=normalize(cross(vec3(0,1,0),fd0));H.rot("toe"+std::to_string(k)+"-1"+s,ax,toe);}}
vec3 gPinch,gFootTip; // where the left hand holds the skirt; tip of the big toe in the water (world)
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.35f);T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  {const char*fn=getenv("FACE");std::ifstream in(fn?std::string(fn):gData+"/face_shape.txt");std::string l;if(!in)printf("missing face_shape.txt\n");while(std::getline(in,l)){char n[128];float w;if(l.empty()||l[0]=='#')continue;if(sscanf(l.c_str(),"%127s %f",n,&w)==2){if(strchr(n,'@'))LR(n,w);else T(n,w);}}}
  H.rig();
  const vec3 BASE(.660f,CURB_Y,.080f);const float YAW=-31*PI/180;H.world=xfT(BASE)*xfR({0,1,0},YAW)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);const float DROP=.78f;H.world=H.world*xfT({0,-ymin-DROP,0}); // DROP: soft bend of the standing knee (dm)
  // torso: weight on the left leg, chest turned towards the kingdom, head bowed to look at the rings
  H.rot("spine05",{0,0,1},2.0f);H.rot("spine03",{0,1,0},-5);H.rot("spine02",{1,0,0},3.0f);H.rot("spine01",{1,0,0},2.5f);H.rot("spine02",{0,0,1},-2.5f);H.rot("neck01",{1,0,0},5);H.rot("neck02",{0,1,0},-3);H.rot("neck03",{1,0,0},3);H.rot("head",{0,1,0},-6);H.rot("head",{0,0,1},5.0f);H.rot("head",{1,0,0},7);
  H.rot("clavicle.R",{0,0,1},4);H.rot("clavicle.L",{0,0,1},3);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};vec3 fwd=H.world.vec({0,0,1});fwd=normalize(fwd);
  {vec3 sd=normalize(cross(vec3(0,1,0),fwd));vec3 ft=normalize(fwd*.96f+sd*.28f);float ank=(H.B[H.b("foot.L")].h.y-ymin)*.1f;vec3 a=BASE+sd*.045f-ft*.030f+vec3(0,ank-.001f,0);legIK(H,".L",wi.pt(a),wd(fwd*.9f+sd*.35f),wd(ft),{0,1,0},0);
   vec3 dr=normalize(vec3(STEP.x-BASE.x,0,STEP.z-BASE.z));float pt=58*PI/180;vec3 fd=normalize(dr*std::cos(pt)+vec3(0,-std::sin(pt),0)),up=normalize(dr*std::sin(pt)+vec3(0,std::cos(pt),0));vec3 an=vec3(STEP.x,-.016f,STEP.z)-fd*.185f+up*.030f;legIK(H,".R",wi.pt(an),wd(dr+vec3(0,.2f,0)-sd*.25f),wd(fd),wd(up),-14);}
  // right arm floats out over the water for balance, hand open towards the kingdom
  {vec3 S=H.world.pt(H.jpos("upperarm01.R"));vec3 wr=S+vec3(-.395f,-.185f,.170f);armIK(H,".R",wi.pt(wr),wd({.05f,-.75f,-.65f}),wd({-.90f,.10f,.36f}),wd({-.10f,-.93f,.30f}));curl(H,".R",2,-4,6,4,5);curl(H,".R",3,4,10,6,1);curl(H,".R",4,8,13,8,-2);curl(H,".R",5,2,10,8,-8);curl(H,".R",1,6,8,6,-8);}
  // left hand lifts the skirt between thumb and fingertips
  {vec3 S=H.world.pt(H.jpos("upperarm01.L"));vec3 wr=S+vec3(.275f,-.395f,.150f);vec3 fd=normalize(vec3(.38f,-.80f,.40f)),pn=normalize(vec3(-.70f,-.45f,-.15f));armIK(H,".L",wi.pt(wr),wd({.65f,.05f,-.85f}),wd(fd),wd(pn));curl(H,".L",2,34,38,18,2);curl(H,".L",3,38,40,20,0);curl(H,".L",4,34,36,20,-1);curl(H,".L",5,24,28,18,-4);curl(H,".L",1,26,16,18,-6);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  H.solve();{auto&t=H.B[H.b("finger1-3.L")];auto&i=H.B[H.b("finger2-3.L")];gPinch=(H.world.pt(t.G.pt(t.t))+H.world.pt(i.G.pt(i.t)))*.5f;auto&b=H.B[H.b("toe1-2.R")];gFootTip=H.world.pt(b.G.pt(b.t));vec3 e=H.world.pt(H.jpos("head"));printf("pinch %.3f %.3f %.3f  toe %.3f %.3f %.3f  head %.3f %.3f %.3f\n",gPinch.x,gPinch.y,gPinch.z,gFootTip.x,gFootTip.y,gFootTip.z,e.x,e.y,e.z);}
  vec3 look=KING+vec3(.10f,.46f,.02f);{ // angle kappa: the pupil sits about 4-5 degrees to the temple side of the line of sight, so looking straight at something never reads as cross-eyed
    static const char*ks=getenv("KAPPA");float ka=(ks?atof(ks):4.5f)*PI/180;Xf hd=H.world*H.B[H.b("head")].G;vec3 X=normalize(hd.vec({1,0,0})),Y=normalize(hd.vec({0,1,0})),Z=normalize(hd.vec({0,0,1}));
    {vec3 g=normalize(look-(p->eyeC[0]+p->eyeC[1])*.5f);printf("gaze in the head: yaw %.1f pitch %.1f deg\n",std::atan2(dot(g,X),dot(g,Z))*180/PI,std::asin(dot(g,Y))*180/PI);}
    for(int e=0;e<2;e++)p->eyeAxis[e]=normalize(normalize(look-p->eyeC[e])+X*((e?-1.f:1.f)*std::tan(ka)));}
  return *p;}
std::string poseKey(bool head){Human&H=princess().H;uint32_t h=2166136261u;for(size_t i=0;i<H.P.size();i+=7){if(!head&&H.P[i].y>5.6f)continue;for(int c=0;c<3;c++){int q=(int)std::lround(H.W[i][c]*2e4f);h=(h^(uint32_t)q)*16777619u;}}char b[16];snprintf(b,16,"_%08x",h);return b;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
float scalpMask(vec3 Q);
static float lidLine(const Human&H,vec3 Q);static float lidWet(const Human&H,vec3 Q);
static float browY(float ey,float t){return ey+.214f+.040f*std::sin(sat(t*1.12f)*PI*.60f)-.120f*sqr(smooth(.50f,1.06f,t));}
static void buildSkinMat(World&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.30f,.62f,lips+.06f*noise(mm*1.7f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.880f+.012f*mot+.010f*fine,.045f+.006f*mot,57.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.46f,noseT.y+.02f,eL.z+.02f},{.24f,.19f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.44f+nose*.20f+chin*.16f+ear*.50f+lid*.14f,0,1);
    lab.x-=.040f*red;lab.y+=.030f*red;lab.z-=30*red;
    if(ax>3.2f&&Q.y<5.5f&&Q.y>-1.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.040f*sh;lab.y+=.012f*sh;lab.z-=16*sh;
    {for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.022f*al;lab.y+=.008f*al;lab.z-=5*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.640f+.03f*fine,.105f,16.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.42f,.12f,16),.40f*seam);};col=mix(col,lipc,lips*.80f);
    if(Q.z>.6f&&std::fabs(Q.y-eL.y)<.3f){float ll=lidLine(princess().H,Q);col=mix(col,oklch(.33f,.045f,30),.80f*ll);col=mix(col,oklch(.70f,.078f,30),.72f*lidWet(princess().H,Q)*(1-ll));}
    if(Q.z>.6f&&Q.y>eL.y+.08f&&Q.y<eL.y+.40f){float t=(ax-std::fabs(eL.x)+.165f)/.427f;if(t>-.1f&&t<1.05f){float th=mix(.036f,.012f,smooth(.28f,1.f,t));float g=std::exp(-1.1f*sqr((Q.y-browY(eL.y,t))/th))*smooth(-.04f,.22f,t)*smooth(1.02f,.80f,t);col=mix(col,oklch(.46f,.060f,45),.40f*g);}} // brow shadow under the hairs
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.36f,.075f,47),.90f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=(.38f+.14f*tz+.12f*sat(cheek))*(1-.60f*sat(eyeRing));s.coatRough=.29f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=(1-smooth(.0002f,.0006f,h.pix))*.72f*smooth(.10f,.55f,std::fabs(dot(h.ns,h.wo)));float pore=.000062f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
static float lidWet(const Human&H,vec3 Q){const int off=Q.x>0?0:125;float ax=std::fabs(Q.x),x0=std::fabs(H.P[LID_LO[0]+off].x),x1=std::fabs(H.P[LID_LO[8]+off].x);if(ax<x0-.02f||ax>x1+.03f)return 0;float best=1e9f;for(int i=0;i<8;i++){vec3 p=H.P[LID_LO[i]+off],q=H.P[LID_LO[i+1]+off],d=q-p;float t=sat(dot(Q-p,d)/dot(d,d));best=std::min(best,length(Q-p-d*t));}return std::exp(-sqr(best/.017f));} // pink rim of the lower lid
static float lidLine(const Human&H,vec3 Q){int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(ax<x0||ax>x1+.03f||Q.z<b.z-.06f)return 0;float best=1e9f;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off],d=q-p;float t=sat(dot(Q-p,d)/dot(d,d));best=std::min(best,length(Q-p-d*t));}float t=(ax-x0)/(x1-x0);return std::exp(-sqr(best/.0155f))*smooth(.05f,.45f,t);} // tight dark line where the lashes root
static float lidRelief(const Human&H,vec3 Q){ // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  float t=(ax-x0)/(x1-x0);float yc=y+.030f+.052f*std::sin(PI*sat(t*.86f+.10f));float d=Q.y-yc;float m=smooth(-.10f,.18f,t)*smooth(1.30f,.98f,t);return m*(-.0075f*std::exp(-sqr(d/.0125f))+.0050f*std::exp(-sqr((d+.027f)/.018f))+.0040f*std::exp(-sqr((d-.034f)/.024f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  for(auto&f:H.F)if(f.grp==body){pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidRelief(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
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
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.34f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      float cry=smooth(.10f,.42f,fbm(vec3(std::cos(a)*5.5f,std::sin(a)*5.5f,t*4.5f+7),3));vec3 inner=oklch(.70f,.052f,88),mid=oklch(.66f+.20f*fib+.12f*fib2-.13f*cry,.036f,262+16*fib),outer=oklch(.36f,.055f,280);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.72f,1.0f,t+.07f*fib)*.92f);c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.02f,pup+.035f,t+.016f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.90f,.010f,75),oklch(.84f,.030f,35),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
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
    const int NG=64;for(int g=0;g<NG;g++){float tg=sat((g+r.f(-.35f,.35f))/NG);if(r.f()<.6f*(1-smooth(.02f,.16f,tg)))continue;int m=2+r.i(3);float gl=mix(.0034f,.0094f,smooth(.02f,.72f,tg))*(1-.25f*smooth(.86f,1,tg))*r.f(.80f,1.10f);vec3 gd=normalize(fwd*.80f+upv*r.f(.06f,.22f)+out*(mix(-.36f,.85f,tg)+r.f(-.10f,.10f)));std::vector<std::vector<vec3>> L;std::vector<vec3> avg(9,vec3(0));
      for(int k=0;k<m;k++){float t=sat(tg+(k-(m-1)*.5f)*.0062f+r.f(-.0025f,.0025f));vec3 p=catmull(up,t);p+=normalize(C-p)*.00018f+upv*r.f(-.0003f,.0004f);float len=gl*r.f(.72f,1.05f);vec3 d=normalize(gd+vec3(r.n(),r.n(),r.n())*.05f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<9;i++){s.push_back(q);avg[i]+=q/float(m);q+=d*(len/8);d=normalize(d+upv*(.165f+.045f*i));}L.push_back(s);}
      float cv=r.f(.25f,.75f);for(auto&s:L){for(int i=0;i<9;i++)s[i]=mix(s[i],avg[i],cv*std::pow(i/8.f,1.4f));float rr=r.f(.000062f,.000082f);c.strand(s,[&](float x){return rr*std::pow(1-x*.97f,.62f);},r.f());}}
    for(int k=0;k<75;k++){float t=(k+r.f(-.5f,.5f))/75.f;t=mix(.08f,1.f,sat(t));vec3 p=catmull(lo,t);float len=mix(.0022f,.0046f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+vec3(r.n(),r.n(),r.n())*.1f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000032f*(1-x*.95f);},r.f());}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0021f)+upv*(k.x*.0029f)+fwd*(k.z*.0018f);float n=noise(k*2.3f)*.00022f;q+=normalize(q)*n;q+=ci+out*.0014f-fwd*.0030f+upv*.0009f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.79f+.03f*noise(h.po*900.f),.042f,30);s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1250;k++){bool fine=k>=700;float t=std::pow(r.f(),.95f)*.91f;float w=clampf(r.n()*.52f,-1,1);float th=mix(.040f,.016f,smooth(.28f,1.f,t))*smooth(-.16f,.14f,t);if(r.f()<.72f*smooth(.50f,1.f,t)||r.f()<.80f*smooth(.20f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.165f,.262f,t)),browY(eL.y,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.25f,.10f,smooth(0,.36f,t))-.62f*w*smooth(.15f,.55f,t)-.25f*smooth(.6f,1,t)+.12f*r.n();vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.07f);d=normalize(d-n*dot(d,n)+n*.16f);float len=mix(.0046f,.0066f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.65f,1.15f)*(fine?.62f:1);float bend=r.f(-.05f,.03f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<7;i++){st.push_back(q);q+=d*(len/6);d=normalize(d-n*.062f+Y*bend);}float rr=fine?.000026f:r.f(.000034f,.000046f);br.strand(st,[&](float x){return rr*(1-x*.92f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.spec=.6f;s.base=oklch(.38f,.045f,48);s.hairSigma=hairSig(oklch(.19f,.036f,46));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.20f,.025f,45);s.spec=.30f;s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,int mode){buildSkin(w);buildEyes(w);buildLashes(w);if(mode==1)return;buildDress(w);buildOrnaments(w);buildHair(w);
}
void debugCatch(vec3 cam,vec3 L){Princess&P=princess();for(int e=0;e<2;e++){vec3 g=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),g)),y=cross(g,x),C=P.eyeC[e];float R=P.eyeR,ri=.5f*R,rc=ri*1.05f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);float zc=std::sqrt(R*R-rc*rc)-.00012f;float best=1e9f;vec3 bl;for(int i=0;i<200;i++)for(int j=0;j<200;j++){float u=(i-100)/100.f*rc,v=(j-100)/100.f*rc;if(u*u+v*v>rc*rc)continue;float z=zc+std::sqrt(Rc*Rc-u*u-v*v)-(Rc-bul);vec3 p=C+x*u+y*v+g*z;vec3 n=normalize(x*u+y*v+g*std::sqrt(Rc*Rc-u*u-v*v));vec3 d=normalize(p-cam);vec3 r=reflect(d,n);float a=std::acos(clampf(dot(r,normalize(L-p)),-1,1))*180/PI;if(a<best){best=a;bl=vec3(u,v,z)/ri;}}
  printf("eye%d C %.3f %.3f %.3f gaze %.2f %.2f %.2f  catch err %.1f deg at iris (%.2f,%.2f)\n",e,C.x,C.y,C.z,g.x,g.y,g.z,best,bl.x,bl.y);}}
