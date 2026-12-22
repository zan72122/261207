// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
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
vec3 gPalm; // centre of her open right palm (world): the ribbon of drops ends here
extern const vec3 PELVIS; const vec3 PELVIS(.462f,.112f,-.070f); // seated: hip joints a hand above the sand
static float FE(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.12f);T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);T("arms/measure-upperarm-length-incr",.45f);T("arms/measure-lowerarm-length-incr",.45f);
  #include "face_shape.inc"
  H.rig();
  H.world=xfT(PELVIS)*xfR({0,1,0},-27*PI/180)*xfR({0,0,1},-FE("LEAN",19.5f)*PI/180)*xfR({1,0,0},-3*PI/180)*xfS(.1f)*xfT(-H.jc("joint-pelvis"));
  // seated on her left hip, weight on the left arm; the spine curves back upright, the head turns towards the drops
  H.rot("spine04",{0,0,1},1.5f);H.rot("spine03",{0,0,1},3.f);H.rot("spine02",{0,0,1},3.5f);H.rot("spine02",{1,0,0},1.5f);H.rot("spine01",{0,0,1},2.5f);H.rot("spine01",{1,0,0},1.5f);H.rot("spine01",{0,1,0},-3);H.rot("neck01",{1,0,0},5);H.rot("neck02",{0,1,0},-3-.35f*FE("HY",13));H.rot("neck03",{0,1,0},-3-.35f*FE("HY",13));H.rot("head",{0,1,0},-6-.30f*FE("HY",13));H.rot("neck02",{0,0,1},3.f);H.rot("head",{0,0,1},8.f);H.rot("head",{1,0,0},FE("HP",-3.f));
  H.rot("clavicle.R",{0,0,1},-3);H.rot("clavicle.R",{0,1,0},8);H.rot("clavicle.L",{0,0,1},4);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  // right hand: open, palm up, receiving
  {vec3 fd=normalize(vec3(-.93f,.16f,.30f)),pn=normalize(vec3(.02f,.88f,.42f));pn=normalize(pn-fd*dot(fd,pn));vec3 wr(.040f,.530f,.235f);armIK(H,".R",wi.pt(wr),wd({.35f,-.90f,-.10f}),wd(fd),wd(pn));gPalm=wr+fd*.085f+pn*.012f;curl(H,".R",2,-2,9,7,2.5f);curl(H,".R",3,6,14,10,.5f);curl(H,".R",4,12,18,13,-.5f);curl(H,".R",5,15,20,14,-2.5f);curl(H,".R",1,4,6,8);}
  // left hand: flat on the wet sand behind her hip, carrying the weight
  {vec3 S=H.world.pt(H.jpos("upperarm01.L"));vec3 fd=normalize(vec3(.78f,-.10f,.42f)),pn=normalize(vec3(-.06f,-1,.02f));pn=normalize(pn-fd*dot(fd,pn));vec3 wr(S.x+.065f,0,-.085f);wr.y=std::max(sandH(wr.x,wr.z),waterY(wr.x,wr.z)-.004f)+.030f;armIK(H,".L",wi.pt(wr),wd({.35f,.0f,-1.f}),wd(fd),wd(pn));curl(H,".L",2,-3,7,5,8);curl(H,".L",3,-3,7,5,1);curl(H,".L",4,-3,8,6,-5);curl(H,".L",5,-3,9,6,-12);curl(H,".L",1,4,6,6,-16);H.solve();vec3 g=H.world.pt(H.jpos("wrist.L"));printf("left wrist %.3f %.3f %.3f  wanted %.3f %.3f %.3f\n",g.x,g.y,g.z,wr.x,wr.y,wr.z);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  vec3 look(FE("LX",-.35f),FE("LY",.64f),FE("LZ",.95f));for(int e=0;e<2;e++){vec3 ax=normalize(look-p->eyeC[e]);vec3 upw=H.world.vec(H.B[H.b("head")].G.vec({0,1,0}));p->eyeAxis[e]=xfR(normalize(upw),(e?-1.f:1.f)*FE("KAP",4.5f)*PI/180).vec(ax);} // angle kappa: the optical axis sits a few degrees temporal of the line of sight
  return *p;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;std::vector<vec2> L;}; // L: lash line, crease line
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
    float red=clampf(cheek*.40f+nose*.20f+chin*.14f+ear*.45f+lid*.08f,0,1);
    lab.x-=.040f*red;lab.y+=.046f*red;lab.z-=20*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.050f*sh;lab.y+=.004f*sh;lab.z-=6*sh;
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone;lab.x-=.026f*fr;lab.y+=.010f*fr;lab.z+=5*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.035f*al;lab.y+=.012f*al;lab.z-=6*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.635f+.03f*fine,.112f,20.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.46f,.105f,20),.40f*seam);};col=mix(col,lipc,lips*.80f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.60f,.070f,60),.55f*sm);}
    {vec2 l=sd->L[f[0]]*h.bary.x+sd->L[f[1]]*h.bary.y+sd->L[f[2]]*h.bary.z;col=mix(col,oklch(.30f,.045f,42),.72f*sat(l.x));col=mix(col,oklch(.56f,.075f,38),.45f*sat(l.y));}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.15f;s.rough=.43f-.07f*tz+.03f*sat(cheek)+.08f*fine;s.coat=(.36f+.20f*tz)*(1-.45f*sat(cheek+eyeRing));s.coatRough=.32f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000044f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
static float lidRelief(const Human&H,vec3 Q,vec2*tint=nullptr){ // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  float t=(ax-x0)/(x1-x0);float yc=y+.026f+.040f*std::sin(PI*sat(t*.86f+.10f));float d=Q.y-yc;float m=smooth(-.10f,.18f,t)*smooth(1.30f,.98f,t);if(tint){float dl=Q.y-y;tint->x=smooth(-.30f,.25f,t)*smooth(1.12f,.97f,t)*std::exp(-sqr((dl-.002f)/mix(.0065f,.0120f,sat(t))));tint->y=m*std::exp(-sqr(d/.010f));}return m*(-.0095f*std::exp(-sqr(d/.0105f))+.0050f*std::exp(-sqr((d+.027f)/.018f))+.0040f*std::exp(-sqr((d-.034f)/.024f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidRelief(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
  auto sd=std::make_shared<SkinData>();sd->L.assign(pm.P.size(),vec2(0,0));pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)lidRelief(H,Q,&sd->L[i]);});sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;std::vector<vec2> Lk;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);Lk.push_back(sd->L[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->Q.swap(Q);sd->M.swap(M);sd->L.swap(Lk);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=FE("IR",.445f)*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.38f;float col=smooth(pup-.02f,pup+.20f,t+.09f*fib+.04f*fib2);
      vec3 inner=oklch(.68f,.075f,105),mid=oklch(.68f+.17f*fib+.12f*fib2,.075f,215),outer=oklch(.34f,.070f,250);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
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
    const int NL=196;for(int k=0;k<NL;k++){int g=k/4;Rng rg(900+g*7+e*331);float gc=(g*4+1.5f)/NL;float t=(k+r.f(-.5f,.5f))/NL;float tip=(gc-t)*.75f;t=sat(t);if(r.f()<.70f*(1-smooth(.02f,.20f,t)))continue;vec3 p=catmull(up,t);p+=normalize(C-p)*.00015f+upv*r.f(-.0002f,.0004f);float len=mix(.0034f,.0102f,smooth(.02f,.72f,t))*(1-.22f*smooth(.88f,1,t))*r.f(.62f,1.05f)*rg.f(.85f,1.08f);vec3 d=normalize(fwd*.86f+upv*.05f+out*(mix(-.34f,.78f,t)+tip*2.2f+rg.f(-.06f,.06f))+vec3(r.n(),r.n(),r.n())*.05f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<8;i++){s.push_back(q);q+=d*(len/7);d=normalize(d+upv*(.14f+.05f*i));}c.strand(s,[&](float x){return .000080f*std::pow(1-x*.97f,.65f);},r.f());}
    for(int k=0;k<62;k++){float t=(k+r.f(-.5f,.5f))/62.f;t=mix(.08f,1.f,sat(t));vec3 p=catmull(lo,t);float len=mix(.0022f,.0046f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+vec3(r.n(),r.n(),r.n())*.1f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000036f*(1-x*.95f);},r.f());}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0019f)+upv*(k.x*.0024f)+fwd*(k.z*.0014f);float n=noise(k*2.3f)*.00022f;q+=normalize(q)*n;q+=ci+out*.0010f-fwd*.0022f+upv*.0004f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.77f+.03f*noise(h.po*900.f),.055f,26);s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1700;k++){float t=std::pow(r.f(),.90f)*.96f;float w=clampf(r.n()*.52f,-1.25f,1.25f);float th=mix(.048f,.012f,smooth(.30f,1.f,t))*smooth(-.20f,.18f,t);if(r.f()<.60f*smooth(.70f,1.f,t)||r.f()<.72f*smooth(.24f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.175f,.27f,t)),eL.y+.232f+.062f*std::sin(sat(t*1.15f)*PI*.60f)-.070f*smooth(.62f,1.05f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.1f,.12f,smooth(0,.35f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000036f*(1-x*.92f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,55);s.hairSigma=hairSig(oklch(.29f,.030f,58));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.03f,.008f,40));s.hairBm=.6f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w){buildSkin(w);buildEyes(w);buildLashes(w);if(!getenv("BALD")){buildDress(w);buildOrnaments(w);buildHair(w);}
  Human&H=princess().H;for(const char*n:{"head","wrist.L","wrist.R","finger3-3.L","upperarm01.R","upperarm01.L","spine04","joint"}){if(!strcmp(n,"joint"))break;auto&b=H.B[H.b(n)];vec3 t=H.world.pt(b.G.pt(b.h));printf("%s %.3f %.3f %.3f\n",n,t.x,t.y,t.z);}}
void faceMetrics(){Human&H=princess().H;int body=H.gid["body"];std::vector<std::array<vec3,3>> tr;for(auto&f:H.F)if(f.grp==body){for(size_t k=1;k+1<f.v.size();k++)tr.push_back({H.P[f.v[0]],H.P[f.v[k]],H.P[f.v[k+1]]});}
  auto wid=[&](float y,float zmin){float m=0;for(auto&t:tr)for(int k=0;k<3;k++){vec3 a=t[k],b=t[(k+1)%3];if((a.y-y)*(b.y-y)>0||a.y==b.y)continue;vec3 p=mix(a,b,(y-a.y)/(b.y-a.y));if(p.z>zmin)m=std::max(m,std::fabs(p.x));}return 200*m;};
  auto prof=[&](float y){float m=-9;for(auto&t:tr)for(int k=0;k<3;k++){vec3 a=t[k],b=t[(k+1)%3];if((a.y-y)*(b.y-y)>0||a.y==b.y)continue;vec3 p=mix(a,b,(y-a.y)/(b.y-a.y));if(std::fabs(p.x)<.05f)m=std::max(m,p.z);}return m;};
  vec3 i=H.P[LID_UP[0]],o=H.P[LID_UP[11]];float yT=-9,yB=9;for(int k:LID_UP)yT=std::max(yT,H.P[k].y);for(int k:LID_LO)yB=std::min(yB,H.P[k].y);
  printf("eye fissure %.1f x %.1f mm, tilt %.1f deg, intercanthal %.1f, R %.1f\n",100*length(o-i),100*(yT-yB),std::atan2(o.y-i.y,std::fabs(o.x-i.x))*180/PI,200*std::fabs(i.x),princess().eyeR*1000);
  vec3 lo(9,9,9),hi(-9,-9,-9);for(auto&f:H.F)if(f.grp==body)for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){lo=vmin(lo,H.P[f.v[k]]);hi=vmax(hi,H.P[f.v[k]]);}printf("mouth w %.1f h %.1f  y %.3f..%.3f\n",100*(hi.x-lo.x),100*(hi.y-lo.y),lo.y,hi.y);
  for(float y=5.6f;y<8.4f;y+=.1f)printf("y %.2f width(front) %.0f  all %.0f  profile z %.2f\n",y,wid(y,.35f),wid(y,-.2f),prof(y));}
