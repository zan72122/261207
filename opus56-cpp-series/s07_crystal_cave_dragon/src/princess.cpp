// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
#include "dragon.h"
#define hairSig hairSigmaFromColor

static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0,float twist=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);if(k==1&&twist!=0)H.rot(n,d,twist);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}

// Fingertip pads found from the nail mask: the pad faces away from the nail. Solved numerically so that thumb and two fingers really touch the sweet.
struct Pad{int bone;vec3 c,n;};
static Pad fingerPad(Human&H,const std::string&s,int f){Pad p;p.bone=H.b("finger"+std::to_string(f)+"-3"+s);auto&b=H.B[p.bone];vec3 d=normalize(b.t-b.h);vec3 nl(0);int k=0;int body=H.gid["body"];for(auto&fc:H.F)if(fc.grp==body)for(size_t i=0;i<fc.v.size();i++){vec3 q=H.P[fc.v[i]]-b.h;float t=dot(q,d);if(length2(q)>.16f||t<0||length2(q-d*t)>sqr(.12f))continue;if(sampleMask(H.mNails,H.VT[fc.t[i]])>.5f){nl+=q-d*t;k++;}}
  p.n=-normalize(nl);vec3 q=b.h+d*(length(b.t-b.h)*.62f);float e=0;for(auto&fc:H.F)if(fc.grp==body)for(auto v:fc.v){vec3 r=H.P[v]-q;if(length2(r)<sqr(.13f)&&std::fabs(dot(r,d))<.05f)e=std::max(e,dot(r,p.n));}p.c=q+p.n*e;return p;}
struct FingerPose{float a[5][5];}; // flexion 1..3, spread, twist of the first joint (thumb opposition)
static void solvePinch(Human&H,const std::string&s,float gap,FingerPose&F){ // gap: thumb pad to finger pads, dm
  Pad pt=fingerPad(H,s,1),pi=fingerPad(H,s,2),pm=fingerPad(H,s,3);HandRest hr=handRest(H,s);std::vector<Bone> B0=H.B;std::array<vec3,5> d1;for(int f=0;f<5;f++){auto&b=H.B[H.b("finger"+std::to_string(f+1)+"-1"+s)];d1[f]=normalize(b.t-b.h);}(void)d1;
  auto fk=[&](int f,const float*a,vec3&c,vec3&n){ // forward kinematics in the rest frame of the hand
    Xf G;Pad&p=f==1?pt:f==2?pi:pm;for(int k=1;k<=3;k++){auto&b=B0[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+s)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,hr.pn));Xf R=xfR(ax,a[k-1]*PI/180);if(k==1)R=xfR(hr.pn,a[3]*PI/180)*R*xfR(d,a[4]*PI/180);G=G*xfT(b.h)*R*xfT(b.h*-1.f);}c=G.pt(p.c);n=normalize(G.vec(p.n));};
  FingerPose best=F;const FingerPose rest=F;auto cost=[&](const FingerPose&q){vec3 c1,n1,c2,n2,c3,n3;fk(1,q.a[0],c1,n1);fk(2,q.a[1],c2,n2);fk(3,q.a[2],c3,n3);vec3 m=(c2+c3)*.5f;vec3 d=m-c1;float l=length(d);d=d/std::max(1e-5f,l);float e=sqr((l-gap)*14)+sqr((length(c3-c2)-.175f)*9)+(1-dot(n1,d))*1.1f+(1+dot(n2,d))*.9f+(1+dot(n3,d))*.7f;
    for(int f=0;f<3;f++)for(int k=0;k<5;k++){float w=k==3?.0016f:k==4?(f?.02f:.0004f):.00022f;e+=w*sqr(q.a[f][k]-rest.a[f][k])*(f?1.f:.35f);if(k<3)e+=.01f*sqr(std::max(0.f,-2-q.a[f][k]));}return e;};
  Rng r(5);float cb=cost(best);for(int it=0;it<60000;it++){FingerPose q=best;float sc=20*std::pow(.02f,it/60000.f);int f=r.i(3),k=r.i(5);q.a[f][k]+=r.n()*sc;if(r.f()<.5f)q.a[r.i(3)][r.i(5)]+=r.n()*sc;float c=cost(q);if(c<cb){cb=c;best=q;}}F=best;
  vec3 c1,n1,c2,n2;fk(1,F.a[0],c1,n1);fk(2,F.a[1],c2,n2);printf("pinch cost %.4f gap %.3f dm\n",cb,length(c1-c2));for(int f=0;f<3;f++)printf("  f%d %.1f %.1f %.1f / %.1f tw %.1f\n",f+1,F.a[f][0],F.a[f][1],F.a[f][2],F.a[f][3],F.a[f][4]);vec3 dd=normalize(c2-c1);printf("  opposition %.2f %.2f\n",dot(n1,dd),-dot(n2,dd));}
static vec3 padWorld(Human&H,const Pad&p){return H.world.pt(H.B[p.bone].G.pt(p.c));}
static float E2(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.05f);T("neck/measure-neck-circ-decr",.25f);T("torso/measure-waist-circ-decr",.45f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  {const char*fn=getenv("FACE");FILE*f=fopen(fn?fn:(gData+"/face_shape.txt").c_str(),"r");char l[256];while(f&&fgets(l,256,f)){char n[200];float v;if(l[0]=='#'||sscanf(l,"%199s %f",n,&v)!=2)continue;std::string q=n;if(q.find('@')!=std::string::npos)LR(q,v);else T(n,v);}if(f)fclose(f);}
  { // The smile target pinches a hard wrinkle beside each mouth corner; relax the skin there (lip edge and mouth interior stay put) into a soft dimple.
    int body=H.gid["body"];std::vector<float> lip(H.P.size(),0);std::vector<std::vector<uint32_t>> nb(H.P.size());vec3 c[2]={vec3(-1e9f),vec3(1e9f)};
    for(auto&f:H.F)if(f.grp==body){size_t n=f.v.size();for(size_t k=0;k<n;k++){uint32_t v=f.v[k];lip[v]=std::max(lip[v],std::max(sampleMask(H.mLips,H.VT[f.t[k]]),sampleMask(H.mMouth,H.VT[f.t[k]])));nb[v].push_back(f.v[(k+1)%n]);nb[v].push_back(f.v[(k+n-1)%n]);if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){if(H.P[v].x>c[0].x)c[0]=H.P[v];if(H.P[v].x<c[1].x)c[1]=H.P[v];}}}
    const float R=E2("MR",.19f),A=E2("MA",.70f);int IT=(int)E2("MI",5);std::vector<std::pair<uint32_t,float>> z;for(size_t v=0;v<H.P.size();v++)if(nb[v].size()&&lip[v]<.35f){float d=std::min(length(H.P[v]-c[0]),length(H.P[v]-c[1]));if(d<R*2)z.push_back({(uint32_t)v,A*std::exp(-sqr(d/R))});}
    for(int it=0;it<IT;it++){auto P0=H.P;for(auto&[v,k]:z){vec3 m(0);for(auto n:nb[v])m+=P0[n];H.P[v]=mix(P0[v],m/float(nb[v].size()),k);}}
    printf("mouth corners %.3f %.3f %.3f / %.3f, %zu skin points relaxed\n",c[0].x,c[0].y,c[0].z,c[1].x,z.size());}
  H.rig();
  { // fingertips: the slimming targets sharpen them into cones; give each last joint a round, softly padded end
    const float K=E2("TIPK",1.f);int body=H.gid["body"];std::vector<char> in(H.P.size(),0);for(auto&f:H.F)if(f.grp==body)for(auto v:f.v)in[v]=1;
    for(const char*sd:{".L",".R"})for(int f=1;f<=5;f++){int bi=H.b("finger"+std::to_string(f)+"-3"+sd);vec3 h=H.B[bi].h,d=normalize(H.B[bi].t-h);std::vector<std::array<float,3>> q;std::vector<uint32_t> id;float tm=0;
      for(size_t v=0;v<H.P.size();v++)if(in[v]){float w=0;for(auto&e:H.wt[v])if(e.first==bi)w+=e.second;if(w<.35f)continue;vec3 r=H.P[v]-h;float t=dot(r,d);q.push_back({t,length(r-d*t),w});id.push_back(v);tm=std::max(tm,t);}
      float R=0;int n=0;for(auto&e:q){float u=e[0]/tm;if(u>.30f&&u<.60f){R+=e[1];n++;}}if(!n)continue;R/=n;if(f==1&&getenv("TIPS")){printf("tip %s len %.3f R %.3f:",sd,tm,R);for(auto&e:q)printf(" %.2f/%.3f",e[0]/tm,e[1]);printf("\n");}
      for(size_t k=0;k<q.size();k++){float u=q[k][0]/tm,r=q[k][1];if(u<.45f||r<.004f)continue;float x=sat((u-.45f)/.55f),want=R*.96f*std::pow(std::max(0.f,1-std::pow(x,3.2f)),.5f);if(want>r){float m=mix(1.f,want/r,K*smooth(.45f,.62f,u));m=std::min(m,1.7f);vec3 b=h+d*q[k][0];H.P[id[k]]=b+(H.P[id[k]]-b)*m;}}}}
  // kneeling: the pelvis is lowered, legs stay hidden under the gown. Body faces the dragon, turned about 50 deg from the camera axis.
  const float YAW=58;H.world=xfR({0,1,0},YAW*PI/180)*xfS(.1f);{vec3 pv=H.world.pt(H.jc("joint-pelvis"));H.world=xfT(vec3(gPrincessAt.x,.330f,gPrincessAt.z)-pv)*H.world;}
  auto LRr=[&](const char*b,vec3 ax,float d){H.rot(b,ax,d);};
  LRr("spine05",{1,0,0},8);LRr("spine04",{1,0,0},6);LRr("spine03",{1,0,0},4);LRr("spine02",{1,0,0},2);LRr("spine01",{1,0,0},3);
  LRr("neck01",{1,0,0},-3);LRr("neck02",{0,1,0},-1);LRr("neck03",{1,0,0},-3);LRr("head",{0,1,0},E2("HY",8));LRr("head",{0,0,1},E2("HZ2",5));LRr("head",{1,0,0},E2("HX",-5));
  H.rot("clavicle.R",{0,0,1},-3);H.rot("clavicle.R",{0,1,0},16);H.rot("clavicle.L",{0,0,1},2);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  const bool test=getenv("STUDIO")!=nullptr; // form check: arms down, gaze straight
  // right hand (camera side) offers the candy between thumb and index finger
  if(!test){FingerPose fp={{{16,14,16,14},{44,38,16,2},{48,36,16,0},{40,34,20,-3},{34,30,18,-9}}};solvePinch(H,".R",.355f,fp);Pad pt=fingerPad(H,".R",1),pi=fingerPad(H,".R",2),pm=fingerPad(H,".R",3);
    for(int f=1;f<=5;f++)curl(H,".R",f,fp.a[f-1][0],fp.a[f-1][1],fp.a[f-1][2],fp.a[f-1][3],fp.a[f-1][4]);
    vec3 fd=normalize(vec3(.86f,.36f,.10f)),pn=normalize(vec3(.0f,.46f,-.82f));pn=normalize(pn-fd*dot(fd,pn));vec3 wr=gCandy-fd*.13f;
    for(int it=0;it<6;it++){armIK(H,".R",wi.pt(wr),wd({-.25f,-.85f,.45f}),wd(fd),wd(pn));H.solve();vec3 c=padWorld(H,pt)*.5f+(padWorld(H,pi)+padWorld(H,pm))*.25f;wr+=gCandy-c;if(it==5)printf("pinch centre error %.4f m\n",length(c-gCandy));}}
  // left hand: open palm in her lap, holding the other sweets
  if(!test){vec3 fd=normalize(vec3(.86f,.06f,.26f));vec3 pn=normalize(vec3(-.08f,.90f,.44f));pn=normalize(pn-fd*dot(fd,pn));vec3 wr(-.205f,.535f,.045f);armIK(H,".L",wi.pt(wr),wd({-.30f,-.55f,-.75f}),wd(fd),wd(pn));curl(H,".L",2,14,20,12,3);curl(H,".L",3,16,22,13,0);curl(H,".L",4,18,24,14,-2);curl(H,".L",5,20,26,15,-5);curl(H,".L",1,-10,10,8,-30);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;}
  vec3 look=mix(dragonEyes(),gCandy,.35f);for(int e=0;e<2;e++){p->eyeAxis[e]=normalize(look-p->eyeC[e]);if(test)p->eyeAxis[e]=normalize(H.world.vec(H.B[H.b("head")].G.vec({0,-.02f,1})));vec3 l=xfInv(H.world*H.B[H.b("head")].G).vec(p->eyeAxis[e]);l=normalize(l);printf("gaze in head: lateral %.1f vertical %.1f deg\n",std::atan2(l.x,l.z)*180/PI,std::asin(l.y)*180/PI);}
  return *p;}
vec3 leftPalm(vec3&n){Human&H=princess().H;auto J=[&](const char*k){return H.world.pt(H.jpos(k));};HandRest r=handRest(H,".L");H.solve();n=normalize(H.world.vec(H.B[H.b("wrist.L")].G.vec(r.pn)));vec3 w=J("wrist.L"),k=(J("finger2-1.L")+J("finger5-1.L"))*.5f;return mix(w,k,.74f)+n*.013f;}
std::string poseKey(){static std::string k;if(k.size())return k;uint32_t h=5;for(auto&p:princess().H.W){int q[3]={(int)(p.x*20000),(int)(p.y*20000),(int)(p.z*20000)};for(int v:q)h=hashc(h,v);}char b[16];snprintf(b,16,"p%08x",h);return k=b;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
float scalpMask(vec3 Q);
static void buildSkinMat(World&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0,hand=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.30f,.62f,lips+.06f*noise(mm*1.7f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.862f+.010f*mot+.010f*fine,.050f+.005f*mot,52.f-4*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.50f,noseT.y+.05f,eL.z+.02f},{.22f,.18f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.55f+nose*.34f+chin*.26f+ear*.55f+lid*.25f,0,1);
    lab.x-=.045f*red;lab.y+=.045f*red;lab.z-=24*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(K.k==1)hand=std::max(hand,smooth(1.35f,.55f,std::sqrt(l2)));if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.050f*knr;lab.y+=.040f*knr;lab.z-=17*knr;
    if(hand>0){float ml=fbm(Q*4.2f+vec3(3),3),fl=fbm(Q*13.f+vec3(8),3);lab.x+=hand*(.016f*ml+.012f*fl);lab.y+=hand*(.010f-.012f*ml+.008f*fl);lab.z-=hand*(5+7*ml);} // living skin on the back of the hand: uneven, a little pinker
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.045f*sh;lab.y+=.018f*sh;lab.z-=20*sh;
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone;lab.x-=.080f*fr;lab.y+=.024f*fr;lab.z+=7*fr;}
     vec3 bm(-.47f,lipC.y+.13f,0);float d=length(vec2(Q.x-bm.x,Q.y-bm.y));if(Q.z>.5f){float b=1-smooth(.0030f,.0098f,d+.0012f*noise(mm*2.1f));lab.x-=.20f*b;lab.y+=.018f*b;} // beauty mark
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.022f,.060f,.050f});lab.x-=.022f*al;lab.y+=.010f*al;lab.z-=5*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.615f+.03f*fine,.118f,17.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.42f,.12f,16),.45f*seam);};col=mix(col,lipc,lips*.88f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.44f,.065f,46),.85f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.62f,.80f,lips);s.sssMfp=mix(vec3(1.35f,.62f,.38f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.1f;s.rough=.47f-.06f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.42f+.40f*tz+.34f*sat(cheek)+.25f*sh+.18f*sat(chin);s.coatRough=.215f-.030f*tz-.020f*sat(cheek)+.05f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.27f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.075f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=(1-smooth(.0002f,.0006f,h.pix))*mix(.12f,1.f,smooth(.10f,.70f,std::fabs(dot(h.ns,h.wo)))); /* foreshortened relief is averaged out, else a turned-away cheek looks wrinkled */float pore=.000062f*sat(.30f+tz+.8f*cheek+.5f*hand);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000034f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}if(hand>.02f){vec3 k(q.x*.62f+q.z*.38f,q.y*.80f-q.x*.30f,q.z*.7f);float a=1-std::fabs(2*noise(k*vec3(1.1f,3.6f,1.4f)))*1.6f,b=1-std::fabs(2*noise(k*vec3(3.4f,1.2f,2.6f)+vec3(5)))*1.6f;r-=hand*.000030f*(std::max(0.f,a)+std::max(0.f,b));}return (r-.00021f*crease)*(1-nail)+.00016f*nail;};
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
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0064f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.435f;float col=smooth(pup-.10f,pup+.17f,t+.17f*fib+.12f*fib2+.05f*std::sin(a*3+1.3f));
      vec3 inner=oklch(.64f,.058f,102),mid=oklch(.60f+.20f*fib+.15f*fib2,.082f,232),outer=oklch(.24f,.070f,262);vec3 c=mix(inner,mid,col);c=mix(c,outer,smooth(.66f,.99f,t+.06f*fib));c=c*(1+.65f*fib2*(1-smooth(.8f,1.f,t)))*mix(.70f,1.55f,smooth(.45f,-.80f,p.y/ri)); /* light gathered by the cornea pools in the lower iris */c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.90f,.010f,75),oklch(.84f,.030f,35),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));c=c*mix(vec3(1),oklch(.90f,.022f,40),smooth(.10f,.62f,p.y/R)); /* the lid and its lashes always shade the top of the globe */s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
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
    std::vector<vec4> tuft;for(float t=0;t<1.02f;t+=r.f(.016f,.030f))tuft.push_back(vec4(t,r.f(.80f,1.12f),r.n()*.05f,r.n()*.05f)); // position, length, lean
    for(int k=0;k<300;k++){float t=sat((k+r.f(-.45f,.45f))/300.f);if(r.f()<.75f*(1-smooth(.02f,.22f,t))||r.f()<.55f*smooth(.72f,.96f,t))continue;/* airy outer corner: seen edge-on it must not clot into a wing */
      vec4 g=tuft[0];for(auto&q:tuft)if(std::fabs(q.x-t)<std::fabs(g.x-t))g=q;vec3 p=catmull(up,t);p+=normalize(C-p)*.00015f+upv*r.f(-.0004f,.0005f);
      float len=mix(.0038f,.0112f,smooth(.02f,.66f,t))*(1-.36f*smooth(.78f,1,t))*g.y*(r.f()<.22f?r.f(.45f,.75f):r.f(.84f,1.06f));vec3 tip=catmull(up,sat(g.x));vec3 lean=(tip-p)*(1/std::max(.004f,len));
      vec3 d=normalize(fwd*.86f+upv*(.10f+g.w)+out*(mix(-.38f,.85f,t)+g.z)+lean*.85f+vec3(r.n(),r.n(),r.n())*.045f);float cu=r.f(.80f,1.15f);std::vector<vec3> st;vec3 q=p;for(int i=0;i<9;i++){st.push_back(q);q+=d*(len/8);d=normalize(d+upv*(cu*(.10f+.040f*i)));}c.strand(st,[&](float x){return .000092f*std::pow(1-x*.97f,.60f);},r.f());}
    for(int k=0;k<95;k++){float t=(k+r.f(-.5f,.5f))/95.f;t=mix(.08f,1.f,sat(t));float tg=(std::floor(t*24)+.5f)/24;vec3 p=catmull(lo,t);float len=mix(.0024f,.0050f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+(catmull(lo,tg)-p)*(.7f/len)+vec3(r.n(),r.n(),r.n())*.07f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000045f*(1-x*.95f);},r.f());}}
  // tear meniscus: a thin bead of water where the lower lid meets the globe
  {static Material tm;tm=Material();tm.name="tear";tm.kind=MK::DIELECTRIC;Medium wm;wm.ior=1.336f;tm.medium=w.s.medium(wm);tm.eval=[](const Hit&,Surf&s){s.rough=.01f;};int mt=w.s.mat(tm);
   for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> lo;for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);std::vector<vec3> q;for(int k=0;k<=60;k++){vec3 d=catmull(lo,mix(.10f,.97f,k/60.f))-P.eyeC[e];float l=length(d);q.push_back(P.eyeC[e]+d*((std::min(l,P.eyeR+.0006f)*.35f+(P.eyeR+.00005f)*.65f)/l));}
     w.s.add(sweep(q,[](float t,float th){float k=std::sin(PI*sat(t*.98f+.01f));float a=.00042f*std::sqrt(std::max(.02f,k));return vec2(a*std::cos(th),a*std::sin(th));},160,12,false),mt);}}
  // caruncle
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f; // local frame: x lateral, y up, z forward. A flat pale fold (plica) fills the corner behind a small rosy caruncle, joined smoothly
    auto f=[&](vec3 q){auto el=[&](vec3 c,vec3 a){vec3 k=(q-c)/a;float l=length(k);return (l-1)*std::min(a.x,std::min(a.y,a.z))*(l>1e-4f?1.f:1.f);};float a=el({.0020f,.0002f,-.0060f},{.0036f,.0042f,.0021f}),b=el({.0008f,.0003f,-.0036f},{.0022f,.0021f,.0017f});float k=.0014f,h=std::max(0.f,k-std::fabs(a-b))/k;return std::min(a,b)-h*h*k*.25f+.00010f*noise(q*900.f);};
    Mesh b=meshSDF(f,{-.0030f,-.0050f,-.0090f},{.0085f,.0055f,-.0012f},.00016f,1.25f,true);b.UV.resize(b.P.size());for(size_t v=0;v<b.P.size();v++){vec3 q=b.P[v];b.UV[v]={sat((q.x+.0010f)/.0060f),0};b.P[v]=ci+out*q.x+upv*q.y+fwd*q.z;}if(e==1)for(auto&t:b.F)std::swap(t[1],t[2]);b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=mix(oklch(.73f,.075f,22),oklch(.84f,.034f,30),smooth(.20f,.62f,h.uv.x+.10f*noise(h.po*700.f)));s.rough=.38f;s.coat=.8f;s.coatRough=.10f;s.coatIor=1.36f;s.spec=.5f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1150;k++){float t=std::pow(r.f(),.90f)*.94f;float w=r.f(-1,1);float th=mix(.054f,.012f,smooth(.30f,1.f,t))*smooth(-.12f,.12f,t+.02f);if(r.f()<.55f*smooth(.72f,1.f,t)||r.f()<.75f*smooth(.16f,0.f,t))continue;float ax=std::fabs(eL.x);vec3 Q(sg*(ax+mix(-.175f,.27f,t)),eL.y+.232f+.062f*std::sin(sat(t*1.15f)*PI*.60f)-.070f*smooth(.62f,1.05f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(1.1f,.12f,smooth(0,.35f,t))-.55f*w*smooth(.2f,.6f,t)-.25f*smooth(.6f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.08f);d=normalize(d-n*dot(d,n)+n*.22f);float len=mix(.0050f,.0072f,smooth(0,.3f,t))*(1-.55f*smooth(.7f,1,t))*r.f(.7f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f-Y*.02f);}br.strand(st,[&](float x){return .000046f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,55);s.hairSigma=hairSig(oklch(.25f,.040f,50));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,int f){buildSkin(w);buildEyes(w);buildLashes(w);if(f&1){buildDress(w);buildOrnaments(w);}if((f&2)&&!getenv("NOHAIR"))buildHair(w);
  {Human&H=princess().H;for(const char*n:{"finger1-3.R","finger2-3.R","finger3-3.R","finger4-3.R","finger5-3.R"}){auto&b=H.B[H.b(n)];vec3 t=H.world.pt(b.G.pt(b.t));printf("%s tip %.3f %.3f %.3f\n",n,t.x,t.y,t.z);}}
}
void debugCatch(vec3 cam,vec3 L){Princess&P=princess();for(int e=0;e<2;e++){vec3 g=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),g)),y=cross(g,x),C=P.eyeC[e];float R=P.eyeR,ri=.533f*R,rc=ri*1.05f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);float zc=std::sqrt(R*R-rc*rc)-.00012f;float best=1e9f;vec3 bl;for(int i=0;i<200;i++)for(int j=0;j<200;j++){float u=(i-100)/100.f*rc,v=(j-100)/100.f*rc;if(u*u+v*v>rc*rc)continue;float z=zc+std::sqrt(Rc*Rc-u*u-v*v)-(Rc-bul);vec3 p=C+x*u+y*v+g*z;vec3 n=normalize(x*u+y*v+g*std::sqrt(Rc*Rc-u*u-v*v));vec3 d=normalize(p-cam);vec3 r=reflect(d,n);float a=std::acos(clampf(dot(r,normalize(L-p)),-1,1))*180/PI;if(a<best){best=a;bl=vec3(u,v,z)/ri;}}
  printf("eye%d C %.3f %.3f %.3f gaze %.2f %.2f %.2f  catch err %.1f deg at iris (%.2f,%.2f)\n",e,C.x,C.y,C.z,g.x,g.y,g.z,best,bl.x,bl.y);}}
