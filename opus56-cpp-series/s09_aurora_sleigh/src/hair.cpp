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
  vec3 hd=H.world.pt(H.jpos("head"));f->build(P,N,hd-vec3(.36f,.66f,.36f),hd+vec3(.36f,.32f,.62f),.0045f);return *f;}
float stoleSD(vec3 p); extern Mesh gCapeTop; Mesh gCapeTop; // outer face of the cape, normals up
struct HairField{ VoxSDF body,cape; bool hasCape=false; float operator()(vec3 p)const{float d=body(p);return hasCape?std::min(d,cape(p)):d;} vec3 grad(vec3 p)const{float e=.0032f;return normalize(vec3((*this)(p+vec3(e,0,0))-(*this)(p-vec3(e,0,0)),(*this)(p+vec3(0,e,0))-(*this)(p-vec3(0,e,0)),(*this)(p+vec3(0,0,e))-(*this)(p-vec3(0,0,e))));} };
static const HairField& hairField(){static HairField*f=nullptr;if(f)return *f;f=new HairField;f->body=bodyField();if(gCapeTop.P.size()){VoxSDF&b=f->body;pfor(b.d.size(),[&](size_t w){int x=w%b.nx,y=(w/b.nx)%b.ny,z=w/b.nx/b.ny;b.d[w]=std::min(b.d[w],stoleSD(b.lo+vec3(x,y,z)*b.h)-.008f);},4096);
    f->cape.build(gCapeTop.P,gCapeTop.N,{-.75f,.70f,-1.75f},{.75f,1.75f,-.30f},.011f);for(auto&v:f->cape.d)v=std::fabs(v)-.013f;f->hasCape=true;}return *f;}
static bool throat(vec3 q,float j){return q.y<5.75f+j&&q.y>3.f&&q.z>-.10f+j+.5f*smooth(5.0f,5.8f,q.y);} // nothing falls across the throat and the necklace
static vec3 windAt(vec3 p,float t){float n1=noise(vec3(p.x*3.1f,p.y*3.3f,p.z*2.4f)+vec3(3,8,1)),n2=noise(vec3(p.x*3.3f,p.y*3.0f,p.z*2.6f)+vec3(9,2,5));return normalize(vec3(.05f+.55f*n2,-.50f+.62f*n1+.10f*smooth(.2f,.6f,t),-1.f));}
struct HeadFrame{Xf X,I;/* rest dm <-> world */};
static HeadFrame&hf(){static HeadFrame*h=nullptr;if(h)return *h;h=new HeadFrame;Human&H=princess().H;H.solve();h->X=H.world*H.B[H.b("head")].G;h->I=xfInv(h->X);return *h;}
static const vec3 HC(0,7.0f,.30f); // head centre in rest space
float hairlineY(float phiDeg){static const float a[][2]={{0,7.05f},{18,7.07f},{36,7.02f},{52,6.88f},{64,6.71f},{74,6.52f},{84,6.62f},{96,6.86f},{108,6.80f},{120,6.55f},{138,6.22f},{160,6.05f},{181,6.02f}};int n=13;for(int i=0;i+1<n;i++)if(phiDeg<=a[i+1][0]){float t=(phiDeg-a[i][0])/(a[i+1][0]-a[i][0]);t=t*t*(3-2*t);return mix(a[i][1],a[i+1][1],t);}return a[n-1][1];}
float scalpMask(vec3 Q){if(Q.y<5.9f)return -1;float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;return Q.y-hairlineY(ph);} // >0 inside, dm
struct Path{std::vector<vec3> p;};
constexpr float PART=-.10f; // parting offset (her right)
static Path march(vec3 root,vec3 n,vec3 Q,float len,int steps,float lift,Rng&r,bool jitter,float frontness,bool wisp=false){ // world space
  const HairField&F=hairField();HeadFrame&h=hf();float st=len/steps;Path o;vec3 p=root-n*.0015f;float s=Q.x>PART?1.f:-1.f;float jt=jitter?1.f:0.f;vec3 d=normalize(n*.7f+normalize(h.X.vec({s*.35f,.15f,-.75f})));float lay=.0045f+lift;o.p.push_back(p);
  for(int i=1;i<=steps;i++){float t=i*st;vec3 q=h.I.pt(p);float up=smooth(6.75f,7.75f,q.y);float zf=smooth(-.55f,.9f,q.z);
    // combing field in head space: back & away from the parting on top, sweeping down at the sides
    vec3 c(s*(.60f*up+.06f)*smooth(-.1f,.5f,std::fabs(Q.x-PART)+t*3),-(1.02f-up)*1.05f-.04f,-(.95f*up+.62f*zf*(1-up)+.02f)*smooth(-.55f,.15f,q.z));
    if(q.y<6.5f){ // free fall : front locks stay ahead of the shoulder, the rest falls behind
      c=vec3(s*.28f*smooth(.2f,-.3f,q.z)+s*.05f,-.80f,-.25f-1.25f*smooth(-.45f,.25f,q.z));}
    float D0=F(p);vec3 g0=F.grad(p);float ex=std::max(0.f,D0-lay-.004f);vec3 hug=g0*(-std::min(.85f,ex*42.f)*smooth(5.0f,6.3f,q.y)*(1-.92f*smooth(.17f,.27f,t)));
    vec3 cw=normalize(h.X.vec(c));vec3 wind=windAt(p,t);{float fr=smooth(-.75f,-.15f,q.z)*smooth(4.2f,4.8f,q.y);wind=normalize(mix(wind,normalize(h.X.vec({s*.30f,-.42f,-1.f})),fr));} /* hair beside the neck is led behind it before the wind takes it */float ff=smooth(.10f,.27f,t);vec3 want=normalize(mix(cw,wind,ff*mix(.55f,.97f,smooth(.18f,.30f,t)))+hug);
    d=normalize(mix(d,want,q.y>6.4f?.50f:.26f)+vec3(r.n(),r.n(),r.n())*(.012f*jt));p+=d*st;
    float L=lay*smooth(0,.045f,t)+.0012f;float D=F(p);if(D<L){vec3 g=F.grad(p);p+=g*(L-D);d=normalize(d-g*std::min(0.f,dot(d,g))*.9f);}
    o.p.push_back(p);}
  (void)wisp;return o;}
static vec3 at(const Path&p,float t){return catmull(p.p,t);}
// hair that would pierce the puff sleeves is tucked under them: a strand ends where it first crosses the cloth
static void tuckUnderSleeves(std::vector<Curves*> cs){if(gDress.sleeves.empty())return;RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);for(auto&m:gDress.sleeves){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.P.size());for(size_t i=0;i<m.P.size();i++){v[i*3]=m.P[i].x;v[i*3+1]=m.P[i].y;v[i*3+2]=m.P[i].z;}auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.F.size());for(size_t i=0;i<m.F.size();i++)for(int k=0;k<3;k++)f[i*3+k]=m.F[i][k];rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);}rtcCommitScene(sc);
  for(auto*c:cs){std::vector<uint32_t> I;std::vector<vec4> A;bool cut=false;for(size_t i=0;i<c->I.size();i++){uint32_t s=c->I[i];if(i==0||s!=c->I[i-1]+1)cut=false;if(!cut){vec4 a=c->P[s+1],b=c->P[s+2];vec3 o(a.x,a.y,a.z),d=vec3(b.x,b.y,b.z)-o;RTCRay r{};r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=0;r.tfar=1;r.mask=~0u;rtcOccluded1(sc,&r);if(r.tfar<0)cut=true;}if(!cut){I.push_back(s);A.push_back(c->A[i]);}}c->I=I;c->A=A;}
  rtcReleaseScene(sc);rtcReleaseDevice(dv);}
void buildHair(World&w){Scene&S=w.s;Human&H=princess().H;HeadFrame&hfm=hf();const HairField&F=hairField();
  // scalp triangles with rest coordinates
  PolyMesh pm;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body){bool k=false;for(auto v:f.v)if(H.P[v].y>5.7f&&scalpMask(H.P[v])>-.3f&&!(sampleMask(H.mEars,H.VT[f.t[0]])>.3f))k=true;if(k)pm.F.push_back(f.v);}pm=catmullClark(catmullClark(pm));Mesh sm=triangulate(pm);
  std::vector<float> cdf;float A=0;for(auto&f:sm.F){vec3 c(0);for(int k=0;k<3;k++)c+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])/3.f;float a=length(cross(sm.P[f[1]]-sm.P[f[0]],sm.P[f[2]]-sm.P[f[0]]))*.5f;if(scalpMask(c)<-.04f)a=0;A+=a;cdf.push_back(A);}
  auto sample=[&](Rng&r,vec3&p,vec3&n,vec3&Q){while(true){size_t i=std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin();i=std::min(i,cdf.size()-1);auto&f=sm.F[i];float u=std::sqrt(r.f()),v=r.f();float b0=1-u,b1=u*(1-v),b2=u*v;Q=vec3(0);p=vec3(0);n=vec3(0);float bb[3]={b0,b1,b2};for(int k=0;k<3;k++){Q+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])*bb[k];p+=sm.P[f[k]]*bb[k];n+=sm.N[f[k]]*bb[k];}n=normalize(n);float m=scalpMask(Q)+.05f*noise(Q*9.f)+.03f*noise(Q*26.f);if(m>.16f||r.f()<smooth(-.07f,.16f,m))return;}};
  const int ST=44;const float LEN=.60f;
  auto params=[&](vec3 Q,float&lift,float&front){float up=smooth(6.4f,7.8f,Q.y);lift=(.002f+.013f*up)*mix(.12f,1.f,smooth(.02f,.42f,std::fabs(Q.x-PART)+.9f*smooth(.92f,.62f,Q.z)));/* the two sides lie flat where they meet at the parting */float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;front=smooth(92,64,ph)*smooth(7.35f,7.0f,Q.y);};
  struct Clump{vec3 p,n,Q;Path path;float ph,amp,wl,front,len;float tone;};
  auto wave=[&](const Path&pa,float t,float L,float ph,float amp,float wl)->vec3{ // helical body wave, grows away from the scalp
    float s=t*L;vec3 p=at(pa,t);vec3 T=normalize(at(pa,std::min(1.f,t+.02f))-at(pa,std::max(0.f,t-.02f)));vec3 side=normalize(cross(T,vec3(0,0,1))),fw=cross(side,T);float a=amp*smooth(.10f,.32f,s)*(1+1.1f*smooth(.36f,.60f,s));float w=wl*(1-.22f*smooth(.35f,.6f,s));float an=2*PI*s/w+ph;return p+side*(a*std::cos(an))+fw*(a*.75f*std::sin(an));};
  std::vector<Clump> cl(300);Rng r0(7);for(auto&c:cl){vec3 best;float bd=-1;for(int t=0;t<12;t++){vec3 p,n,Q;sample(r0,p,n,Q);float d=1e9f;for(auto&o:cl){if(&o==&c)break;d=std::min(d,length2(o.p-p));}if(d>bd){bd=d;c.p=p;c.n=n;c.Q=Q;}}}
  pfor(cl.size(),[&](size_t i){auto&c=cl[i];Rng r(i*31+5);float lift,fr;params(c.Q,lift,fr);c.front=fr;c.len=LEN*r.f(.90f,1.06f);c.path=march(c.p,c.n,c.Q,c.len,ST,lift*r.f(.7f,1.25f),r,false,fr);c.ph=6*noise(c.p*9.f)+2.2f*c.Q.x+r.f(-.7f,.7f);c.amp=r.f(.006f,.0115f);c.wl=r.f(.115f,.15f);c.tone=r.f();});
  // super-locks: neighbouring locks gather into ~26 coherent waves below the jaw line
  {const int K=26;std::vector<int> sup;std::vector<float> dd(cl.size(),1e9f);int cur=0;for(int k=0;k<K;k++){sup.push_back(cur);float bd=-1;int bi=0;for(size_t i=0;i<cl.size();i++){dd[i]=std::min(dd[i],length2(cl[i].p-cl[cur].p));if(dd[i]>bd){bd=dd[i];bi=i;}}cur=bi;}
   auto base=cl;Rng q(53);for(size_t i=0;i<cl.size();i++){int bs=sup[0];float bd=1e9f;for(int j:sup){float d=length2(base[j].p-base[i].p)*((base[j].Q.x>PART)==(base[i].Q.x>PART)?1.f:30.f)*(std::fabs(base[j].front-base[i].front)>.5f?6.f:1.f);if(d<bd){bd=d;bs=j;}}auto&S0=base[bs];auto&c=cl[i];vec2 o=uniDisk({q.f(),q.f()});int n=c.path.p.size();for(int j=0;j<n;j++){float s=c.len*j/(n-1);float k=.92f*smooth(.13f,.33f,s);vec3 t=at(S0.path,std::min(1.f,s/S0.len))+vec3(o.x,0,o.y)*(.0185f*(1-.45f*smooth(.4f,.6f,s)));c.path.p[j]=mix(c.path.p[j],t,k);}
     c.ph=S0.ph+.35f*q.n();c.wl=S0.wl*q.f(.98f,1.02f);c.amp=.0105f*q.f(.85f,1.15f);c.tone=.55f*S0.tone+.45f*c.tone;}}
  // hierarchical: 300 locks -> ~2600 sub-locks -> strands
  struct Sub{int c;vec3 off;float tw;float tone;};std::vector<Sub> sub;Rng rs(99);for(size_t i=0;i<cl.size();i++)for(int k=0;k<9;k++){Sub s;s.c=i;vec2 d=uniDisk({rs.f(),rs.f()});s.off=vec3(d.x,d.y,rs.f());s.tw=rs.f(-1,1);s.tone=rs.f();sub.push_back(s);}
  int NS=int(gDetail<.8f?34000:105000);float rad=gDetail<.8f?.000085f:.000052f;
  Curves main=cachedC("hairX1",[&]{std::vector<Curves> parts(64);pfor(64,[&](size_t b){Rng r(b*1291+17);Curves&C=parts[b];for(int k=0;k<NS/64;k++){vec3 p,n,Q;sample(r,p,n,Q);float lift,fr;params(Q,lift,fr);
        // nearest lock on the same side of the parting
        int bi=0;float bd=1e9f;for(size_t i=0;i<cl.size();i++){float d=length2(cl[i].p-p)*((cl[i].Q.x>PART)==(Q.x>PART)?1.f:9.f);if(d<bd){bd=d;bi=i;}}float cutj=r.f(-.16f,.16f);Clump&c=cl[bi];Sub&sb=sub[bi*9+r.i(9)];
        bool fly=r.f()<.045f;float len=c.len*r.f(.84f,1.03f)*(fly?r.f(.5f,1.f):1);Path own=march(p,n,Q,len,ST,lift*r.f(.3f,1.35f)+(fly?.004f:0),r,true,c.front);std::vector<vec3> pts;float ph=r.f(0,6.28f),fz=r.f(.5f,1.5f);vec2 jd=uniDisk({r.f(),r.f()});vec3 seed(r.f()*100,r.f()*100,r.f()*100);
        int M=ST;for(int i=0;i<=M;i++){float t=i/float(M),s=t*len;vec3 a=at(own,t);vec3 cw=wave(c.path,t*len/c.len>1?1:t*len/c.len,c.len,c.ph,c.amp,c.wl);vec3 T=normalize(at(c.path,std::min(1.f,t+.02f))-at(c.path,std::max(0.f,t-.02f)));Frame f(T,vec3(0,0,1));
          float R=.0120f*(1-.62f*smooth(.55f,1.f,t));float an=sb.tw*s*9.f;vec2 so(sb.off.x*std::cos(an)-sb.off.y*std::sin(an),sb.off.x*std::sin(an)+sb.off.y*std::cos(an));float rr=.0032f*(1-.7f*smooth(.5f,1.f,t))*(1+.4f*std::sin(s*40+sb.tone*6));vec3 q=cw+(f.t*so.x+f.b*so.y)*R+(f.t*jd.x+f.b*jd.y)*rr;
          float k1=smooth(.05f,.28f,s)*(fly?.55f:.93f);vec3 x=mix(a,q,k1);x+=vec3(noise(vec3(s*22,0,0)+seed),noise(vec3(s*22,5,0)+seed),noise(vec3(s*22,0,5)+seed))*(.0011f+(fly?.007f:0)*smooth(0,.2f,s))*smooth(0,.05f,s)*fz;(void)ph;
          float D=F(x);float mn=.0008f+.0035f*smooth(.02f,.08f,s);if(D<mn&&i>1)x+=F.grad(x)*(mn-D);if(s>.10f&&throat(hfm.I.pt(x),cutj))break;pts.push_back(x);}if(pts.size()<4)continue;
        float tone=sat(.5f*c.tone+.28f*sb.tone+.22f*r.f());C.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),tone);}});Curves o;for(auto&p:parts)o.append(p);return o;});
  // ---- braids: from each temple round to the back of the head, fibres laid along a 3-strand plait
  Curves br=cachedC("braidW9",[&]{Curves o;Rng r(5);for(int sg=-1;sg<=1;sg+=2){std::vector<vec3> ax,nn;std::vector<vec3> key={{.30f,7.46f,.86f},{.62f,7.38f,.56f},{.76f,7.12f,.10f},{.68f,6.96f,-.30f},{.44f,6.86f,-.62f},{.06f,6.80f,-.76f}};
      int n=120;for(int i=0;i<n;i++){vec3 q=catmull(key,i/float(n-1));q.x=q.x*sg+(sg<0?0:0);vec3 p=hfm.X.pt(q);for(int k=0;k<8;k++){float D=F(p);p-=F.grad(p)*(D-mix(.016f,.0315f,smooth(0.f,.20f,i/float(n-1))));}ax.push_back(p);}for(int k=0;k<3;k++){auto q=ax;for(int i=1;i+1<n;i++)ax[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}
      float L=0;for(int i=1;i<n;i++)L+=length(ax[i]-ax[i-1]);float per=.038f;int NF=gDetail<.8f?900:2600;for(int s=0;s<3;s++)for(int k=0;k<NF;k++){vec2 d=uniDisk({r.f(),r.f()});float tw=r.f(-.3f,.3f);vec3 sd(r.f()*50,r.f()*50,r.f()*50);std::vector<vec3> pts;int M=170;for(int i=0;i<=M;i++){float t=i/float(M);vec3 c=catmull(ax,t),T=normalize(catmull(ax,std::min(1.f,t+.01f))-catmull(ax,std::max(0.f,t-.01f)));vec3 N=F.grad(c);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);float ph=2*PI*(t*L/per+s/3.f);float sc=.80f*mix(1.f,.80f,t)*smooth(-.03f,.22f,t);float bx=.0125f*std::sin(ph),nz=.0056f*std::sin(2*ph);float a=tw+t*4;vec2 q(d.x*std::cos(a)-d.y*std::sin(a),d.x*std::sin(a)+d.y*std::cos(a));vec3 p=c+(B*(bx+q.x*.0088f)+N*(nz+q.y*.0060f))*sc;p+=vec3(noise(vec3(t*30,0,0)+sd),noise(vec3(t*30,4,0)+sd),noise(vec3(t*30,0,4)+sd))*.0011f;pts.push_back(p);}o.strand(pts,[&](float){return rad*1.05f;},r.f(),.35f+.4f*r.f());}}return o;});
  // ---- side-swept front locks framing the face, curling onto the chest
  const int gLockMin=gDetail<.8f?200:600;
  Curves fl=cachedC("flockX2",[&]{Curves o;Rng r(1234);const HairField&B=F;struct G{float side;std::vector<vec3> k;float len,ph,wl,amp,R;int n;float tone;};std::vector<G> gs;
      auto add=[&](float sg,std::vector<vec3> k,float len,float ph,float wl,float amp,float R,float n,float tone){for(auto&q:k)q.x=q.x*sg;gs.push_back({sg,k,len,ph,wl,amp,R,int(n*(gDetail<.8f?360:1100)),tone});};
      for(int sg=-1;sg<=1;sg+=2){float d=sg<0?.02f:0; // key points in head rest space (dm): root, crest, temple, cheekbone, jaw
        add(sg,{{.13f,7.30f,1.02f},{.34f,7.48f,1.03f},{.62f,7.30f,.90f},{.84f,7.04f,.62f},{.95f,6.80f,.24f},{.92f,6.62f,-.16f}},.50f,.4f+d*30,.120f,.0100f,.0100f,1.2f,.62f);
        add(sg,{{.24f,7.30f,.95f},{.46f,7.45f,.92f},{.72f,7.20f,.76f},{.89f,6.92f,.48f},{.965f,6.66f,.12f},{.90f,6.46f,-.26f}},.54f,2.1f,.130f,.0115f,.0110f,1.3f,.45f);
        add(sg,{{.36f,7.26f,.86f},{.58f,7.34f,.78f},{.80f,7.06f,.62f},{.93f,6.76f,.36f},{.965f,6.50f,.04f},{.86f,6.30f,-.32f}},.56f,3.9f,.135f,.0120f,.0110f,1.3f,.75f);
        add(sg,{{.46f,7.16f,.76f},{.66f,7.20f,.66f},{.86f,6.92f,.48f},{.955f,6.60f,.26f},{.94f,6.34f,-.04f},{.80f,6.12f,-.36f}},.56f,1.2f,.135f,.0115f,.0120f,1.4f,.55f);
        add(sg,{{.55f,6.98f,.68f},{.74f,6.98f,.56f},{.90f,6.72f,.38f},{.96f,6.42f,.18f},{.90f,6.16f,-.08f},{.74f,5.98f,-.36f}},.54f,4.6f,.130f,.0110f,.0120f,1.2f,.40f);
        // loose tendrils that the wind lifts off the temple
        add(sg,{{.72f,7.06f,.72f},{.86f,6.98f,.66f},{.98f,6.78f,.52f},{1.06f,6.60f,.32f},{1.12f,6.44f,.10f},{1.18f,6.30f,-.14f}},.30f,5.2f,.105f,.0085f,.0026f,.12f,.8f);
        add(sg,{{.80f,6.88f,.58f},{.92f,6.76f,.52f},{1.02f,6.54f,.42f},{1.08f,6.34f,.24f},{1.14f,6.18f,.02f},{1.20f,6.04f,-.20f}},.34f,2.2f,.118f,.0095f,.0030f,.14f,.7f);
        add(sg,{{.84f,6.72f,.46f},{.93f,6.58f,.42f},{1.00f,6.36f,.34f},{1.05f,6.16f,.18f},{1.09f,6.00f,-.02f},{1.10f,5.92f,-.26f}},.26f,.9f,.095f,.0085f,.0024f,.10f,.65f);}
      for(auto&g:gs){int M=64;std::vector<vec3> ax;{int nk=26;if(g.n>gLockMin){int idx=0;for(auto&o:gs){if(&o==&g)break;if(o.side==g.side&&o.n>gLockMin)idx++;} // rooted on the parting, combed over the crown to the temple
            float e=(24+9.5f*idx)*PI/180;auto on=[&](float ph,float bk,float dst){float hh=.95f*std::sin(e);vec3 Q(PART+g.side*(.012f+std::sin(ph)*hh),7.0f+std::cos(ph)*hh,.30f+.95f*std::cos(e)-bk);vec3 p=hfm.X.pt(Q);for(int k=0;k<14;k++)p-=B.grad(p)*(B(p)-dst);return hfm.I.pt(p);};
            std::vector<vec3> k2={on(0,0,.0010f),on(.30f,.02f,.0060f),on(.62f,.05f,.0095f)};for(size_t j=2;j<g.k.size();j++)k2.push_back(g.k[j]);g.k=k2;}
          for(int i=0;i<nk;i++)ax.push_back(hfm.X.pt(catmull(g.k,i/float(nk-1))));float L=0;for(int i=1;i<nk;i++)L+=length(ax[i]-ax[i-1]);vec3 p=ax.back(),d=normalize(p-ax[nk-3]);float st=.010f;while(L<g.len){{vec3 q=hfm.I.pt(p);float fr=smooth(-.75f,-.15f,q.z);vec3 wv=normalize(mix(windAt(p+vec3(g.ph*.05f,0,0),L),normalize(hfm.X.vec({g.side*.25f,-.35f,-1.f})),fr));d=normalize(mix(d,wv*1.25f,.17f));}p+=d*st;float D=B(p);if(D<.013f){vec3 q=B.grad(p);p+=q*(.013f-D);d=normalize(d-q*std::min(0.f,dot(d,q)));}ax.push_back(p);L+=st;}
          for(int k=0;k<4;k++){auto q=ax;for(size_t i=1;i+1<ax.size();i++)ax[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}g.len=L;}
        vec3 rt=ax[0];(void)rt;Rng rs2(int(g.ph*100)+(g.side>0?7:0));std::vector<vec4> sb;for(int k=0;k<12;k++){vec2 d=uniDisk({rs2.f(),rs2.f()});sb.push_back({d.x,d.y,rs2.f(-1,1),rs2.f()});}
        for(int s0=0;s0<g.n;s0++){vec4 sc=sb[r.i(12)];vec2 jd=uniDisk({r.f(),r.f()});vec3 sd(r.f()*90,r.f()*90,r.f()*90);float ln=r.f(.80f,1.02f);bool fly=r.f()<.05f;std::vector<vec3> pts;for(int i=0;i<=M;i++){float t=i/float(M)*ln,s=t*g.len;vec3 c=catmull(ax,t),T=normalize(catmull(ax,std::min(1.f,t+.015f))-catmull(ax,std::max(0.f,t-.015f)));Frame f(T,vec3(0,0,1));float a=g.amp*smooth(.10f,.30f,s)*(1+.7f*smooth(.28f,.48f,s)),w=g.wl*(1-.2f*smooth(.25f,.5f,s)),an=2*PI*s/w+g.ph;c+=f.t*(a*std::cos(an))+f.b*(a*.8f*std::sin(an)*g.side);
            // flat ribbon at the root spreading along the hairline, gathering into a round lock
            float sp=1-smooth(0,.12f,s);float tw=sc.z*s*10;vec2 so(sc.x*std::cos(tw)-sc.y*std::sin(tw),sc.x*std::sin(tw)+sc.y*std::cos(tw));float R=g.R*(1-.6f*smooth(.6f,1.f,t));vec3 N=B.grad(c);N=normalize(N-T*dot(N,T));vec3 Bn=cross(T,N);float wd=mix(1.f,1.9f,sp),th=mix(1.f,.32f,sp);
            c+=Bn*((so.x*R+jd.x*R*.36f)*wd)+N*((so.y*R+jd.y*R*.36f)*th);c+=vec3(noise(vec3(s*24,0,0)+sd),noise(vec3(s*24,5,0)+sd),noise(vec3(s*24,0,5)+sd))*(.0012f+(fly?.008f*smooth(.02f,.2f,s):0));
            float D=B(c);float mn=.0006f+.003f*smooth(.01f,.05f,s);if(D<mn&&i>0)c+=B.grad(c)*(mn-D);if(i==0)c-=N*std::max(0.f,D+.001f);if(s>.10f&&throat(hfm.I.pt(c),sc.z*.15f))break;pts.push_back(c);}if(pts.size()<4)continue;
          o.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),sat(.6f*g.tone+.25f*sc.w+.15f*r.f()));}}
      return o;});
  // ---- face-framing wisps & baby hairs
  Curves ws;{Rng r(77);for(int k=0;k<(gDetail<.8f?1400:4200);k++){vec3 p,n,Q;int g=0;do{sample(r,p,n,Q);}while(!(scalpMask(Q)<.16f&&Q.z>.35f)&&++g<4000);float tm=smooth(7.15f,6.75f,Q.y);if(k%3&&tm<.3f)continue;bool lng=false;Rng rr(k/14+3);float L=r.f(.006f,.018f)*mix(1.f,2.3f,tm*r.f());float s=Q.x>PART?1:-1;std::vector<vec3> pts;vec3 x=p;vec3 d=normalize(n*.03f+hfm.X.vec(normalize(vec3(s*.45f,.25f,-.75f)))*.9f);float ph=rr.f(0,6.28f);int M=lng?26:9;for(int i=0;i<=M;i++){pts.push_back(x);float t=i/float(M);d=normalize(d+vec3(0,-1,0)*(lng?.16f:.05f)+hfm.X.vec(vec3(s*std::cos(t*9+ph),0,std::sin(t*9+ph)))*(lng?.10f:.02f)+vec3(r.n(),r.n(),r.n())*.035f);x+=d*(L/M);float D=F(x);float mn=lng?.004f:.0006f;if(!lng&&D>.0022f)x-=F.grad(x)*(D-.0022f);if(D<mn)x+=F.grad(x)*(mn-D);}ws.strand(pts,[&](float t){return rad*.8f*(1-.8f*t);},r.f(),.75f);}}
  // peach fuzz on cheeks/jaw/arms is far below pixel size except at grazing silhouettes: skip here
  Material m;m.name="hair";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){float tone=h.A.w,r=h.A.z,t=h.uv.x;vec3 c=mix(oklch(.47f,.100f,43),oklch(.77f,.112f,59),sat(tone*1.05f+.34f*(r-.5f)));c=mix(oklch(.44f,.085f,45),c,smooth(0.f,.10f,t));c=mix(c,oklch(.80f,.095f,62),.35f*smooth(.55f,1.f,t));s.base=c;s.hairSigma=hairSigmaFromColor(c,.3f);s.hairBm=.17f;s.hairBn=.26f;};int mh=S.mat(m);
  tuckUnderSleeves({&main,&fl});
  S.add(main,mh);S.add(br,mh);S.add(fl,mh);S.add(ws,mh);printf("hair %zu segs\n",main.I.size()+br.I.size()+ws.I.size());
}
