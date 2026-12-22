#include <fstream>
#include <sstream>
// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
#define hairSig hairSigmaFromColor
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
HandCup& handCup(){static HandCup h;return h;}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.35f);T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  {const char*ff=getenv("FACE");std::ifstream in(ff?std::string(ff):gData+"/face.txt");std::string l;while(std::getline(in,l)){if(l.empty()||l[0]=='#')continue;std::istringstream q(l);std::string n;float w;if(!(q>>n>>w))continue;if(n.find('@')!=std::string::npos)LR(n,w);else T(n.c_str(),w);}}
  H.rig();
  // placement: she kneels in the shallows, the water line at 80 cm of her standing height; turned to the camera's left
  H.world=xfT({envF("PRX",.46f),0,envF("PRZ",0)})*xfR({0,1,0},envF("YAW",-14)*PI/180)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);H.world=H.world*xfT({0,-ymin-envF("WL",8.0f),0});
  // pose: a small bow over the hands, head tilted, chin kept up so that the eyes stay open to the camera
  {float B=envF("BOW",2);H.rot("spine04",{1,0,0},B*.6f);H.rot("spine03",{1,0,0},B);H.rot("spine02",{1,0,0},B);H.rot("spine01",{1,0,0},B);}H.rot("neck01",{1,0,0},3);H.rot("neck02",{1,0,0},2);H.rot("neck03",{0,1,0},envF("NY",2));H.rot("head",{1,0,0},envF("HX",4));H.rot("head",{0,1,0},envF("HY",2));H.rot("head",{0,0,1},envF("HZ2",-5));
  H.rot("clavicle.R",{0,1,0},8);H.rot("clavicle.L",{0,1,0},-8);H.rot("clavicle.R",{0,0,1},4);H.rot("clavicle.L",{0,0,1},-4);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};(void)wd;
  // both hands meet palm-up in front of the breastbone and form a bowl
  {vec3 mid=(H.jpos("upperarm01.L")+H.jpos("upperarm01.R"))*.5f;vec3 C=mid+vec3(0,envF("CY",-.62f),envF("CZ",3.95f));
   for(int sg=-1;sg<=1;sg+=2){std::string s=sg>0?".L":".R";vec3 fd=normalize(vec3(-sg*envF("FX",.10f),envF("FY",-.06f),.90f)),pn=vec3(-sg*envF("PNX",.42f),.84f,envF("PNZ",-.10f));pn=normalize(pn-fd*dot(pn,fd));
     vec3 wr=C+vec3(sg*envF("WX",.45f),envF("WY",-.10f),envF("WZ",-1.02f));armIK(H,s,wr,normalize(vec3(sg*.55f,-1,-.35f)),fd,pn);
     float q=-sg;float c2=envF("K2",0),c3=envF("K3",2);curl(H,s,2,envF("I1",0),c2-1,c3,q*envF("IS",5));curl(H,s,3,envF("M1",0),c2,c3,q*1.5f);curl(H,s,4,envF("R1",2),c2+2,c3+1,-q*2.5f);curl(H,s,5,envF("P1",5),c2+5,c3+3,-q*envF("PS",8));curl(H,s,1,envF("T1",-22),4,8,q*envF("TS",16));}
   auto&hc=handCup();hc.c=H.world.pt(C);hc.fw=normalize(H.world.vec({0,0,1}));hc.rt=normalize(H.world.vec({1,0,0}));hc.r=.055f;}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  vec3 look=getenv("LOOK")?H.toWorld({envF("LOOKX",0),H.P[14786].y+envF("LOOKY",0),12},"head"):handCup().c+vec3(envF("LKX",0),envF("LKY",.155f),envF("LKZ",0));vec3 em=(p->eyeC[0]+p->eyeC[1])*.5f;look=em+(look-em)*2.4f;for(int e=0;e<2;e++){p->eyeAxis[e]=normalize(look-p->eyeC[e]);}
  {Xf hd=H.world*H.B[H.b("head")].G;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));vec3 g=p->eyeAxis[0];printf("gaze in head frame: pitch %.1f yaw %.1f\n",std::asin(dot(g,u))*57.3f,std::atan2(dot(g,r),dot(g,f))*57.3f);}
  return *p;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;std::vector<vec3> L;};
float scalpMask(vec3 Q);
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
    vec3 lab(.815f+.016f*mot+.012f*fine,.060f+.008f*mot,49.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.46f,noseT.y+.02f,eL.z+.02f},{.24f,.19f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.55f+nose*.34f+chin*.26f+ear*.55f+lid*.10f,0,1);
    lab.x-=.055f*red;lab.y+=.052f*red;lab.z-=22*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.026f*sh;lab.y+=.006f*sh;lab.z-=14*sh;
    vec3 lc=sd->L[f[0]]*h.bary.x+sd->L[f[1]]*h.bary.y+sd->L[f[2]]*h.bary.z;float liner=0;if(lc.x<.2f){float d=lc.x,t=lc.y;float w=mix(.0045f,.0125f,smooth(.10f,.95f,t));liner=(1-smooth(w*.45f,w,d))*smooth(-.012f,-.004f,d)*smooth(.04f,.22f,t)*smooth(1.16f,1.02f,t);
       float cr=mix(.0105f,.0330f,smooth(-.02f,.34f,t))-.0050f*smooth(.72f,1.12f,t);float g=std::exp(-sqr((d-cr)/.0065f))*smooth(-.05f,.15f,t)*smooth(1.35f,1.02f,t);lab.x-=.085f*g;lab.y+=.022f*g;lab.z-=6*g;}
    {float bt=(ax-(std::fabs(eL.x)-.175f))/.445f;if(bt>-.1f&&bt<1.1f&&Q.z>.5f){float t=sat(bt);float yc=eL.y+.204f+.036f*std::sin(sat(t*1.12f)*PI*.62f)-.058f*smooth(.60f,1.06f,t);float th=mix(.036f,.011f,smooth(.35f,1.f,t));float g=std::exp(-sqr((Q.y-yc)/th))*smooth(-.06f,.22f,bt)*smooth(1.02f,.80f,bt)*(.75f+.25f*fine);lab.x-=.155f*g;lab.y+=.012f*g;lab.z+=6*g;}} // brow powder under the hairs
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone;lab.x-=.080f*fr;lab.y+=.024f*fr;lab.z+=7*fr;}
     vec3 bm(-.47f,lipC.y+.13f,0);float d=length(vec2(Q.x-bm.x,Q.y-bm.y));if(Q.z>.5f){float b=1-smooth(.0075f,.0125f,d);lab.x-=.30f*b;lab.y+=.01f*b;} // beauty mark
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.05f*al;lab.y+=.03f*al;lab.z-=10*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);col=mix(col,oklch(.30f,.045f,40),.82f*liner);
    vec3 lipc=oklch(.585f+.03f*fine,.135f,15.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.42f,.12f,16),.45f*seam);};col=mix(col,lipc,lips*.88f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.50f,.075f,55),.75f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.62f+.38f*tz+.25f*sat(cheek);s.coatRough=.235f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000062f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
// distance (dm, rest space) from the upper lid margin and position along it (0 inner corner .. 1 outer corner)
struct LidLine{std::vector<vec3> up,lo;};static const LidLine& lidLine(int e){static LidLine L[2];static bool ok=false;if(!ok){ok=true;const Human&H=princess().H;for(int k=0;k<2;k++){int off=k?125:0;std::vector<vec3> a,b;for(int i:LID_UP)a.push_back(H.P[i+off]);for(int i:LID_LO)b.push_back(H.P[i+off]);for(int i=0;i<=120;i++){L[k].up.push_back(catmull(a,i/120.f));L[k].lo.push_back(catmull(b,i/120.f));}}}return L[e];}
static vec3 lidCoord(vec3 Q){int e=Q.x>0?0:1;const LidLine&L=lidLine(e);if(std::fabs(std::fabs(Q.x)-std::fabs(L.up[60].x))>.36f||std::fabs(Q.y-L.up[60].y)>.40f||Q.z<L.up[120].z-.16f)return {9,0,9};
  auto near=[&](const std::vector<vec3>&c,float&t)->float{float b=1e9f;int bi=0;for(int i=0;i<=120;i++){float d=sqr(Q.x-c[i].x)+sqr(Q.y-c[i].y);if(d<b){b=d;bi=i;}}t=bi/120.f;return std::sqrt(b);};float t,t2;float d=near(L.up,t),d2=near(L.lo,t2);
  // the fold runs on past the outer corner as a straight continuation of the margin
  vec3 o=L.up[120],od=normalize(vec3(L.up[120].x-L.up[104].x,(L.up[120].y-L.up[104].y)*.55f,0));float ex=dot(vec3(Q.x-o.x,Q.y-o.y,0),od);if(ex>0){t=1+ex/.27f;float s=(Q.y-o.y)-od.y*ex;d=s;}else{bool above=Q.y>=mix(L.up[(int)(t*120)].y,L.up[(int)(t*120)].y,0.f);if(!above)d=-d;}
  if(Q.y<L.lo[(int)(t2*120)].y)d2=-d2;return {d,t,d2};}
static float lidRelief(vec3 lc){float d=lc.x,t=lc.y;if(d>.2f||d<-.03f)return 0;
  float c=mix(.0105f,.0330f,smooth(-.02f,.34f,t))-.0050f*smooth(.72f,1.12f,t);c+=envF("CRH",0);float m=smooth(-.05f,.12f,t)*smooth(1.42f,1.06f,t);float x=d-c;
  float groove=-.0074f*std::exp(-sqr(x/(x<0?.0074f:.0034f)));            // rolls in gently from the lash side, dives under a sharp fold
  float fold=.0056f*std::exp(-sqr((x-.0135f)/.0115f))+.0024f*std::exp(-sqr((x-.034f)/.026f)); // soft fullness that hangs over the crease
  float tarsal=.0016f*std::exp(-sqr((d-c*.45f)/(c*.42f)));
  return m*(groove+fold+tarsal);}
float topLine(vec3 q); // neckline (dress.cpp): skin under the gown is never generated
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  std::vector<char> armB(H.B.size(),0);for(size_t i=0;i<H.B.size();i++){int k=i;while(k>=0){if(H.B[k].name.rfind("upperarm01",0)==0){armB[i]=1;break;}k=H.B[k].parent;}}
  auto armW=[&](uint32_t v){float a=0,w=0;for(auto&e:H.wt[v]){w+=e.second;if(armB[e.first])a+=e.second;}return w>0?a/w:0.f;};
  for(auto&f:H.F)if(f.grp==body){float a=0;vec3 c(0);for(auto v:f.v){c+=H.P[v]/float(f.v.size());a+=armW(v)/f.v.size();}if(a<.45f&&c.y<topLine(c)-.30f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  // the eye regions get two more levels; the patch carries a collar so that its interior equals the global subdivision
  auto inEye=[&](const PolyMesh&q,const std::vector<uint32_t>&f,float m){vec3 c(0);for(auto v:f)c+=vec3(q.V[0][v],q.V[1][v],q.V[2][v])*.25f;if(c.y<5.8f||c.z<.5f)return false;const LidLine&L=lidLine(c.x>0?0:1);return std::fabs(std::fabs(c.x)-std::fabs(L.up[64].x))<.27f+m&&c.y>L.up[60].y-.17f-m&&c.y<L.up[60].y+.15f+m;};
  PolyMesh ep;FVar efv;std::vector<char> inner(pm.F.size(),0),core;{std::vector<int> re(pm.P.size(),-1);ep.V.assign(3,{});for(size_t f=0;f<pm.F.size();f++){inner[f]=inEye(pm,pm.F[f],0);if(!inEye(pm,pm.F[f],gDetail<.8f?.16f:.09f))continue;std::vector<uint32_t> q;for(auto v:pm.F[f]){if(re[v]<0){re[v]=ep.P.size();ep.P.push_back(pm.P[v]);for(int c=0;c<3;c++)ep.V[c].push_back(pm.V[c][v]);}q.push_back(re[v]);}ep.F.push_back(q);efv.uv.push_back(fv.uv[f]);core.push_back(inner[f]);}
    int el=gDetail<.8f?1:2;for(int l=0;l<el;l++)ep=catmullClarkFV(ep,efv);int mul=1<<(2*el);std::vector<char> c2(ep.F.size());for(size_t f=0;f<c2.size();f++)c2[f]=core[f/mul];core.swap(c2);}
  std::vector<vec3> LC;auto relief=[&](PolyMesh&q,bool keep){Mesh tm=triangulate(q);std::vector<float> dz(q.P.size(),0);if(keep)LC.assign(q.P.size(),vec3(9,0,9));pfor(q.P.size(),[&](size_t i){vec3 Q(q.V[0][i],q.V[1][i],q.V[2][i]);if(Q.y>5.8f&&Q.z>.5f){vec3 lc=lidCoord(Q);if(keep)LC[i]=lc;dz[i]=lidRelief(lc)*envF("LID",1);}});for(size_t i=0;i<q.P.size();i++)if(dz[i]!=0)q.P[i]+=tm.N[i]*(dz[i]*.1f);return triangulate(q).N;};
  std::vector<vec3> N0=relief(pm,false),N1=relief(ep,true);
  auto sd=std::make_shared<SkinData>();Mesh m;
  auto emit=[&](PolyMesh&q,FVar&uv,std::vector<vec3>&N,const std::vector<char>&use,bool want,bool lc){std::vector<vec4> M(q.P.size());for(size_t f=0;f<q.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=uv.uv[f][k];vec4&m=M[q.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
    std::vector<int> re(q.P.size(),-1);for(size_t f=0;f<q.F.size();f++){if((bool)use[f]!=want)continue;std::array<uint32_t,4> o;for(int k=0;k<4;k++){uint32_t v=q.F[f][k];int&r=re[v];if(r<0){r=m.P.size();m.P.push_back(q.P[v]);m.N.push_back(N[v]);sd->Q.push_back(vec3(q.V[0][v],q.V[1][v],q.V[2][v]));sd->M.push_back(M[v]);sd->L.push_back(lc?LC[v]:vec3(9,0,9));}o[k]=r;}m.quad(o[0],o[1],o[2],o[3]);}};
  emit(pm,fv,N0,inner,false,false);emit(ep,efv,N1,core,true,true);sd->F=m.F;printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0060f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.35f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      vec3 inner=oklch(.72f,.095f,100),mid=oklch(.70f+.17f*fib+.12f*fib2,.092f,212),outer=oklch(.34f,.080f,250);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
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
static void buildLashes(World&w){if(envF("NOLASH",0)>0)return;Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> up,lo;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})up.push_back(H.W[i+off]);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    // upper lashes: ~55 clumps of 2-4 hairs sharing a tip; short at the inner corner, longest over the outer third
    auto lash=[&](vec3 p,vec3 d,float len,float curl,float rad,float seed){std::vector<vec3> s;vec3 q=p;for(int i=0;i<10;i++){s.push_back(q);q+=d*(len/9);d=normalize(d+upv*(curl*(.55f+.16f*i)));}c.strand(s,[&](float x){return rad*(x<.5f?1.f:std::pow(std::max(0.f,1-(x-.5f)*2*.97f),.75f));},seed);return s.back();};
    int NC=76;for(int k=0;k<NC;k++){float t=sat((k+.5f+r.f(-.32f,.32f))/NC);if(t<.035f)continue;float env=mix(.0040f,.0096f,smooth(.0f,.62f,t))*(1-.20f*smooth(.88f,1.f,t));float L=env*1.10f*r.f(.82f,1.10f);float lat=mix(-.30f,.80f,std::pow(t,1.15f))+r.n()*.06f;vec3 d0=normalize(fwd*.92f+upv*(-.02f+r.n()*.05f)+out*lat);int n=2+r.i(3);
      for(int h=0;h<n;h++){float tt=sat(t+(h-(n-1)*.5f)*.0052f+r.f(-.002f,.002f));vec3 p=catmull(up,tt);p+=normalize(C-p)*.0002f+upv*r.f(-.0004f,.0003f)+fwd*r.f(-.0002f,.0005f);vec3 d=normalize(d0-out*((h-(n-1)*.5f)*.055f)+vec3(r.n(),r.n(),r.n())*.022f);lash(p,d,L*(h==0?1.f:r.f(.62f,.98f)),.098f*r.f(.9f,1.12f),.000098f,r.f());}}
    // lower lashes: sparse, fine, in pairs
    for(int k=0;k<34;k++){float t=mix(.14f,.97f,sat((k+.5f+r.f(-.4f,.4f))/34.f));float len=mix(.0020f,.0042f,smooth(.1f,.8f,t))*r.f(.75f,1.15f);vec3 d0=normalize(fwd*.85f-upv*.42f+out*mix(-.25f,.70f,t)+vec3(r.n(),r.n(),r.n())*.07f);int n=1+r.i(3);for(int h=0;h<n;h++){vec3 p=catmull(lo,sat(t+(h-.5f)*.006f));lash(p,normalize(d0+out*(h*.05f)+vec3(r.n(),r.n(),r.n())*.03f),len*r.f(.7f,1.f),-.030f,.000040f,r.f());}}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0036f)+upv*(k.x*.0040f)+fwd*(k.z*.0019f);float n=noise(k*2.3f)*.00022f;q+=normalize(q)*n;q+=ci+out*.0024f-fwd*.0034f+upv*.0012f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.77f+.03f*noise(h.po*900.f),.055f,26);s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1500;k++){float t=std::pow(r.f(),.90f)*.94f;float w=r.f(-1,1);float th=mix(.040f,.010f,smooth(.35f,1.f,t))*smooth(-.12f,.12f,t+.02f);if(r.f()<.55f*smooth(.72f,1.f,t)||r.f()<.75f*smooth(.16f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.175f,.27f,t)),eL.y+.204f+.036f*std::sin(sat(t*1.12f)*PI*.62f)-.058f*smooth(.60f,1.06f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(.95f,.10f,smooth(0,.28f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000036f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,55);s.hairSigma=hairSig(oklch(.27f,.036f,62));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.035f,.010f,45));s.hairBm=.38f;s.hairBn=.35f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,const std::string&parts){auto has=[&](const char*p){return parts=="all"||parts.find("prin")!=std::string::npos||parts.find(p)!=std::string::npos;};
  if(has("skin")){buildSkin(w);buildEyes(w);buildLashes(w);}if(has("dress"))buildDress(w);if(has("orn"))buildOrnaments(w);if(has("hair"))buildHair(w);
  {Human&H=princess().H;for(const char*n:{"head","neck01","spine03","upperarm01.R","wrist.R","finger3-1.R","finger5-1.R","finger1-1.R"}){vec3 t=H.world.pt(H.jpos(n));printf("%-12s %.3f %.3f %.3f\n",n,t.x,t.y,t.z);}printf("cup %.3f %.3f %.3f eye %.3f %.3f %.3f\n",handCup().c.x,handCup().c.y,handCup().c.z,princess().eyeC[0].x,princess().eyeC[0].y,princess().eyeC[0].z);}
}
void debugCatch(vec3 cam,vec3 L){Princess&P=princess();for(int e=0;e<2;e++){vec3 g=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),g)),y=cross(g,x),C=P.eyeC[e];float R=P.eyeR,ri=.5f*R,rc=ri*1.05f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);float zc=std::sqrt(R*R-rc*rc)-.00012f;float best=1e9f;vec3 bl;for(int i=0;i<200;i++)for(int j=0;j<200;j++){float u=(i-100)/100.f*rc,v=(j-100)/100.f*rc;if(u*u+v*v>rc*rc)continue;float z=zc+std::sqrt(Rc*Rc-u*u-v*v)-(Rc-bul);vec3 p=C+x*u+y*v+g*z;vec3 n=normalize(x*u+y*v+g*std::sqrt(Rc*Rc-u*u-v*v));vec3 d=normalize(p-cam);vec3 r=reflect(d,n);float a=std::acos(clampf(dot(r,normalize(L-p)),-1,1))*180/PI;if(a<best){best=a;bl=vec3(u,v,z)/ri;}}
  printf("eye%d C %.3f %.3f %.3f gaze %.2f %.2f %.2f  catch err %.1f deg at iris (%.2f,%.2f)\n",e,C.x,C.y,C.z,g.x,g.y,g.z,best,bl.x,bl.y);}}
