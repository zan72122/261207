// hair.cpp — strand hair: marched along a combing field over a voxel body SDF, two-level clumping, waves, braids, tiara
#include "world.h"
#include "bodysdf.h"
#include "bsdf.h"
#include "dressdata.h"
#include <embree4/rtcore.h>
void VoxSDF::build(const std::vector<vec3>&P,const std::vector<vec3>&N,vec3 l,vec3 u,float H){lo=l;h=H;nx=(u.x-l.x)/H+1;ny=(u.y-l.y)/H+1;nz=(u.z-l.z)/H+1;size_t n=(size_t)nx*ny*nz;std::vector<int> c(n,-1);std::vector<float> dd(n,1e9f);auto id=[&](int x,int y,int z){return (size_t)(z*ny+y)*nx+x;};auto cp=[&](int x,int y,int z){return lo+vec3(x,y,z)*h;};
  for(size_t v=0;v<P.size();v++){vec3 q=(P[v]-lo)/h;for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++){int x=(int)std::floor(q.x)+i,y=(int)std::floor(q.y)+j,z=(int)std::floor(q.z)+k;if(x<0||y<0||z<0||x>=nx||y>=ny||z>=nz)continue;float e=length2(cp(x,y,z)-P[v]);size_t w=id(x,y,z);if(e<dd[w]){dd[w]=e;c[w]=v;}}}
  for(int pass=0;pass<2;pass++)for(int s=0;s<8;s++){int sx=s&1?1:-1,sy=s&2?1:-1,sz=s&4?1:-1;for(int kk=0;kk<nz;kk++)for(int jj=0;jj<ny;jj++)for(int ii=0;ii<nx;ii++){int x=sx>0?ii:nx-1-ii,y=sy>0?jj:ny-1-jj,z=sz>0?kk:nz-1-kk;size_t w=id(x,y,z);vec3 p=cp(x,y,z);auto tr=[&](int a,int b,int e){if(a<0||b<0||e<0||a>=nx||b>=ny||e>=nz)return;int v=c[id(a,b,e)];if(v<0)return;float q=length2(p-P[v]);if(q<dd[w]){dd[w]=q;c[w]=v;}};tr(x-sx,y,z);tr(x,y-sy,z);tr(x,y,z-sz);}}
  d.resize(n);pfor(n,[&](size_t w){int v=c[w];int x=w%nx,y=(w/nx)%ny,z=w/nx/ny;vec3 e=cp(x,y,z)-P[v];float D=length(e);float pl=dot(e,N[v]);d[w]=D<h*1.5f?pl:(pl<0?-D:D);},4096);}
const VoxSDF& bodyField(){static VoxSDF*f=nullptr;if(f)return *f;f=new VoxSDF;Human&H=princess().H;PolyMesh pm;pm.P=H.W;int body=H.gid["body"];for(auto&q:H.F)if(q.grp==body){float y=0;for(auto v:q.v)y+=H.P[v].y/q.v.size();if(y>.8f)pm.F.push_back(q.v);}pm=catmullClark(catmullClark(pm));Mesh m=triangulate(pm);std::vector<vec3> P,N;std::vector<char> u(m.P.size(),0);for(auto&t:m.F)for(int k=0;k<3;k++)u[t[k]]=1;for(size_t i=0;i<u.size();i++)if(u[i]){P.push_back(m.P[i]);N.push_back(m.N[i]);}
  vec3 hd=H.world.pt(H.jpos("head"));f->build(P,N,hd-vec3(.36f,.66f,.36f),hd+vec3(.36f,.32f,.36f),.0045f);return *f;}
struct HeadFrame{Xf X,I;/* rest dm <-> world */};
static HeadFrame&hf(){static HeadFrame*h=nullptr;if(h)return *h;h=new HeadFrame;Human&H=princess().H;H.solve();h->X=H.world*H.B[H.b("head")].G;h->I=xfInv(h->X);return *h;}
static const vec3 HC(0,7.0f,.30f); // head centre in rest space
float hairlineY(float phiDeg){static const float a[][2]={{0,7.14f},{18,7.14f},{36,7.07f},{52,6.92f},{64,6.74f},{74,6.52f},{84,6.62f},{96,6.86f},{108,6.80f},{120,6.55f},{138,6.22f},{160,6.05f},{181,6.02f}};int n=13;for(int i=0;i+1<n;i++)if(phiDeg<=a[i+1][0]){float t=(phiDeg-a[i][0])/(a[i+1][0]-a[i][0]);t=t*t*(3-2*t);return mix(a[i][1],a[i+1][1],t);}return a[n-1][1];}
float scalpMask(vec3 Q){if(Q.y<5.9f)return -1;float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;return Q.y-hairlineY(ph);} // >0 inside, dm
static float FE(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
constexpr float PART=-.13f; // side parting (her right), rest-space dm
// ---------------------------------------------------------------------------------------------------
// Groom pipeline: ~420 guide strands flow through a combing field on the skull, then hang and stream in
// a sea breeze; 10^5 strands are interpolated between them and gathered by three nested clumping levels.
// ---------------------------------------------------------------------------------------------------
constexpr int GM=60; // guide segments
struct Guide{vec3 p,n,Q;float side,front,len,ph,wl,amp,tone;std::vector<vec3> c;};
static vec3 vnoise(vec3 p){return vec3(noise(p),noise(p+vec3(17.3f,4.1f,9.7f)),noise(p+vec3(-8.2f,31.7f,2.9f)));}
static float phiOf(vec3 Q){return std::atan2(std::fabs(Q.x-(Q.z>.7f?PART*smooth(.5f,.0f,std::fabs(Q.x)):0)),Q.z-.25f)*180/PI;}
static void keysFor(vec3 Q,float s,std::vector<vec3>&k){ // front locks: up off the brow, over the temple, along the cheek (her left) / back over the ear (her right)
  float u=smooth(4,66,phiOf(Q));
  static const vec3 L0[]={{.14f,7.52f,1.18f},{.48f,7.42f,1.30f},{.78f,7.06f,1.24f},{.90f,6.66f,1.08f},{.96f,6.26f,.94f},{1.04f,5.90f,.90f}},L1[]={{.84f,6.94f,.66f},{.96f,6.76f,.52f},{1.03f,6.50f,.38f},{1.05f,6.22f,.26f},{1.04f,5.94f,.18f},{1.04f,5.68f,.14f}};
  static const vec3 R0[]={{-.34f,7.47f,1.18f},{-.60f,7.27f,1.22f},{-.83f,6.92f,1.06f},{-.95f,6.56f,.82f},{-.99f,6.22f,.56f},{-.96f,5.90f,.34f}},R1[]={{-.84f,6.92f,.56f},{-.95f,6.76f,.32f},{-1.0f,6.54f,.06f},{-.98f,6.28f,-.14f},{-.90f,6.0f,-.28f},{-.80f,5.72f,-.34f}};
  k.clear();k.push_back(Q);for(int i=0;i<6;i++)k.push_back(s>0?mix(L0[i],L1[i],u):mix(R0[i],R1[i],u));}
static void flow(Guide&g,Rng&r){const VoxSDF&F=bodyField();HeadFrame&h=hf();const float st=g.len/GM;g.c.clear();g.c.push_back(g.p-g.n*.0015f);
  float s=g.side,crown=smooth(6.35f,7.75f,g.Q.y);float lay=.0050f+.0225f*crown*r.f(.72f,1.12f);vec3 p=g.c[0],d;int i=1;
  const float gust=.5f+.5f*noise(g.Q*2.3f)+r.f(-.22f,.22f); // neighbouring locks catch the wind together
  vec3 wind=vec3(.86f,.10f,-.20f)*FE("WIND",1.f);float wk=(s>0?mix(.55f,1.05f,sat(gust)):mix(.10f,.42f,sat(gust)));
  if(g.front>0){std::vector<vec3> k;keysFor(g.Q,s,k);for(size_t j=1;j<k.size();j++)k[j]+=vec3(r.n(),r.n(),r.n())*.022f;std::vector<vec3> pl;float L=0;for(int j=0;j<=90;j++){vec3 q=h.X.pt(catmull(k,j/90.f));float t=j/90.f;float mn=.0010f+(.0165f-.0075f*smooth(.25f,.7f,t))*smooth(0,.10f,t);for(int it=0;it<3;it++){float D=F(q);if(D<mn&&j>0)q+=F.grad(q)*(mn-D);}pl.push_back(q);if(j)L+=length(pl[j]-pl[j-1]);}
     int seg=1;float acc=0,sl=length(pl[1]-pl[0]);for(;i*st<L&&i<=GM;i++){while(seg<90&&acc+sl<i*st){acc+=sl;seg++;sl=length(pl[seg]-pl[seg-1]);}p=mix(pl[seg-1],pl[seg],sat((i*st-acc)/std::max(1e-6f,sl)));g.c.push_back(p);}
     for(int it=0;it<6;it++){auto q=g.c;for(size_t j=1;j+1<q.size();j++)g.c[j]=(q[j-1]+q[j]*2+q[j+1])*.25f;}p=g.c.back();d=normalize(p-g.c[std::max<int>(0,(int)g.c.size()-4)]);}
  else d=normalize(g.n*.75f+h.X.vec(normalize(vec3(s*.45f,.05f,-.55f))));
  for(;i<=GM;i++){float t=i*st;vec3 q=h.I.pt(p);float D=F(p);vec3 n=F.grad(p);float on=smooth(6.05f,6.55f,q.y)*smooth(.075f,.035f,D)*(g.front>0?0.f:1.f);
    // on the skull: away from the parting, down and back, held at the layer height of this lock
    vec3 c(s*.80f*smooth(6.2f,7.4f,q.y)+s*.10f,-1.0f,-(s>0?.62f:.95f)*smooth(-.75f,.55f,q.z)+.22f*smooth(-.2f,-.8f,q.z));vec3 cw=h.X.vec(normalize(c));cw=normalize(cw-n*dot(cw,n)*.9f);float hgt=.0012f+lay*smooth(0,.040f,t);cw=normalize(cw+n*clampf((hgt-D)*55.f,-.8f,.8f));
    // free: weight against wind, with slow coherent turbulence so that locks part and cross
    float fr=smooth(.10f,.42f,t);vec3 w=vec3(0,-1,0)+wind*(wk*(.35f+.95f*fr))+vnoise(p*7.5f+vec3(3))*(.42f*fr)+vnoise(p*17.f)*(.16f*fr);w=normalize(w);
    vec3 want=normalize(mix(w,cw,on));d=normalize(mix(d,want,mix(.15f,.50f,on)));p+=d*st;
    float mn=on>.5f?.0010f+.6f*lay*smooth(0,.03f,t):.0075f+.55f*lay;D=F(p);if(D<mn){vec3 g2=F.grad(p);p+=g2*(mn-D);d=normalize(d-g2*std::min(0.f,dot(d,g2)));}
    g.c.push_back(p);}
  for(int it=0;it<3;it++){auto q=g.c;for(size_t j=2;j+1<q.size();j++)g.c[j]=(q[j-1]+q[j]*2+q[j+1])*.25f;}
  // body wave in the plane of the lock, growing from the ear down
  auto q=g.c;for(int j=1;j<=GM;j++){float t=j*st;vec3 T=normalize(q[std::min(GM,j+1)]-q[j-1]);vec3 O=F.grad(q[j]);if(F(q[j])>.10f)O=vec3(0,0,1);O=normalize(O-T*dot(O,T));vec3 B=cross(T,O);float a=g.amp*smooth(.07f,.30f,t)*(1+.55f*smooth(.30f,.55f,t)),w2=g.wl*(1-.18f*smooth(.3f,.55f,t)),an=2*PI*t/w2+g.ph;g.c[j]=q[j]+B*(a*std::cos(an))+O*(a*.60f*std::sin(an));float D=F(g.c[j]);if(D<.004f)g.c[j]+=F.grad(g.c[j])*(.004f-D);}}
// hair that would pierce the puff sleeves is tucked under them: a strand ends where it first crosses the cloth
static void tuckUnderSleeves(std::vector<Curves*> cs){if(gDress.sleeves.empty())return;RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);for(auto&m:gDress.sleeves){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.P.size());for(size_t i=0;i<m.P.size();i++){v[i*3]=m.P[i].x;v[i*3+1]=m.P[i].y;v[i*3+2]=m.P[i].z;}auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.F.size());for(size_t i=0;i<m.F.size();i++)for(int k=0;k<3;k++)f[i*3+k]=m.F[i][k];rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);}rtcCommitScene(sc);
  for(auto*c:cs){std::vector<uint32_t> I;std::vector<vec4> A;bool cut=false;for(size_t i=0;i<c->I.size();i++){uint32_t s=c->I[i];if(i==0||s!=c->I[i-1]+1)cut=false;if(!cut){vec4 a=c->P[s+1],b=c->P[s+2];vec3 o(a.x,a.y,a.z),d=vec3(b.x,b.y,b.z)-o;RTCRay r{};r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=0;r.tfar=1;r.mask=~0u;rtcOccluded1(sc,&r);if(r.tfar<0)cut=true;}if(!cut){I.push_back(s);A.push_back(c->A[i]);}}c->I=I;c->A=A;}
  rtcReleaseScene(sc);rtcReleaseDevice(dv);}
void buildHair(World&w){Scene&S=w.s;Human&H=princess().H;HeadFrame&hfm=hf();const VoxSDF&F=bodyField();
  // scalp triangles with rest coordinates
  PolyMesh pm;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body){bool k=false;for(auto v:f.v)if(H.P[v].y>5.7f&&scalpMask(H.P[v])>-.3f&&!(sampleMask(H.mEars,H.VT[f.t[0]])>.3f))k=true;if(k)pm.F.push_back(f.v);}pm=catmullClark(catmullClark(pm));Mesh sm=triangulate(pm);
  std::vector<float> cdf;float A=0;for(auto&f:sm.F){vec3 c(0);for(int k=0;k<3;k++)c+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])/3.f;float a=length(cross(sm.P[f[1]]-sm.P[f[0]],sm.P[f[2]]-sm.P[f[0]]))*.5f;if(scalpMask(c)<-.06f)a=0;A+=a;cdf.push_back(A);}
  auto sample=[&](Rng&r,vec3&p,vec3&n,vec3&Q){while(true){size_t i=std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin();i=std::min(i,cdf.size()-1);auto&f=sm.F[i];float u=std::sqrt(r.f()),v=r.f();float b0=1-u,b1=u*(1-v),b2=u*v;Q=vec3(0);p=vec3(0);n=vec3(0);float bb[3]={b0,b1,b2};for(int k=0;k<3;k++){Q+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])*bb[k];p+=sm.P[f[k]]*bb[k];n+=sm.N[f[k]]*bb[k];}n=normalize(n);float m=scalpMask(Q)+.06f*noise(Q*9.f)+.05f*noise(Q*26.f);if(m>.26f||r.f()<sqr(smooth(-.10f,.26f,m)))return;}};
  auto sideOf=[&](vec3 Q){return Q.x>PART+.018f*noise(vec3(Q.z*7,0,3))?1.f:-1.f;};
  std::vector<Guide> gd(420);Rng r0(7);for(auto&c:gd){float bd=-1;for(int t=0;t<14;t++){vec3 p,n,Q;sample(r0,p,n,Q);float d=1e9f;for(auto&o:gd){if(&o==&c)break;d=std::min(d,length2(o.p-p));}if(d>bd){bd=d;c.p=p;c.n=n;c.Q=Q;}}}
  pfor(gd.size(),[&](size_t i){auto&c=gd[i];Rng r(i*31+5);c.side=sideOf(c.Q);float ph=phiOf(c.Q);c.front=(ph<66&&scalpMask(c.Q)<.46f*smooth(70,40,ph)+.10f)?1.f:0.f;c.len=.56f*r.f(.88f,1.08f)*(c.front>0?.92f:1.f);c.ph=2.6f*noise(c.Q*1.7f)+1.6f*c.Q.x+r.f(-.45f,.45f);c.amp=r.f(.0110f,.0185f);c.wl=r.f(.120f,.160f);c.tone=sat(.5f+.55f*noise(c.Q*3.1f)+r.f(-.25f,.25f));flow(c,r);});
  auto gAt=[&](const Guide&g,float t){float x=sat(t)*GM;int i=std::min(GM-1,(int)x);return mix(g.c[i],g.c[i+1],x-i);};
  struct Nb{int i[4];float w[4];};auto nearestG=[&](vec3 p,float s){Nb b;float d[4]={1e9f,1e9f,1e9f,1e9f};for(int k=0;k<4;k++)b.i[k]=0;for(size_t i=0;i<gd.size();i++){if(gd[i].side!=s)continue;float e=length2(gd[i].p-p);for(int k=0;k<4;k++)if(e<d[k]){for(int j=3;j>k;j--){d[j]=d[j-1];b.i[j]=b.i[j-1];}d[k]=e;b.i[k]=i;break;}}float W=0;for(int k=0;k<4;k++){b.w[k]=1/(d[k]+1.2e-5f);b.w[k]*=b.w[k];W+=b.w[k];}for(auto&x:b.w)x/=W;return b;};
  auto blend=[&](const Nb&b,vec3 p,float t){vec3 x(0);vec3 o(0);for(int k=0;k<4;k++){x+=gAt(gd[b.i[k]],t)*b.w[k];o+=gd[b.i[k]].c[0]*b.w[k];}return x+(p-o)*(1-.45f*smooth(.1f,.7f,t));};
  // level 2 / level 3 clump centres: planted like strands, each pulled towards its parent
  struct Cl{vec3 p;float side;Nb nb;int par;float k1,k2,tone,fz;vec3 sd;std::vector<vec3> c;};std::vector<Cl> C2(2400),C3(gDetail<.8f?7000:13000);
  auto mk=[&](std::vector<Cl>&V,int seed,std::vector<Cl>*up){pfor(V.size(),[&](size_t i){Cl&c=V[i];Rng r(i*97+seed);vec3 n,Q;sample(r,c.p,n,Q);c.side=sideOf(Q);c.nb=nearestG(c.p,c.side);c.k1=r.f(.35f,.92f);c.k2=r.f(.45f,.95f);c.tone=r.f();c.fz=r.f(.4f,1.6f);c.sd=vec3(r.f(),r.f(),r.f())*90;c.par=-1;if(up){float bd=1e9f;for(size_t j=0;j<up->size();j++){if((*up)[j].side!=c.side)continue;float d=length2((*up)[j].p-c.p);if(d<bd){bd=d;c.par=j;}}}
      c.c.resize(GM+1);const Guide&g=gd[c.nb.i[0]];for(int j=0;j<=GM;j++){float t=j/float(GM),s=t*g.len;vec3 x=blend(c.nb,c.p,t);vec3 off=x-gAt(g,t);float tw=(c.tone-.5f)*7.f*s;(void)tw;float k=c.k1*smooth(.06f,.55f,t);x=x-off*k;x+=vnoise(vec3(s*11)+c.sd)*(.0052f*c.fz*smooth(.04f,.30f,s));if(up){vec3 y=(*up)[c.par].c[j];x=mix(x,y,c.k2*.88f*smooth(.03f,.50f,t));x+=vnoise(vec3(s*19)+c.sd)*(.0022f*c.fz*smooth(.03f,.22f,s));}float D=F(x),mn=.0006f+.0024f*smooth(.01f,.05f,s);if(D<mn&&j>0)x+=F.grad(x)*(mn-D);c.c[j]=x;}},16);};
  mk(C2,1000,nullptr);mk(C3,777000,&C2);
  int NS=int(gDetail<.8f?46000:150000);const float rad=gDetail<.8f?.000075f:.000044f;
  Curves main=cachedC("groomA1",[&]{std::vector<Curves> parts(64);pfor(64,[&](size_t b){Rng r(b*1291+17);Curves&C=parts[b];for(int k=0;k<NS/64;k++){vec3 p,n,Q;sample(r,p,n,Q);float sd=sideOf(Q);Nb nb=nearestG(p,sd);const Guide&g=gd[nb.i[0]];int par=0;float bd=1e9f;for(size_t j=0;j<C3.size();j++){float d=length2(C3[j].p-p);if(d<bd&&C3[j].side==sd){bd=d;par=j;}}const Cl&c=C3[par];
        float u=r.f();bool stray=u<.030f,loose=u<.17f;float ln=r.f(.80f,1.f)*(stray?r.f(.55f,1.f):1.f);float kk=loose?r.f(.15f,.6f):r.f(.72f,.98f);vec3 seed(r.f()*90,r.f()*90,r.f()*90);vec2 jd=uniDisk({r.f(),r.f()});vec3 J(jd.x,r.f(-.5f,.5f),jd.y);std::vector<vec3> pts;float wild=stray?r.f(.006f,.020f):(loose?.0030f:.0010f);
        for(int j=0;j<=GM;j++){float t=j/float(GM)*ln,s=t*g.len;vec3 x=blend(nb,p,t);float ci=t*GM;int c0=std::min(GM-1,(int)ci);vec3 y=mix(c.c[c0],c.c[c0+1],ci-c0)+J*(.0021f*(1-.72f*smooth(.45f,1.f,t)));x=mix(x,y,kk*smooth(.02f,.34f,t));x+=vnoise(vec3(s*16)+seed)*(wild*smooth(.02f,.24f,s))+vnoise(vec3(s*60)+seed)*(.00030f*smooth(.01f,.06f,s));if(stray)x+=vec3(.5f,.35f,-.1f)*(wild*1.6f*smooth(.1f,.5f,s));
          float D=F(x),mn=.0005f+.0020f*smooth(.01f,.05f,s);if(j==0)x=p-n*.0010f;else if(D<mn)x+=F.grad(x)*(mn-D);pts.push_back(x);}
        float tone=sat(.42f*g.tone+.20f*C2[std::max(0,c.par)].tone+.20f*c.tone+.24f*r.f()-.02f);C.strand(pts,[&](float t){return rad*(.72f+.28f*smooth(0,.05f,t))*(1-.72f*smooth(.62f,1,t));},r.f(),tone);}});Curves o;for(auto&p:parts)o.append(p);return o;});
  // loose face-framing wisps: a few dozen hairs each, drawn to a point, lifted by the breeze
  Curves wl=cachedC("wispA1",[&]{Curves o;Rng r(4242);for(int k=0;k<34;k++){Guide g;int gu=0;float want=r.f(6,58);int sd=k%2?1:-1;do{sample(r,g.p,g.n,g.Q);g.side=sideOf(g.Q);}while((g.side!=sd||scalpMask(g.Q)>.30f||std::fabs(phiOf(g.Q)-want)>7||g.Q.z<.3f)&&++gu<20000);g.front=1;g.len=r.f(.20f,.46f);g.ph=r.f(0,6.28f);g.amp=r.f(.010f,.020f);g.wl=r.f(.085f,.13f);g.tone=r.f(.6f,1.f);flow(g,r);vec3 dv=vec3(r.f(-.010f,.014f),r.f(-.004f,.004f),r.f(.004f,.020f));int n=int(r.f(14,60)*(gDetail<.8f?.6f:1.6f));vec3 sd2(r.f()*50,r.f()*50,r.f()*50);
      for(int q=0;q<n;q++){vec2 j=uniDisk({r.f(),r.f()});vec3 s3(r.f()*90,r.f()*90,r.f()*90);float ln=r.f(.6f,1.f);std::vector<vec3> pts;for(int i=0;i<=GM;i++){float t=i/float(GM)*ln,s=t*g.len;vec3 x=gAt(g,t)+dv*smooth(.02f,.14f,s)+vnoise(vec3(s*9)+sd2)*(.012f*smooth(.03f,.2f,s));x+=vec3(j.x,0,j.y)*(.0052f*(1-.86f*smooth(.02f,.8f,t)))+vnoise(vec3(s*18)+s3)*(.0022f*smooth(.03f,.2f,s));float D=F(x);if(D<.0012f&&i>0)x+=F.grad(x)*(.0012f-D);pts.push_back(x);}o.strand(pts,[&](float t){return rad*.9f*(1-.8f*smooth(.5f,1,t));},r.f(),g.tone);}}return o;});
  // baby hairs along the hairline
  Curves ws;{Rng r(77);for(int k=0;k<(gDetail<.8f?1100:2600);k++){vec3 p,n,Q;int g=0;do{sample(r,p,n,Q);}while(!(scalpMask(Q)<.20f&&Q.z>.15f)&&++g<4000);float s=sideOf(Q);Nb nb=nearestG(p,s);float L=std::pow(r.f(),1.6f)*.040f+.006f;vec3 dg=normalize(gAt(gd[nb.i[0]],.045f)-gd[nb.i[0]].c[0]);std::vector<vec3> pts;vec3 x=p-n*.0004f;vec3 d=normalize(n*.22f+dg*.9f+vec3(r.n(),r.n(),r.n())*.10f);int M=9;for(int i=0;i<=M;i++){pts.push_back(x);d=normalize(d+vec3(.03f,-.012f,0)+vec3(r.n(),r.n(),r.n())*.06f-n*.035f);x+=d*(L/M);float D=F(x);if(D<.0004f)x+=F.grad(x)*(.0004f-D);}ws.strand(pts,[&](float t){return rad*.62f*(1-.85f*t);},r.f(),.8f);}}
  Material m;m.name="hair";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){float tone=h.A.w,r=h.A.z,t=h.uv.x;vec3 c=mix(oklch(.47f,.092f,48),oklch(.80f,.108f,66),sat(tone*1.05f+.18f*(r-.5f)));c=mix(oklch(.42f,.075f,48),c,smooth(0.f,.16f,t));c=mix(c,oklch(.84f,.085f,74),.40f*smooth(.50f,1.f,t));s.base=c;s.hairSigma=hairSigmaFromColor(c,.3f);s.hairBm=.17f;s.hairBn=.24f;};int mh=S.mat(m);
  tuckUnderSleeves({&main});(void)hfm;
  S.add(main,mh);S.add(wl,mh);S.add(ws,mh);printf("hair %zu segs\n",main.I.size()+ws.I.size());
}
