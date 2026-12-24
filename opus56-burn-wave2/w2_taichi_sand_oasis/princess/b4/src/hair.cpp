// hair.cpp — strand hair: marched along a combing field over a voxel body SDF, two-level clumping, waves, braids, tiara
#include "face.h"
#include "bodysdf.h"
#include "bsdf.h"
#include "hair.h"
#include <embree4/rtcore.h>
#include <map>
#include <mutex>
void VoxSDF::build(const std::vector<vec3>&P,const std::vector<vec3>&N,vec3 l,vec3 u,float H){lo=l;h=H;nx=(u.x-l.x)/H+1;ny=(u.y-l.y)/H+1;nz=(u.z-l.z)/H+1;size_t n=(size_t)nx*ny*nz;std::vector<int> c(n,-1);std::vector<float> dd(n,1e9f);auto id=[&](int x,int y,int z){return (size_t)(z*ny+y)*nx+x;};auto cp=[&](int x,int y,int z){return lo+vec3(x,y,z)*h;};
  for(size_t v=0;v<P.size();v++){vec3 q=(P[v]-lo)/h;for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++){int x=(int)std::floor(q.x)+i,y=(int)std::floor(q.y)+j,z=(int)std::floor(q.z)+k;if(x<0||y<0||z<0||x>=nx||y>=ny||z>=nz)continue;float e=length2(cp(x,y,z)-P[v]);size_t w=id(x,y,z);if(e<dd[w]){dd[w]=e;c[w]=v;}}}
  for(int pass=0;pass<2;pass++)for(int s=0;s<8;s++){int sx=s&1?1:-1,sy=s&2?1:-1,sz=s&4?1:-1;for(int kk=0;kk<nz;kk++)for(int jj=0;jj<ny;jj++)for(int ii=0;ii<nx;ii++){int x=sx>0?ii:nx-1-ii,y=sy>0?jj:ny-1-jj,z=sz>0?kk:nz-1-kk;size_t w=id(x,y,z);vec3 p=cp(x,y,z);auto tr=[&](int a,int b,int e){if(a<0||b<0||e<0||a>=nx||b>=ny||e>=nz)return;int v=c[id(a,b,e)];if(v<0)return;float q=length2(p-P[v]);if(q<dd[w]){dd[w]=q;c[w]=v;}};tr(x-sx,y,z);tr(x,y-sy,z);tr(x,y,z-sz);}}
  d.resize(n);pfor(n,[&](size_t w){int v=c[w];int x=w%nx,y=(w/nx)%ny,z=w/nx/ny;vec3 e=cp(x,y,z)-P[v];float D=length(e);float pl=dot(e,N[v]);d[w]=D<h*1.5f?pl:(pl<0?-D:D);},4096);}
const VoxSDF& bodyField(){static VoxSDF*f=nullptr;if(f)return *f;f=new VoxSDF;Human&H=princess().H;PolyMesh pm;pm.P=H.W;int body=H.gid["body"];for(auto&q:H.F)if(q.grp==body){float y=0;for(auto v:q.v)y+=H.P[v].y/q.v.size();if(y>.8f)pm.F.push_back(q.v);}pm=catmullClark(catmullClark(pm));Mesh m=triangulate(pm);std::vector<vec3> P,N;std::vector<char> u(m.P.size(),0);for(auto&t:m.F)for(int k=0;k<3;k++)u[t[k]]=1;for(size_t i=0;i<u.size();i++)if(u[i]){P.push_back(m.P[i]);N.push_back(m.N[i]);}
  vec3 hd=H.world.pt(H.jpos("head"));f->build(P,N,hd-vec3(.36f,.66f,.36f),hd+vec3(.36f,.32f,.46f),.0045f);return *f;}
std::function<float(vec3)> gHairObstacle; HairCfg gHairCfg;
static const VoxSDF& hairField(){static VoxSDF*f=nullptr;if(f)return *f;f=new VoxSDF(bodyField());if(gHairObstacle)pfor(f->d.size(),[&](size_t w){int x=w%f->nx,y=(w/f->nx)%f->ny,z=w/f->nx/f->ny;f->d[w]=std::min(f->d[w],gHairObstacle(f->lo+vec3(x,y,z)*f->h));},4096);return *f;}
struct HeadFrame{Xf X,I;/* rest dm <-> world */};
static HeadFrame&hf(){static HeadFrame*h=nullptr;if(h)return *h;h=new HeadFrame;Human&H=princess().H;H.solve();h->X=H.world*H.B[H.b("head")].G;h->I=xfInv(h->X);return *h;}
static const vec3 HC(0,7.0f,.30f); // head centre in rest space
float hairlineY(float phiDeg){static const float a[][2]={{0,7.08f},{14,7.085f},{30,7.065f},{44,6.985f},{56,6.86f},{66,6.70f},{75,6.50f},{84,6.60f},{96,6.86f},{108,6.80f},{120,6.55f},{138,6.22f},{160,6.05f},{181,6.02f}};int n=14;for(int i=0;i+1<n;i++)if(phiDeg<=a[i+1][0]){float t=(phiDeg-a[i][0])/(a[i+1][0]-a[i][0]);t=t*t*(3-2*t);return mix(a[i][1],a[i+1][1],t);}return a[n-1][1];}
float scalpMask(vec3 Q){if(Q.y<5.9f)return -1;float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;return Q.y-hairlineY(ph)+.17f*gFace.hairline*smooth(78,52,ph);}
static float hls(){return .19f+.17f*gFace.hairline;} // how much lower the front hairline sits than the one the combing field was drawn for // >0 inside, dm
constexpr float PART=-.12f; // parting offset (her right)
static float partX(vec3 Q){return PART+.016f*std::sin(Q.z*9.f+1.f)+.012f*std::sin(Q.z*23.f);} // the parting is never a ruled line
static float sideOf(vec3 Q){return Q.x>partX(Q)?1.f:-1.f;}
// effective gravity in the turning frame: weight + centrifugal pull + air drag -> the way free hair hangs
static vec3 geff(vec3 p){vec3 q=p*2.6f;return normalize(vec3(0,-1,0)+gHairCfg.wind*(1+.5f*noise(q+vec3(4)))+vec3(noise(q+vec3(9,2,5)),.3f*noise(q+vec3(1,7,3)),noise(q+vec3(3,3,8)))*.16f);} // weight + a light sea wind
using Path=std::vector<vec3>;
constexpr int ST=46;
// one hair on its own: rises from the scalp, follows the combing direction over the head, then hangs in the turning frame
static float bangOf(vec3 Q){float e=.030f*noise(Q*5.f+vec3(3));return smooth(.97f+e,1.10f+e,Q.z)*smooth(7.04f,7.18f,Q.y+hls());} // front hair that becomes the face-framing sweep
static float fringeOf(vec3 Q){return smooth(.36f,.16f,std::fabs(Q.x-PART))*smooth(.80f,.98f,Q.z)*smooth(7.12f,7.22f,Q.y+hls());} // the shorter curtain either side of the parting
static Path comb(vec3 root,vec3 n,vec3 Q,float len,float depth){const VoxSDF&F=hairField();HeadFrame&h=hf();float st=len/ST,s=sideOf(Q),bang=bangOf(Q),dp=std::fabs(Q.x-PART);Path o;o.reserve(ST+1);vec3 p=root-n*.0016f;
  float fg=fringeOf(Q),np=mix(.30f,1.f,smooth(0.f,.30f,dp));float up0=smooth(6.5f,7.75f,Q.y);float lay=(mix(.004f,.015f,up0)*mix(.35f,1.25f,depth)+.009f*bang*mix(.5f,1.f,depth))*mix(np,.55f,fg);vec3 d=normalize(n*(.55f+.45f*bang+.3f*up0)*np+h.X.vec(normalize(vec3(s*(.35f+.5f*bang),.12f,-.75f+.45f*bang))));o.push_back(p);
  float side=smooth(66,82,std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI);
  float phi=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;const float fwdK=gHairCfg.lab?0.f:smooth(58,68,phi)*smooth(112,98,phi)*smooth(7.30f,7.05f,Q.y); // side locks are brought forward over the shoulder
  for(int i=1;i<=ST;i++){float t=i*st;vec3 q=h.I.pt(p);float up=smooth(6.72f,7.72f,q.y),ax=std::fabs(q.x);
    // crown and sides: back and away from the parting, then down behind the ears
    vec3 c(s*(.62f*up+.05f)*smooth(-.05f,.35f,dp+t*4),-(1.02f-up)*1.05f-.04f,-(.95f*up+.55f*smooth(-.55f,.9f,q.z)*(1-up)+.02f)*smooth(-.55f,.15f,q.z));
    // sides: swept back over the ear and only then down, so the ear, jaw and neck stay clear
    {float back=smooth(-.34f,.04f,q.z)*smooth(7.35f,7.05f,q.y)*smooth(6.50f,6.72f,q.y)*(1-side*.6f);c.y=mix(c.y,-.16f,back);c.z=mix(c.z,-1.05f,back);c.x=mix(c.x,s*.02f,back);}
    // front: over the temple, past the outer corner of the eye, along the cheek
    {vec3 b(s*mix(1.f,-.05f,smooth(.50f,.80f,ax)),-.12f-1.5f*smooth(.34f,.74f,ax),-.30f*smooth(.30f,.62f,ax)-.10f+.12f*smooth(6.75f,6.45f,q.y));{vec3 g(s*mix(1.f,-.02f,smooth(.42f,.76f,ax)),-.62f-1.1f*smooth(.34f,.72f,ax),.02f-.22f*smooth(.45f,.7f,ax));b=mix(b,g,fg);}c=mix(c,b,bang*(1-.35f*smooth(0.f,.55f,dp)*smooth(.95f,.75f,Q.z)));}
    if(q.y<6.55f){float fr=bang;vec3 e(s*mix(.10f,.02f,fr),-1,mix(-.10f,.16f,fr)*smooth(6.5f,5.7f,q.y));c=mix(c,e,smooth(6.55f,6.35f,q.y));}
    float D0=F(p);vec3 g0=F.grad(p);float ex=std::max(0.f,D0-lay-.003f);vec3 hug=g0*(-std::min(.80f,ex*38.f)*smooth(5.4f,6.4f,q.y));
    vec3 cw=normalize(h.X.vec(c));float ff=smooth(6.75f,6.0f,q.y)*smooth(.05f,.16f,t);vec3 gv=geff(p);if(fwdK>0){float a=fwdK*smooth(6.35f,5.9f,q.y);gv=normalize(gv+normalize(h.X.vec(vec3(s*.42f*smooth(5.0f,5.7f,q.y),0,1.f)))*(a*mix(.10f,.95f,smooth(4.6f,5.3f,q.y))));}vec3 want=normalize(mix(cw,gv,ff*.86f)+hug);
    d=normalize(mix(d,want,q.y>6.4f?.42f:.22f));p+=d*st;float L=lay*smooth(0,.040f,t)+.0010f;float D=F(p);if(D<L){vec3 g=F.grad(p);p+=g*(L-D);d=normalize(d-g*std::min(0.f,dot(d,g))*.9f);}
    o.push_back(p);}
  return o;}
// strands never cross the open face: the lock they belong to frames it instead
static bool onFace(vec3 x){vec3 q=hf().I.pt(x);if(q.y<5.72f&&q.y>4.3f&&q.z>.05f&&std::fabs(q.x)<.56f)return true;/* throat */return q.z>.78f&&q.y>5.95f&&q.y<7.24f-hls()&&std::fabs(q.x)<mix(.50f,.40f,smooth(6.75f,7.24f,q.y));}
static bool onFaceOnly(vec3 x){vec3 q=hf().I.pt(x);return q.z>.78f&&q.y>5.95f&&q.y<7.24f-hls()&&std::fabs(q.x)<mix(.50f,.40f,smooth(6.75f,7.24f,q.y));}
static vec3 at(const Path&p,float t){return catmull(p,t);}
// a tress: centre line with a transported frame, wave parameters and tint shared by everything that belongs to it
struct Tress{vec3 p,n,Q;float len,depth;Path path;std::vector<vec3> X,Y;float ph,amp,wl,tone;int up=-1;};
static void frames(Tress&c){int n=c.path.size();c.X.resize(n);c.Y.resize(n);vec3 x=normalize(cross(vec3(0,0,1),vec3(0,1,0)));for(int i=0;i<n;i++){vec3 T=normalize(c.path[std::min(n-1,i+1)]-c.path[std::max(0,i-1)]);if(i==0){x=std::fabs(T.x)<.9f?vec3(1,0,0):vec3(0,0,1);}x=normalize(x-T*dot(x,T));c.X[i]=x;c.Y[i]=cross(T,x);}}
int hairMat(HW&w){Scene&S=w.s;
  Material m;m.name="hair";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){float tone=h.A.w,r=h.A.z,t=h.uv.x;vec3 c=mix(oklch(.47f,.070f,68),oklch(.735f,.090f,80),smooth(.18f,.95f,tone+.14f*(r-.5f)+.16f*t));c=mix(oklch(.40f,.060f,64),c,smooth(0.f,.16f,t));c=mix(c,oklch(.79f,.085f,84),.30f*smooth(.60f,1.f,t));s.base=c;s.hairSigma=hairSigmaFromColor(c,.3f);s.hairBm=.21f;s.hairBn=.30f;};return S.mat(m);}
void buildHair(HW&w){Scene&S=w.s;Human&H=princess().H;HeadFrame&hfm=hf();const VoxSDF&F=hairField();const bool lo=gDetail<.8f;
  PolyMesh pm;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body){bool k=false;for(auto v:f.v)if(H.P[v].y>5.7f&&scalpMask(H.P[v])>-.3f&&!(sampleMask(H.mEars,H.VT[f.t[0]])>.3f))k=true;if(k)pm.F.push_back(f.v);}pm=catmullClark(catmullClark(pm));Mesh sm=triangulate(pm);
  std::vector<float> cdf;float A=0;for(auto&f:sm.F){vec3 c(0);for(int k=0;k<3;k++)c+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])/3.f;float a=length(cross(sm.P[f[1]]-sm.P[f[0]],sm.P[f[2]]-sm.P[f[0]]))*.5f;if(scalpMask(c)<-.10f)a=0;A+=a;cdf.push_back(A);}
  // density ramps up over ~2 cm behind the hairline (vellus -> terminal hair)
  auto sample=[&](Rng&r,vec3&p,vec3&n,vec3&Q){while(true){size_t i=std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin();i=std::min(i,cdf.size()-1);auto&f=sm.F[i];float u=std::sqrt(r.f()),v=r.f();float bb[3]={1-u,u*(1-v),u*v};Q=vec3(0);p=vec3(0);n=vec3(0);for(int k=0;k<3;k++){Q+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])*bb[k];p+=sm.P[f[k]]*bb[k];n+=sm.N[f[k]]*bb[k];}n=normalize(n);float m=scalpMask(Q)+.045f*noise(Q*7.f)+.035f*noise(Q*21.f);if(m>.20f||r.f()<std::pow(smooth(-.07f,.20f,m),1.3f))return;}};
  const float LEN=.60f;
  auto spread=[&](std::vector<Tress>&v,int seed){Rng r(seed);std::vector<float> dd;for(size_t i=0;i<v.size();i++){auto&c=v[i];float bd=-1;int tries=v.size()>800?5:14;for(int t=0;t<tries;t++){vec3 p,n,Q;sample(r,p,n,Q);float d=1e9f;for(size_t j=0;j<i;j++)d=std::min(d,length2(v[j].p-p));if(d>bd){bd=d;c.p=p;c.n=n;c.Q=Q;}}c.depth=r.f();c.len=LEN*r.f(.90f,1.05f)*mix(1.f,.90f,bangOf(c.Q))*mix(1.f,.55f,fringeOf(c.Q));c.tone=r.f();}};
  auto nearest=[&](const std::vector<Tress>&v,vec3 p,vec3 Q){int b=0;float bd=1e9f,s=sideOf(Q),bg=bangOf(Q),fg0=fringeOf(Q);for(size_t i=0;i<v.size();i++){float d=length2(v[i].p-p)*(sideOf(v[i].Q)==s?1.f:12.f)*(1+2.5f*std::fabs(bangOf(v[i].Q)-bg)+4.f*std::fabs(fringeOf(v[i].Q)-fg0));if(d<bd){bd=d;b=i;}}return b;};
  // how strongly each level gathers: loose sheets at the root, open curls at the ends
  auto K1=[](float s){return .06f+.52f*smooth(.13f,.40f,s);};auto K2=[](float s){return .56f*smooth(.03f,.22f,s)+.20f*smooth(.36f,.58f,s);};auto K3=[](float s){return .52f*smooth(.012f,.10f,s)+.26f*smooth(.34f,.56f,s);};
  auto wave=[&](const Tress&g,float s,float ph,float amp,float wl)->vec3{float t=std::min(1.f,s/g.len),x=t*(g.path.size()-1);int i=std::min((int)x,(int)g.path.size()-2);float f=x-i;vec3 X=normalize(mix(g.X[i],g.X[i+1],f)),Y=normalize(mix(g.Y[i],g.Y[i+1],f));float a=amp*smooth(.07f,.21f,s)*(1+1.15f*smooth(.26f,.52f,s));float an=2*PI*(s/wl+.55f*sqr(std::max(0.f,s-.25f)))+ph;return X*(a*std::cos(an))+Y*(a*.80f*std::sin(an));};
  std::vector<Tress> L1(58),L2(620),L3(gHairCfg.lab?1000:lo?3200:5200);spread(L1,7);spread(L2,19);
  pfor(L1.size(),[&](size_t i){auto&c=L1[i];Rng r(i*31+5);c.path=comb(c.p,c.n,c.Q,c.len,.55f);frames(c);c.ph=5.5f*noise(c.p*7.f)+2.5f*c.Q.x+r.f(-.5f,.5f);c.amp=r.f(.0125f,.0195f);c.wl=r.f(.140f,.185f);});
  pfor(L2.size(),[&](size_t i){auto&c=L2[i];Rng r(i*37+11);c.up=nearest(L1,c.p,c.Q);auto&g=L1[c.up];c.path=comb(c.p,c.n,c.Q,c.len,c.depth);for(int j=0;j<=ST;j++){float s=c.len*j/ST;c.path[j]=mix(c.path[j],at(g.path,std::min(1.f,s/g.len)),K1(s));}frames(c);c.ph=g.ph+.55f*r.n();c.amp=g.amp*r.f(.85f,1.2f);c.wl=g.wl*r.f(.97f,1.03f);c.tone=.45f*g.tone+.55f*c.tone;});
  {Rng r(23);for(auto&c:L3){sample(r,c.p,c.n,c.Q);c.depth=r.f();c.len=LEN*r.f(.88f,1.05f)*mix(1.f,.90f,bangOf(c.Q))*mix(1.f,.55f,fringeOf(c.Q));c.tone=r.f();}}
  pfor(L3.size(),[&](size_t i){auto&c=L3[i];Rng r(i*41+3);c.up=nearest(L2,c.p,c.Q);auto&b=L2[c.up];auto&g=L1[b.up];c.path=comb(c.p,c.n,c.Q,c.len,c.depth);for(int j=0;j<=ST;j++){float s=c.len*j/ST;c.path[j]=mix(mix(c.path[j],at(g.path,std::min(1.f,s/g.len)),K1(s)),at(b.path,std::min(1.f,s/b.len)),K2(s));}c.ph=b.ph+.16f*r.n();c.amp=b.amp*r.f(.93f,1.07f);c.wl=b.wl;c.tone=.5f*b.tone+.5f*c.tone;});
  // uniform grid over L3 roots for a fast nearest search
  std::map<int,std::vector<int>> grid;auto key=[](vec3 q){return ((int)std::floor(q.x*80)+500)*1000003+((int)std::floor(q.y*80)+500)*1009+((int)std::floor(q.z*80)+500);};for(size_t i=0;i<L3.size();i++)grid[key(L3[i].p)].push_back(i);
  auto near3=[&](vec3 p,vec3 Q){int b=-1;float bd=1e9f,s=sideOf(Q);for(int dx=-1;dx<=1;dx++)for(int dy=-1;dy<=1;dy++)for(int dz=-1;dz<=1;dz++){auto it=grid.find(key(p+vec3(dx,dy,dz)*.0125f));if(it==grid.end())continue;for(int i:it->second){float d=length2(L3[i].p-p)*(sideOf(L3[i].Q)==s?1.f:12.f);if(d<bd){bd=d;b=i;}}}return b<0?0:b;};
  const bool lab=gHairCfg.lab;const int NS=lab?5800:lo?36000:135000;const float rad=lab?.000235f:lo?.000088f:.000047f;
  Curves main=cachedC(gHairCfg.key+(lo?"_lo":"_hi"),[&]{std::vector<Curves> parts(96);pfor(96,[&](size_t b){Rng r(b*1291+17);Curves&C=parts[b];for(int k=0;k<NS/96;k++){vec3 p,n,Q;sample(r,p,n,Q);const Tress&c3=L3[near3(p,Q)];const Tress&c2=L2[c3.up];const Tress&c1=L1[c2.up];float edge=1-smooth(.02f,.22f,scalpMask(Q));
        bool fly=!lab&&r.f()<.05f;float len=c3.len*r.f(.80f,1.03f)*(fly?r.f(.35f,1.f):1)*(1-.35f*edge*r.f());float dep=sat(c3.depth+r.f(-.35f,.35f));Path own=comb(p,n,Q,len,dep);float loose=fly?r.f(.25f,.6f):r.f(.85f,1.f);vec3 sd(r.f()*100,r.f()*100,r.f()*100);float fz=r.f(.4f,1.5f)*(fly?4.5f:1.f);std::vector<vec3> pts;pts.reserve(ST+1);vec2 jd=uniDisk({r.f(),r.f()});
        for(int i=0;i<=ST;i++){float s=len*i/ST;vec3 x=own[i];x=mix(x,at(c1.path,std::min(1.f,s/c1.len)),K1(s)*loose);x=mix(x,at(c2.path,std::min(1.f,s/c2.len)),K2(s)*loose);x=mix(x,at(c3.path,std::min(1.f,s/c3.len)),K3(s)*loose);
          x+=wave(c1,s,c3.ph,c3.amp*(fly?.7f:1.f),c3.wl);x+=vec3(jd.x,0,jd.y)*(.0011f*smooth(.03f,.2f,s));
          float na=(.0008f*smooth(0,.04f,s)+.0005f*smooth(.2f,.6f,s))*fz;x+=vec3(noise(vec3(s*17,0,0)+sd),noise(vec3(s*17,5,0)+sd),noise(vec3(s*17,0,5)+sd))*na;
          float D=F(x);float mn=.0006f+.0040f*smooth(.015f,.09f,s)*mix(.5f,1.6f,dep);if(D<mn&&i>1)x+=F.grad(x)*(mn-D);if(i>3&&((gHairCfg.lab?false:onFace(x))||onFaceOnly(x)||(s>.10f&&length2(x-at(c2.path,std::min(1.f,s/c2.len))-wave(c1,s,c2.ph,c2.amp,c2.wl))>sqr(.021f))))break;/* a fibre that has lost its lock is trimmed */pts.push_back(x);}if(pts.size()<4)continue;
        float tone=sat(.30f*c1.tone+.30f*c2.tone+.22f*c3.tone+.18f*r.f()+.10f*bangOf(Q));float R=rad*(1-.45f*edge)*r.f(.85f,1.12f);C.strand(pts,[&](float t){return R*(1-.75f*smooth(.70f,1,t));},r.f(),tone);}});Curves o;for(auto&p:parts)o.append(p);return o;});
  // ---- crown braids: from each temple round to the back of the head, fibres laid along a three-strand plait
  Curves br=cachedC(gHairCfg.key+(lo?"_blo":"_bhi"),[&]{Curves o;Rng r(5);for(int sg=-1;sg<=1;sg+=2){std::vector<vec3> ax;std::vector<vec3> key={{.40f,7.52f,.62f},{.66f,7.40f,.36f},{.76f,7.16f,.00f},{.68f,6.98f,-.36f},{.44f,6.88f,-.66f},{.04f,6.82f,-.80f}};
      int n=120;for(int i=0;i<n;i++){vec3 q=catmull(key,i/float(n-1));q.x=q.x*sg;vec3 p=hfm.X.pt(q);for(int k=0;k<8;k++){float D=F(p);p-=F.grad(p)*(D-mix(.012f,.0255f,smooth(0.f,.20f,i/float(n-1))));}ax.push_back(p);}for(int k=0;k<3;k++){auto q=ax;for(int i=1;i+1<n;i++)ax[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}
      float L=0;for(int i=1;i<n;i++)L+=length(ax[i]-ax[i-1]);float per=.042f;int NF=lab?40:lo?900:2800;for(int s=0;s<3;s++)for(int k=0;k<NF;k++){vec2 d=uniDisk({r.f(),r.f()});float tw=r.f(-.3f,.3f);bool fly=r.f()<.05f;vec3 sd(r.f()*50,r.f()*50,r.f()*50);std::vector<vec3> pts;int M=lab?110:170;for(int i=0;i<=M;i++){float t=i/float(M);vec3 c=catmull(ax,t),T=normalize(catmull(ax,std::min(1.f,t+.01f))-catmull(ax,std::max(0.f,t-.01f)));vec3 N=F.grad(c);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);float ph=2*PI*(t*L/per+s/3.f);float sc=.96f*mix(1.f,.80f,t)*smooth(-.03f,.22f,t);float bx=.0125f*std::sin(ph),nz=.0056f*std::sin(2*ph);float a=tw+t*4;vec2 q(d.x*std::cos(a)-d.y*std::sin(a),d.x*std::sin(a)+d.y*std::cos(a));vec3 p=c+(B*(bx+q.x*.0088f)+N*(nz+q.y*.0060f))*sc;p+=vec3(noise(vec3(t*30,0,0)+sd),noise(vec3(t*30,4,0)+sd),noise(vec3(t*30,0,4)+sd))*(fly?.0045f:.0011f);pts.push_back(p);}o.strand(pts,[&](float){return rad*(lab?1.6f:1.05f);},r.f(),.25f+.45f*r.f());}}return o;});
  // ---- loose wisps at the temples and baby hairs along the hairline
  Curves ws;{Rng r(77);for(int k=0;k<(lab?500:lo?1100:3600);k++){vec3 p,n,Q;int g=0;do{sample(r,p,n,Q);}while(!(scalpMask(Q)<.13f&&Q.z>.10f)&&++g<4000);float s=sideOf(Q),L=r.f(.006f,.030f)*r.f(.5f,1.f);std::vector<vec3> pts;vec3 x=p;vec3 d=normalize(n*r.f(.10f,.45f)+hfm.X.vec(normalize(vec3(s*.75f,.10f,-.55f)))*.9f+vec3(r.n(),r.n(),r.n())*.16f);int M=9;float cv=r.f(.02f,.12f);for(int i=0;i<=M;i++){pts.push_back(x);d=normalize(d+vec3(0,-1,0)*cv+vec3(r.n(),r.n(),r.n())*.05f);x+=d*(L/M);float D=F(x);if(D<.0005f)x+=F.grad(x)*(.0005f-D);}ws.strand(pts,[&](float t){return rad*.62f*(1-.8f*t);},r.f(),.55f);}
    // six long, light wisps that have worked loose by the temples
    Rng q(311);for(int k=0;k<(lab?0:8);k++){float sg=k&1?1.f:-1.f;vec3 best;float bd=1e9f;vec3 bn,bQ,want(sg*q.f(.50f,.66f),q.f(6.98f,7.10f),q.f(.75f,.95f));for(int t=0;t<3000;t++){vec3 p,n,Q;sample(q,p,n,Q);float d=length2(Q-want);if(d<bd){bd=d;best=p;bn=n;bQ=Q;}}float L=q.f(.09f,.17f),ph=q.f(0,6.28f),am=q.f(.004f,.008f),wl=q.f(.05f,.085f);int nh=lo?7:16;for(int h2=0;h2<nh;h2++){vec3 x=best+vec3(q.n(),q.n(),q.n())*.0010f,d=normalize(bn*.35f+hfm.X.vec(vec3(sg*.55f,-.25f,.25f)));std::vector<vec3> pts;int M=30;float l2=L*q.f(.7f,1.05f);vec3 sd(q.f()*50,q.f()*50,0);for(int i=0;i<=M;i++){float s=l2*i/M;vec3 X=normalize(cross(d,vec3(0,0,1))),Y=cross(d,X);float a=am*smooth(.02f,.10f,s);vec3 y=x+X*(a*std::cos(2*PI*s/wl+ph))+Y*(a*std::sin(2*PI*s/wl+ph))+vec3(noise(vec3(s*20,0,0)+sd),noise(vec3(s*20,4,0)+sd),noise(vec3(s*20,0,4)+sd))*.0022f*smooth(0,.08f,s);float D=F(y);if(D<.0012f&&i)y+=F.grad(y)*(.0012f-D);pts.push_back(y);{vec3 g=normalize(geff(x)+vec3(0,-1.3f,0));d=normalize(mix(d,g,.16f));}x+=d*(l2/M);}bool cr=false;for(auto&y:pts)cr|=onFace(y);if(cr)continue;ws.strand(pts,[&](float t){return rad*.85f*(1-.7f*t);},q.f(),.7f);}}}
  // chestnut, warm-gold where the sun has reached it; lengths a little lighter than the roots
  int mh=hairMat(w);
  if(gHairCfg.sink){gHairCfg.sink->append(main);gHairCfg.sink->append(br);gHairCfg.sink->append(ws);return;}S.add(main,mh);S.add(br,mh);S.add(ws,mh);printf("hair %zu segs\n",main.I.size()+br.I.size()+ws.I.size());
}
