// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "hworld.h"
#include "human.h"
#include "../bsdf.h"
#include "crown.h"
#define hairSig hairSigmaFromColor
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
vec3 gHeadShift; // rest-space offset of this head from the canonical one that hair and crown were laid out on (dm)
static vec3 PALM,PALMF,PALMN;vec3 palmPoint(){return PALM;}void palmFrame(vec3&fd,vec3&pn){fd=PALMF;pn=PALMN;} // where the melting candy lands (world): straight below the tip of the sagging vine
// free-form sculpting on top of the morph recipe (rest space, dm). Every brush is a smooth weighted move, mirrored left / right.
static void sculptFace(Human&H,std::map<std::string,float>&x){auto g=[&](const char*n){auto i=x.find(n);return i==x.end()?0.f:i->second;};
  auto brush=[&](const std::function<vec3(vec3)>&f){pfor(H.P.size(),[&](size_t i){if(H.P[i].y>4.8f)H.P[i]=f(H.P[i]);},512);};
  auto G3=[](vec3 d,vec3 r){d=d/r;return std::exp(-.5f*dot(d,d));};auto flat=[](float d,float a,float b){return 1-smooth(a,b,d);};
  vec3 eL=H.jc("joint-l-eye");vec3 lip(0);float mx=0;{int n=0;for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f&&H.P[f.v[k]].z>1.f){lip+=H.P[f.v[k]];mx=std::max(mx,H.P[f.v[k]].x);n++;}lip=lip/float(std::max(1,n));lip.x=0;}
  if(float k=g("eye-scale"))brush([&](vec3 p){for(int s=-1;s<=1;s+=2){vec3 c(s*std::fabs(eL.x),eL.y,eL.z);vec3 d=p-c;float r=length(d*vec3(1,1.15f,.9f));p+=d*(k*flat(r,.155f,.40f));}return p;}); // whole eye (ball, lids) grows, falling off into brow and cheek
  if(float k=g("eye-out"))brush([&](vec3 p){for(int s=-1;s<=1;s+=2){vec3 c(s*std::fabs(eL.x),eL.y,eL.z);p.x+=s*k*flat(length(p-c),.16f,.42f);}return p;});
  if(float k=g("mouth-wide"))brush([&](vec3 p){float w=G3(p-lip,{.42f,.16f,.30f});p.x*=1+k*w;p.z-=k*w*.55f*sqr(p.x/std::max(.1f,mx))*.12f;return p;});
  if(float k=g("lip-thin"))brush([&](vec3 p){float w=G3(p-lip,{.40f,.13f,.30f});p.y-=(p.y-lip.y)*k*w;return p;});
  if(float k=g("lip-forward"))brush([&](vec3 p){p.z+=k*G3(p-lip,{.20f,.10f,.25f});return p;});
  if(float k=g("jaw-slim"))brush([&](vec3 p){float w=smooth(lip.y+.38f,lip.y-.15f,p.y)*smooth(-.55f,.35f,p.z)*smooth(5.15f,5.5f,p.y);p.x*=1-k*w;return p;});
  if(float k=g("chin-soft"))brush([&](vec3 p){vec3 c(0,lip.y-.42f,lip.z-.02f);float w=G3(p-c,{.17f,.13f,.22f});p.x*=1+k*w;p.z-=.10f*k*w;return p;}); // widen a pointed chin ball, flatten it
  if(float k=g("cheek-hollow"))brush([&](vec3 p){for(int s=-1;s<=1;s+=2)p.x-=s*k*G3(p-vec3(s*.56f,lip.y+.12f,.62f),{.18f,.20f,.32f});return p;});
  if(float k=g("cheek-apple"))brush([&](vec3 p){for(int s=-1;s<=1;s+=2){float w=G3(p-vec3(s*.40f,lip.y+.27f,1.05f),{.17f,.13f,.26f});p+=vec3(s*.4f,.25f,.8f)*(k*w);}return p;});
  if(float k=g("nose-slim"))brush([&](vec3 p){vec3 c(0,eL.y-.24f,1.36f);p.x*=1-k*G3(p-c,{.16f,.15f,.18f});return p;});
  if(float k=g("philtrum"))brush([&](vec3 p){p.z-=k*G3(p-vec3(0,lip.y+.155f,lip.z+.02f),{.028f,.055f,.12f});for(int s=-1;s<=1;s+=2)p.z+=.7f*k*G3(p-vec3(s*.055f,lip.y+.15f,lip.z+.02f),{.022f,.06f,.12f});return p;});
  if(float k=g("lid-drop"))brush([&](vec3 p){for(int s=-1;s<=1;s+=2){vec3 c(s*std::fabs(eL.x),eL.y+.045f,eL.z+.12f);p.y-=k*G3(p-c,{.17f,.035f,.10f});}return p;});
  if(float k=g("cranium"))brush([&](vec3 p){float w=smooth(6.95f,7.5f,p.y);p.x*=1+k*w;return p;});}
static void faceMetrics(const Human&H){ // millimetres, compared with published adult-female averages
  auto P=[&](int i){return H.P[i]*100.f;};vec3 in=P(14772),out=P(14786);float up=-1e9f,lo=1e9f;for(int i:{14794,14795,14791,14790,14789,14788})up=std::max(up,P(i).y);for(int i=14777;i<=14783;i++)lo=std::min(lo,P(i).y);
  float mx=0,mt=-1e9f,mb=1e9f,my=0,mxy=0;for(auto&f:H.F)if(f.grp==H.gid.at("body"))for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){vec3 q=P(f.v[k]);if(q.z<100)continue;if(q.x>mx){mx=q.x;mxy=q.y;}mt=std::max(mt,q.y);mb=std::min(mb,q.y);}
  auto wid=[&](float y0,float y1,float zmin){float w=0;for(auto&f:H.F)if(f.grp==H.gid.at("body"))for(size_t k=0;k<f.v.size();k++){if(sampleMask(H.mEars,H.VT[f.t[k]])>.1f)continue;vec3 q=P(f.v[k]);if(q.y>y0&&q.y<y1&&q.z>zmin)w=std::max(w,q.x);}return 2*w;};
  float ey=in.y,tipz=-1e9f,tipy=0,chin=1e9f;for(auto i:H.joint.at("body")){vec3 q=P(i);if(std::fabs(q.x)<3&&q.y>mt+4&&q.y<ey&&q.z>tipz){tipz=q.z;tipy=q.y;}if(std::fabs(q.x)<3&&q.z>85&&q.y>mb-60&&q.y<mb)chin=std::min(chin,q.y);}
  float al=0;for(auto i:H.joint.at("body")){vec3 q=P(i);if(q.y>tipy-14&&q.y<tipy+2&&q.z>tipz-27&&q.x<30)al=std::max(al,q.x);}
  printf("FACE fissure w %.1f (29-31) h %.1f (10-11.5) | intercanthal %.1f (30-33) | IPD %.1f (60-63) | bizyg %.1f (125-133) | jaw@mouth %.1f (98-108) | mouth w %.1f (46-51) lips h %.1f (16-19) | nose w %.1f (30-33) | eye-nosetip %.1f eye-mouth %.1f eye-chin %.1f (105-112)\n",length(out-in),up-lo,2*in.x,200*std::fabs(H.jc("joint-l-eye").x),wid(ey-30,ey-5,0),wid(mxy-4,mxy+4,0),2*mx,mt-mb,2*al,ey-tipy,ey-mxy,ey-chin);(void)my;}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-decr",envF("NK",.85f));T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  std::map<std::string,float> xp;
  {FILE*f=fopen((gData+"/face.txt").c_str(),"r");if(!f){printf("missing face.txt\n");exit(1);}char ln[256],n[160];float w;while(fgets(ln,256,f)){if(ln[0]=='#'||sscanf(ln,"%159s %f",n,&w)!=2)continue;if(!strncmp(n,"x/",2))xp[n+2]=w;else if(strchr(n,'@'))LR(n,w);else T(n,w);}fclose(f);} // face sculpt: morph recipe kept as data so that it can be tuned without recompiling
  sculptFace(H,xp);faceMetrics(H);{vec3 e=H.jc("joint-l-eye");gHeadShift=vec3(0,6.657f-e.y,1.111f-e.z);printf("head shift %.3f %.3f dm\n",gHeadShift.y,gHeadShift.z);}
  H.rig();
  H.world=xfT(PRINCESS_POS)*xfR({0,1,0},-10*PI/180)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);H.world=H.world*xfT({0,-ymin+.45f,0});
  // pose: tall and calm, the head slightly turned towards the raised left palm, face lifted to the viewer on the terrace
  H.rot("spine03",{0,1,0},3);H.rot("spine02",{1,0,0},1.5f);H.rot("spine01",{1,0,0},1);H.rot("neck01",{1,0,0},3);H.rot("neck02",{0,1,0},4);H.rot("neck03",{0,1,0},4);H.rot("head",{0,1,0},7);H.rot("head",{0,0,1},-4.f);H.rot("head",{1,0,0},-3.f);
  H.rot("clavicle.L",{0,0,1},5);H.rot("clavicle.L",{0,1,0},-8);H.rot("clavicle.R",{0,0,1},-3);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  // left hand: open palm carried beside the waist, forearm clear of sleeve and tresses, offering the winding key
  {vec3 S=H.world.pt(H.jpos("upperarm01.L"));vec3 pn=normalize(vec3(envF("LNX",-.16f),envF("LNY",.86f),envF("LNZ",.48f)));vec3 fd=normalize(vec3(envF("LFX",.62f),envF("LFY",.02f),envF("LFZ",.78f)));fd=normalize(fd-pn*dot(fd,pn));vec3 wr=S+vec3(envF("LX",.215f),envF("LY",-.262f),envF("LZ",.205f));PALM=wr+pn*.020f+fd*.088f;PALMF=fd;PALMN=pn;printf("palm %.3f %.3f %.3f\n",PALM.x,PALM.y,PALM.z);armIK(H,".L",wi.pt(wr),wd({envF("LPX",.25f),-.80f,-.55f}),wd(fd),wd(pn));curl(H,".L",2,10,14,10,4);curl(H,".L",3,14,16,12,1);curl(H,".L",4,18,18,12,-3);curl(H,".L",5,20,18,12,-9);curl(H,".L",1,6,8,10,-6);}
  // right hand rests lightly on the skirt
  {vec3 S=H.world.pt(H.jpos("upperarm01.R"));vec3 wr=S+vec3(-.165f,-.455f,.16f);armIK(H,".R",wi.pt(wr),wd({-.75f,-.1f,-.75f}),wd({-.16f,-.66f,.58f}),wd({.40f,-.70f,-.30f}));curl(H,".R",2,3,12,8,3);curl(H,".R",3,8,17,10,1);curl(H,".R",4,12,20,12,-1);curl(H,".R",5,8,18,12,-5);curl(H,".R",1,12,10,10,-26);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  {Xf hd=H.world*H.B[H.b("head")].G;vec3 c=(p->eyeC[0]+p->eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1}));float gz=envF("GAZE",0);vec3 look=gz>0?c+normalize(f+normalize(hd.vec({1,0,0}))*envF("GX",0)+normalize(hd.vec({0,1,0}))*envF("GY",0))*.9f:PRINCESS_POS+vec3(envF("GX",.30f),envF("GY",2.45f),7.6f);(void)PALM;for(int e=0;e<2;e++)p->eyeAxis[e]=normalize(look-p->eyeC[e]);}
  return *p;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
float scalpMask(vec3 Q);
static void buildSkinMat(HeroWorld&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  // the lines of the palm (heart, head, life, wrist) as distances in palm coordinates: x 0..1 little -> index finger, y 0..1 wrist -> knuckles
  struct Pl{vec3 w,k5,u,v,n;float L,W;};auto pls=std::make_shared<std::vector<Pl>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);auto J=[&](const char*n){return H.B[H.b(std::string(n)+sd2)].h;};Pl q;q.w=J("wrist");q.k5=J("finger5-1");vec3 k3=(J("finger3-1")+J("finger4-1"))*.5f;q.u=hr.fd;q.n=hr.pn;q.L=dot(k3-q.w,q.u);vec3 v=J("finger2-1")-q.k5;v=v-q.u*dot(v,q.u);v=v-q.n*dot(v,q.n);q.W=length(v);q.v=v/q.W;pls->push_back(q);}
  auto palmLines=[=](vec3 Q)->float{float r=0;for(auto&q:*pls){vec3 d=Q-q.w;float y=dot(d,q.u)/q.L,x=dot(Q-q.k5,q.v)/q.W;if(y<-.12f||y>1.25f||x<-.6f||x>1.7f||dot(d,q.n)<.02f)continue;x+=.035f*noise(Q*9.f);y+=.022f*noise(Q*8.f+vec3(5));
      auto ln=[&](float e,float w,float m){r=std::max(r,m*std::exp(-sqr(e/w)));};
      if(x<.86f)ln((y-(.79f+.05f*x+.24f*x*x*x))*q.L,.0085f,smooth(-.45f,-.15f,x)*smooth(.86f,.66f,x));
      ln((y-(.56f+.26f*std::pow(std::max(0.f,x),1.25f)))*q.L,.0080f,.85f*smooth(.02f,.30f,x)*smooth(1.12f,.88f,x));
      float lx=y>.34f?.60f+.62f*sqr((y-.34f)/.48f):.60f+.10f*sqr((.34f-y)/.34f);ln((x-lx)*q.W*.9f,.0095f,smooth(.0f,.16f,y)*smooth(.76f,.62f,y));
      ln((x-(.36f+.08f*y))*q.W,.0060f,.35f*smooth(.12f,.25f,y)*smooth(.62f,.45f,y));}return r;};
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.30f,.62f,lips+.06f*noise(mm*1.7f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.855f+.012f*mot+.010f*fine,.044f+.006f*mot,50.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.57f,noseT.y+.045f,eL.z-.02f},{.20f,.17f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.55f+nose*.34f+chin*.26f+ear*.55f+lid*.25f,0,1);
    lab.x-=.034f*red;lab.y+=.036f*red;lab.z-=22*red;
    {float tem=0;for(int sg=-1;sg<=1;sg+=2)tem+=G({sg*.70f,eL.y+.02f,eL.z-.42f},{.24f,.34f,.36f});tem=sat(tem)*(1-red);lab.z-=11*tem;lab.y+=.010f*tem;} // the flush fades out slowly over the temple instead of stopping at the cheekbone
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    float pline=0;if(ax>3.2f&&Q.y<5.5f){pline=palmLines(Q);for(auto&K:*kn)if(K.k!=4){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(.16f))continue;float pal=smooth(.05f,.55f,-dot(normalize(d),K.dn)),u=dot(d,K.a)+.008f*noise(Q*30.f)-(K.k==1?.12f:0.f);pline=std::max(pline,pal*(std::exp(-sqr(u/.0075f))+.6f*std::exp(-sqr((u-.022f)/.006f))));}
      lab.x-=.034f*pline;lab.y+=.007f*pline;lab.z-=2*pline;}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.040f*sh;lab.y+=.010f*sh;lab.z-=10*sh;
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone*.35f;lab.x-=.080f*fr;lab.y+=.024f*fr;lab.z+=7*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.030f*al;lab.y+=.010f*al;lab.z-=4*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.655f+.03f*fine,.122f,15.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.46f,.105f,18),.55f*seam);};col=mix(col,lipc,lips*.76f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q+gHeadShift));col=mix(col,oklch(.235f,.040f,44),.90f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.0f;s.rough=.47f-.05f*tz-.04f*eyeRing-.04f*cheek+.08f*fine;s.coat=.40f+.25f*tz+.20f*sat(cheek);s.coatRough=.30f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.28f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.085f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000062f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}if(pline>0)r-=.00030f*palmLines(q*.01f);return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
static float lidRelief(const Human&H,vec3 Q){ // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  float t=(ax-x0)/(x1-x0);float yc=y+.030f+.052f*std::sin(PI*sat(t*.86f+.10f));float d=Q.y-yc;float m=smooth(-.10f,.18f,t)*smooth(1.30f,.98f,t);return m*(-.0075f*std::exp(-sqr(d/.0125f))+.0050f*std::exp(-sqr((d+.027f)/.018f))+.0040f*std::exp(-sqr((d-.034f)/.024f)));}
static void buildSkin(HeroWorld&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.4f&&Q.z>.5f)dz[i]=lidRelief(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
  auto sd=std::make_shared<SkinData>();sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->Q.swap(Q);sd->M.swap(M);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(HeroWorld&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0060f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.38f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      vec3 inner=oklch(.55f,.055f,110),mid=oklch(.56f+.17f*fib+.12f*fib2,.058f,226),outer=oklch(.27f,.060f,255);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.90f,.010f,75),oklch(.84f,.030f,35),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.split=true;co.medium=dc;co.glint=getenv("GL")?atof(getenv("GL")):6.f;co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
  // eyeball: sclera sphere, sunk iris bowl. local +z = gaze
  auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
  std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;float r=ri*(1-t);float z=zl-.0016f*smooth(0,.12f,t)-.0009f*smooth(.1f,.66f,t);p1.push_back({std::max(1e-6f,r),z});t1.push_back(1);}Mesh ball=prof(p1,t1);
  // cornea cap: sphere bulge meeting the limbus, plus back closing disc just inside
  std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.05f,zc=std::sqrt(R*R-rc*rc)-.00012f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=40;i++){float r=rc*(1-i/40.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
  // tear meniscus is approximated by the coat; caruncle by a small pink bead at the inner corner
  int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});
  for(int e=0;e<2;e++){vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);S.inst(ob,xfBasis(x,y,z,P.eyeC[e]));}
}
static float browArc(float t){static const std::vector<float> k={.216f,.235f,.251f,.260f,.254f,.228f,.180f};return interp(k,t);} // soft arch: highest at two thirds, tail falling back to the level of the head
static void buildLashes(HeroWorld&w){Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> up,lo;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})up.push_back(H.W[i+off]);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    // upper lashes: some thirty little groups whose tips lean together, longer and more swept towards the outer corner, each hair curling up
    const int NG=32;std::vector<vec4> gr;for(int g=0;g<NG;g++)gr.push_back({(g+.5f+r.f(-.28f,.28f))/NG,r.f(.88f,1.10f),r.n()*.05f,r.f(-.03f,.05f)});
    for(int k=0;k<360;k++){float t=sat((k+r.f(-.45f,.45f))/360.f);if(r.f()<.78f*(1-smooth(.03f,.24f,t)))continue;const vec4&g=gr[std::min(NG-1,int(t*NG))];vec3 p=catmull(up,t);p+=normalize(C-p)*.00015f+upv*r.f(-.0002f,.0005f);
      float len=mix(.0036f,.0118f,smooth(.02f,.74f,t))*(1-.16f*smooth(.90f,1,t))*g.y*r.f(.74f,1.05f);float fan=mix(-.42f,.98f,mix(t,g.x,.6f))+g.z;vec3 d=normalize(fwd*.80f+upv*(.10f+g.w)+out*fan+vec3(r.n(),r.n(),r.n())*.030f);
      vec3 rootC=catmull(up,g.x);vec3 pull=(rootC-p);pull=out*dot(pull,out);std::vector<vec3> s;vec3 q=p;for(int i=0;i<10;i++){float u=i/9.f;s.push_back(q+pull*(.72f*u*u));q+=d*(len/9);d=normalize(d+upv*(.16f+.030f*i));}c.strand(s,[&](float x){return .000076f*std::pow(std::max(.02f,1-x*.97f),.55f);},r.f());}
    // a fine dark line at the roots, thinning to nothing at the inner corner
    {std::vector<vec3> s;for(int i=0;i<=40;i++){float t=mix(.10f,1.f,i/40.f);s.push_back(catmull(up,t)+fwd*.00012f+upv*.00005f);}s.push_back(s.back()+out*.0011f+upv*.0006f);c.strand(s,[&](float x){return mix(.00004f,.00026f,smooth(0,.75f,x))*(1-.85f*smooth(.93f,1.f,x));},.5f);}
    for(int k=0;k<95;k++){float t=(k+r.f(-.5f,.5f))/95.f;t=mix(.08f,1.f,sat(t));vec3 p=catmull(lo,t);float len=mix(.0022f,.0046f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+vec3(r.n(),r.n(),r.n())*.1f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000045f*(1-x*.95f);},r.f());}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;
    // the soft fold behind (its colour melts into the white of the eye) and the small moist bead of the caruncle on top
    auto bead=[&](vec3 h,vec3 at){Mesh b=lathe({{1e-5f,-1},{.26f,-.966f},{.5f,-.87f},{.71f,-.71f},{.87f,-.5f},{.966f,-.26f},{1,0},{.966f,.26f},{.87f,.5f},{.71f,.71f},{.5f,.87f},{.26f,.966f},{1e-5f,1}},40);for(auto&q:b.P){vec3 k=q;q=out*(k.y*h.x)+upv*(k.x*h.y)+fwd*(k.z*h.z);q+=normalize(q)*(noise(k*2.3f)*.00016f);q+=ci+out*at.x+upv*at.y+fwd*at.z;}b.normals();return b;};
    Material m;m.name="caruncle";m.eval=[ci,out](const Hit&h,Surf&s){float t=dot(h.p-ci,out)/.0060f;vec3 c=mix(oklch(.73f+.03f*noise(h.p*900.f),.072f,24),oklch(.835f,.026f,40),smooth(.22f,.74f,t));s.base=c;s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};int mc=w.s.mat(m);
    w.s.add(bead({.0036f,.0040f,.0019f},{.0024f,.0012f,-.0034f}),mc);w.s.add(bead({.0017f,.0017f,.0013f},{.0017f,.0006f,-.0025f}),mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1500;k++){float t=std::pow(r.f(),.90f)*.96f;float w=r.f(-1,1);w=w*(.65f+.35f*std::fabs(w));float th=mix(.040f,.012f,smooth(.42f,1.f,t))*mix(.42f,1.f,smooth(0.f,.40f,t));if(r.f()<.60f*smooth(.72f,1.f,t)||r.f()<.93f*smooth(.36f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.180f,.232f,t)),eL.y+browArc(t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.1f,.12f,smooth(0,.35f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000046f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,55);s.hairSigma=hairSig(oklch(.25f,.040f,50));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(HeroWorld&w);void buildHair(HeroWorld&w);void buildOrnaments(HeroWorld&w);
void buildCrown(HeroWorld&w);
void buildPrincess(HeroWorld&w,const std::string&parts){auto has=[&](const char*p){return parts=="all"||parts.find("prin")!=std::string::npos||parts.find(p)!=std::string::npos;};
  buildSkin(w);buildEyes(w);buildLashes(w);if(has("dress")){buildDress(w);buildOrnaments(w);}if(has("crown"))buildCrown(w);if(has("hair"))buildHair(w);}
