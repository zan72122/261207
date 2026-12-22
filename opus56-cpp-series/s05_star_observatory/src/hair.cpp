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
float hairlineY(float phiDeg){static const float a[][2]={{0,7.24f},{18,7.25f},{36,7.17f},{52,6.97f},{64,6.76f},{74,6.52f},{84,6.62f},{96,6.86f},{108,6.80f},{120,6.55f},{138,6.22f},{160,6.05f},{181,6.02f}};int n=13;for(int i=0;i+1<n;i++)if(phiDeg<=a[i+1][0]){float t=(phiDeg-a[i][0])/(a[i+1][0]-a[i][0]);t=t*t*(3-2*t);return mix(a[i][1],a[i+1][1],t);}return a[n-1][1];}
float scalpMask(vec3 Q){if(Q.y<5.9f)return -1;float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;return Q.y-hairlineY(ph);} // >0 inside, dm
struct Path{std::vector<vec3> p;};
constexpr float PART=-.10f; // parting offset (her right)
static vec3 at(const Path&p,float t){return catmull(p.p,t);}
// style of a strand: 0 = falls behind the shoulder, 1 = brought forward over the shoulder; lift = distance of its layer from the scalp
static Path march(vec3 root,vec3 n,vec3 Q,float len,int steps,float lift,float fwd,Rng*r){ // world space
  const VoxSDF&F=bodyField();HeadFrame&h=hf();float st=len/steps;Path o;vec3 p=root-n*.0015f;float s=Q.x>PART+.022f*noise(vec3(Q.z*9,Q.y*7,1))?1.f:-1.f;
  float pt=smooth(.0f,.14f,std::fabs(Q.x-PART)+(Q.y<7.2f?1.f:0.f));vec3 d=normalize(n*mix(.22f,.80f,pt)+normalize(h.X.vec({s*mix(.30f,.45f,pt),.25f*pt,-.60f}))*.8f);o.p.push_back(p);
  for(int i=1;i<=steps;i++){float t=i*st;vec3 q=h.I.pt(p);float top=smooth(6.95f,7.70f,q.y),low=smooth(6.70f,6.20f,q.y);
    // combing field in head space. crown: away from the parting and back; temples: down and back over the top of the ear; below the ear: free fall
    vec3 cT(s*(.40f+.75f*smooth(.7f,-.2f,std::fabs(q.x-PART)))*mix(.45f,1.f,std::max(pt,smooth(.012f,.050f,t))),-.10f,-.80f),cS(s*.02f,-.78f,-.70f*smooth(-.75f,.0f,q.z)-.06f),cF(s*.05f,-1,mix(-.42f*smooth(-.75f,-.1f,q.z)-.02f,.62f*smooth(6.15f,5.75f,q.y)*smooth(.95f,.35f,q.z)-.02f,fwd));
    vec3 c=mix(mix(cS,cT,top),cF,low);
    float D0=F(p);vec3 g0=F.grad(p);float lay=lift*smooth(0,mix(.028f,.05f,pt),t);float ex=std::max(0.f,D0-lay-.003f);vec3 hug=g0*(-std::min(.75f,ex*38.f)*smooth(5.2f,6.4f,q.y));
    vec3 cw=normalize(h.X.vec(c));if(low>0)cw=normalize(mix(cw,normalize(vec3(cw.x,-1,cw.z)),low*.5f));vec3 want=normalize(cw+hug);
    d=normalize(mix(d,want,mix(.46f,.24f,low)));if(r)d=normalize(d+vec3(r->n(),r->n(),r->n())*.010f);p+=d*st;
    float L=lay+.0012f;float D=F(p);if(D<L){vec3 g=F.grad(p);p+=g*(L-D);d=normalize(d-g*std::min(0.f,dot(d,g))*.9f);}
    o.p.push_back(p);}
  return o;}
// hair that would pierce the puff sleeves is tucked under them: a strand ends where it first crosses the cloth
static void tuckUnderSleeves(std::vector<Curves*> cs){if(gDress.sleeves.empty())return;RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);for(auto&m:gDress.sleeves){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.P.size());for(size_t i=0;i<m.P.size();i++){v[i*3]=m.P[i].x;v[i*3+1]=m.P[i].y;v[i*3+2]=m.P[i].z;}auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.F.size());for(size_t i=0;i<m.F.size();i++)for(int k=0;k<3;k++)f[i*3+k]=m.F[i][k];rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);}rtcCommitScene(sc);
  for(auto*c:cs){std::vector<uint32_t> I;std::vector<vec4> A;bool cut=false;for(size_t i=0;i<c->I.size();i++){uint32_t s=c->I[i];if(i==0||s!=c->I[i-1]+1)cut=false;if(!cut){vec4 a=c->P[s+1],b=c->P[s+2];vec3 o(a.x,a.y,a.z),d=vec3(b.x,b.y,b.z)-o;RTCRay r{};r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=0;r.tfar=1;r.mask=~0u;rtcOccluded1(sc,&r);if(r.tfar<0)cut=true;}if(!cut){I.push_back(s);A.push_back(c->A[i]);}}c->I=I;c->A=A;}
  rtcReleaseScene(sc);rtcReleaseDevice(dv);}
void buildHair(World&w){Scene&S=w.s;Human&H=princess().H;HeadFrame&hfm=hf();const VoxSDF&F=bodyField();
  // scalp triangles with rest coordinates
  PolyMesh pm;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body){bool k=false;for(auto v:f.v)if(H.P[v].y>5.7f&&scalpMask(H.P[v])>-.3f&&!(sampleMask(H.mEars,H.VT[f.t[0]])>.3f))k=true;if(k)pm.F.push_back(f.v);}pm=catmullClark(catmullClark(pm));Mesh sm=triangulate(pm);
  std::vector<float> cdf;float A=0;for(auto&f:sm.F){vec3 c(0);for(int k=0;k<3;k++)c+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])/3.f;float a=length(cross(sm.P[f[1]]-sm.P[f[0]],sm.P[f[2]]-sm.P[f[0]]))*.5f;if(scalpMask(c)<-.04f)a=0;if(c.y>7.1f)a*=1+2.2f*std::exp(-sqr((c.x-PART)/.10f))+.8f*smooth(.35f,.05f,scalpMask(c));A+=a;cdf.push_back(A);}
  auto sample=[&](Rng&r,vec3&p,vec3&n,vec3&Q){while(true){size_t i=std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin();i=std::min(i,cdf.size()-1);auto&f=sm.F[i];float u=std::sqrt(r.f()),v=r.f();float b0=1-u,b1=u*(1-v),b2=u*v;Q=vec3(0);p=vec3(0);n=vec3(0);float bb[3]={b0,b1,b2};for(int k=0;k<3;k++){Q+=vec3(pm.V[0][f[k]],pm.V[1][f[k]],pm.V[2][f[k]])*bb[k];p+=sm.P[f[k]]*bb[k];n+=sm.N[f[k]]*bb[k];}n=normalize(n);float m=scalpMask(Q)+.05f*noise(Q*9.f)+.03f*noise(Q*26.f);if(m>.16f||r.f()<smooth(-.07f,.16f,m))return;}};
  const int ST=48;const float LEN=.64f;
  auto lay=[&](vec3 Q){return .0035f+.0155f*smooth(6.3f,7.75f,Q.y);};
  struct Clump{vec3 p,n,Q;Path path;float ph,amp,wl,fwd,len,tone,wid;};
  // brushed-out waves: the offset lies mostly in the sheet of hair and its phase varies slowly over the head, so neighbouring locks move together
  auto wave=[&](vec3 T,vec3 N,float s,float ph,float amp,float wl){vec3 B=normalize(cross(T,N));float a=amp*smooth(.13f,.34f,s)*(1+.75f*smooth(.38f,.62f,s));float k=2*PI*(s/wl+.55f*sqr(std::max(0.f,s-.25f))/wl)+ph;return B*(a*std::cos(k))+N*(a*.50f*(1+std::sin(k)));};
  std::vector<Clump> cl(gDetail<.8f?420:560);Rng r0(7);for(auto&c:cl){vec3 best;float bd=-1;for(int t=0;t<14;t++){vec3 p,n,Q;sample(r0,p,n,Q);float d=1e9f;for(auto&o:cl){if(&o==&c)break;d=std::min(d,length2(o.p-p));}if(d>bd){bd=d;c.p=p;c.n=n;c.Q=Q;}}}
  auto fwdOf=[&](vec3 Q){float ph=std::atan2(std::fabs(Q.x),Q.z-.25f)*180/PI;float n=noise(vec3(Q.x*2.3f+(Q.x>PART?9:0),Q.y*2.1f,Q.z*2.3f));float w=smooth(62,82,ph)*smooth(150,118,ph)*smooth(7.25f,6.85f,Q.y);return smooth(.42f,.58f,w*(.78f+.7f*n)+(Q.x<PART?.06f:-.04f));};
  pfor(cl.size(),[&](size_t i){auto&c=cl[i];Rng r(i*31+5);c.fwd=fwdOf(c.Q);c.len=LEN*r.f(.86f,1.05f)*(c.fwd>.5f?.80f:1.f);c.path=march(c.p,c.n,c.Q,c.len,ST,lay(c.Q)*r.f(.55f,1.25f),c.fwd,nullptr);vec3 q=c.p;c.ph=3.0f*noise(q*5.f+vec3(3,1,7))+(c.Q.x>PART?.0f:1.9f)+r.f(-.40f,.40f);c.amp=r.f(.0085f,.0140f);c.wl=r.f(.125f,.150f);c.tone=r.f();c.wid=r.f(.0075f,.0125f);});
  struct Sub{vec2 o;float tw,tone,len;};const int SUB=11;std::vector<Sub> sub;Rng rs(99);for(size_t i=0;i<cl.size()*SUB;i++){vec2 d=uniDisk({rs.f(),rs.f()});sub.push_back({d,rs.f(-1,1),rs.f(),rs.f(.86f,1.04f)});}
  int NS=int(gDetail<.8f?38000:125000);float rad=gDetail<.8f?.000082f:.000047f;
  Curves main=cachedC("hairA6",[&]{std::vector<Curves> parts(64);pfor(64,[&](size_t b){Rng r(b*1291+17);Curves&C=parts[b];for(int k=0;k<NS/64;k++){vec3 p,n,Q;sample(r,p,n,Q);
        int bi=0;float bd=1e9f;for(size_t i=0;i<cl.size();i++){float d=length2(cl[i].p-p)*((cl[i].Q.x>PART)==(Q.x>PART)?1.f:9.f);if(d<bd){bd=d;bi=i;}}Clump&c=cl[bi];Sub&sb=sub[bi*SUB+r.i(SUB)];
        float fz=r.f();bool fly=fz<.050f;float len=c.len*sb.len*r.f(.90f,1.03f)*(fly?r.f(.45f,1.f):1);Path own=march(p,n,Q,len,ST,lay(Q)*r.f(.25f,1.35f)+(fly?.0035f:0),c.fwd,&r);std::vector<vec3> pts;vec2 jd=uniDisk({r.f(),r.f()});vec3 seed(r.f()*100,r.f()*100,r.f()*100);float gather=fly?.45f:r.f(.80f,.96f);float ps=c.ph+.22f*r.n();
        int M=ST;for(int i=0;i<=M;i++){float t=i/float(M),s=t*len;vec3 a=at(own,t);float tc=std::min(1.f,s/c.len);vec3 g=at(c.path,tc);vec3 T=normalize(at(c.path,std::min(1.f,tc+.02f))-at(c.path,std::max(0.f,tc-.02f)));vec3 N=F.grad(g);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);
          float an=sb.tw*(.6f+s*3.2f);vec2 so(sb.o.x*std::cos(an)-sb.o.y*std::sin(an),sb.o.x*std::sin(an)+sb.o.y*std::cos(an));float R=c.wid*(1-.45f*smooth(.55f,1.f,t));float rr=.0026f*(1-.55f*smooth(.5f,1.f,t))*(1+.35f*std::sin(s*36+sb.tone*6));
          vec3 q=g+B*(so.x*R*1.55f+jd.x*rr)+N*(so.y*R*.62f+jd.y*rr*.8f);float k1=smooth(.03f,.30f,s)*gather;vec3 x=mix(a,q,k1)+wave(T,N,s,ps,c.amp,c.wl);
          x+=vec3(noise(vec3(s*20,0,0)+seed),noise(vec3(s*20,5,0)+seed),noise(vec3(s*20,0,5)+seed))*((.0011f+(fly?.0085f:0)*smooth(0,.22f,s))*smooth(0,.05f,s)*(.5f+fz));
          float D=F(x);float mn=.0008f+.0030f*smooth(.02f,.08f,s);if(D<mn&&i>1)x+=F.grad(x)*(mn-D);pts.push_back(x);}
        float tone=sat(.42f*c.tone+.33f*sb.tone+.25f*r.f());C.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),tone);}});Curves o;for(auto&p:parts)o.append(p);return o;});
  // ---- braids: from each temple round to the back of the head, fibres laid along a 3-strand plait
  Curves br=cachedC("braidA4",[&]{Curves o;Rng r(5);for(int sg=-1;sg<=1;sg+=2){std::vector<vec3> ax,nn;std::vector<vec3> key={{.16f,7.56f,.80f},{.46f,7.50f,.60f},{.70f,7.28f,.22f},{.70f,7.08f,-.22f},{.46f,6.96f,-.60f},{.06f,6.90f,-.76f}};
      int n=120;for(int i=0;i<n;i++){vec3 q=catmull(key,i/float(n-1));q.x=q.x*sg+(sg<0?0:0);vec3 p=hfm.X.pt(q);for(int k=0;k<8;k++){float D=F(p);p-=F.grad(p)*(D-mix(.012f,.0245f,smooth(0.f,.18f,i/float(n-1))));}ax.push_back(p);}for(int k=0;k<3;k++){auto q=ax;for(int i=1;i+1<n;i++)ax[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}
      float L=0;for(int i=1;i<n;i++)L+=length(ax[i]-ax[i-1]);float per=.030f;int NF=gDetail<.8f?900:2600;for(int s=0;s<3;s++)for(int k=0;k<NF;k++){vec2 d=uniDisk({r.f(),r.f()});float tw=r.f(-.3f,.3f);vec3 sd(r.f()*50,r.f()*50,r.f()*50);std::vector<vec3> pts;int M=170;for(int i=0;i<=M;i++){float t=i/float(M);vec3 c=catmull(ax,t),T=normalize(catmull(ax,std::min(1.f,t+.01f))-catmull(ax,std::max(0.f,t-.01f)));vec3 N=F.grad(c);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);float ph=2*PI*(t*L/per+s/3.f);float sc=.80f*mix(1.f,.80f,t)*smooth(-.05f,.16f,t);float bx=.0082f*std::sin(ph),nz=.0040f*std::sin(2*ph);float a=tw+t*4;vec2 q(d.x*std::cos(a)-d.y*std::sin(a),d.x*std::sin(a)+d.y*std::cos(a));vec3 p=c+(B*(bx+q.x*.0056f)+N*(nz+q.y*.0044f))*sc;p+=vec3(noise(vec3(t*30,0,0)+sd),noise(vec3(t*30,4,0)+sd),noise(vec3(t*30,0,4)+sd))*.0011f;pts.push_back(p);}o.strand(pts,[&](float){return rad*1.05f;},r.f(),.35f+.4f*r.f());}}return o;});
  // ---- side-swept front locks framing the face, curling onto the chest
  Curves fl=cachedC("flockA6",[&]{Curves o;Rng r(1234);const VoxSDF&B=F;struct G{float side;std::vector<vec3> k;float len,ph,wl,amp,R;int n;float tone;};std::vector<G> gs;
      auto add=[&](float sg,std::vector<vec3> k,float len,float ph,float wl,float amp,float R,float n,float tone){for(auto&q:k)q.x=q.x*sg;gs.push_back({sg,k,len,ph,wl,amp,R,int(n*(gDetail<.8f?360:1100)),tone});};
      for(int sg=-1;sg<=1;sg+=2){float d=sg<0?.02f:0; // loose tendrils: root, crest, temple, cheekbone, jaw (head rest space, dm)
        add(sg,{{.34f,7.20f,.90f},{.56f,7.27f,.84f},{.76f,6.98f,.76f},{.83f,6.62f,.70f},{.80f,6.28f,.68f}},.30f,.4f+d*60,.072f,.0100f,.0030f,.16f,.62f);
        add(sg,{{.42f,7.12f,.82f},{.64f,7.16f,.74f},{.82f,6.86f,.62f},{.88f,6.50f,.56f},{.85f,6.12f,.54f}},.36f,2.6f,.086f,.0120f,.0042f,.28f,.45f);
        add(sg,{{.22f,7.26f,.98f},{.42f,7.36f,.98f},{.66f,7.10f,.92f},{.77f,6.78f,.86f},{.76f,6.50f,.82f}},.20f,5.0f,.058f,.0075f,.0012f,.035f,.8f);}
      for(auto&g:gs){int M=64;std::vector<vec3> ax;{int nk=26;for(int i=0;i<nk;i++)ax.push_back(hfm.X.pt(catmull(g.k,i/float(nk-1))));float L=0;for(int i=1;i<nk;i++)L+=length(ax[i]-ax[i-1]);vec3 p=ax.back(),d=normalize(p-ax[nk-3]);float st=.010f;while(L<g.len){d=normalize(mix(d,vec3(0,-1,0)+hfm.X.vec(vec3(g.side*.02f,0,.10f)),.16f));p+=d*st;float D=B(p);if(D<.013f){vec3 q=B.grad(p);p+=q*(.013f-D);d=normalize(d-q*std::min(0.f,dot(d,q)));}ax.push_back(p);L+=st;}
          for(int k=0;k<4;k++){auto q=ax;for(size_t i=1;i+1<ax.size();i++)ax[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}g.len=L;}
        vec3 rt=ax[0];(void)rt;Rng rs2(int(g.ph*100)+(g.side>0?7:0));std::vector<vec4> sb;for(int k=0;k<12;k++){vec2 d=uniDisk({rs2.f(),rs2.f()});sb.push_back({d.x,d.y,rs2.f(-1,1),rs2.f()});}
        for(int s0=0;s0<g.n;s0++){vec4 sc=sb[r.i(12)];vec2 jd=uniDisk({r.f(),r.f()});vec3 sd(r.f()*90,r.f()*90,r.f()*90);float ln=r.f(.80f,1.02f);bool fly=r.f()<.15f;std::vector<vec3> pts;for(int i=0;i<=M;i++){float t=i/float(M)*ln,s=t*g.len;vec3 c=catmull(ax,t),T=normalize(catmull(ax,std::min(1.f,t+.015f))-catmull(ax,std::max(0.f,t-.015f)));Frame f(T,vec3(0,0,1));float a=g.amp*smooth(.10f,.30f,s)*(1+.7f*smooth(.28f,.48f,s)),w=g.wl*(1-.2f*smooth(.25f,.5f,s)),an=2*PI*s/w+g.ph;c+=f.t*(a*std::cos(an))+f.b*(a*.8f*std::sin(an)*g.side);
            // flat ribbon at the root spreading along the hairline, gathering into a round lock
            float sp=1-smooth(0,.12f,s);float tw=sc.z*s*10;vec2 so(sc.x*std::cos(tw)-sc.y*std::sin(tw),sc.x*std::sin(tw)+sc.y*std::cos(tw));float R=g.R*(1-.6f*smooth(.6f,1.f,t));vec3 N=B.grad(c);N=normalize(N-T*dot(N,T));vec3 Bn=cross(T,N);float wd=mix(1.f,1.9f,sp),th=mix(1.f,.32f,sp);
            float jr=.36f+.45f*smooth(.35f,1.f,t);c+=Bn*((so.x*R+jd.x*R*jr)*wd)+N*((so.y*R+jd.y*R*jr)*th);c+=vec3(noise(vec3(s*24,0,0)+sd),noise(vec3(s*24,5,0)+sd),noise(vec3(s*24,0,5)+sd))*(.0012f+(fly?.008f*smooth(.02f,.2f,s):0));
            float D=B(c);float mn=.0006f+.003f*smooth(.01f,.05f,s);if(D<mn&&i>0)c+=B.grad(c)*(mn-D);if(i==0)c-=N*std::max(0.f,D+.001f);pts.push_back(c);}
          o.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),sat(.6f*g.tone+.25f*sc.w+.15f*r.f()));}}
      return o;});
  // ---- face-framing wisps & baby hairs
  Curves ws;{Rng r(77);for(int k=0;k<(gDetail<.8f?500:1300);k++){vec3 p,n,Q;int g=0;do{sample(r,p,n,Q);}while(!(scalpMask(Q)<.16f&&Q.z>.35f)&&++g<4000);bool lng=false;Rng rr(k/14+3);float L=lng?rr.f(.14f,.26f):r.f(.005f,.017f)*(1+1.1f*smooth(.35f,.60f,std::fabs(Q.x)));float s=Q.x>PART?1:-1;std::vector<vec3> pts;vec3 x=p;vec3 d=normalize(n*.03f+hfm.X.vec(normalize(vec3(s*.45f,.25f,-.75f)))*.9f);float ph=rr.f(0,6.28f);int M=lng?26:9;for(int i=0;i<=M;i++){pts.push_back(x);float t=i/float(M);d=normalize(d+vec3(0,-1,0)*(lng?.16f:.05f)+hfm.X.vec(vec3(s*std::cos(t*9+ph),0,std::sin(t*9+ph)))*(lng?.10f:.02f)+vec3(r.n(),r.n(),r.n())*.035f);x+=d*(L/M);float D=F(x);float mn=lng?.004f:.0006f;if(!lng&&D>.0022f)x-=F.grad(x)*(D-.0022f);if(D<mn)x+=F.grad(x)*(mn-D);}ws.strand(pts,[&](float t){return rad*.8f*(1-.8f*t);},r.f(),.75f);}}
  // peach fuzz on cheeks/jaw/arms is far below pixel size except at grazing silhouettes: skip here
  Material m;m.name="hair";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){float tone=h.A.w,r=h.A.z,t=h.uv.x;vec3 c=mix(oklch(.35f,.070f,44),oklch(.52f,.090f,56),sat(tone*1.05f+.20f*(r-.5f)));c=mix(oklch(.30f,.055f,42),c,smooth(0.f,.20f,t));c=mix(c,oklch(.54f,.092f,58),.30f*smooth(.50f,1.f,t));c=mix(c,oklch(.62f,.092f,62),.45f*smooth(.90f,.99f,r));c=mix(c,oklch(.27f,.050f,38),.50f*smooth(.14f,.03f,r));/* a few lighter and darker single hairs */s.base=c;s.hairSigma=hairSigmaFromColor(c,.3f)*1.7f;/* denser pigment: moonlight through single hairs stays chestnut, not white */s.hairBm=.20f;s.hairBn=.28f;};int mh=S.mat(m);
  tuckUnderSleeves({&main,&fl});
  S.add(main,mh);S.add(br,mh);S.add(fl,mh);S.add(ws,mh);printf("hair %zu segs\n",main.I.size()+br.I.size()+ws.I.size());
}
