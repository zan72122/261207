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
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.60f);T("neck/measure-neck-height-decr",.25f);T("neck/measure-neck-circ-decr",.60f);T("neck/neck-scale-depth-decr",.35f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  #include "face_shape.inc"
  H.rig();
  // seated on the cushion, body eased towards the near side, travelling along +Z
  {vec3 pel=H.jc("joint-pelvis");H.world=xfT({-.01f,.665f,-.455f})*xfR({0,1,0},10*PI/180)*xfR({1,0,0},-5*PI/180)*xfS(.1f)*xfT(-pel);}
  H.rot("spine04",{1,0,0},-1);H.rot("spine03",{0,1,0},4);H.rot("spine02",{1,0,0},4);H.rot("spine01",{0,1,0},4);H.rot("neck01",{1,0,0},5);H.rot("neck02",{0,1,0},5);H.rot("neck03",{0,1,0},5);H.rot("head",{0,1,0},env01("HY",12));H.rot("head",{0,0,1},env01("HR",4));H.rot("head",{1,0,0},env01("HP",-3));
  H.rot("clavicle.R",{0,0,1},2);H.rot("clavicle.L",{0,0,1},-2);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  // both hands hold the reins above the lap: the far hand a little higher and further forward
  for(int k=0;k<2;k++){std::string sd=k?".R":".L";float s=k?-1:1;vec3 S=H.world.pt(H.jpos("upperarm01"+sd));vec3 wr=k?S+vec3(.060f,-.135f,.365f):S+vec3(-.045f,-.185f,.330f);
    vec3 fd=k?vec3(.36f,.18f,.90f):vec3(-.46f,.10f,.86f),pn=vec3(-s*.72f,-.60f,-.18f);fd=normalize(fd);pn=normalize(pn-fd*dot(pn,fd));
    armIK(H,sd,wi.pt(wr),wd({s*.55f,-.80f,-.25f}),wd(fd),wd(pn));curl(H,sd,2,k?40:44,56,30,2);curl(H,sd,3,k?47:52,60,34,0);curl(H,sd,4,k?53:58,62,36,-1);curl(H,sd,5,k?57:62,60,36,-3);{ // thumb: searched so that its pad rests on the side of the bent index finger
      auto W=[&](const char*n,bool tail){auto&b=H.B[H.b(std::string(n)+sd)];return H.world.pt(b.G.pt(tail?b.t:b.h));};H.solve();vec3 ts=normalize(W("finger2-1",0)-W("finger5-1",0));vec3 tgt=mix(W("finger2-2",0),W("finger2-2",1),.55f)+ts*.0165f+fd*.002f;auto lo=H.loc,gl=H.glob;float best=1e9f;int bq[4]={0};
      for(int a=-18;a<=45;a+=7)for(int b=0;b<=45;b+=9)for(int c=0;c<=45;c+=15)for(int e=-45;e<=45;e+=9){H.loc=lo;H.glob=gl;curl(H,sd,1,a,b,c,e);H.solve();vec3 tip=W("finger1-3",1),m=W("finger1-3",0);float d=length2(tip-tgt)*1e4f+.00012f*(a*a+b*b*.5f+c*c*.5f+e*e)+6*std::max(0.f,-dot(normalize(tip-m),normalize(fd+pn*.3f)));/* keep the thumb outside the finger */d+=2e2f*std::max(0.f,.013f-length(mix(m,tip,.5f)-mix(W("finger2-2",0),W("finger2-1",0),.3f)));d+=3e2f*std::max(0.f,dot(tip-W("finger2-2",0),normalize(wd(fd)))+.004f);/* and do not let it point past the knuckle */if(d<best){best=d;bq[0]=a;bq[1]=b;bq[2]=c;bq[3]=e;}}
      H.loc=lo;H.glob=gl;curl(H,sd,1,bq[0],bq[1],bq[2],bq[3]);printf("thumb%s %d %d %d %d cost %.2f\n",sd.c_str(),bq[0],bq[1],bq[2],bq[3],best);}
    p->palm[k]=wr+fd*.083f+pn*.026f;p->grip[k]=normalize(cross(fd,pn))*(float)s;}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  {Xf hd=H.world*H.B[H.b("head")].G;vec3 g=normalize(hd.vec(normalize(vec3(env01("GX",-.16f),env01("GY",.10f),1))));vec3 m=(p->eyeC[0]+p->eyeC[1])*.5f;vec3 look=m+g*3.f;for(int e=0;e<2;e++)p->eyeAxis[e]=normalize(look-p->eyeC[e]);printf("head eyes %.3f %.3f %.3f fwd %.2f %.2f %.2f gaze %.2f %.2f %.2f\n",m.x,m.y,m.z,hd.vec({0,0,1}).x*10,hd.vec({0,0,1}).y*10,hd.vec({0,0,1}).z*10,g.x,g.y,g.z);
    for(int k=0;k<2;k++)printf("palm %.3f %.3f %.3f\n",p->palm[k].x,p->palm[k].y,p->palm[k].z);}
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
  auto rim=std::make_shared<std::vector<std::vector<vec3>>>();for(int off:{0,125}){std::vector<vec3> k;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})k.push_back(H.P[i+off]);rim->push_back(k);}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.16f,.84f,lips+.09f*noise(mm*1.1f)+.05f*noise(mm*3.1f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.845f+.014f*mot+.010f*fine,.045f+.006f*mot,46.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.46f,noseT.y+.02f,eL.z+.02f},{.24f,.19f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.40f+nose*.26f+chin*.18f+ear*.45f+lid*.05f,0,1);
    lab.x-=.055f*red;lab.y+=.052f*red;lab.z-=22*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.018f*sh;lab.y+=.003f*sh;lab.z-=6*sh;
    {float t=(ax-std::fabs(eL.x)+.175f)/.445f;if(t>-.1f&&t<1.1f&&Q.z>.6f){float by=eL.y+.188f-.020f*(1-smooth(0,.42f,t))+.044f*std::sin(sat(t*1.15f)*PI*.60f)-.050f*smooth(.62f,1.05f,t);float bw=std::exp(-sqr((Q.y-by)/mix(.036f,.012f,smooth(.25f,1.f,t))))*smooth(-.06f,.22f,t)*smooth(1.04f,.80f,t);lab.x-=.060f*bw;lab.y+=.004f*bw;lab.z+=4*bw;}} // soft tint of the hair roots under the brow
    // soft brown line where the upper lashes are rooted, drawn out a little at the outer corner
    if(Q.z>.6f&&std::fabs(Q.y-eL.y)<.35f)for(auto&k:*rim){float d2=1e9f,at=0;int n=k.size();for(int i=0;i+1<n;i++){vec3 a=k[i],ab=k[i+1]-a;float t=sat(dot(Q-a,ab)/dot(ab,ab));float l=length2(Q-a-ab*t);if(l<d2){d2=l;at=(i+t)/(n-1);}}float w=mix(.010f,.024f,smooth(.05f,.85f,at));float g=std::exp(-d2/(w*w))*smooth(0.f,.25f,at);lab.x-=.30f*g;lab.y+=.012f*g;lab.z+=4*g;}
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone;fr*=.45f;lab.x-=.060f*fr;lab.y+=.018f*fr;lab.z+=7*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.022f*al;lab.y+=.014f*al;lab.z-=6*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.70f+.03f*fine,.112f,14.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.42f,.12f,16),.45f*seam);};col=mix(col,lipc,lips*.80f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.50f,.075f,55),.75f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));float powder=0;for(int sg=-1;sg<=1;sg+=2)powder+=G({sg*.36f,mix(noseT.y,eL.y,.35f),eL.z+.08f},{.26f,.24f,.36f});powder=sat(powder*1.15f)*(1-.7f*nose);/* velvety cheeks: the low moon would otherwise glitter on every small fold under the eyes */
    s.ior=1.44f;s.spec=1.35f-.75f*powder;s.rough=.47f-.06f*tz-.04f*eyeRing*(1-powder)+.10f*powder+.08f*fine*(1-powder);s.coat=(.24f+.26f*tz)*(1-.88f*powder);s.coatRough=.29f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000034f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000017f*(v2.f2-v2.f1);r+=.000030f*fbm(q*.8f,3);/* kept low: grazing moonlight exaggerates every bump */if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
static float lidRelief(const Human&H,vec3 Q){ // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<11;i++){vec3 p=H.P[LID_UP[i]+off],q=H.P[LID_UP[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  float t=(ax-x0)/(x1-x0);float yc=y+.030f+.052f*std::sin(PI*sat(t*.86f+.10f));float d=Q.y-yc;float m=smooth(-.10f,.18f,t)*smooth(1.30f,.98f,t);return m*(-.0075f*std::exp(-sqr(d/.0125f))+.0050f*std::exp(-sqr((d+.027f)/.018f))+.0040f*std::exp(-sqr((d-.034f)/.024f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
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
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.47f;float col=smooth(pup-.02f,pup+.17f,t+.09f*fib+.04f*fib2);
      vec3 inner=oklch(.64f,.060f,120),mid=oklch(.63f+.18f*fib+.13f*fib2,.045f,232),outer=oklch(.27f,.050f,262);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.90f,.010f,75),oklch(.84f,.030f,35),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.split=true;co.glint=env01("GL",2.f);co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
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
    // upper lashes: ~46 little families of 3-5 hairs whose tips lean together; roots leave the margin forward and a touch down, then sweep up
    const int G=46;for(int g=0;g<G;g++){float tg=(g+.5f+r.f(-.22f,.22f))/G;if(tg<.05f)continue;int nh=3+(r.f()<.6f)+(r.f()<.25f);vec3 lean(r.n(),r.n(),r.n());float gl=r.f(.90f,1.08f);
      for(int k=0;k<nh;k++){float t=sat(tg+((k+.5f)/nh-.5f)*.92f/G+r.f(-.003f,.003f));vec3 p=catmull(up,t);p+=normalize(C-p)*.0002f+upv*r.f(-.00025f,.00035f);float env=mix(.0050f,.0094f,smooth(.05f,.68f,t))*(1-.22f*smooth(.84f,1,t));float len=env*gl*(k==nh/2?1.f:r.f(.62f,.95f));
        float fan=mix(-.34f,.92f,std::pow(t,1.1f));vec3 d=normalize(fwd*.92f-upv*.10f+out*(fan-(t-tg)*G*.28f)+lean*.045f+vec3(r.n(),r.n(),r.n())*.03f);float cv=r.f(.92f,1.10f);std::vector<vec3> s;vec3 q=p;const int M=11;for(int i=0;i<=M;i++){s.push_back(q);q+=d*(len/M);float u=i/float(M);d=normalize(d+upv*((.055f+.20f*std::sin(PI*sat(u*1.05f)))*cv));}
        c.strand(s,[&](float x){return .000066f*std::pow(std::max(0.f,1-x*.97f),.62f);},r.f());}}
    const int GL=24;for(int g=0;g<GL;g++){float tg=(g+.5f+r.f(-.3f,.3f))/GL;if(tg<.12f)continue;int nh=2+(r.f()<.5f);for(int k=0;k<nh;k++){float t=sat(tg+(k-.5f*(nh-1))*.010f);vec3 p=catmull(lo,t);float len=mix(.0026f,.0052f,smooth(.1f,.8f,t))*r.f(.7f,1.08f);vec3 d=normalize(fwd*.86f-upv*.38f+out*(mix(-.28f,.75f,t)-(k-.5f*(nh-1))*.12f)+vec3(r.n(),r.n(),r.n())*.06f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<8;i++){s.push_back(q);q+=d*(len/7);d=normalize(d+upv*.045f+fwd*.02f);}c.strand(s,[&](float x){return .000034f*(1-x*.95f);},r.f());}}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0030f)+upv*(k.x*.0015f)+fwd*(k.z*.0012f);float n=noise(k*2.3f)*.00018f;q+=normalize(q)*n;q+=ci+out*.0016f-fwd*.0040f+upv*.0002f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.76f+.03f*noise(h.po*900.f),.042f,20);s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1500;k++){float t=std::pow(r.f(),.90f)*.94f;float w=r.f(-1,1);float th=mix(.041f,.010f,smooth(.25f,1.f,t))*smooth(-.12f,.12f,t+.02f);if(r.f()<.55f*smooth(.72f,1.f,t)||r.f()<.75f*smooth(.16f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.175f,.27f,t)),eL.y+env01("BY",.188f)-.020f*(1-smooth(0,.42f,t))+.044f*std::sin(sat(t*1.15f)*PI*.60f)-.050f*smooth(.62f,1.05f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.1f,.12f,smooth(0,.35f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000036f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.50f,.045f,62);s.hairSigma=hairSig(oklch(.40f,.045f,66));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);void buildWraps(World&w);
void buildPrincess(World&w,int f){buildSkin(w);buildEyes(w);buildLashes(w);if(f&1){buildDress(w);buildOrnaments(w);}if(f&4)buildWraps(w);if(f&2)buildHair(w);}
