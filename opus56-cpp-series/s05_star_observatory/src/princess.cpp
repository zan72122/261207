#include <set>
// princess.cpp — character: morph selection, pose (IK), skin, eyes, lashes, brows
#include "world.h"
#include "human.h"
#include "bsdf.h"
#include <fstream>
#include <sstream>
#define hairSig hairSigmaFromColor
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0){HandRest h=handRest(H,s);for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+s;auto&b=H.B[H.b(n)];vec3 d=normalize(b.t-b.h);vec3 ax=normalize(cross(d,h.pn));float a=k==1?a1:(k==2?a2:a3);H.rot(n,ax,a);if(k==1&&spread!=0)H.rot(n,h.pn,spread);}}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
static const vec3 kF(std::sin(PRINCESS_YAW*PI/180),0,std::cos(PRINCESS_YAW*PI/180)),kL(kF.z,0,-kF.x);   // her forward / her left, world
extern const vec3 PRINCESS_POS(-.62f,0,.45f);
extern const JarPose HERO_JAR{PRINCESS_POS+kF*.385f+kL*.038f+vec3(0,1.140f,0),normalize(vec3(0,1,0)+kF*.05f+kL*.02f)};
extern const vec3 HERO_STAR(PRINCESS_POS+kF*.415f+kL*.030f+vec3(0,1.462f,0));
// grasp closure: bend each joint from its open pose until that phalanx touches the jar (capsule vs. SDF), then move on to the next joint
static void graspFinger(Human&H,const std::string&s,int f,const float open[3],const float lim[3],float spread,float rad){
  HandRest h=handRest(H,s);int id[3];vec3 ax[3];Xf base[3];for(int k=0;k<3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k+1)+s;id[k]=H.b(n);auto&b=H.B[id[k]];vec3 d=normalize(b.t-b.h);ax[k]=normalize(cross(d,h.pn));base[k]=k==0?xfR(h.pn,spread*PI/180):Xf();}
  float a[3]={open[0],open[1],open[2]};auto apply=[&]{for(int k=0;k<3;k++)H.loc[id[k]]=base[k]*xfR(ax[k],a[k]*PI/180);H.solve();};
  auto gap=[&](int from){float g=1e9f;for(int k=from;k<3;k++){auto&b=H.B[id[k]];vec3 p=H.world.pt(b.G.pt(b.h)),q=H.world.pt(b.G.pt(b.t));for(int i=1;i<=5;i++)g=std::min(g,heroJarSDF(mix(p,q,i/5.f))-rad*(k==2&&i==5?.8f:1));}return g;};
  for(int k=0;k<3;k++){for(;a[k]<lim[k];a[k]+=1){apply();if(gap(k)<=0)break;}}
  apply();printf("grasp %s f%d  %.0f %.0f %.0f gap %.4f\n",s.c_str(),f,a[0],a[1],a[2],gap(0));}
// ---- face sculpting, driven by data/face.txt (all lengths in mm, origin = midpoint between the untouched eye centres) ----
//  T name w | LR name(@=l/r) w      MakeHuman CC0 morph targets
//  SCALE x y z  rx ry rz  sx sy sz   local scaling around a point with gaussian support (mirrored when x!=0)
//  MOVE  x y z  rx ry rz  dx dy dz   local shift with gaussian support (mirrored)
//  EYE key value                     almond-shaped lid fit onto the eyeball (see EyeP)
// lid margin loop of the skin mesh, inner -> outer corner, [her left, her right]
constexpr int NLID=14;static const int LID_UP[2][NLID]={{6850,6847,6886,6844,6841,6838,6785,6784,6790,6793,6796,6799,6802,6805},{66,63,102,60,57,54,1,0,6,9,12,15,18,21}},LID_LO[2][NLID]={{6853,6856,6837,11695,6834,6831,6828,6825,6820,6817,6814,11693,6811,6808},{69,72,53,5080,50,47,44,41,36,33,30,5078,27,24}};
struct EyeP{std::map<std::string,float> v;float operator[](const char*k)const{auto i=v.find(k);if(i==v.end()){printf("EYE %s missing\n",k);exit(1);}return i->second;}};
static EyeP gEye;
static float upLid(float t){ // 0 inner corner .. 1 outer corner -> 0..1 lid height: apex slightly inside of the middle, full towards the outer third
  float a=std::pow(sat(t),.62f),b=std::pow(sat(1-t),.80f);return a*b/(std::pow(.437f,.62f)*std::pow(.563f,.80f));}
static float loLid(float t){float a=std::pow(sat(t),.95f),b=std::pow(sat(1-t),.70f);return a*b/(std::pow(.576f,.95f)*std::pow(.424f,.70f));}
static void sculptFace(Human&H,Princess&P){
  std::ifstream in(getenv("FACE")?std::string(getenv("FACE")):gData+"/face.txt");if(!in){printf("no face.txt\n");exit(1);}
  std::string l;struct Op{int k;vec3 c,r,d;};std::vector<Op> ops;
  while(std::getline(in,l)){auto h=l.find('#');if(h!=std::string::npos)l=l.substr(0,h);std::istringstream s(l);std::string c,n;if(!(s>>c))continue;
    if(c=="T"){float w;s>>n>>w;H.target(n,w);}else if(c=="LR"){float w;s>>n>>w;for(const char*q:{"l","r"}){auto m=n;m.replace(m.find('@'),1,q);H.target(m,w);}}
    else if(c=="EYE"){float w;s>>n>>w;gEye.v[n]=w;}
    else if(c=="SCALE"||c=="MOVE"){Op o;o.k=c=="MOVE";s>>o.c.x>>o.c.y>>o.c.z>>o.r.x>>o.r.y>>o.r.z>>o.d.x>>o.d.y>>o.d.z;if(!s){printf("bad line: %s\n",l.c_str());exit(1);}ops.push_back(o);}
    else{printf("face.txt: %s?\n",c.c_str());exit(1);}}
  const vec3 O(0,H.jc("joint-l-eye").y,H.jc("joint-l-eye").z);
  auto toMM=[&](vec3 p){return (p-O)*100.f;};auto fromMM=[&](vec3 q){return q/100.f+O;};
  for(auto&o:ops){int sides=o.c.x!=0?2:1;pfor(H.P.size(),[&](size_t i){if(H.P[i].y<4.6f)return;vec3 q=toMM(H.P[i]),dq(0);for(int s=0;s<sides;s++){float m=s?-1.f:1.f;vec3 c(o.c.x*m,o.c.y,o.c.z);vec3 e=(q-c)/o.r;float w=std::exp(-.5f*dot(e,e));if(o.k)dq+=vec3(o.d.x*m,o.d.y,o.d.z)*w;else dq+=(q-c)*(o.d-vec3(1))*w;}H.P[i]=fromMM(q+dq);},256);}
  // eyelids: put the lid margins on an almond drawn on the eyeball, carry the surrounding skin along (gaussian RBF, solved exactly at the margins)
  auto&E=gEye;for(int e=0;e<2;e++){float m=e?-1.f:1.f;float R=E["R"];vec3 C(m*E["ipd"]*.5f,E["cy"],E["cz"]);P.eyeC[e]=fromMM(C);P.eyeR=R*.001f;
    vec2 a(E["en"],E["enY"]),b(E["ex"],E["exY"]);float down=R*std::sin((getenv("GAZE")?0.f:E["pitch"])*PI/180);float UP=E["up"]-.80f*down,LO=E["lo"]+.35f*down;
    // margin rides on the globe; towards the corners it leaves it: the inner canthus sits well forward, the outer one wraps back
    auto onBall=[&](float x,float y,float lift){float dx=x-C.x*m,dy=y-C.y;float z=std::sqrt(std::max(0.f,sqr(R+lift)-dx*dx-dy*dy));return vec3(m*x,y,C.z+smax(z,dx<0?E["zin"]:E["zout"],2.5f));};
    std::vector<int> id;std::vector<vec3> dst;auto px=[&](int i){return std::fabs(toMM(H.P[i]).x);};float x0=px(LID_UP[e][0]),x1=px(LID_UP[e][NLID-1]);
    for(int i=0;i<NLID;i++){float t=sat((px(LID_UP[e][i])-x0)/(x1-x0));vec2 p=a*(1-t)+b*t;p.y+=.45f+UP*upLid(t);id.push_back(LID_UP[e][i]);dst.push_back(onBall(p.x,p.y,E["lift"]));}
    for(int i=0;i<NLID;i++){float t=sat((px(LID_LO[e][i])-x0)/(x1-x0));vec2 p=a*(1-t)+b*t;p.y-=.35f+LO*loLid(t);id.push_back(LID_LO[e][i]);dst.push_back(onBall(p.x,p.y,E["lift"]*.8f));}
    int N=id.size();std::vector<vec3> src(N);for(int i=0;i<N;i++)src[i]=toMM(H.P[id[i]]);float s2=2*sqr(E["fall"]);
    std::vector<double> A(N*N);std::vector<std::array<double,3>> B(N);for(int i=0;i<N;i++){for(int j=0;j<N;j++)A[i*N+j]=std::exp(-length2(src[i]-src[j])/s2)+(i==j?.02:0);for(int k=0;k<3;k++)B[i][k]=dst[i][k]-src[i][k];}
    for(int i=0;i<N;i++){int pv=i;for(int r=i+1;r<N;r++)if(std::fabs(A[r*N+i])>std::fabs(A[pv*N+i]))pv=r;if(pv!=i){for(int k=0;k<N;k++)std::swap(A[i*N+k],A[pv*N+k]);std::swap(B[i],B[pv]);}for(int r=0;r<N;r++)if(r!=i){double f=A[r*N+i]/A[i*N+i];if(f==0)continue;for(int k=i;k<N;k++)A[r*N+k]-=f*A[i*N+k];for(int k=0;k<3;k++)B[r][k]-=f*B[i][k];}}
    std::vector<vec3> W(N);for(int i=0;i<N;i++)W[i]=vec3(B[i][0]/A[i*N+i],B[i][1]/A[i*N+i],B[i][2]/A[i*N+i]);
    pfor(H.P.size(),[&](size_t i){vec3 q=toMM(H.P[i]);if(q.x*m<2||std::fabs(q.y)>60||q.z<-25)return;vec3 d(0);for(int j=0;j<N;j++){float r2=length2(q-src[j]);if(r2<s2*9)d+=W[j]*std::exp(-r2/s2);}
      H.P[i]=fromMM(q+d);},256);
    // keep every lid vertex outside the ball
    pfor(H.P.size(),[&](size_t i){vec3 q=toMM(H.P[i]);vec3 d=q-C;float r=length(d);if(d.z>R*.05f&&r<R+E["lift"]*.75f&&r>R*.72f)H.P[i]=fromMM(C+d*((R+E["lift"]*.75f)/r));},256);}
}
Princess& princess(){static Princess*p=nullptr;if(p)return *p;p=new Princess;Human&H=p->H;H.load();
  auto T=[&](const char*n,float w){H.target(n,w);};auto LR=[&](std::string n,float w){for(const char*s:{"l","r"}){std::string q=n;size_t k=q.find('@');q.replace(k,1,s);H.target(q,w);}};
  // body: slender adult proportions
  T("macro/universal-female-young-averagemuscle-averageweight",.55f);T("macro/universal-female-young-averagemuscle-minweight",.45f);T("macro/caucasian-female-young",.62f);T("macro/asian-female-young",.38f);T("macro/female-young-averagemuscle-averageweight-idealproportions",.55f);
  T("neck/neck-scale-horiz-decr",.35f);T("neck/neck-scale-vert-incr",.35f);T("neck/measure-neck-circ-decr",.30f);T("torso/measure-waist-circ-decr",.45f);T("breast/breast-point-decr",1.f);T("torso/measure-bust-circ-decr",.25f);T("torso/measure-shoulder-dist-decr",.25f);LR("hands/@-hand-fingers-length-incr",.35f);LR("hands/@-hand-fingers-diameter-decr",.45f);LR("arms/@-upperarm-fat-decr",.3f);
  sculptFace(H,*p);
  H.rig();
  H.world=xfT(PRINCESS_POS)*xfR({0,1,0},PRINCESS_YAW*PI/180)*xfS(.1f);
  float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);H.world=H.world*xfT({0,-ymin+.45f,0});
  // pose: weight settled, chest lifted, head inclined towards the star
  H.rot("spine03",{0,1,0},2);H.rot("spine02",{1,0,0},-1.5f);H.rot("spine01",{1,0,0},2);H.rot("neck01",{1,0,0},6);H.rot("neck02",{1,0,0},4);H.rot("neck03",{0,0,1},-2.5f);H.rot("head",{0,0,1},-4.5f);H.rot("head",{1,0,0},-1);
  H.rot("clavicle.R",{0,1,0},8);H.rot("clavicle.L",{0,1,0},-8);
  Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};const vec3 up=HERO_JAR.up;
  { // right hand (camera side): a chalice hold under the foot of the jar, fingers spreading to the far side
    vec3 fd=normalize(kF*.80f+kL*.62f+up*.10f),pn=normalize(up*.96f+kL*.22f-kF*.10f);fd=normalize(fd-pn*dot(fd,pn));
    vec3 palm=HERO_JAR.base-up*.0265f-kL*.006f;vec3 wr=palm-fd*.092f;
    armIK(H,".R",wi.pt(wr),wd(-kL*.55f-vec3(0,.9f,0)-kF*.35f),wd(fd),wd(pn));
    const float o1[3]={-20,2,1},o2[3]={-13,4,3},l2[3]={52,64,42};graspFinger(H,".R",2,o1,l2,5,.0076f);graspFinger(H,".R",3,o2,l2,1,.0078f);graspFinger(H,".R",4,o2,l2,-3,.0074f);const float o5[3]={-4,6,4},l5[3]={48,60,40};graspFinger(H,".R",5,o5,l5,-8,.0066f);
    curl(H,".R",1,14,6,6,-20);}
  { // left hand (far side): cupped under the foot from the far side, so that the body of the jar stays free against the dark
    vec3 pn=normalize(up*.78f-kL*.62f-kF*.06f),fd=normalize(kF*.86f-kL*.10f+up*.34f);fd=normalize(fd-pn*dot(fd,pn));
    vec3 palm=HERO_JAR.base+kL*.044f-up*.036f-kF*.004f;vec3 wr=palm-fd*.088f;
    armIK(H,".L",wi.pt(wr),wd(kL*.62f-vec3(0,.85f,0)-kF*.35f),wd(fd),wd(pn));
    const float o2[3]={-4,4,3},l2[3]={62,72,48};graspFinger(H,".L",2,o2,l2,-3,.0076f);graspFinger(H,".L",3,o2,l2,0,.0078f);graspFinger(H,".L",4,o2,l2,2,.0074f);const float l5[3]={22,24,16};graspFinger(H,".L",5,o2,l5,4,.0066f);
    curl(H,".L",1,6,10,12,-6);}
  H.skin();
  // eyes
  for(int e=0;e<2;e++)p->eyeC[e]=H.toWorld(p->eyeC[e],"head");
  vec3 look=HERO_STAR;if(getenv("GAZE")){Xf hd=H.world*H.B[H.b("head")].G;vec3 f=normalize(hd.vec({0,0,1}));look=(p->eyeC[0]+p->eyeC[1])*.5f+f*1.5f-normalize(hd.vec({0,1,0}))*.06f-normalize(hd.vec({1,0,0}))*(float)atof(getenv("GAZE"));}for(int e=0;e<2;e++){p->eyeAxis[e]=normalize(look-p->eyeC[e]);}{Xf hd=H.world*H.B[H.b("head")].G;vec3 a=normalize(xfInv(hd).vec(p->eyeAxis[1]));printf("gaze pitch %.1f yaw %.1f, eye y %.3f\n",-std::asin(a.y)*180/PI,std::atan2(a.x,a.z)*180/PI,p->eyeC[1].y);}
  return *p;}
// nose wings, the groove that sets them off from the cheek, philtrum (rest space, dm; + = outward). q = position relative to the nose tip in mm
static float alarGroove(vec3 q){float ax=std::fabs(q.x);if(ax<5||ax>20||q.y<-16||q.y>4||q.z>-5||q.z<-24)return 0;float u=(q.z+13.6f)/5.1f,v=(q.y+6.2f)/5.0f,rho=std::sqrt(u*u+v*v),th=std::atan2(v,u)*180/PI;if(th<-90)th+=360;return smooth(55,130,th)*smooth(232,195,th)*std::exp(-sqr((rho-1)*5.f/1.35f));}
static float noseRelief(vec3 q){float r=0,ax=std::fabs(q.x);if(ax<20&&q.y>-28&&q.y<6&&q.z>-26){
    r-=.0062f*alarGroove(q);if(ax>5&&q.z<-4){float u=(q.z+13.2f)/4.6f,v=(q.y+6.8f)/4.4f;r+=.0070f*std::exp(-(u*u+v*v)*1.1f);}
    float m=smooth(-26.f,-20.5f,q.y)*smooth(-11.5f,-18.5f,q.y)*smooth(-14.f,-12.f,q.z),rx=mix(3.9f,2.7f,smooth(-24.f,-14.f,q.y));r+=m*(-.0034f*std::exp(-sqr(q.x/2.1f))+.0021f*std::exp(-sqr((ax-rx)/1.5f)));}
  return r;}
static vec3 noseTip(const Human&H){vec3 t(0,0,-1e9f);vec3 eL=const_cast<Human&>(H).jc("joint-l-eye");for(auto i:const_cast<Human&>(H).joint["body"]){vec3 p=H.P[i];if(p.y>eL.y-.45f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>t.z)t=p;}return t;}
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;std::vector<vec3> L;/*distance (mm) to the upper / lower lash line, lid fold*/};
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
    lips=smooth(.22f,.80f,lips+.08f*noise(mm*1.7f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.868f+.009f*mot+.008f*fine,.045f+.004f*mot,49.f-4*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.50f,noseT.y+.01f,eL.z-.02f},{.21f,.15f,.36f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.50f+nose*.16f+chin*.18f+ear*.26f+lid*.25f,0,1);
    lab.x-=.050f*red;lab.y+=.040f*red;lab.z-=24*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.022f*sh;lab.y+=.012f*sh;lab.z-=18*sh;
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.6f,.40f,.35f,.80f,1),.75f*fk(2.4f,.40f,.20f,.45f,2))*zone;lab.x-=.042f*fr;lab.y+=.014f*fr;lab.z+=7*fr;}
     float al=alarGroove((Q-noseT)*100.f);lab.x-=.014f*al;lab.y+=.007f*al;lab.z-=4*al;} // alar crease
    {vec3 d=(Q-noseT)*100.f;float no=std::exp(-sqr((std::fabs(d.x)-4.4f)/2.0f)-sqr((d.y+8.2f)/1.5f)-sqr((d.z+6.0f)/3.2f));lab.x-=.34f*no;lab.y+=.030f*no;lab.z-=14*no;} // nostrils are deep and dark
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.018f*po*k;lab.y+=.007f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.67f+.03f*fine,.110f,6.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.013f)),sf=std::exp(-sqr((Q.y-lipC.y-.004f)/.034f));lipc=mix(lipc,oklch(.55f,.125f,12),.42f*sf);lipc=mix(lipc,oklch(.33f,.095f,18),.72f*seam);lipc=mix(lipc,oklch(.735f,.098f,8),.38f*G({0,lipC.y-.050f,lipC.z+.05f},{.10f,.022f,.12f}));};col=mix(col,lipc,lips*.86f);
    if(Q.y>eL.y-.4f&&Q.y<eL.y+.4f&&Q.z>.4f){vec3 a2=sd->L[f[0]]*h.bary.x+sd->L[f[1]]*h.bary.y+sd->L[f[2]]*h.bary.z;col=mix(col,oklch(.46f,.085f,30),.62f*sat(a2.z));float lu=1-smooth(.45f,1.70f,a2.x+.25f*noise(mm*1.9f)),ll=1-smooth(.2f,1.1f,a2.y);col=mix(col,oklch(.70f,.075f,22),.7f*ll);col=mix(col,oklch(.21f,.040f,38),.92f*lu);}
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q)+.09f*std::exp(-sqr((Q.x+.10f)/.05f)));col=mix(col,oklch(.30f,.045f,48),.92f*sm);if(sm>.5f){lips=0;}}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.58f+.38f*tz+.06f*sat(cheek);s.coatRough=.265f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.19f,lips);s.coatIor=mix(s.coatIor,1.52f,lips);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000062f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      /* chin and jaw: finer grain, or grazing star light turns it into speckle */float jaw=Q.y>5.f?smooth(lipC.y+.10f,lipC.y-.12f,Q.y)*smooth(.10f,.22f,ax):0;auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000018f*(v2.f2-v2.f1);r+=.000060f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}r*=1-.72f*jaw*(1-lips);return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static float lidRelief(const Human&H,vec3 Q,float*fold=nullptr){ // fold above the upper lash line (rest space, dm); + = outward
  int e=Q.x>0?0:1;float ax=std::fabs(Q.x);vec3 a=H.P[LID_UP[e][0]],b=H.P[LID_UP[e][NLID-1]];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.12f||Q.z<b.z-.10f)return 0;
  float y=a.y;for(int i=0;i<NLID-1;i++){vec3 p=H.P[LID_UP[e][i]],q=H.P[LID_UP[e][i+1]];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}
  float t=(ax-x0)/(x1-x0);float yc=y+.012f+gEye["crease"]*.01f*(.35f+.65f*std::pow(std::max(0.f,std::sin(PI*sat(t*.80f+.14f))),.8f));float d=Q.y-yc;float m=smooth(-.06f,.22f,t)*smooth(1.05f,.84f,t);
  if(fold)*fold=m*std::exp(-sqr(d/(d>0?.0075f:.0105f)));
  // sharp fold, softly bulging skin rolling over it from above, slightly convex tarsal plate below
  return m*(-.0130f*std::exp(-sqr(d/(d>0?.0075f:.0120f)))+.0075f*std::exp(-sqr((d-.022f)/.018f))+.0030f*std::exp(-sqr((d+.026f)/.016f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f;for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  const vec3 nTip=noseTip(H);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidRelief(H,Q)+noseRelief((Q-nTip)*100.f);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
  auto sd=std::make_shared<SkinData>();sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->L.assign(Q.size(),vec3(99,99,0));pfor(Q.size(),[&](size_t i){if(Q[i].y>5.8f&&Q[i].z>.5f)lidRelief(H,Q[i],&sd->L[i].z);});{std::vector<std::vector<vec3>> C;for(int e=0;e<2;e++)for(int k=0;k<2;k++){std::vector<vec3> c;for(int i=0;i<NLID;i++)c.push_back(H.P[k?LID_LO[e][i]:LID_UP[e][i]]);std::vector<vec3> d;for(int i=0;i<=80;i++)d.push_back(catmull(c,i/80.f));C.push_back(d);}
    pfor(Q.size(),[&](size_t i){for(int c=0;c<4;c++){float b=99;if(length(Q[i]-C[c][40])>.4f)continue;for(int j=0;j<80;j++){vec3 a=C[c][j],e=C[c][j+1]-a,w=Q[i]-a;float t=sat(dot(w,e)/std::max(1e-9f,dot(e,e)));b=std::min(b,length(w-e*t)*100);}float&o=c&1?sd->L[i].y:sd->L[i].x;o=std::min(o,b);}},256);}
  sd->Q.swap(Q);sd->M.swap(M);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=gEye["iris"]*.001f; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  // contact shade under the upper lid and its lashes, and towards both corners (the lids are thin shells here, so their own shadow is too weak)
  auto lidShade=[](vec3 p){float x=p.x/.0150f,top=.0056f*(1-x*x),bot=-.0060f*(1-x*x);return sat(.85f*smooth(top-.0032f,top+.0004f,p.y)+.35f*smooth(bot+.0014f,bot-.0004f,p.y)+.40f*smooth(.0075f,.0135f,std::fabs(p.x)));};
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri;float fib=fbm(vec3(std::cos(a)*9,std::sin(a)*9,t*1.6f),4),fib2=noise(vec3(std::cos(a)*34,std::sin(a)*34,t*2.4f));float pup=.38f;float ang8=fbm(vec3(std::cos(a)*2.6f+5,std::sin(a)*2.6f,3),3);float col=smooth(pup-.05f,pup+.17f,t+.16f*fib+.06f*fib2+.12f*ang8);
      vec3 inner=oklch(.58f,.055f,95),mid=oklch(.58f+.19f*fib+.13f*fib2,.112f,260),outer=oklch(.25f,.085f,266);vec3 c=mix(inner,mid,col);c=mix(c,outer,.92f*smooth(.60f,1.0f,t+.07f*fib));c=c*(1+.55f*fib2*(1-smooth(.8f,1.f,t)));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.012f,pup+.018f,t+.012f*fib));
      s.base=c*(1-.68f*lidShade(p));s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.885f,.012f,245),oklch(.82f,.028f,30),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c*mix(vec3(1),oklch(.66f,.040f,20),lidShade(p));s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.glint=getenv("GL")?atof(getenv("GL")):26.f;co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
  // eyeball: sclera sphere, sunk iris bowl. local +z = gaze
  auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
  std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;float r=ri*(1-t);float z=zl-.0016f*smooth(0,.12f,t)-.0009f*smooth(.1f,.66f,t);p1.push_back({std::max(1e-6f,r),z});t1.push_back(1);}Mesh ball=prof(p1,t1);
  // cornea cap: sphere bulge meeting the limbus, plus back closing disc just inside
  std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.05f,zc=std::sqrt(R*R-rc*rc)-.00012f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=40;i++){float r=rc*(1-i/40.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
  // corner tissue where the lids part from the globe: caruncle (inner) and lateral conjunctiva (outer), fixed to the head
  {Mesh cj;int n=48;for(int i=0;i<=32;i++)for(int j=0;j<n;j++){float a=PI*i/32,b=2*PI*j/n;vec3 q(std::sin(a)*std::cos(b),std::cos(a),std::sin(a)*std::sin(b));cj.P.push_back(q);}for(int i=0;i<32;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;cj.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}cj.normals();
   Material m;m.name="canthus";m.eval=[](const Hit&h,Surf&s){float out=h.po.x;bool inner=h.ia.x<.5f;if(inner)s.base=mix(oklch(.82f,.035f,35),oklch(.70f,.085f,24),smooth(-.1f,.5f,out+.15f*noise(h.po*3.f)));else s.base=mix(oklch(.70f,.030f,35),oklch(.58f,.07f,26),smooth(-.2f,.6f,out));s.rough=.32f;s.spec=.6f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;if(inner)s.n=bump(h.ns,h.p,.0002f,[](vec3 q){return .00012f*noise(q*1300.f);});};int mj=S.mat(m);int oj=S.object({Scene::G(cj,mj)});
   // outer corner: the globe turns away before the lids meet; a sheet of conjunctiva leaves it tangentially and runs on to the canthus (mm, +x lateral)
   Mesh cl;{const int NU=48,NV=40;float R=gEye["R"],RI=gEye["zout"]+.8f;for(int i=0;i<=NU;i++)for(int j=0;j<=NV;j++){float x=mix(8.2f,15.7f,i/float(NU)),t=(x-8.2f)/7.5f,v=mix(-1.f,1.f,j/float(NV)),y=gEye["exY"]*.95f*t+v*mix(6.2f,.85f,std::pow(t,.85f));float g=std::sqrt(std::max(0.f,R*R-x*x-y*y)),s=RI*std::sqrt(std::max(0.f,1-sqr(x/24.f)-sqr(y/13.f)));float d=std::max(0.f,1-std::fabs(g-s)/2.2f);float z=std::max(g,s)+d*d*2.2f*.25f+.05f*smooth(8.6f,10.f,x)-.03f-1.1f*std::pow(std::fabs(v),6.f)*t;cl.P.push_back(vec3(x,y,z)*.001f);cl.UV.push_back({x,y});}for(int i=0;i<NU;i++)for(int j=0;j<NV;j++){uint32_t a=i*(NV+1)+j;cl.quad(a,a+NV+1,a+NV+2,a+1);}cl.normals();}
   auto loc=std::make_shared<std::array<std::array<vec3,3>,2>>(); // sheet axes seen from the turned globe, so that both share one shading
   Material ml;ml.name="conjunctiva";ml.eval=[=](const Hit&h,Surf&s){auto&M=(*loc)[h.ia.y>.5f?1:0];vec3 p=M[0]*h.po.x+M[1]*h.po.y+M[2]*h.po.z;float x=h.uv.x,ang=std::atan2(std::sqrt(p.x*p.x+p.y*p.y),p.z);vec3 c=mix(oklch(.885f,.012f,245),oklch(.82f,.028f,30),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.70f,.055f,27),smooth(12.2f,16.f,x+.4f*noise(p*900.f)));s.base=c*mix(vec3(1),oklch(.66f,.040f,20),lidShade(p));s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;};int mo=S.mat(ml);int ol=S.object({Scene::G(cl,mo)});
   Human&H=P.H;Xf hd=H.world*H.B[H.b("head")].G;vec3 X=normalize(hd.c0),Y=normalize(hd.c1),Z=normalize(hd.c2);auto&E=gEye;
   for(int e=0;e<2;e++){float sg=e?-1.f:1.f;vec3 C=P.eyeC[e];auto at=[&](float dx,float y,float z){return C+X*(sg*dx*.001f)+Y*((y-E["cy"])*.001f)+Z*(z*.001f);};float hi=E["ipd"]*.5f;
     // local +x points to the canthus on both sides
     S.inst(oj,xfBasis(X*(-sg*.0046f),Y*.0040f,Z*(.0040f*(-sg<0?1.f:1.f)),at(E["en"]-hi+3.4f,E["enY"]-.3f,E["zin"]-4.9f)),vec4(0,0,0,0));
     {vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);auto L=[&](vec3 v){return vec3(dot(v,x),dot(v,y),dot(v,z));};(*loc)[e]={L(X*sg),L(Y),L(Z)};S.inst(ol,xfBasis(X*sg,Y,Z,C),vec4(0,e?1.f:0.f,0,0));}}}
  // tear meniscus is approximated by the coat; caruncle by a small pink bead at the inner corner
  int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});
  for(int e=0;e<2;e++){vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);S.inst(ob,xfBasis(x,y,z,P.eyeC[e]));}
}
static void buildLashes(World&w){Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){std::vector<vec3> up,lo;for(int i:LID_UP[e])up.push_back(H.W[i]);for(int i:LID_LO[e])lo.push_back(H.W[i]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    // upper lashes: ~150 in small converging groups, long sweeping curl, longest at the outer third
    for(int g=0;g<46;g++){float tg=mix(.05f,.985f,(g+.5f)/46.f)+r.f(-.006f,.006f);float fan=mix(-.34f,.80f,std::pow(tg,1.15f))+r.f(-.07f,.07f);int n=3+(r.f()<.55f)+(r.f()<.25f);vec3 tipO=vec3(r.n(),r.n(),r.n())*.00035f;float gl=r.f(.90f,1.08f);
      for(int k=0;k<n;k++){float t=sat(tg+r.f(-.011f,.011f));vec3 p=catmull(up,t)+upv*r.f(-.0001f,.0007f)+fwd*.0002f;float len=mix(.0056f,.0106f,smooth(.05f,.72f,t))*(1-.16f*smooth(.90f,1,t))*gl*(k==0?1.f:r.f(.62f,1.02f));
        vec3 d=normalize(fwd*.93f-upv*.10f+out*fan+vec3(r.n(),r.n(),r.n())*.035f);std::vector<vec3> s;vec3 q=p,cv=catmull(up,tg);const int M=10;for(int i=0;i<=M;i++){float u=i/float(M);s.push_back(q+(cv-p)*(.75f*u)+tipO*u);q+=d*(len/M);d=normalize(d+upv*(.150f+.060f*u)+out*(.02f*fan));}
        c.strand(s,[&](float x){return .000088f*std::pow(std::max(0.f,1-x*.97f),.55f);},r.f());}}
    for(int k=0;k<95;k++){float t=(k+r.f(-.5f,.5f))/95.f;t=mix(.08f,1.f,sat(t));vec3 p=catmull(lo,t);float len=mix(.0022f,.0046f,t)*r.f(.6f,1.1f);vec3 d=normalize(fwd*.8f-upv*.25f+out*mix(-.25f,.7f,t)+vec3(r.n(),r.n(),r.n())*.1f);std::vector<vec3> s;vec3 q=p;for(int i=0;i<6;i++){s.push_back(q);q+=d*(len/5);d=normalize(d-upv*.10f);}c.strand(s,[&](float x){return .000045f*(1-x*.95f);},r.f());}}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<2600;k++){float t=std::pow(r.f(),.95f);float w=clampf(r.n()*.52f,-1.25f,1.25f);float dens=smooth(-.02f,.22f,t)*(1-.75f*smooth(.62f,1.f,t))*(1-.45f*sqr(w));if(r.f()>dens)continue;
      float th=mix(.047f,.010f,smooth(.28f,1.f,t))*smooth(-.20f,.16f,t);float ax=std::fabs(eL.x);
      vec3 Q(sg*(ax+mix(-.190f,.262f,t)),eL.y+.197f+.046f*std::sin(sat(t*1.12f)*PI*.60f)-.066f*smooth(.62f,1.05f,t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float up=mix(4.2f,.16f,std::sqrt(smooth(0,.36f,t)))-.42f*w*smooth(.18f,.6f,t)-.30f*smooth(.62f,1,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.12f);d=normalize(d-n*dot(d,n)+n*.20f);
      float len=mix(.0042f,.0068f,smooth(0,.3f,t))*(1-.50f*smooth(.7f,1,t))*r.f(.55f,1.15f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.085f-Y*.025f);}float rad0=r.f(.000020f,.000036f)*mix(.72f,1.f,smooth(0,.25f,t));br.strand(st,[&](float x){return rad0*(1-x*.92f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.42f,.05f,50);s.hairSigma=hairSig(oklch(.24f,.032f,58));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,const std::string&parts){buildSkin(w);buildEyes(w);buildLashes(w);if(parts.find("face")!=std::string::npos)return;buildDress(w);buildOrnaments(w);buildHair(w);
}

// ---- anthropometry on the morphed rest mesh (1 unit = 10 cm): prints the measures used in RESEARCH.md ----
void measureFace(){Human&H=princess().H;auto P=[&](int i){return H.P[i]*100.f;};int body=H.gid["body"];
  std::vector<vec3> lip;float zl=0;(void)zl;for(auto&f:H.F)if(f.grp==body)for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f)lip.push_back(P(f.v[k]));
  vec3 lo(1e9f),hi(-1e9f);for(auto&p:lip){lo=vmin(lo,p);hi=vmax(hi,p);}
  vec3 enL=P(LID_UP[0][0]),exL=P(LID_UP[0][NLID-1]),enR=P(LID_UP[1][0]);float uy=-1e9f,ly=1e9f;for(int i:LID_UP[0])uy=std::max(uy,P(i).y);for(int i:LID_LO[0])ly=std::min(ly,P(i).y);
  vec3 eL=H.jc("joint-l-eye")*100.f;float ym=eL.y;
  float zy=0,go=0;for(auto&f:H.F)if(f.grp==body)for(size_t k=0;k<f.v.size();k++){vec3 p=P(f.v[k]);if(sampleMask(H.mEars,H.VT[f.t[k]])>.2f)continue;if(std::fabs(p.y-(ym-22))<8&&p.z>eL.z-55)zy=std::max(zy,p.x);if(std::fabs(p.y-lo.y)<6&&p.z>eL.z-75)go=std::max(go,p.x);}
  float al=0;vec3 prn(0,0,-1e9f);float gn=1e9f;for(auto&f:H.F)if(f.grp==body)for(auto v:f.v){vec3 p=P(v);if(std::fabs(p.x)<4&&p.y>hi.y+4&&p.y<ym&&p.z>prn.z)prn=p;}
  for(auto&f:H.F)if(f.grp==body)for(auto v:f.v){vec3 p=P(v);if(p.y>prn.y-10.5f&&p.y<prn.y-2&&p.z>prn.z-15.5f&&p.z<prn.z-10)al=std::max(al,p.x);if(std::fabs(p.x)<3&&p.y<lo.y&&p.y>lo.y-45&&p.z>lo.z-22)gn=std::min(gn,p.y);}
  if(getenv("NOSE")){std::set<int> vs;for(auto&f:H.F)if(f.grp==body)for(auto v:f.v)vs.insert(v);for(int v:vs){vec3 p=P(v);if(p.x>-1&&p.x<24&&p.y>prn.y-22&&p.y<prn.y+6&&p.z>prn.z-30)printf("nv %d  x %.1f  y %.1f  z %.1f\n",v,p.x,p.y-prn.y,p.z-prn.z);}}
  float crown=-1e9f;for(auto i:H.joint["body"])crown=std::max(crown,P(i).y);
  printf("en-en %.1f  en-ex %.1f  ex-ex %.1f  fissure-h %.1f\n",enL.x-enR.x,length(exL-enL),2*exL.x,uy-ly);
  printf("zy-zy %.1f  go-go %.1f  al-al %.1f  ch-ch %.1f  lips-h %.1f\n",2*zy,2*go,2*al,hi.x-lo.x,hi.y-lo.y);
  vec3 O=(princess().H.toWorld(vec3(0),"head"),vec3(0));(void)O;float ez=eL.z;printf("prn y %.1f z %.1f  lips y %.1f..%.1f z %.1f  chin y %.1f\n",prn.y-ym,prn.z-ez,lo.y-ym,hi.y-ym,hi.z-ez,gn-ym);
  printf("eye-gn %.1f  eye-crown %.1f  prn-eye %.1f  sto(lip mid)-eye %.1f  gn-lip %.1f  eyeball R %.1f canthal tilt %.1f deg\n",ym-gn,crown-ym,ym-prn.y,ym-.5f*(hi.y+lo.y),lo.y-gn,princess().eyeR*1000,std::atan2(exL.y-enL.y,exL.x-enL.x)*180/PI);}
