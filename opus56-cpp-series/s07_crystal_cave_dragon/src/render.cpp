#include <map>
#include <string>
// render.cpp — unidirectional path tracer on Embree: NEE+MIS, nested dielectrics with heterogeneous scattering ice,
// random-walk subsurface skin/snow, hair BSDF, sun photon map (dispersive caustics), OIDN denoise, AOVs
#include "scene.h"
#include "bsdf.h"
#include <atomic>
#include <chrono>
#include <fstream>
#include <mutex>
#include <thread>
#ifdef HAVE_OIDN
#include <OpenImageDenoise/oidn.hpp>
#endif
namespace {
enum { M_OPAQUE=1, M_TRANS=2, M_LIGHT=4 };
struct Ray { vec3 o,d; float tn=0; };
struct MedStack { int8_t s[10]; int in[10]; int n=0; int top()const{return n?s[n-1]:-1;} int topI()const{return n?in[n-1]:-1;} void push(int m,uint32_t i){if(n<10){in[n]=(int)i;s[n++]=m;}}
  void pop(int m,uint32_t inst){int k=-1;for(int i=n-1;i>=0;i--)if(s[i]==m){if(k<0)k=i;if(in[i]==(int)inst){k=i;break;}}if(k<0)return;for(int j=k;j<n-1;j++){s[j]=s[j+1];in[j]=in[j+1];}n--;} };
// ---- continuous spectrum: a path that meets a dispersive body picks one wavelength t in [0,1] = 400..700 nm
struct Spectrum{ vec3 w[256]; float k[256]; Spectrum(){vec3 m(0);for(int i=0;i<256;i++){float l=400+300*(i+.5f)/256;auto g=[](float x,float mu,float a,float b){float t=(x-mu)*(x<mu?a:b);return std::exp(-.5f*t*t);};
      float X=.362f*g(l,442.f,.0624f,.0374f)+1.056f*g(l,599.8f,.0264f,.0323f)-.065f*g(l,501.1f,.0490f,.0382f),Y=.821f*g(l,568.8f,.0213f,.0247f)+.286f*g(l,530.9f,.0613f,.0322f),Z=1.217f*g(l,437.f,.0845f,.0278f)+.681f*g(l,459.f,.0385f,.0725f); // Wyman et al. 2013 fit
      w[i]=vmax(vec3(3.2406f*X-1.5372f*Y-.4986f*Z,-.9689f*X+1.8758f*Y+.0415f*Z,.0557f*X-.2040f*Y+1.0570f*Z),vec3(0));m+=w[i]/256.f;float u=l*.001f;k[i]=(1/(u*u)-1/(.589f*.589f))/(1/(.4f*.4f)-1/(.589f*.589f));}
    for(auto&x:w)x=x/m;} vec3 rgb(float t)const{return w[std::clamp(int(t*256),0,255)];} float disp(float t)const{return k[std::clamp(int(t*256),0,255)];} };
const Spectrum gSpec;
struct Photon { vec3 p; vec3 f; vec3 wi; };

struct Renderer {
  Scene&S; RTCDevice dev; RTCScene top; std::vector<Geo*> topGeo; std::vector<int> instOf; std::vector<RTCScene> sssScenes; float eps=2e-5f;
  std::vector<Photon> ph; std::vector<uint32_t> cellStart; float cell=.01f; uint32_t hsize=0; float phR=.008f; bool usePh=false; float pixAng=.0005f; float clampV=12; int maxDepth=24;
  RTCGeometry makeGeo(Geo*g,unsigned mask){
    RTCGeometry e;
    if(g->type==0){auto&m=g->mesh;if(m.N.size()!=m.P.size())m.normals();m.P.reserve(m.P.size()+2);e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,m.P.data(),0,12,m.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,m.F.data(),0,12,m.F.size());}
    else if(g->type==1){auto&c=g->cur;e=rtcNewGeometry(dev,g->ribbon?RTC_GEOMETRY_TYPE_FLAT_BSPLINE_CURVE:RTC_GEOMETRY_TYPE_ROUND_BSPLINE_CURVE);if(g->ribbon)rtcSetGeometryTessellationRate(e,3);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT,c.I.data(),0,4,c.I.size());}
    else {auto&c=g->sph;e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_SPHERE_POINT);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());}
    rtcSetGeometryMask(e,mask);rtcCommitGeometry(e);return e;}
  unsigned maskOf(int mat){auto&m=S.mats[mat];return (m.kind==MK::DIELECTRIC||m.thin)?M_TRANS:M_OPAQUE;}
  Renderer(Scene&s):S(s){
    dev=rtcNewDevice(nullptr);top=rtcNewScene(dev);rtcSetSceneFlags(top,RTC_SCENE_FLAG_ROBUST);
    for(auto&g:S.geos){bool empty=g->type==0?g->mesh.F.empty():(g->type==1?g->cur.I.empty():g->sph.P.empty());if(empty)continue;auto e=makeGeo(g.get(),maskOf(g->mat));unsigned id=rtcAttachGeometry(top,e);if(topGeo.size()<=id)topGeo.resize(id+1);topGeo[id]=g.get();
      int sg=S.mats[g->mat].sssGroup;if(sg>=0){if((int)sssScenes.size()<=sg)sssScenes.resize(sg+1,nullptr);if(!sssScenes[sg])sssScenes[sg]=rtcNewScene(dev);rtcAttachGeometry(sssScenes[sg],e);}rtcReleaseGeometry(e);}
    for(auto&x:sssScenes)if(x)rtcCommitScene(x);
    for(size_t i=0;i<S.quads.size();i++){auto&q=S.quads[i];auto g=std::make_shared<Geo>();g->mesh.P={q.c-q.u-q.v,q.c+q.u-q.v,q.c+q.u+q.v,q.c-q.u+q.v};g->mesh.F={{0,1,2},{0,2,3}};g->mat=-2-(int)i;S.geos.push_back(g);auto e=makeGeo(g.get(),M_LIGHT);unsigned id=rtcAttachGeometry(top,e);if(topGeo.size()<=id)topGeo.resize(id+1);topGeo[id]=g.get();rtcReleaseGeometry(e);}
    for(auto&o:S.objs){o.rs=rtcNewScene(dev);unsigned k=0;for(auto&g:o.g)rtcAttachGeometryByID(o.rs,makeGeo(g.get(),maskOf(g->mat)),k++);rtcCommitScene(o.rs);}
    for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];auto e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(e,S.objs[I.obj].rs);rtcSetGeometryTransform(e,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&I.x);rtcSetGeometryMask(e,0xffffffff);rtcCommitGeometry(e);unsigned id=rtcAttachGeometry(top,e);if(instOf.size()<=id)instOf.resize(id+1,-1);instOf[id]=i;rtcReleaseGeometry(e);}
    rtcCommitScene(top);int er=rtcGetDeviceError(dev);if(er)printf("embree error %d\n",er);
    ptW.clear();for(auto&p:S.pts)ptW.push_back(lum(p.I));
  }
  std::vector<float> ptW;
  bool isect(const Ray&r,Hit&h,float tmax,unsigned mask,RTCScene sc=nullptr){
    RTCRayHit q;q.ray.org_x=r.o.x;q.ray.org_y=r.o.y;q.ray.org_z=r.o.z;q.ray.dir_x=r.d.x;q.ray.dir_y=r.d.y;q.ray.dir_z=r.d.z;q.ray.tnear=r.tn;q.ray.tfar=tmax;q.ray.time=0;q.ray.mask=mask;q.ray.flags=0;q.hit.geomID=RTC_INVALID_GEOMETRY_ID;q.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(sc?sc:top,&q);if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;
    if(sc){h.t=q.ray.tfar;h.p=r.o+r.d*h.t;h.ng=normalize(vec3(q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z));return true;}
    fill(r,q,h);return true;}
  void fill(const Ray&r,const RTCRayHit&q,Hit&h){
    h.t=q.ray.tfar;h.p=r.o+r.d*h.t;h.wo=-r.d;h.prim=q.hit.primID;h.u=q.hit.u;h.v=q.hit.v;h.geom=q.hit.geomID;h.curve=false;h.pix=h.t*pixAng;h.A=vec4();h.uv=vec2();h.T=vec3(0);h.ia=vec4();
    const Instance*I=nullptr;Geo*g;if(q.hit.instID[0]!=RTC_INVALID_GEOMETRY_ID){h.inst=instOf[q.hit.instID[0]];I=&S.insts[h.inst];g=S.objs[I->obj].g[q.hit.geomID].get();h.ia=I->a;}else{h.inst=~0u;g=topGeo[q.hit.geomID];}
    h.mat=g->mat;vec3 ng(q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z);h.po=I?I->inv.pt(h.p):h.p;
    if(g->type==0){auto&m=g->mesh;auto&f=m.F[h.prim];float w=1-h.u-h.v;h.bary=vec3(w,h.u,h.v);vec3 p0=m.P[f[0]],p1=m.P[f[1]],p2=m.P[f[2]];ng=cross(p1-p0,p2-p0);vec3 ns=m.N.empty()?ng:m.N[f[0]]*w+m.N[f[1]]*h.u+m.N[f[2]]*h.v;
      h.po=p0*w+p1*h.u+p2*h.v; if(!I)h.p=h.po;else h.p=I->x.pt(h.po);
      if(m.UV.size()){h.uv=m.UV[f[0]]*w+m.UV[f[1]]*h.u+m.UV[f[2]]*h.v;vec2 a=m.UV[f[1]]-m.UV[f[0]],b=m.UV[f[2]]-m.UV[f[0]];float d=a.x*b.y-a.y*b.x;if(std::fabs(d)>1e-20f)h.T=((p1-p0)*b.y-(p2-p0)*a.y)/d;}
      if(m.A.size()){auto&a=m.A[f[0]],&b=m.A[f[1]],&c=m.A[f[2]];h.A=vec4(a.x*w+b.x*h.u+c.x*h.v,a.y*w+b.y*h.u+c.y*h.v,a.z*w+b.z*h.u+c.z*h.v,a.w*w+b.w*h.u+c.w*h.v);}
      h.no=normalize(ns); if(I){ng=I->x.nrm(ng);ns=I->x.nrm(ns);h.T=I->x.vec(h.T);}h.ng=normalize(ng);h.ns=normalize(ns);if(dot(h.ns,h.ng)<0)h.ns=-h.ns;}
    else if(g->type==1){auto&c=g->cur;uint32_t i=c.I[h.prim];const vec4*P=&c.P[i];float t=h.u,t1=1-t;float d0=-.5f*t1*t1,d1=.5f*(3*t*t-4*t),d2=.5f*(-3*t*t+2*t+1),d3=.5f*t*t;vec3 T=P[0].xyz()*d0+P[1].xyz()*d1+P[2].xyz()*d2+P[3].xyz()*d3;
      float b0=t1*t1*t1/6,b1=(3*t*t*t-6*t*t+4)/6,b2=(-3*t*t*t+3*t*t+3*t+1)/6,b3=t*t*t/6;h.radius=P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3;if(I){T=I->x.vec(T);h.radius*=length(I->x.c0);}h.T=normalize(T);h.curve=true;h.A=c.A[h.prim];h.uv={mix(h.A.x,h.A.y,h.u),h.v};
      if(g->ribbon){vec3 n=h.wo-h.T*dot(h.wo,h.T);n=normalize(n);vec3 b=cross(h.T,n);float v=clampf(h.v,-.999f,.999f);h.ng=n;h.ns=normalize(n*std::sqrt(1-v*v)+b*v);h.no=h.ns;}else{if(I)ng=I->x.nrm(ng);h.ng=h.ns=normalize(ng);h.no=h.ns;}}
    else{if(I)ng=I->x.nrm(ng);h.ng=h.ns=normalize(ng);h.no=h.ns;h.uv={(float)h.prim,0};}
  }
  // ---- media: absorption and scattering density, optionally in the local frame of the crystal the ray is in
  void medLocal(const MedStack&ms,vec3 p,vec3&sa,float&dn)const{auto&M=S.media[ms.top()];int i=ms.topI();const Instance*I=i>=0&&i<(int)S.insts.size()?&S.insts[i]:nullptr;M.loc(I?I->inv.pt(p):p,I?I->a:vec4(),sa,dn);}
  vec3 medAbs(const MedStack&ms,vec3 o,vec3 d,float t)const{auto&M=S.media[ms.top()];if(!M.loc)return vexp(M.sigA*-t);vec3 a(0);for(int k=0;k<4;k++){vec3 sa;float dn;medLocal(ms,o+d*(t*(k+.5f)*.25f),sa,dn);a+=sa;}return vexp(a*(-t*.25f));}
  float medDens(const MedStack&ms,vec3 p)const{auto&M=S.media[ms.top()];if(M.loc){vec3 sa;float dn;medLocal(ms,p,sa,dn);return dn;}return M.dens?M.dens(p):1.f;}
  // ---- fluence grid of refracted sunlight (rainbow shafts)
  std::vector<vec3> vol;int vx=0,vy=0,vz=0;
  void volInit(){if(S.volCell<=0)return;vec3 e=(S.volHi-S.volLo)/S.volCell;vx=std::max(2,(int)e.x);vy=std::max(2,(int)e.y);vz=std::max(2,(int)e.z);vol.assign((size_t)vx*vy*vz,vec3(0));}
  void volDeposit(vec3 a,vec3 d,float len,vec3 pw,float jit){if(vol.empty())return;float st=S.volCell*.7f;vec3 q=pw*st;for(float t=st*jit;t<len;t+=st){vec3 p=(a+d*t-S.volLo)/S.volCell;int x=(int)std::floor(p.x),y=(int)std::floor(p.y),z=(int)std::floor(p.z);if(x<0||y<0||z<0||x>=vx||y>=vy||z>=vz)continue;vec3&v=vol[((size_t)z*vy+y)*vx+x];for(int c=0;c<3;c++)std::atomic_ref<float>(v[c]).fetch_add(q[c],std::memory_order_relaxed);}}
  vec3 volAt(vec3 p)const{vec3 q=(p-S.volLo)/S.volCell-.5f;int x=(int)std::floor(q.x),y=(int)std::floor(q.y),z=(int)std::floor(q.z);if(x<0||y<0||z<0||x>=vx-1||y>=vy-1||z>=vz-1)return vec3(0);float a=q.x-x,b=q.y-y,c=q.z-z;auto G=[&](int i,int j,int k)->const vec3&{return vol[((size_t)(z+k)*vy+y+j)*vx+x+i];};return mix(mix(mix(G(0,0,0),G(1,0,0),a),mix(G(0,1,0),G(1,1,0),a),b),mix(mix(G(0,0,1),G(1,0,1),a),mix(G(0,1,1),G(1,1,1),a),b),c);}
  // ---- transmittance for NEE rays: opaque -> 0; dielectric/thin -> straight pass with Fresnel & absorption
  vec3 shadow(vec3 p,vec3 d,float dist,MedStack ms,bool killCaustic,int chan){
    RTCRay r;r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=1e-5f;r.tfar=dist;r.time=0;r.mask=M_OPAQUE;r.flags=0;rtcOccluded1(top,&r);if(r.tfar<0)return vec3(0);
    vec3 T(1);Ray q{p,d,1e-5f};float left=dist;
    for(int i=0;i<40;i++){Hit h;h.t=INF;bool ok=isect(q,h,left,M_TRANS);float seg=ok?h.t:std::min(left,50.f);int m=ms.top();if(m>=0){auto&M=S.media[m];T*=medAbs(ms,q.o,d,seg)*std::exp(-seg*M.sigS*.22f*((M.dens||M.loc)?medDens(ms,q.o+d*(seg*.5f)):1.f));}
      if(!ok)return T;auto&mt=S.mats[h.mat];
      if(mt.kind==MK::DIELECTRIC){if(killCaustic&&usePh&&mt.caustic)return vec3(0);bool ent=dot(d,h.ng)<0;float ci=absdot(d,h.ns);float ior=S.media[mt.medium].ior;T*=1-frDiel(ent?ci:std::max(ci,.8f),ior);Surf s;s.n=h.ns;s.sh=true;mt.eval(h,s);T*=1-s.frost*.7f;if(ent)ms.push(mt.medium,h.inst);else ms.pop(mt.medium,h.inst);}
      else{Surf s;s.n=h.ns;s.T=h.T;mt.eval(h,s);T*=s.alphaTint*(1-s.alpha);}
      if(maxc(T)<1e-3f)return vec3(0);q.o=h.p+d*2e-5f;left-=h.t+2e-5f;if(left<=0)return T;}
    return vec3(0);}
  // ---- light selection ----
  struct LSample { vec3 wi; float dist; vec3 L; float pdf; bool mis=false; bool sun=false; };
  float quadW(const QuadLight&q,vec3 p,vec3 n,bool hemi){vec3 d=q.c-p;float d2=length2(d);if(dot(p-q.c,q.n)<=1e-4f)return 0;float ext2=q.area*.25f;float dd=std::sqrt(d2);float cl=std::max(.15f,dot(-d,q.n)/std::max(dd,1e-6f));float cs=1;if(hemi){cs=dot(d,n)/dd+std::sqrt(ext2)/dd;if(cs<=0)return 0;cs=clampf(cs,.05f,1);}return lum(q.L)*q.area*cl*cs/(d2+ext2);}
  float ptwt(size_t i,vec3 p){return ptW[i]/(length2(S.pts[i].p-p)+.01f);}
  float sunW(vec3 n,bool hemi){return lum(S.sun.E)*(hemi?std::max(0.f,dot(n,S.sun.dir))*.9f+.05f:.5f);}
  bool sampleLight(vec3 p,vec3 n,bool hemi,Sampler&sm,LSample&o){
    float w[96];int nq=S.quads.size(),np=std::min<int>(S.pts.size(),64);float sum=0;w[0]=sunW(n,hemi);sum=w[0];for(int i=0;i<nq;i++)sum+=w[1+i]=quadW(S.quads[i],p,n,hemi);for(int i=0;i<np;i++)sum+=w[1+nq+i]=ptwt(i,p);
    if(sum<=0)return false;vec2 us=sm.d2(),u=sm.d2();float r=us.x*sum;int k=0,N=1+nq+np;for(;k<N-1;k++){if(r<w[k])break;r-=w[k];}while(w[k]<=0){if(--k<0)return false;}float ps=w[k]/sum;
    if(k==0){Frame f(S.sun.dir);vec2 d=uniDisk(u)*S.sun.sinA;o.wi=normalize(S.sun.dir+f.t*d.x+f.b*d.y);o.dist=200;o.L=S.sun.E;o.pdf=ps;o.sun=true;return true;}
    if(k<=nq){auto&q=S.quads[k-1];vec3 x=q.c+q.u*(2*u.x-1)+q.v*(2*u.y-1);vec3 d=x-p;float d2=length2(d);o.dist=std::sqrt(d2);o.wi=d/o.dist;float c=dot(-o.wi,q.n);if(c<=1e-4f)return false;o.L=q.L*(q.soft(x)*(q.spread<1?std::pow(c,1/q.spread-1):1.f));o.pdf=ps*d2/(c*q.area);o.dist*=.9999f;o.mis=true;return true;}
    auto&q=S.pts[k-1-nq];vec3 x=q.p+uniSphere(u)*q.r;vec3 d=x-p;float d2=length2(d);o.dist=std::sqrt(d2);o.wi=d/o.dist;o.dist=std::max(1e-4f,o.dist-q.r*2.5f);o.L=q.I/d2;o.pdf=ps;return true;}
  float quadPdf(int i,vec3 p,vec3 n,bool hemi,float t,float c){int nq=S.quads.size(),np=std::min<int>(S.pts.size(),64);float sum=sunW(n,hemi),wi=0;for(int k=0;k<nq;k++){float w=quadW(S.quads[k],p,n,hemi);sum+=w;if(k==i)wi=w;}for(int k=0;k<np;k++)sum+=ptwt(k,p);return sum>0?wi/sum*t*t/(c*S.quads[i].area):0;}
  // ---- principled surface ----
  struct BS { Frame f; vec3 wo,F0,diff,trans,sheen; float ax,ay,coat,ca,cF0,sr; float pd,pt,ps,pc; float specI;
    BS(const Surf&s,vec3 woW,vec3 n):f(n,s.T){wo=f.toLocal(woW);wo.z=std::max(wo.z,1e-3f);wo=normalize(wo);float a=std::max(.0015f,s.rough*s.rough);float as=std::sqrt(1-.9f*std::fabs(s.aniso));ax=a/as;ay=a*as;if(s.aniso<0)std::swap(ax,ay);float f0=sqr((s.ior-1)/(s.ior+1))*s.spec;F0=mix(s.specTint*f0,s.base,s.metal);specI=s.metal;
      coat=s.coat;ca=std::max(.0015f,s.coatRough*s.coatRough);cF0=sqr((s.coatIor-1)/(s.coatIor+1));diff=s.base*(1-s.metal);trans=s.trans*(1-s.metal);sheen=s.sheen;sr=s.sheenRough;
      float Fv=schlick(wo.z);vec3 F=F0+(vec3(1)-F0)*Fv*std::min(1.f,s.spec);float cf=coat*(cF0+(1-cF0)*Fv);diff*=(1-cf)*(1-maxc(F)*.9f);trans*=(1-cf)*(1-maxc(F)*.9f);
      pd=lum(diff)+lum(sheen)*.35f;pt=lum(trans);ps=std::max(lum(F),.02f);if(s.spec<=0&&s.metal<=0)ps=0;pc=cf;float t=pd+pt+ps+pc;if(t<=0){pd=1;t=1;}pd/=t;pt/=t;ps/=t;pc/=t;}
    vec3 eval(vec3 wi,float&pdf)const{pdf=0;if(wi.z<=0){pdf=pt*-wi.z*INVPI;return trans*(-wi.z*INVPI);}vec3 r=diff*INVPI;pdf=pd*wi.z*INVPI;vec3 h=normalize(wo+wi);
      if(ps>0){vec3 F=F0+(vec3(1)-F0)*schlick(dot(wo,h));if(specI<=0)F=F*sat(maxc(F0)*50);float D=ggxD(h,ax,ay);r+=F*(D*ggxG2(wo,wi,ax,ay)/(4*wo.z*std::max(1e-4f,wi.z)));pdf+=ps*ggxVpdf(wo,h,ax,ay)/(4*std::max(1e-5f,dot(wo,h)));}
      if(coat>0){float F=cF0+(1-cF0)*schlick(dot(wo,h));r+=vec3(coat*F*ggxD(h,ca,ca)*ggxG2(wo,wi,ca,ca)/(4*wo.z*std::max(1e-4f,wi.z)));pdf+=pc*ggxVpdf(wo,h,ca,ca)/(4*std::max(1e-5f,dot(wo,h)));}
      if(maxc(sheen)>0)r+=sheen*(sheenD(h.z,sr)/(4*(wo.z+wi.z-wo.z*wi.z)));
      return r*wi.z;}
    bool sample(float ul,vec2 u,vec3&wi,vec3&w,float&pdf)const{if(ul<pd)wi=cosHemi(u);else if(ul<pd+pt){wi=cosHemi(u);wi.z=-wi.z;}else if(ul<pd+pt+ps){vec3 h=ggxVNDF(wo,ax,ay,u);wi=reflect(-wo,h);if(wi.z<=0)return false;}else{vec3 h=ggxVNDF(wo,ca,ca,u);wi=reflect(-wo,h);if(wi.z<=0)return false;}
      vec3 e=eval(wi,pdf);if(pdf<=1e-9f)return false;w=e/pdf;return true;} };
  static void sssParams(vec3 A,vec3 d,vec3&al,vec3&st){for(int i=0;i<3;i++){float a=clampf(A[i],0,.98f);al[i]=1-std::exp(-5.09406f*a+2.61188f*a*a-4.31805f*a*a*a);float s=1.9f-a+3.5f*sqr(a-.8f);st[i]=1/(std::max(1e-6f,d[i])*s);}}
  bool walk(RTCScene sc,vec3&p,vec3&n,vec3 A,vec3 mfp,Sampler&sm,vec3&w){vec3 al,st;sssParams(A,mfp,al,st);Frame f(-n);vec3 d=f.toWorld(cosHemi(sm.d2()));vec3 o=p-n*eps;w=vec3(1);
    for(int i=0;i<160;i++){vec3 pw=w*al;float sum=pw.x+pw.y+pw.z;if(sum<1e-6f)return false;pw=pw/sum;float r=sm.r();int c=r<pw.x?0:(r<pw.x+pw.y?1:2);float s=-std::log(std::max(1e-7f,1-sm.r()))/st[c];Hit h;Ray q{o,d,0};bool ok=isect(q,h,s,~0u,sc);float t=ok?h.t:s;vec3 tr=vexp(st*-t);
      if(ok){w=w*tr/dot(pw,tr);if(dot(h.ng,d)<0)return false;p=h.p;n=h.ng;return maxc(w)<50;}
      w=w*tr*st*al/dot(pw,tr*st);o=o+d*s;d=uniSphere({sm.r(),sm.r()});float m=maxc(w);if(i>8&&m<.2f){if(sm.r()>m*2)return false;w=w/(m*2);}if(m>50)return false;}
    return false;}
  // ---- photon map ----
  uint32_t cellh(int x,int y,int z)const{return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u)%hsize;}
  void buildPhotons(int64_t N,float R){if(N<=0||S.causticTargets.empty()||lum(S.sun.E)<=0)return;phR=R;std::mutex mu;float tot=0;for(auto&t:S.causticTargets)tot+=t.second*t.second;int blocks=512;
    static const bool dbg=getenv("PHDBG");struct Ex{float w=0;vec3 o{0,0,0},h{0,0,0};};std::map<std::pair<int,int>,Ex> ex;std::map<std::string,int> first;
    volInit();pfor(blocks,[&](size_t b){Rng rng(b*977+5);std::vector<Photon> loc;for(auto&T:S.causticTargets){int64_t n=int64_t(N*(double)(T.second*T.second/tot)/blocks);vec3 pw=S.sun.E*(PI*T.second*T.second/(double(n)*blocks));Frame f(S.sun.dir);
        for(int64_t i=0;i<n;i++){vec2 d=uniDisk({rng.f(),rng.f()})*T.second;vec2 a=uniDisk({rng.f(),rng.f()})*S.sun.sinA;vec3 dir=-normalize(S.sun.dir+f.t*a.x+f.b*a.y);vec3 tp=T.first+f.t*d.x+f.b*d.y;Ray r{tp-dir*60.f,dir,0};
          vec3 b2=pw;MedStack ms;float lam=-1;bool any=false;for(int k=0;k<24;k++){Hit h;bool hit=isect(r,h,INF,M_OPAQUE|M_TRANS);if(any&&ms.n==0)volDeposit(r.o,r.d,std::min(hit?h.t:14.f,14.f),b2,rng.f());if(dbg&&(k==0||(any&&ms.n==0))){std::lock_guard<std::mutex> l(mu);if(k==0)first[hit?S.mats[h.mat].name:"sky"]++;else if(hit){auto&e=ex[{(int)std::floor(std::atan2(r.d.z,r.d.x)*180/PI/8),(int)std::floor(std::asin(r.d.y)*180/PI/8)}];float l2=lum(b2);e.w+=l2;e.o+=r.o*l2;e.h+=h.p*l2;}}if(!hit)break;int m=ms.top();if(m>=0){auto&M=S.media[m];if(M.sigS>0){float dn=medDens(ms,h.p-r.d*h.t*.5f);if(rng.f()>std::exp(-M.sigS*dn*h.t*.6f))break;}b2*=medAbs(ms,r.o,r.d,h.t);}
            auto&mt=S.mats[h.mat];Surf s;s.n=h.ns;s.T=h.T;if(mt.eval)mt.eval(h,s);
            if(mt.kind==MK::DIELECTRIC){if(rng.f()<s.frost)break;if(!any&&!mt.caustic)break;any=true;auto&M=S.media[mt.medium];bool ent=dot(r.d,h.ng)<0;vec3 n=s.n;if(dot(n,h.ng)<0)n=-n;if(!ent)n=-n;if(dot(r.d,n)>=0)n=ent?h.ng:-h.ng;float ior=M.ior;if(M.disp>0){if(lam<0){lam=rng.f();b2*=gSpec.rgb(lam);}ior+=M.disp*gSpec.disp(lam);}
              float oi=1;if(ent){int t=ms.top();oi=t>=0?S.media[t].ior:1;}else{MedStack q=ms;q.pop(mt.medium,h.inst);int t=q.top();oi=t>=0?S.media[t].ior:1;}float eta=ent?ior/oi:oi/ior;
              if(s.rough>.02f){Frame fr(n);vec3 wl=fr.toLocal(-r.d);float al=s.rough*s.rough;vec3 hh=ggxVNDF(wl,al,al,{rng.f(),rng.f()});n=fr.toWorld(hh);if(dot(r.d,n)>=0)break;}
              float ci=-dot(r.d,n),F=frDiel(ci,eta);if(rng.f()<F){r.d=reflect(r.d,n);r.o=h.p+(ent?h.ng:-h.ng)*eps;}else{float s2=(1-ci*ci)/(eta*eta);if(s2>=1)break;r.d=normalize(r.d/eta+n*(ci/eta-std::sqrt(1-s2)));r.o=h.p-(ent?h.ng:-h.ng)*eps;if(ent)ms.push(mt.medium,h.inst);else ms.pop(mt.medium,h.inst);}continue;}
            if(mt.thin&&rng.f()>s.alpha){b2*=s.alphaTint;r.o=h.p+r.d*2e-5f;continue;}
            if(any&&mt.kind==MK::SURFACE&&ms.n==0&&h.p.y>S.causticY)loc.push_back({h.p,b2,-r.d});break;}}}
      std::lock_guard<std::mutex> l(mu);ph.insert(ph.end(),loc.begin(),loc.end());});
    if(dbg){for(auto&f:first)printf("  first hit %s %d\n",f.first.c_str(),f.second);std::vector<std::pair<float,std::string>> v;float t=0;for(auto&e:ex){t+=e.second.w;vec3 o=e.second.o/e.second.w,h=e.second.h/e.second.w;char b[200];snprintf(b,200,"az %4d el %4d  from %.2f %.2f %.2f to %.2f %.2f %.2f",e.first.first*8+4,e.first.second*8+4,o.x,o.y,o.z,h.x,h.y,h.z);v.push_back({e.second.w,b});}std::sort(v.rbegin(),v.rend());for(size_t i=0;i<v.size()&&i<22;i++)printf("  exit %4.1f%% %s\n",100*v[i].first/t,v[i].second.c_str());{float g[9]={0};for(auto&e:ex){int a=(e.first.first*8+4+100)/25;if(a>=0&&a<9&&e.first.second*8+4<0)g[a]+=e.second.w/t*100;}printf("  sectors -100..125 by 25:");for(float q:g)printf(" %4.0f",q);printf("\n");}printf("  exit power %.3f of %.3f\n",t,lum(S.sun.E)*PI*tot);}
    {float V=S.volCell*S.volCell*S.volCell;if(V>0)pfor(vol.size(),[&](size_t i){vol[i]=vol[i]/V;},65536);}
    cell=R;hsize=std::max<uint32_t>(1024,ph.size());cellStart.assign(hsize+1,0);std::vector<uint32_t> hh(ph.size());for(size_t i=0;i<ph.size();i++){auto&p=ph[i].p;hh[i]=cellh((int)std::floor(p.x/cell),(int)std::floor(p.y/cell),(int)std::floor(p.z/cell));cellStart[hh[i]+1]++;}for(uint32_t i=0;i<hsize;i++)cellStart[i+1]+=cellStart[i];std::vector<Photon> s2(ph.size());auto cs=cellStart;for(size_t i=0;i<ph.size();i++)s2[cs[hh[i]]++]=ph[i];ph.swap(s2);usePh=true;printf("photons stored: %zu\n",ph.size());}
  vec3 gather(vec3 p,vec3 n){vec3 s(0);int cx=std::floor(p.x/cell),cy=std::floor(p.y/cell),cz=std::floor(p.z/cell);uint32_t seen[27];int ns=0;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t c=cellh(cx+i,cy+j,cz+k);bool d=false;for(int q=0;q<ns;q++)if(seen[q]==c)d=true;if(d)continue;seen[ns++]=c;for(uint32_t q=cellStart[c];q<cellStart[c+1];q++){vec3 e=ph[q].p-p;float d2=length2(e);if(d2<phR*phR&&dot(ph[q].wi,n)>0)s+=ph[q].f*(1-d2/(phR*phR));}}return s*(2/(PI*phR*phR));}

  struct Aov { vec3 alb{0},nrm{0}; float depth=0,hair=0; vec3 T{0}; };
  vec3 trace(Ray ray,Sampler&sm,Aov&av){
    vec3 L(0),beta(1);MedStack ms;bool spec=true,hadDiff=false,caus=false,hemi=false,camChain=true;float lastPdf=1;vec3 lastP=ray.o,lastN;int chan=-1,ndiff=0,pass=0,glD=-1;float lam=-1;(void)chan;float gl=1;bool avDone=false;vec3 avb(1);
    auto add=[&](vec3 c){c=c*beta;if(!(c.x>=0&&c.y>=0&&c.z>=0)||!std::isfinite(c.x+c.y+c.z))return;if(hadDiff){float m=maxc(c);if(m>clampV)c*=clampV/m;}else{float m=maxc(c);if(m>200)c*=200/m;}L+=c;};
    for(int depth=0;depth<maxDepth;){
      Hit h;h.t=INF;bool ok=isect(ray,h,INF,~0u);float tmax=ok?h.t:60.f;int med=ms.top();
      if(depth==0&&pass==0&&S.haze>0&&med<0){float t=sm.r()*std::min(tmax,22.f),TT=std::min(tmax,22.f);vec3 p=ray.o+ray.d*t;float hz=S.haze*std::exp(-std::max(0.f,p.y)/S.hazeTop)*(1+.35f*fbm(p*.55f+vec3(4,0,1),2));vec2 u{sm.r(),sm.r()};Frame f(S.sun.dir);vec2 d=uniDisk(u)*S.sun.sinA;vec3 wi=normalize(S.sun.dir+f.t*d.x+f.b*d.y);
        vec3 T=shadow(p,wi,200,ms,true,-1);if(maxc(T)>0){float c=dot(ray.d,wi),g=.30f;float phf=(1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));add(S.sun.E*T*S.hazeCol*(hz*phf*TT));}
        if(vol.size()){vec3 b(0);float st=S.volCell;for(float q=st*sm.r();q<TT;q+=st){vec3 x=ray.o+ray.d*q;vec3 v=volAt(x);if(maxc(v)>1e-5f)b+=v*std::exp(-std::max(0.f,x.y)/S.hazeTop);}if(maxc(b)>0){float hz1=S.haze*(1+.35f*fbm(p*.55f+vec3(4,0,1),2));add(b*S.hazeCol*(S.beamGain*hz1*st/(4*PI)));}}}
      if(med>=0){auto&M=S.media[med];if(M.sigS>0){float t=0;bool sc=false;while(true){t-=std::log(std::max(1e-7f,1-sm.r()))/M.sigS;if(t>=tmax)break;if((!M.dens&&!M.loc)||sm.r()<medDens(ms,ray.o+ray.d*t)){sc=true;break;}}
          if(sc){beta*=medAbs(ms,ray.o,ray.d,t);vec3 p=ray.o+ray.d*t;if(!avDone){avDone=true;av.alb=avb*oklch(.93f,.03f,215);av.nrm=-ray.d*.2f;}hadDiff=true;if(++ndiff>12)break;
            auto phase=[&](float c){float g=M.g;return (1-g*g)/(4*PI*std::pow(std::max(1e-5f,1+g*g-2*g*c),1.5f));};
            LSample ls;if(sampleLight(p,vec3(0,1,0),false,sm,ls)){float ph=phase(dot(ray.d,ls.wi));vec3 T=shadow(p,ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+ph):1;add(T*ls.L*(ph*w/ls.pdf));}}
            vec2 u=sm.d2();float g=M.g,c;if(std::fabs(g)<1e-3f)c=1-2*u.x;else{float q=(1-g*g)/(1-g+2*g*u.x);c=(1+g*g-q*q)/(2*g);}float s=std::sqrt(std::max(0.f,1-c*c));Frame f(ray.d);vec3 nd=f.toWorld({s*std::cos(2*PI*u.y),s*std::sin(2*PI*u.y),c});lastPdf=phase(c);lastP=p;hemi=false;spec=false;caus=false;ray={p,nd,0};depth++;
            if(depth>3){float q=std::min(.96f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}}
        beta*=medAbs(ms,ray.o,ray.d,std::min(tmax,20.f));}
      if(!ok){vec3 e=S.env?S.env(ray.d):vec3(0);add(e);if(spec&&!hadDiff&&dot(ray.d,S.sun.dir)>S.sun.cosA)add(S.sun.E/(PI*sqr(S.sun.sinA)));if(!avDone){av.alb=avb*vmin(e,vec3(1));}break;}
      if(h.mat<-1){int qi=-2-h.mat;auto&q=S.quads[qi];float c=dot(-ray.d,q.n);bool prim=(depth==0);if(c<=0||(prim&&!q.camVisible)){ray.o=h.p+ray.d*1e-4f;if(++pass>60)break;continue;}
        vec3 Le=q.L*(q.soft(h.p)*(q.spread<1?std::pow(c,1/q.spread-1):1.f));if(!caus){float w=1;if(!spec){float pl=quadPdf(qi,lastP,lastN,hemi,length(h.p-lastP),c);w=lastPdf/(lastPdf+pl);}if(glD==depth)w*=gl;add(Le*w);}if(!avDone)av.alb=avb;break;}
      auto&mt=S.mats[h.mat];Surf s;s.n=h.ns;s.T=h.T;if(mt.eval)mt.eval(h,s);
      if(mt.thin&&s.alpha<1&&sm.r()>=s.alpha){beta*=s.alphaTint;ray.o=h.p+ray.d*2e-5f;ray.tn=0;if(++pass>80)break;continue;}
      if(maxc(s.emit)>0&&!(s.nee&&hadDiff))add(s.emit);
      if(mt.kind==MK::DIELECTRIC&&!(s.frost>0&&sm.r()<s.frost)){
        auto&M=S.media[mt.medium];bool ent=dot(ray.d,h.ng)<0;vec3 gn=ent?h.ng:-h.ng;vec3 n=s.n;if(dot(n,gn)<0)n=-n;if(dot(ray.d,n)>-1e-3f)n=normalize(n+gn*(1e-2f-dot(ray.d,n)*-1.f>0?.0f:0)+(-ray.d)*(dot(ray.d,n)+.02f));if(dot(ray.d,n)>=0)n=gn;
        float ior=M.ior;if(M.disp>0){if(lam<0){lam=sm.r();beta*=gSpec.rgb(lam);}ior+=M.disp*gSpec.disp(lam);}
        float oi=1;if(ent){int t=ms.top();oi=t>=0?S.media[t].ior:1;}else{MedStack q=ms;q.pop(mt.medium,h.inst);int t=q.top();oi=t>=0?S.media[t].ior:1;}float eta=ent?ior/oi:oi/ior;
        if(std::fabs(eta-1)<1e-3f){if(ent)ms.push(mt.medium,h.inst);else ms.pop(mt.medium,h.inst);ray.o=h.p-gn*eps;ray.tn=0;if(++pass>80)break;continue;}
        if(!avDone&&depth==0){avDone=true;av.nrm=n;av.alb=oklch(.95f,.02f,210);av.depth=h.t;}
        float al=s.rough*s.rough;bool rough=s.rough>.03f;vec3 hw=n;vec3 wol;Frame fr(n);
        if(rough){wol=fr.toLocal(-ray.d);wol.z=std::max(wol.z,1e-3f);wol=normalize(wol);
          if(ent&&depth<6){LSample ls;if(sampleLight(h.p,n,true,sm,ls)){vec3 wi=fr.toLocal(ls.wi);if(wi.z>0&&dot(ls.wi,gn)>0){vec3 hh=normalize(wol+wi);float F=frDiel(dot(wol,hh),eta);float v=F*ggxD(hh,al,al)*ggxG2(wol,wi,al,al)/(4*wol.z);float pb=F*ggxVpdf(wol,hh,al,al)/(4*std::max(1e-5f,dot(wol,hh)));vec3 T=shadow(h.p+gn*eps,ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;bool sd=hadDiff;add(T*ls.L*(v*w/ls.pdf));hadDiff=sd;}}}}
          vec3 hl=ggxVNDF(wol,al,al,sm.d2());hw=fr.toWorld(hl);if(dot(ray.d,hw)>=0)hw=n;}
        float ci=-dot(ray.d,hw),F=frDiel(ci,eta);if(hadDiff)caus=true;vec3 nd;bool refl=sm.d1()<F;
        if(refl){nd=reflect(ray.d,hw);if(dot(nd,gn)<=0){nd=reflect(ray.d,gn);}ray.o=h.p+gn*eps;if(rough){vec3 wi=fr.toLocal(nd);if(wi.z>0){vec3 hh=normalize(wol+wi);lastPdf=F*ggxVpdf(wol,hh,al,al)/(4*std::max(1e-5f,dot(wol,hh)));beta*=std::min(1.f,ggxG2(wol,wi,al,al)/ggxG1(wol,al,al));spec=!ent;hemi=true;lastN=n;lastP=h.p;}else spec=true;}else spec=true;}
        else{float s2=(1-ci*ci)/(eta*eta);nd=normalize(ray.d/eta+hw*(ci/eta-std::sqrt(std::max(0.f,1-s2))));if(dot(nd,gn)>=0){nd=normalize(nd-gn*(dot(nd,gn)+.01f));}ray.o=h.p-gn*eps;if(ent)ms.push(mt.medium,h.inst);else ms.pop(mt.medium,h.inst);spec=true;}
        ray.d=nd;ray.tn=0;depth++;if(refl&&mt.glint!=1&&!hadDiff){gl=mt.glint;glD=depth;}if(depth>10){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      if(mt.kind==MK::HAIR){
        vec3 wo=-ray.d;Frame f;f.t=h.T;vec3 nn=wo-h.T*dot(wo,h.T);nn=normalize(nn);f.n=nn;f.b=cross(f.n,f.t);vec3 b=f.b; // local: x=T,y=b,z=n
        float hh=clampf(h.v,-.98f,.98f); auto toL=[&](vec3 v){return vec3(dot(v,h.T),dot(v,b),dot(v,nn));};
        HairBSDF H(hh,s.hairSigma,s.hairBm,s.hairBn);vec3 wol=toL(wo);
        if(!avDone){avDone=true;av.alb=avb*s.base;av.nrm=h.ns;av.depth=h.t;if(depth==0){av.hair=1;av.T=h.T;}}
        hadDiff=true;float off=std::max(h.radius*2.2f,2e-5f);
        LSample ls;if(sampleLight(h.p,nn,false,sm,ls)){float pb;vec3 fv=H.eval(wol,toL(ls.wi),pb);if(maxc(fv)>0){vec3 T=shadow(h.p+ls.wi*off,ls.wi,ls.dist-off,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;add(T*ls.L*fv*(w/ls.pdf));}}}
        vec3 wi=H.sample(wol,sm.d2(),sm.d2());float pb;vec3 fv=H.eval(wol,wi,pb);if(pb<=1e-7f)break;beta*=fv/pb;ray.d=normalize(h.T*wi.x+b*wi.y+nn*wi.z);ray.o=h.p+ray.d*off;ray.tn=0;lastPdf=pb;lastP=h.p;hemi=false;spec=false;caus=false;depth++;if(++ndiff>10)break;if(ndiff>2){float q=std::min(.96f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      // principled surface (two-sided)
      bool back=dot(ray.d,h.ng)>0;vec3 gn=back?-h.ng:h.ng,n=s.n;if(dot(n,gn)<0)n=-n;if(dot(n,-ray.d)<.02f)n=normalize(n+(-ray.d)*(.03f-dot(n,-ray.d)));
      BS B(s,-ray.d,n);
      if(!avDone){avDone=true;av.alb=avb*vmin(vec3(1),s.base+s.trans*.5f+s.sheen*.2f+vec3(.04f));av.nrm=n;av.depth=h.t;}
      bool doSSS=s.sss&&mt.sssGroup>=0&&ndiff<3&&sm.r()<s.sssW; // subsurface replaces the diffuse lobe
      float ul=sm.d1();vec3 p=h.p;
      if(doSSS&&ul<B.pd&&!back){vec3 w,pp=p,pn=gn;vec3 A=s.base;hadDiff=true;ndiff++;caus=false;if(!walk(sssScenes[mt.sssGroup],pp,pn,A,s.sssMfp,sm,w))break;beta*=w*(vec3(1)*(lum(B.diff)/std::max(1e-4f,lum(A))))/B.pd;
        // direct light at exit point (white lambert)
        LSample ls;if(sampleLight(pp,pn,true,sm,ls)){float c=dot(ls.wi,pn);if(c>0){vec3 T=shadow(pp+pn*eps*2,ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float pb=c*INVPI;float ww=ls.mis?ls.pdf/(ls.pdf+pb):1;add(T*ls.L*(c*INVPI*ww/ls.pdf));}}}
        Frame f(pn);vec3 d=cosHemi(sm.d2());lastPdf=d.z*INVPI;lastP=pp;lastN=pn;hemi=true;spec=false;ray={pp+pn*eps*2,f.toWorld(d),0};depth++;if(ndiff>1){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      BS Be=B;if(doSSS){Be.diff=vec3(0);} // NEE only for specular lobes here; diffuse handled by the walk
      bool wasDiff=hadDiff;
      {LSample ls;bool hemL=lum(B.trans)<=0;if(sampleLight(p,n,hemL,sm,ls)){vec3 wi=B.f.toLocal(ls.wi);float pb;bool side=dot(ls.wi,gn)>0;if((wi.z>0)==side){vec3 fv=Be.eval(wi,pb);if(maxc(fv)>0){vec3 T=shadow(p+(side?gn:-gn)*eps,ls.wi,ls.dist,ms,ls.sun&&!wasDiff,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;bool sv=hadDiff;hadDiff=true;add(T*ls.L*fv*(w/ls.pdf));hadDiff=sv;}}}}}
      if(usePh&&!wasDiff&&ms.n==0){vec3 g=gather(p,n);if(maxc(g)>0){bool sv=hadDiff;hadDiff=false;add(g*B.diff*INVPI);hadDiff=sv;}}
      vec3 wi,w;float pdf;if(!B.sample(ul,sm.d2(),wi,w,pdf))break;if(doSSS){float pb;vec3 e=Be.eval(wi,pb);w=e/pdf;if(wi.z>0&&maxc(w)<=0)break;}
      vec3 wd=B.f.toWorld(wi);if((dot(wd,gn)>0)!=(wi.z>0))break;
      bool smoothS=(ul>=B.pd+B.pt)&&std::min(B.ax,B.ay)<.004f;if(!smoothS||hadDiff){hadDiff=true;}ndiff++;beta*=w;lastPdf=pdf;lastP=p;lastN=n;hemi=lum(B.trans)<=0;spec=false;caus=false;ray={p+(wi.z>0?gn:-gn)*eps,wd,0};depth++;if(ndiff>7)break;
      if(ndiff>1){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}
    }
    return L;}
};
void writeRaw(const std::string&fn,int w,int h,const std::vector<vec3>&c){FILE*f=fopen(fn.c_str(),"wb");fwrite(&w,4,1,f);fwrite(&h,4,1,f);fwrite(c.data(),12,c.size(),f);fclose(f);}
void denoiseImg(int w,int h,std::vector<vec3>&col,std::vector<vec3>&alb,std::vector<vec3>&nrm,std::vector<vec3>&out,bool pre){
  out=col;
#ifdef HAVE_OIDN
  auto d=oidn::newDevice(oidn::DeviceType::CPU);d.commit();size_t B=(size_t)w*h*12;auto bc=d.newBuffer(B),ba=d.newBuffer(B),bn=d.newBuffer(B),bo=d.newBuffer(B);bc.write(0,B,col.data());ba.write(0,B,alb.data());bn.write(0,B,nrm.data());
  if(pre){for(auto n:{std::make_pair("albedo",&ba),std::make_pair("normal",&bn)}){auto f=d.newFilter("RT");f.setImage(n.first,*n.second,oidn::Format::Float3,w,h);f.setImage("output",*n.second,oidn::Format::Float3,w,h);f.commit();f.execute();}}
  auto f=d.newFilter("RT");f.setImage("color",bc,oidn::Format::Float3,w,h);f.setImage("albedo",ba,oidn::Format::Float3,w,h);f.setImage("normal",bn,oidn::Format::Float3,w,h);f.setImage("output",bo,oidn::Format::Float3,w,h);f.set("hdr",true);f.set("cleanAux",pre);f.commit();f.execute();const char*e;if(d.getError(e)!=oidn::Error::None)printf("oidn: %s\n",e);bo.read(0,B,out.data());
#endif
}
} // namespace

// The denoiser melts sub-pixel hair into paint. Recover the strands from the unfiltered estimate: its difference to the filtered
// image is averaged along the hair's own direction only (a short streamline), so noise cancels and streaks along the strands stay.
static void strandDetail(int w,int h,const std::vector<vec3>&c,const std::vector<float>&hr,const std::vector<float>&cnt,const std::vector<vec2>&tn,std::vector<vec3>&d){
  static const float K=getenv("STRAND")?atof(getenv("STRAND")):.85f;if(K<=0)return;size_t N=(size_t)w*h;std::vector<float> res(N,0),hf(N,0);std::vector<vec2> dir(N,vec2(1,0));
  pfor(N,[&](size_t i){hf[i]=hr[i]/std::max(1.f,cnt[i]);if(hf[i]<.02f)return;float a=.5f*std::atan2(tn[i].y,tn[i].x);dir[i]=vec2(std::cos(a),std::sin(a));float ld=lum(d[i]);res[i]=clampf((lum(c[i])-ld)/(ld+.004f),-.7f,.9f);},4096);
  const int R=std::max(6,(int)(std::max(w,h)*.0f)+11);std::vector<float> out(N,0);
  pfor(h,[&](size_t y){for(int x=0;x<w;x++){size_t i=y*w+x;if(hf[i]<.05f)continue;float s=res[i]*hf[i],wt=hf[i];for(int sg=-1;sg<=1;sg+=2){float px=x+.5f,py=y+.5f;vec2 v=dir[i]*float(sg);for(int k=1;k<=R;k++){px+=v.x;py+=v.y;int X=(int)std::floor(px),Y=(int)std::floor(py);if(X<0||Y<0||X>=w||Y>=h)break;size_t j=(size_t)Y*w+X;if(hf[j]<.05f)break;float g=gauss((float)k,R*.5f)*hf[j];s+=res[j]*g;wt+=g;vec2 q=dir[j];float dp=q.x*v.x+q.y*v.y;if(dp<0){q=q*-1.f;dp=-dp;}if(dp<.7f)break;v=q;}}out[i]=s/wt;}});
  pfor(N,[&](size_t i){if(hf[i]>=.05f)d[i]=d[i]*std::max(.25f,1+K*hf[i]*out[i]);},4096);}
void renderScene(Scene&S,const Camera&C,const RenderOpts&o){
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  Renderer R(S);R.clampV=o.clamp;R.maxDepth=o.maxDepth;printf("bvh %.1fs\n",el());R.buildPhotons(o.photons,o.photonR);if(o.photons)printf("photon map %.1fs\n",el());
  int W=C.w*o.scale+.5f,H=C.h*o.scale+.5f;int x0=o.cx0*W,y0=o.cy0*H,x1=o.cx1*W,y1=o.cy1*H;int w=x1-x0,h=y1-y0;
  vec3 fw=normalize(C.at-C.pos),rt=normalize(cross(fw,C.up)),up=cross(rt,fw);float th=std::tan(C.fov*PI/360);R.pixAng=2*th/H;
  std::vector<vec3> sum(w*h),alb(w*h),nrm(w*h);std::vector<float> cnt(w*h,0),l2(w*h,0),hr(w*h,0);std::vector<vec2> tn(w*h,vec2(0,0));const int T=24;int tx=(w+T-1)/T,ty=(h+T-1)/T;std::vector<float> terr(tx*ty,1e9f);
  auto finish=[&](bool last){std::vector<vec3> c(w*h),a(w*h),n(w*h),d;for(int i=0;i<w*h;i++){float k=1/std::max(1.f,cnt[i]);c[i]=sum[i]*k;a[i]=alb[i]*k;n[i]=nrm[i]*k;}
    if(o.denoise)denoiseImg(w,h,c,a,n,d,true);else d=c;for(int i=0;i<w*h;i++){float keep=o.denoise?.06f:0;vec3 q=c[i];float m=maxc(q),md=maxc(d[i]);if(m>2*md+.05f)q=q*((2*md+.05f)/m);d[i]=mix(d[i],q,keep);}
    if(o.denoise)strandDetail(w,h,c,hr,cnt,tn,d);writeRaw(o.out+".raw",w,h,d);writeRaw(o.out+".alb.raw",w,h,a);writeRaw(o.out+".nrm.raw",w,h,n);postProcess(o.out,C.exposure,o.bloom,o.out+".png");};
  std::vector<uint8_t> hairy(tx*ty,0);
  double lastSave=el();int s=0;const int total=o.spp*(o.spp>=24?3:1); // tiles with hair or lashes in them get three times the samples
  for(;s<total;s++){std::atomic<int> act{0};if(s==o.spp)for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(hr[y*w+x]>.25f*cnt[y*w+x])hairy[(y/T)*tx+x/T]=1;
    pfor(tx*ty,[&](size_t ti){int tX=ti%tx,tY=ti/tx;if(s>=o.spp&&!hairy[ti])return;if(o.adaptive>0&&s>=24&&terr[ti]<o.adaptive)return;act++;
      for(int y=tY*T;y<std::min(h,(tY+1)*T);y++)for(int x=tX*T;x<std::min(w,(tX+1)*T);x++){int px=x+x0,py=y+y0;Sampler sm(px,py,s,1);vec2 u=sm.d2(),l=sm.d2();
        auto tent=[](float v){return v<.5f?std::sqrt(2*v)-1:1-std::sqrt(2-2*v);};float fx=(px+.5f+tent(u.x)*.95f)/W*2-1,fy=1-(py+.5f+tent(u.y)*.95f)/H*2;vec3 d=normalize(fw+rt*(fx*th*W/H)+up*(fy*th));vec3 org=C.pos;
        if(C.aperture>0){vec3 fp=org+d*(C.focus/dot(d,fw));vec2 q=uniDisk(l)*C.aperture;org=org+rt*q.x+up*q.y;d=normalize(fp-org);}
        Renderer::Aov av;vec3 c=R.trace({org,d,0},sm,av);int i=y*w+x;sum[i]+=c;alb[i]+=av.alb;nrm[i]+=av.nrm;if(av.hair>0){hr[i]+=1;float ta=dot(av.T,rt),tb=-dot(av.T,up),tl=ta*ta+tb*tb;if(tl>1e-4f)tn[i]=tn[i]+vec2((ta*ta-tb*tb)/tl,2*ta*tb/tl);}cnt[i]+=1;float lm=lum(c);l2[i]+=lm*lm;}
      if(o.adaptive>0&&s>=23&&(s&7)==7){double e=0;int n=0;for(int y=tY*T;y<std::min(h,(tY+1)*T);y++)for(int x=tX*T;x<std::min(w,(tX+1)*T);x++){int i=y*w+x;float k=cnt[i],m=lum(sum[i])/k,v=std::max(0.f,l2[i]/k-m*m)/k;e+=std::sqrt(v)/(m+.05f);n++;}terr[ti]=e/n;}
    });
    double t=el();if(s==0||s==3||(s%32)==31){printf("spp %d  %.1fs  active %d/%d\n",s+1,t,(int)act,tx*ty);fflush(stdout);}
    if(t-lastSave>240&&s+1<total){lastSave=t;finish(false);}
    if((o.timeLimit>0&&t>o.timeLimit)||act==0)break;}
  finish(true);printf("done %dx%d %d spp %.1fs\n",w,h,s,el());}
