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
vec3 gFruitAt(.018f,1.618f,.350f); float gFruitR=.0285f; // the fruit being picked
static float EV(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
static void measureFace(Human&H){auto P=[&](int i){return H.P[i];};vec3 a=P(LID_UP[0]),b=P(LID_UP[11]);float up=-1e9f,lo=1e9f;for(int i:LID_UP)up=std::max(up,P(i).y);for(int i:LID_LO)lo=std::min(lo,P(i).y);vec3 e=H.jc("joint-l-eye");float y0=1e9f,y1=-1e9f,wx=0,ch=0;for(auto i:H.joint["body"]){vec3 p=P(i);if(p.y>5.4f){y1=std::max(y1,p.y);if(p.z>.8f&&std::fabs(p.x)<.08f)y0=std::min(y0,p.y);if(std::fabs(p.y-e.y+.25f)<.06f&&p.z>.2f)wx=std::max(wx,std::fabs(p.x));if(std::fabs(p.y-e.y+.85f)<.05f&&p.z>.5f)ch=std::max(ch,std::fabs(p.x));}}
  printf("face[mm]: fissure w %.1f h %.1f canthal tilt %.1fdeg | upper lid over pupil centre %.1f lower %.1f | IPD %.1f | inner canthal %.1f | bizygomatic %.1f\n",length(b-a)*100,(up-lo)*100,std::atan2(b.y-a.y,std::fabs(b.x-a.x))*180/PI,(up-e.y)*100,(e.y-lo)*100,e.x*200,a.x*200,wx*200);}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  // look-dev: FS="nose/nose-point-up=.3,eyes/@-eye-scale-incr=.1" overrides or adds morph weights
  static std::map<std::string,float> ov;if(const char*fs=getenv("FS")){std::string a=fs;size_t i=0;while(i<a.size()){size_t j=a.find(',',i);if(j==std::string::npos)j=a.size();std::string e=a.substr(i,j-i);size_t k=e.find('=');if(k!=std::string::npos)ov[e.substr(0,k)]=atof(e.c_str()+k+1);i=j+1;}}
  auto W=[&](const std::string&n,float w){auto it=ov.find(n);if(it!=ov.end()){w=it->second;ov.erase(it);}return w;};
  auto T=[&](std::string n,float w){H.target(n,W(n,w));};auto LR=[&](std::string n,float w){w=W(n,w);for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.55f);T("neck/neck-scale-vert-incr",.35f);T("neck/measure-neck-circ-decr",.60f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  #include "face_shape.inc"
  for(auto e:std::map<std::string,float>(ov)){if(e.first.find('@')!=std::string::npos)LR(e.first,e.second);else T(e.first,e.second);}
  measureFace(H);H.rig();
  H.world=xfT({.385f,0,.02f})*xfR({0,1,0},-37*PI/180)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);H.world=H.world*xfT({0,-ymin+.45f,0});
  // pose: weight on one leg, chest lifted, face turned three-quarters to the camera and up to the fruit
  H.rot("spine03",{0,1,0},-3);H.rot("spine03",{0,0,1},1.5f);H.rot("spine02",{1,0,0},1.5f);H.rot("spine01",{1,0,0},0);H.rot("neck01",{1,0,0},3);H.rot("neck02",{0,1,0},EV("HY1",-2));H.rot("neck03",{0,1,0},-2);H.rot("head",{0,1,0},EV("HY",-6));H.rot("head",{0,0,1},EV("HZ1",-6.0f));H.rot("head",{1,0,0},EV("HX",-3.5f));
  H.rot("clavicle.R",{0,0,1},-13);H.rot("clavicle.R",{0,1,0},9);H.rot("clavicle.L",{0,0,1},2);H.rot("clavicle.L",{0,1,0},-6);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  // right hand cradles the hanging fruit from below: finger pads behind it, thumb on the near side
  if(!getenv("NOARM")){static const float G[][6]={{-.45f,.70f,.50f,-.80f,-.50f,.0f},{-.50f,.50f,.62f,-.30f,.78f,-.40f},{-.62f,.62f,.30f,-.10f,.45f,.75f},{-.45f,.80f,.30f,-.30f,.25f,.80f}};const float*g=G[(int)EV("GRIP",2)];
    vec3 fd=normalize(vec3(g[0],g[1],g[2])),pn(g[3],g[4],g[5]);pn=normalize(pn-fd*dot(pn,fd));float ci=EV("GC",-10);curl(H,".R",2,34+ci,34,20,4);curl(H,".R",3,38+ci,36,22,0);curl(H,".R",4,46+ci,40,26,-4);curl(H,".R",5,54+ci,42,28,-9);curl(H,".R",1,18,16,18,-22);
    // solve the wrist so that the fruit sits between the thumb pad and the pads of index & middle finger
    vec3 wr=gFruitAt-fd*.09f-pn*.045f;auto tip=[&](int f){auto&b=H.B[H.b("finger"+std::to_string(f)+"-3.R")];return H.world.pt(b.G.pt(mix(b.h,b.t,.80f)))+pn*(f==1?0.f:.004f);};
    for(int it=0;it<6;it++){armIK(H,".R",wi.pt(wr),wd({.35f,-.92f,.10f}),wd(fd),wd(pn));H.solve();vec3 m=mix(tip(1),mix(tip(2),tip(3),.5f),.5f);wr+=(gFruitAt-vec3(0,gFruitR*.30f,0)-m)*.9f;}
    vec3 t1=tip(1),t2=tip(2);printf("pinch gap %.4f (fruit %.4f) thumb-dist %.4f index-dist %.4f\n",length(t1-t2),gFruitR*2,length(t1-gFruitAt),length(t2-gFruitAt));}
  // left forearm carries the basket: handle in the crook, hand relaxed
  {vec3 S=H.world.pt(H.jpos("upperarm01.L"));vec3 wr=S+vec3(-.030f,-.235f,.345f);vec3 fd=normalize(vec3(-.52f,-.02f,.80f)),pn=normalize(vec3(-.55f,-.75f,-.30f));pn=normalize(pn-fd*dot(pn,fd));armIK(H,".L",wi.pt(wr),wd({.62f,-.70f,-.35f}),wd(fd),wd(pn));curl(H,".L",2,24,30,18,1);curl(H,".L",3,34,36,20,0);curl(H,".L",4,42,38,22,0);curl(H,".L",5,46,36,22,-3);curl(H,".L",1,14,16,14,-8);
   vec3 E=H.world.pt(H.jpos("lowerarm01.L")),W=H.world.pt(H.jpos("wrist.L"));vec3 mid=mix(E,W,.52f),ax=normalize(W-E);vec3 hx=normalize(cross(vec3(0,1,0),ax));gBasketX=hx;gBasketUp=normalize(vec3(-.03f,1,.05f));gBasketC=mid-vec3(0,.205f-.0137f+.033f,0)-gBasketUp*0.f;printf("shoulders L %.3f %.3f %.3f elbow %.3f %.3f %.3f wrist %.3f %.3f %.3f basket %.3f %.3f %.3f\n",S.x,S.y,S.z,E.x,E.y,E.z,W.x,W.y,W.z,gBasketC.x,gBasketC.y,gBasketC.z);vec3 SR=H.world.pt(H.jpos("upperarm01.R")),WR=H.world.pt(H.jpos("wrist.R"));printf("shoulder R %.3f %.3f %.3f wrist %.3f %.3f %.3f\n",SR.x,SR.y,SR.z,WR.x,WR.y,WR.z);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f+vec3(0,0,EV("EYZ",.0045f)),"head");p->eyeR=(hi.x-lo.x)*.05f;}
  vec3 look=gFruitAt+vec3(0,.012f,0);for(int e=0;e<2;e++){p->eyeAxis[e]=normalize(look-p->eyeC[e]);}
  return *p;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
float scalpMask(vec3 Q);
static void buildSkinMat(World&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=(std::floor(a.z)*h.bary.x+std::floor(b.z)*h.bary.y+std::floor(c.z)*h.bary.z)/100,lcr=(a.z-std::floor(a.z))*h.bary.x+(b.z-std::floor(b.z))*h.bary.y+(c.z-std::floor(c.z))*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    float lipRaw=lips;lips=smooth(.18f,.80f,lips+.07f*noise(mm*1.5f)+.05f*noise(mm*vec3(2.6f,.7f,1.f)));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.835f+.012f*mot+.010f*fine,.047f+.006f*mot,46.f-5*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.46f,noseT.y+.02f,eL.z+.02f},{.24f,.19f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.55f+nose*.34f+chin*.26f+ear*.55f+lid*.25f,0,1);
    lab.x-=.045f*red;lab.y+=.046f*red;lab.z-=20*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.040f*sh;lab.y+=.012f*sh;lab.z-=16*sh;
    lab.x-=.080f*lcr;lab.y+=.008f*lcr;lab.z-=6*lcr; // eyelid crease
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(3.6f,.50f,.24f,.66f,1),.7f*fk(2.1f,.45f,.16f,.40f,2))*zone;lab.x-=.050f*fr;lab.y+=.018f*fr;lab.z+=8*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.05f*al;lab.y+=.03f*al;lab.z-=10*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    {float dy=Q.y-lipC.y;float seam=std::exp(-sqr((dy-.004f)/.020f)),inner=std::exp(-sqr((dy-.004f)/.055f)),low=smooth(.0f,-.06f,dy);float str=noise(mm*vec3(2.3f,.32f,.8f));vec3 lipc=oklch(.655f+.030f*low+.020f*fine-.018f*str-.045f*inner,.092f+.022f*inner+.006f*str,17.f-3*inner);lipc=mix(lipc,oklch(.44f,.095f,18),.50f*seam);col=mix(col,lipc,lips*.90f);(void)lipRaw;}
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    float scalp=0,hairl=0;{float sm=std::max(smooth(-.06f,.12f,scalpMask(Q)+.05f*noise(Q*23.f)),smooth(7.07f,7.17f,Q.y+.02f*noise(Q*23.f)));col=mix(col,oklch(.40f,.055f,48),.90f*sm);hairl=sm;scalp=smooth(7.13f,7.24f,Q.y+.03f*noise(Q*31.f));col=mix(col,oklch(.27f,.045f,44),scalp);/* under the combed hair: read as root shadow, not as bare skin */}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);{float eg=0;for(int sg=-1;sg<=1;sg+=2)eg+=G({sg*(std::fabs(eL.x)+.10f),eL.y+.03f,eL.z+.10f},{.26f,.15f,.5f});s.sssW*=1-.85f*sat(eg*1.3f);} // thin lids would glow orange against the sun
    s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.62f+.38f*tz-.22f*sat(cheek);s.coatRough=.235f+.10f*sat(cheek)+.06f*fine;s.coatIor=1.4f;
    {float er=sat(eyeRing*1.4f);s.spec*=1-.45f*er;s.coat*=1-.80f*er;}{s.spec*=1-.75f*hairl;s.coat*=1-.9f*hairl;s.rough=mix(s.rough,.55f,hairl);}if(scalp>0){s.spec*=1-.9f*scalp;s.coat*=1-scalp;s.sssW*=1-.8f*scalp;}
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000062f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static float lidRelief(const Human&H,vec3 Q,float*cr=nullptr){if(cr)*cr=0; // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  static const float K=EV("LRK",1.1f),C0=EV("LRY",.022f),C1=EV("LRA",.026f); // crease follows the lash line, highest just past the middle, tapering in to both corners
  float t=(ax-x0)/(x1-x0);float yc=y+C0+C1*std::sin(PI*sat(t*.84f+.10f));float d=Q.y-yc;float m=smooth(-.04f,.22f,t)*smooth(1.08f,.86f,t);if(cr)*cr=m*std::exp(-sqr(d/.0060f));
  return K*m*(-.0085f*std::exp(-sqr(d/.0060f))+.0105f*std::exp(-sqr((d-.0165f)/.0135f))*smooth(-.004f,.008f,d)+.0020f*std::exp(-sqr((d+.018f)/.012f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidRelief(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
  auto sd=std::make_shared<SkinData>();sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());std::vector<float> crs(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q=sd->Q[i];if(Q.y>5.8f&&Q.z>.5f)lidRelief(H,Q,&crs[i]);});
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,.5f*sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  for(size_t i=0;i<crs.size();i++)sd->M[i].z=std::floor(sd->M[i].z*200)+std::min(.99f,crs[i]*.99f);
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->Q.swap(Q);sd->M.swap(M);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0060f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.noStain=true;sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.38f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      float ra=noise(vec3(std::cos(a)*21,std::sin(a)*21,t*.7f)),rb=noise(vec3(std::cos(a)*55+7,std::sin(a)*55,t*1.1f));float st=.55f*ra+.45f*rb;
      vec3 inner=oklch(.60f+.10f*st,.088f,70),mid=oklch(.50f+.20f*st+.10f*fib,.052f,128+30*fib),outer=oklch(.27f,.035f,205);vec3 c=mix(inner,mid,col);float am=smooth(.15f,.45f,fbm(vec3(std::cos(a)*3+9,std::sin(a)*3,t*2.2f),3)+.10f);c=mix(c,oklch(.55f+.16f*st,.080f,78),.45f*am*(1-smooth(.62f,.86f,t)));c=mix(c,outer,smooth(.70f,1.0f,t+.07f*fib));float cry=smooth(.28f,.50f,noise(vec3(std::cos(a)*7+3,std::sin(a)*7,t*3.f)));c=c*(1-.45f*cry*smooth(.45f,.6f,t));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.86f,.012f,50),oklch(.76f,.040f,32),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.glint=getenv("GL")?atof(getenv("GL")):9.5f;co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
  // eyeball: sclera sphere, sunk iris bowl. local +z = gaze
  auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
  std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;float r=ri*(1-t);float z=zl-.0016f*smooth(0,.12f,t)-.0009f*smooth(.1f,.66f,t);p1.push_back({std::max(1e-6f,r),z});t1.push_back(1);}Mesh ball=prof(p1,t1);
  // cornea cap: sphere bulge meeting the limbus, plus back closing disc just inside
  std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.05f,zc=std::sqrt(R*R-rc*rc)-.00012f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=40;i++){float r=rc*(1-i/40.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
  int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});
  for(int e=0;e<2;e++){vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);S.inst(ob,xfBasis(x,y,z,P.eyeC[e]));}
}
static void buildLashes(World&w){Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> up,lo;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})up.push_back(H.W[i+off]);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    for(int k=0;k<230;k++){int cl=k/3;Rng rc(cl*37+e*911+5);float tc=(cl*3+1.5f+rc.f(-.9f,.9f))/230.f,t=(k+r.f(-.45f,.45f))/230.f;float tr=t;t=sat(t);if(r.f()<.70f*(1-smooth(.02f,.22f,t)))continue;vec3 p=catmull(up,t);p+=normalize(C-p)*.00015f+upv*r.f(-.0003f,.0005f);float len=mix(.0038f,.0102f,smooth(.02f,.72f,t))*(1-.22f*smooth(.86f,1,t))*r.f(.66f,1.08f);vec3 d=normalize(fwd*.84f+upv*.10f+out*(mix(-.34f,.66f,t)+(tc-tr)*7.f)+vec3(r.n(),r.n(),r.n())*.055f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<8;i++){s.push_back(q);q+=d*(len/7);d=normalize(d+upv*(.15f+.055f*i));}c.strand(s,[&](float x){return .000074f*std::pow(1-x*.96f,.62f);},r.f());}
    for(int k=0;k<78;k++){float t=(k+r.f(-.5f,.5f))/78.f;t=mix(.08f,1.f,sat(t));vec3 p=catmull(lo,t);float len=mix(.0022f,.0046f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+vec3(r.n(),r.n(),r.n())*.1f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000042f*(1-x*.95f);},r.f());}
    {std::vector<vec3> ln;for(int i=0;i<=40;i++){float t=mix(.16f,1.f,i/40.f);vec3 q=catmull(up,t);ln.push_back(q+upv*.00028f+normalize(q-C)*.00002f);}c.strand(ln,[](float x){return .00006f+.00026f*smooth(0,.55f,x)*smooth(1.f,.94f,x);},.5f);} // fine brown liner in the roots of the lashes
}
  // conjunctiva: a wet membrane stretched from behind the lid margin to the globe, tangent to it. It closes both corners the way a real eye does
  // (semilunar fold at the inner canthus); the caruncle is a soft swelling of the same membrane, not a separate bead
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];float R=P.eyeR;Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));(void)upv;
    std::vector<vec3> up,lo;for(int i:LID_UP)up.push_back(H.W[i+off]);for(int i:LID_LO)lo.push_back(H.W[i+off]);vec3 A(0);for(auto&q:up)A+=q/float(up.size()+lo.size());for(auto&q:lo)A+=q/float(up.size()+lo.size());
    const int N=256,K=16;Mesh b;vec3 cc=(up[0]+lo[0])*.5f+out*EV("CCX",.0016f)-fwd*EV("CCZ",.0014f);vec3 t0=normalize(A-C);
    for(int j=0;j<=K;j++)for(int i=0;i<N;i++){float a=i/float(N)*2;vec3 p=a<1?catmull(up,a):catmull(lo,2-a);vec3 rd=p-A;rd=normalize(rd-fwd*dot(rd,fwd));vec3 q0=p-fwd*EV("CJZ",.0011f)+rd*EV("CJR",.0006f);float d=length(q0-C);vec3 u=(q0-C)/d,v=normalize(t0-u*dot(t0,u));float Rt=R*1.0004f;float an=std::acos(dot(u,P.eyeAxis[e]))*180/PI,f=std::min(std::acos(std::min(1.f,Rt/std::max(d,Rt))),std::max(0.f,an-41.f)*EV("CJF",.75f)*PI/180+.05f);if(an<31.f){d=R*.40f;Rt=R*.38f;}
      float t=j/float(K),ft=f*std::pow(t,.8f);vec3 q=C+(u*std::cos(ft)+v*std::sin(ft))*(Rt+(d-Rt)*std::pow(1-t,EV("CJP",1.9f))-R*.004f*smooth(.8f,1.f,t));float g=std::exp(-length2(q-cc)/sqr(.0015f));q+=fwd*(g*(.0009f+.00022f*noise(q*1900.f))*smooth(1.f,.7f,t));b.P.push_back(q);b.UV.push_back({t,g});}
    for(int j=0;j<K;j++)for(int i=0;i<N;i++){int i1=(i+1)%N;b.quad(j*N+i,j*N+i1,(j+1)*N+i1,(j+1)*N+i);}b.normals();if(dot(b.N[N*K/2],fwd)<0){for(auto&f:b.F)std::swap(f[1],f[2]);b.normals();}
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="conjunctiva";m.noStain=true;m.eval=[](const Hit&h,Surf&s){vec3 c=mix(oklch(.765f,.046f,28),oklch(.838f,.014f,50),smooth(.10f,.62f,h.uv.x));c=mix(c,oklch(.725f+.03f*noise(h.po*1500.f),.074f,25),.85f*sat(h.uv.y*1.5f));s.base=c;s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1500;k++){float t=std::pow(r.f(),.92f)*.97f;float w=r.f(-1,1);float th=mix(.047f,.009f,smooth(.34f,1.f,t))*smooth(-.16f,.16f,t+.02f);if(r.f()<.45f*smooth(.76f,1.f,t)||r.f()<.62f*smooth(.24f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.185f,.245f,t)),eL.y+.240f+.046f*std::sin(sat(t*1.10f)*PI*.62f)-.047f*smooth(.62f,1.05f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.25f,.14f,smooth(0,.40f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000030f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,50);s.hairSigma=hairSig(oklch(.27f,.030f,50));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.eval=[](const Hit&,Surf&s){s.base=oklch(.17f,.025f,42);s.rough=.42f;s.spec=.6f;};w.s.addC(c,w.s.mat(m),false);}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,int mode){buildSkin(w);buildEyes(w);buildLashes(w);if(mode==1)return;buildDress(w);buildOrnaments(w);buildHair(w);
  {Human&H=princess().H;for(const char*n:{"finger1-3.R","finger2-3.R","finger3-3.R","finger4-3.R","finger5-3.R"}){auto&b=H.B[H.b(n)];vec3 t=H.world.pt(b.G.pt(b.t));vec3 d=t-gFruitAt;printf("%s tip rel fruit %.3f %.3f %.3f dist-R %.4f\n",n,d.x,d.y,d.z,length(d)-gFruitR);}}
}
// rough clearance to the figure (body, bell skirt, arms, basket) and to the sight line of her face, for placing falling gems
float personClear(vec3 p){Human&H=princess().H;static bool init=false;static std::vector<std::array<vec4,2>> cap;static vec3 hd;if(!init){init=true;auto J=[&](const char*n){return H.world.pt(H.jpos(n));};auto C=[&](vec3 a,vec3 b,float r0,float r1){cap.push_back({vec4(a,r0),vec4(b,r1)});};hd=J("head");vec3 pel=J("spine04");for(const char*s:{".L",".R"}){std::string S=s;C(J(("upperarm01"+S).c_str()),J(("lowerarm01"+S).c_str()),.10f,.07f);C(J(("lowerarm01"+S).c_str()),J(("wrist"+S).c_str()),.06f,.05f);C(J(("wrist"+S).c_str()),J(("finger3-3"+S).c_str()),.05f,.04f);}C(pel,J("neck01"),.19f,.13f);C(hd,hd+vec3(0,.12f,0),.15f,.16f);C(pel,vec3(pel.x,.0f,pel.z),.20f,.62f);}
  float d=std::min(basketSDF(p),length(p-gFruitAt)-.05f);for(auto&c:cap)d=std::min(d,sdCap(p,c[0].xyz(),c[1].xyz(),c[0].w,c[1].w));
  for(vec3 cam:{vec3(.0f,1.45f,4.6f),vec3(-.30f,1.55f,1.9f)}){vec3 t=hd+vec3(-.03f,.08f,.08f),a=t-cam;float L=length(a);a=a/L;float s=dot(p-cam,a);if(s>.1f&&s<L){float r=length(p-cam-a*s);if(r<.15f*s/L+.02f)return 0;}}return d;}
