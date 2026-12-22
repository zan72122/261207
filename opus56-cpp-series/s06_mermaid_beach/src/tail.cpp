// tail.cpp — legs that melt into a mermaid tail: twin-leg cross-section blended into a tail section, individually placed cycloid scales,
// pleated translucent fins on branching rays; and the "gift of the sea": a ribbon of water drops and light motes
#include "world.h"
#include "bsdf.h"
// ---- control rows along the axis: centre xyz | leg half-gap o, leg radius r | tail half-width a, half-height b | union softness k | roll of the up vector (deg, towards camera)
struct Row{float x,y,z,o,r,a,b,k,roll;};
static const Row R0[]={
 { .430f,.098f,-.050f,.078f,.092f,.000f,.000f,.016f,14},
 { .225f,.142f, .085f,.070f,.074f,.000f,.000f,.010f,28},
 { .010f,.222f, .195f,.054f,.0560f,.010f,.010f,.007f,38},
 {-.175f,.168f, .195f,.048f,.0500f,.050f,.034f,.016f,36},
 {-.360f,.098f, .135f,.028f,.0400f,.074f,.056f,.050f,24},
 {-.545f,.062f, .045f,.014f,.0300f,.062f,.050f,.05f,12},
 {-.725f,.066f,-.035f,.008f,.0220f,.049f,.043f,.05f,0},
 {-.885f,.125f,-.080f,.004f,.0150f,.037f,.034f,.05f,-30},
 {-.985f,.255f,-.085f,.002f,.0100f,.028f,.024f,.04f,-62},
 {-1.020f,.395f,-.070f,.000f,.0060f,.026f,.014f,.03f,-80}};
static const int NR0=sizeof(R0)/sizeof(Row);
struct Sec{float o,r,a,b,k;};
struct AxisData{TailAxis A;std::vector<Sec> S;};
static const AxisData&axd(){static const AxisData D=[]{AxisData d;const int n=720;auto col=[&](auto f){std::vector<float> v;for(auto&r:R0)v.push_back(f(r));return v;};std::vector<vec3> P;for(auto&r:R0)P.push_back({r.x,r.y,r.z});auto co=col([](const Row&r){return r.o;}),cr=col([](const Row&r){return r.r;}),ca=col([](const Row&r){return r.a;}),cb=col([](const Row&r){return r.b;}),ck=col([](const Row&r){return r.k;}),cw=col([](const Row&r){return r.roll;});
    auto&A=d.A;A.n=n;for(int i=0;i<n;i++){float t=i/float(n-1);vec3 c=catmull(P,t);A.C.push_back(c);d.S.push_back({std::max(0.f,interp(co,t)),std::max(.001f,interp(cr,t)),std::max(0.f,interp(ca,t)),std::max(0.f,interp(cb,t)),std::max(.004f,interp(ck,t))});}
    for(int it=0;it<30;it++){auto q=A.C;for(int i=1;i+1<n;i++)A.C[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}
    A.s.push_back(0);for(int i=1;i<n;i++)A.s.push_back(A.s.back()+length(A.C[i]-A.C[i-1]));A.len=A.s.back();for(int i=0;i<n;i++){vec3 T=normalize(A.C[std::min(n-1,i+1)]-A.C[std::max(0,i-1)]);float ro=interp(cw,i/float(n-1))*PI/180;
      // parallel "up" that leans towards the camera, then rolls so that the fluke opens flat to the viewer
      vec3 up(0,1,.0f);if(std::fabs(T.y)>.55f)up=normalize(mix(up,vec3(1,.25f,0),smooth(.55f,.95f,std::fabs(T.y))));vec3 V=normalize(up-T*dot(up,T));V=xfR(T,-ro).vec(V);vec3 U=normalize(cross(V,T));A.T.push_back(T);A.V.push_back(V);A.U.push_back(U);}
    return d;}();return D;}
const TailAxis& tailAxis(){return axd().A;}
float TailAxis::nearest(vec3 p,int&bi)const{float bd=1e9f;bi=0;for(int i=0;i<n;i+=12){float d=length2(C[i]-p);if(d<bd){bd=d;bi=i;}}int a=std::max(0,bi-12),b=std::min(n-1,bi+12);for(int i=a;i<=b;i++){float d=length2(C[i]-p);if(d<bd){bd=d;bi=i;}}return std::sqrt(bd);}
static float secSDF(const Sec&c,float t,float u,float v){ // t = 0..1 along the axis
  // knee cap on top, calf muscle underneath
  float kn=gauss(t-.232f,.026f),cf=gauss(t-.335f,.055f),r=c.r;auto leg=[&](float cu){float x=u-cu,y=v;y+=.010f*cf;float an=std::atan2(y,x);float up=std::max(0.f,std::sin(an)),dn=std::max(0.f,-std::sin(an));float R=r+.0055f*kn*up*up+.006f*cf*dn*dn-.004f*gauss(t-.268f,.02f)*up;return std::sqrt(x*x+y*y)-R;};
  float d=smin(leg(c.o),leg(-c.o),c.k);if(c.a>.004f&&c.b>.004f){float thin=smooth(.955f,1.f,t),cb=mix(c.b,.0050f,thin),ca=mix(c.a,.0245f,thin);/* the end flattens into the fluke instead of being cut off */float q=std::sqrt(sqr(u/ca)+sqr(v/cb));float e=(q-1)*std::min(ca,cb);d=smin(d,e,c.k*.8f);}return d;}
float tailSDF(vec3 p){auto&D=axd();int i;D.A.nearest(p,i);vec3 q=p-D.A.C[i];float al=dot(q,D.A.T[i]);float d=secSDF(D.S[i],i/float(D.A.n-1),dot(q,D.A.U[i]),dot(q,D.A.V[i]));if(i==0||i==D.A.n-1)d=std::max(d,std::fabs(al)-.002f);return d*.85f;}
float tailParam(vec3 p){int i;tailAxis().nearest(p,i);return i/float(tailAxis().n-1);}
static float secR(int i,float th){auto&D=axd();float c=std::cos(th),s=std::sin(th),t=i/float(D.A.n-1);float a=0,b=.26f;for(int k=0;k<8;k++){}for(float r=.004f;r<.26f;r+=.006f)if(secSDF(D.S[i],t,c*r,s*r)>0){b=r;a=std::max(0.f,r-.006f);break;}for(int k=0;k<16;k++){float m=.5f*(a+b);(secSDF(D.S[i],t,c*m,s*m)>0?b:a)=m;}return .5f*(a+b);}
static vec3 surfP(float ti,float th){auto&A=tailAxis();float x=clampf(ti,0,1)*(A.n-1);int i=std::min(A.n-2,(int)x);float f=x-i;auto P=[&](int j){float r=secR(j,th);return A.C[j]+A.U[j]*(r*std::cos(th))+A.V[j]*(r*std::sin(th));};return mix(P(i),P(i+1),f);}
// where the sea's gift has arrived: 0 bare skin .. 1 fully scaled. The frontier runs higher along the tops and sides of the knees
static float cover(float t,float th,vec3 p){float n=.052f*noise(p*15.f+vec3(4))+.026f*noise(p*41.f);return smooth(.285f,.445f,t+n+.022f*std::cos(th*2)-.012f*std::sin(th));}
static Mesh scaleMesh(){return gridMesh(12,20,[](float u,float v){float x=u*2-1;float hw=.56f*std::pow(std::max(0.f,1-std::pow(v,2.9f)),.46f)*mix(.72f,1.f,smooth(0,.35f,v));hw*=std::sqrt(smooth(-.01f,.20f,v)); /* rounded root: it shows on the first, scattered scales */ hw=std::max(hw,.02f);float X=x*hw;float Z=1.30f*v-.25f+(.05f*x*x*(1-v));float y=.015f+.135f*v-.030f*v*v-.27f*X*X;return vec3(X,y,Z);});}
struct FinSpec{vec3 R,T,W;float len,notch,amax,bend,cup;int rays;float tb;uint32_t seed;};
static void addFin(World&w,const FinSpec&f,int mFin,int mRay,int oScale=-1){Scene&S=w.s;const bool lo=gDetail<.8f;vec3 N=normalize(cross(f.W,f.T));Rng r(f.seed);float s1=r.f(0,50);
  auto L=[&](float a){float x=std::fabs(a);float lobe=f.notch+(1-f.notch)*smooth(0,.52f,x);lobe*=1-.52f*smooth(.62f,1.f,x);return f.len*lobe*(1+.05f*noise(vec3(a*3+s1,0,0)));};
  // rays fan out from the root and sweep outwards; the web between them is pleated and its margin ripples
  auto P=[&](float a,float v,bool web)->vec3{float l=L(a);float an0=a*f.amax*.62f,an1=a*f.amax*(1+.22f*std::fabs(a));vec3 p=f.R;float x=0,y=0;{const int n=10;float s=0;for(int k=0;k<n;k++){float q=std::min(v,(k+1)/float(n))-s;if(q<=0)break;float m=s+q*.5f;float an=mix(an0,an1,std::pow(m,.8f));x+=std::sin(an)*q*l;y+=std::cos(an)*q*l;s+=q;}}
    x+=a*f.tb*(1-v)*(1-v*.5f);float z=f.cup*l*v*v*(.35f+.65f*std::fabs(a))+f.bend*l*v*v*v*std::sin(a*2.6f+s1);z+=.018f*(f.len/.40f)*std::pow(v,1.6f)*std::sin(a*17+s1*3+2*noise(vec3(a*4,v*2,s1)));if(web){float rp=std::fabs(std::sin(a*f.rays*PI*.5f));z-=.0062f*(f.len/.40f)*(1-rp)*smooth(.05f,.4f,v)*0+.0050f*(f.len/.40f)*rp*smooth(.05f,.5f,v);}
    return p+f.W*x+f.T*y+N*z;};
  int NU=lo?240:620,NV=lo?60:150;Mesh m=gridMesh(NU,NV,[&](float u,float v){float a=u*2-1;float rp=std::fabs(std::sin(a*f.rays*PI*.5f));float sc=1-.055f*std::pow(rp,1.5f)-.03f*std::fabs(noise(vec3(a*60,s1,0)));return P(a,v*sc,true);});m.A.resize(m.P.size());for(size_t i=0;i<m.P.size();i++)m.A[i]=vec4(m.UV[i].x*2-1,m.UV[i].y,f.rays,f.len);S.add(m,mFin);
  // branching rays (lepidotrichia): one stem, split at ~45 % and ~72 %
  Curves c;for(int k=-f.rays/2*2;k<=f.rays;k+=2){float a0=k/float(f.rays);if(std::fabs(a0)>1)continue;float da=1.f/f.rays;float th=.0021f*(f.len/.40f)*(1-.35f*std::fabs(a0));auto ray=[&](float off0,float off1,float v0,float v1,float r0,float r1){std::vector<vec3> pts;int n=14;for(int i=0;i<=n;i++){float q=i/float(n),v=mix(v0,v1,q);float a=clampf(a0+mix(off0,off1,std::pow(q,.8f)),-1,1);pts.push_back(P(a,v,false)+N*.0002f);}c.strand(pts,[&](float q){return mix(r0,r1,q);},r.f(),0);};
    ray(0,0,.0f,.46f,th,th*.62f);for(int s:{-1,1}){ray(0,s*da*.36f,.45f,.74f,th*.50f,th*.36f);for(int s2:{-1,1})ray(s*da*.36f,s*da*.36f+s2*da*.20f,.73f,.958f,th*.30f,th*.12f);}}
  S.addC(c,mRay,false);
  // the scaled peduncle runs out over the root of the fluke: ever smaller scales along the rays, thinning into bare membrane
  if(oScale>=0){Rng q(77);int row=0;for(float v=.0f;v<.40f;row++){float sz=mix(.0088f,.0046f,smooth(0,.36f,v));const int M=160;std::vector<float> cl(M+1,0);std::vector<vec3> pp;for(int k=0;k<=M;k++)pp.push_back(P(k/float(M)*2-1,v,false));for(int k=0;k<M;k++)cl[k+1]=cl[k]+length(pp[k+1]-pp[k]);int n=std::max(4,(int)std::round(cl[M]/(sz*.88f)));
      for(int sd:{-1,1})for(int k=0;k<n;k++){float d=(k+(row&1?.5f:.0f)+q.f(-.05f,.05f)+.25f)/n*cl[M];int a=std::clamp(int(std::upper_bound(cl.begin(),cl.end(),d)-cl.begin())-1,0,M-1);float au=clampf((a+(d-cl[a])/std::max(1e-6f,cl[a+1]-cl[a]))/M*2-1,-.995f,.995f);
        float vv=v+q.f(-.003f,.003f);if(vv<0)vv=0;float keep=1-smooth(.09f,.34f,v+.10f*noise(vec3(au*7,v*9,5))-.05f*std::fabs(au));if(q.f()>keep)continue;vec3 p=P(au,vv,false),dv=P(au,vv+.02f,false)-p,da=P(std::min(1.f,au+.01f),vv,false)-P(std::max(-1.f,au-.01f),vv,false);vec3 D=normalize(dv),N2=normalize(cross(da,dv));if(dot(N2,N)*sd<0)N2=-N2;N2=normalize(N2-D*q.f(.0f,.09f)-D*dot(N2,D));vec3 X=normalize(cross(N2,D));N2=cross(D,X);float sc=sz*mix(.62f,1.f,keep)*q.f(.92f,1.08f);
        S.inst(oScale,xfBasis(X*sc,N2*sc,D*sc,p+N2*(mix(.0088f,.0016f,smooth(.030f,.105f,v)))),vec4(q.f(),mix(.97f,.56f,smooth(.0f,.30f,v)+.05f*q.f()),0,q.f()));}
      v+=sz*.62f/f.len;}}}
void buildTail(World&w){Scene&S=w.s;auto&A=tailAxis();const bool lo=gDetail<.8f;
  // ---- body: skin above, dark pearly skin under the scales ----
  {int NS=lo?420:1100,NT=lo?160:420;std::vector<vec3> P((size_t)NS*NT);std::vector<vec4> At(P.size());pfor(NS,[&](size_t i){float t=i/float(NS-1);for(int j=0;j<NT;j++){float th=2*PI*j/NT;vec3 p=surfP(t,th);P[i*NT+j]=p;At[i*NT+j]=vec4(t,j/float(NT),cover(t,th,p),0);}});
    for(int it=0;it<(lo?2:6);it++){auto Q=P;pfor(NS-2,[&](size_t i){i++;for(int j=0;j<NT;j++){vec3 a=Q[i*NT+(j+1)%NT]+Q[i*NT+(j+NT-1)%NT]+Q[(i+1)*NT+j]+Q[(i-1)*NT+j];P[i*NT+j]=mix(Q[i*NT+j],a*.25f,.5f);}});}
    Mesh m;m.P=P;m.A=At;for(int i=0;i+1<NS;i++)for(int j=0;j<NT;j++){int k=(j+1)%NT;m.quad(i*NT+j,i*NT+k,(i+1)*NT+k,(i+1)*NT+j);}m.normals();{vec3 o=m.P[NT*(NS/2)]-A.C[(A.n-1)/2];if(dot(o,m.N[NT*(NS/2)])<0){for(auto&f:m.F)std::swap(f[1],f[2]);for(auto&n:m.N)n=-n;}}
    Material k;k.name="legskin";k.sssGroup=1;k.eval=[](const Hit&h,Surf&s){float c=h.A.z,t=h.A.x;vec3 p=h.p;float mot=fbm(p*70.f,4),fine=fbm(p*550.f,3);float kn=gauss(t-.232f,.03f)*smooth(.0f,.8f,h.ns.y);
        vec3 lab(.805f+.018f*mot+.010f*fine-.030f*kn,.062f+.007f*mot+.022f*kn,50.f-6*mot-14*kn);vec3 sk=oklch(lab.x,lab.y,lab.z);float sh=smooth(.02f,.45f,c),un=smooth(.45f,.95f,c);
        vec3 pr=mix(oklch(.84f,.070f,350),oklch(.80f,.080f,180),smooth(.2f,.7f,c+.3f*mot));s.base=mix(mix(sk,pr,.55f*sh),oklch(.34f,.080f,215),un);s.sss=true;s.sssW=.62f*(1-un);s.sssMfp=vec3(1.7f,.70f,.38f)*.001f;s.ior=1.44f;s.spec=1.2f;s.rough=mix(.40f,.24f,sh)+.05f*fine;s.film=.55f*sh;s.filmLam=590-60*c+40*mot;s.metal=.25f*sh;s.coat=.85f;s.coatRough=mix(.18f,.07f,sh);s.coatIor=1.34f;
        if(h.pix<.0012f)s.n=bump(h.ns,p,std::max(.00008f,h.pix*.6f),[&](vec3 q){return .000030f*fbm(q*1500.f,2)+.00010f*sh*noise(q*230.f);});};int mk=S.mat(k);S.add(m,mk);}
  // ---- scales ----
  Material sm;sm.name="scale";sm.eval=[](const Hit&h,Surf&s){float rn=h.ia.x,t=h.ia.y,g=h.ia.z,rn2=h.ia.w;float u=h.uv.x*2-1,v=h.uv.y;vec3 p=h.p;
      // peak wavelength travels down the tail: rose-gold at the frontier -> sea green -> azure -> violet at the fluke
      static const std::vector<float> LK={628,628,612,556,520,500,486,470,446,430};float lam=interp(LK,smooth(.0f,1.f,.5f)*0+t);lam+=34*fbm(p*7.f+vec3(2),3)+26*(rn-.5f)+(rn2>.90f?55.f:0.f)-(rn2<.08f?45.f:0.f)+30*(v-.45f)-16*u*u;
      s.film=.92f;s.filmLam=lam;s.filmN=1.50f;s.metal=.58f;s.base=filmColor(lam)*.42f;s.rough=.23f+.08f*rn2;s.aniso=.35f;s.coat=1;s.coatRough=.055f;s.coatIor=1.36f;s.trans=vec3(0);
      float rim=smooth(.80f,.97f,std::max(v,std::fabs(u)*.92f*smooth(.2f,.6f,v)));s.base=mix(s.base,filmColor(lam+40)*.95f,.55f*rim);s.base*=mix(.42f,1.f,smooth(.12f,.55f,v)); // recessed root darkens
      // growth rings and fanning radii of a cycloid scale
      if(h.pix<.0007f){float k=1-smooth(.0002f,.0007f,h.pix),k2=1-smooth(.00008f,.00020f,h.pix);Frame f(h.ns,h.T);auto hf=[&](float U,float V){float a=std::atan2(U*.55f,V*1.3f+.35f),r=std::sqrt(sqr(U*.55f)+sqr(V*1.3f+.35f));return .26f*std::sin(a*38+rn*9)*smooth(.3f,.8f,V)+k2*.07f*std::sin(r*230+rn*5+2*noise(vec3(U*3,V*3,rn*9)));};float e=.006f;float h0=hf(u,v);float du=(hf(u+e,v)-h0)/e,dv=(hf(u,v+e)-h0)/e;s.n=normalize(h.ns-(f.t*du*.018f+f.b*dv*.014f)*k);}
      s.n=normalize(s.n+vec3(noise(vec3(rn*91,1,3)),noise(vec3(rn*57,8,2)),noise(vec3(rn*33,5,9)))*.10f);
      if(g>0){vec3 c=filmColor(lam+20);s.emit=c*(g*(1.1f+1.8f*rim));s.nee=true;}};int msc=S.mat(sm);
  int os=S.object({Scene::G(scaleMesh(),msc)});
  {Rng r(31);int cnt=0;float s=0;int row=0;while(true){int i=std::upper_bound(A.s.begin(),A.s.end(),s)-A.s.begin()-1;i=std::clamp(i,0,A.n-2);float t=(i+(s-A.s[i])/std::max(1e-6f,A.s[i+1]-A.s[i]))/(A.n-1);if(s>=A.len*.999f)break;float sz=interp({.0205f,.0205f,.0215f,.0225f,.0215f,.0195f,.0165f,.0135f,.0105f,.0080f},t);
      if(t>.12f){// perimeter for even spacing
        const int M=96;std::vector<float> cl(M+1,0);std::vector<vec3> pp;for(int k=0;k<=M;k++)pp.push_back(surfP(t,2*PI*k/M));for(int k=0;k<M;k++)cl[k+1]=cl[k]+length(pp[k+1]-pp[k]);float per=cl[M];int n=std::max(6,(int)std::round(per/(sz*.90f)));
        for(int k=0;k<n;k++){float q=(k+(row&1?.5f:0)+r.f(-.03f,.03f))/n*per;q=std::fmod(q+per,per);int a=std::upper_bound(cl.begin(),cl.end(),q)-cl.begin()-1;a=std::clamp(a,0,M-1);float th=2*PI*(a+(q-cl[a])/std::max(1e-6f,cl[a+1]-cl[a]))/M;
          float tj=t+r.f(-.0009f,.0009f);vec3 p=surfP(tj,th);float c=cover(t,th,p);float pr=c>.62f?1.f:std::pow(c/.62f,1.15f)*.85f+.030f*smooth(.15f,.24f,t);if(r.f()>pr)continue;float grow=c>.72f?1.f:mix(.34f,.95f,sat(c/.72f))*r.f(.75f,1.1f);
          float e=.004f;vec3 d1=surfP(tj+e,th)-surfP(tj-e,th),d2=surfP(tj,th+.03f)-surfP(tj,th-.03f);vec3 N=normalize(cross(d2,d1));vec3 ctr=A.C[i];if(dot(N,p-ctr)<0)N=-N;vec3 D=normalize(d1-N*dot(d1,N));float yaw=r.f(-.06f,.06f)*(c<.7f?3.f:1.f);D=xfR(N,yaw).vec(D);N=normalize(N-D*r.f(-.05f,.07f));vec3 X=normalize(cross(N,D));N=cross(D,X);float sc=sz*grow;
          float glow=c<.80f?smooth(.80f,.30f,c)*r.f(.15f,1.f):0;if(r.f()<.55f&&c>.4f)glow*=.25f;S.inst(os,xfBasis(X*sc,N*sc,D*sc,p+N*(.0002f)),vec4(r.f(),t,glow,r.f()));cnt++;}}
      s+=sz*.60f;row++;}
    printf("scales %d\n",cnt);}
  // ---- fins ----
  Material fm;fm.name="fin";fm.thin=true;fm.eval=[](const Hit&h,Surf&s){float a=h.A.x,v=h.A.y,rays=h.A.z;vec3 p=h.p;float rp=std::fabs(std::sin(a*rays*PI*.5f));float n=fbm(p*16.f,3);
      auto K=[&](float x)->vec3{static const vec3 c0=oklch(.50f,.115f,218),c1=oklch(.66f,.125f,195),c2=oklch(.70f,.130f,292),c3=oklch(.82f,.110f,350),c4=oklch(.90f,.075f,60);if(x<.35f)return mix(c0,c1,smooth(0,.35f,x));if(x<.65f)return mix(c1,c2,smooth(.35f,.65f,x));if(x<.88f)return mix(c2,c3,smooth(.65f,.88f,x));return mix(c3,c4,smooth(.88f,1.f,x));};
      vec3 c=K(sat(v+.10f*n-.04f*rp));s.base=c*.30f;s.trans=c*mix(.62f,.74f,v);s.rough=.22f;s.spec=1;s.film=.55f;s.filmLam=470+130*v+60*n+30*rp;s.filmN=1.4f;s.coat=.8f;s.coatRough=.06f;s.coatIor=1.34f;s.metal=0;
      float edge=smooth(.90f,1.f,v);s.alpha=mix(.95f,.80f,smooth(.2f,.9f,v))*(1-.25f*edge);s.alphaTint=mix(vec3(1),c,.55f);
      if(h.pix<.0015f)s.n=bump(h.ns,p,std::max(.0003f,h.pix),[&](vec3 q){return .00035f*fbm(q*95.f,3);});};int mf=S.mat(fm);
  Material rm;rm.name="finray";rm.eval=[](const Hit&h,Surf&s){float t=h.uv.x;s.base=mix(oklch(.62f,.11f,205),oklch(.88f,.07f,20),t)*.8f;s.trans=s.base*.45f;s.film=.6f;s.filmLam=520+90*t;s.rough=.25f;s.coat=1;s.coatRough=.08f;s.coatIor=1.36f;};int mr=S.mat(rm);
  {int e=A.n-1;vec3 T=normalize(vec3(-.16f,.97f,.02f)),W=normalize(vec3(.90f,.16f,.40f));W=normalize(W-T*dot(W,T));addFin(w,{A.C[e]-T*.018f,T,W,.405f,.44f,1.42f,.10f,.16f,26,.0225f,3},mf,mr,os);
   // little ankle fins, as on the Copenhagen bronze: the first sign of the change
   for(int k=0;k<2;k++){float t=k?.47f:.435f,th=k?-.10f:PI+.35f;vec3 p=surfP(t,th);int i=t*(A.n-1);vec3 out=normalize(p-A.C[i]);vec3 T1=normalize(out*.62f+A.T[i]*.80f+vec3(0,.16f,0));vec3 W1=normalize(cross(T1,normalize(cross(out,A.T[i]))));addFin(w,{p-out*.004f,T1,W1,k?.135f:.12f,.80f,.62f,.12f,.10f,12,.012f,(uint32_t)(11+k)},mf,mr);}}
}
// ---- the gift: a ribbon of sea water beads spiralling up the tail to her open hand ----
void buildMagic(World&w){Scene&S=w.s;auto&A=tailAxis();Rng r(202);Spheres d,g;extern vec3 gPalm;
  std::vector<vec3> K;for(int k=0;k<=120;k++){float q=k/120.f;float t=mix(.90f,.27f,q);int i=t*(A.n-1);float an=2.1f+q*2*PI*1.9f;float R=mix(.155f,.185f,q);vec3 c=A.C[i]+vec3(0,.02f,0);vec3 p=c+A.U[i]*(R*std::cos(an))+vec3(0,1,0)*(R*std::sin(an));p.y=std::max(p.y,.05f);K.push_back(p);}
  {vec3 a=K.back(),b=gPalm+vec3(-.02f,.055f,.01f);vec3 m1=a+vec3(-.02f,.16f,.06f),m2=b+vec3(-.16f,.05f,.05f);for(int k=1;k<=60;k++){float q=k/60.f;vec3 x=a*std::pow(1-q,3.f)+m1*(3*q*sqr(1-q))+m2*(3*q*q*(1-q))+b*(q*q*q);K.push_back(x);}}
  auto near=[&](vec3 p,float R){int i;A.nearest(p,i);return tailSDF(p)<R+.004f;};
  for(int k=0;k<620;k++){float q=r.f();vec3 c=catmull(K,q);float sp=.012f+.020f*noise(vec3(q*9,0,3))+.012f*q;vec3 p=c+vec3(r.n(),r.n(),r.n())*sp;float R=.0011f*std::pow(std::max(.004f,r.f()),-.40f);R=std::min(R,.0078f);if(p.y<.03f||near(p,R))continue;d.P.push_back(vec4(p,R));}
  for(int k=0;k<520;k++){float q=std::pow(r.f(),.8f);vec3 c=catmull(K,q);vec3 p=c+vec3(r.n(),r.n(),r.n())*(.030f+.02f*q);float R=.00042f*std::pow(std::max(.01f,r.f()),-.42f);if(p.y<.02f||near(p,R))continue;g.P.push_back(vec4(p,std::min(R,.0021f)));}
  S.pts.push_back({gPalm+vec3(-.050f,.050f,.015f),.010f,lightcol(.085f,78,.016f)}); // the glow of the motes on her palm
  S.add(d,w.mDrop);S.add(g,w.mSpark);printf("magic %zu drops %zu motes\n",d.P.size(),g.P.size());}
