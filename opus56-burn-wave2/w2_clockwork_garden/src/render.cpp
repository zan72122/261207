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
struct MedStack { int8_t s[6]; int n=0; int top()const{return n?s[n-1]:-1;} void push(int m){if(n<6)s[n++]=m;} void pop(int m){for(int i=n-1;i>=0;i--)if(s[i]==m){for(int j=i;j<n-1;j++)s[j]=s[j+1];n--;return;}} };
struct Photon { vec3 p; vec3 f; vec3 wi; };

struct Renderer {
  Scene&S; RTCDevice dev; RTCScene top; std::vector<Geo*> topGeo; std::vector<int> instOf; std::vector<RTCScene> sssScenes; static float E(vec3 p){return 2e-5f+5e-7f*(std::fabs(p.x)+std::fabs(p.y)+std::fabs(p.z));} // world is km-sized: offset grows with float ulp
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
    buildTree();buildEnv();
  }
  // ---- light tree over all lamps / glowing windows (thousands): 16 top clusters weighed exactly, then a stochastic descent
  struct LNode{vec3 c;float r,pw;int l=-1,rr=-1,light=-1;}; std::vector<LNode> lt; std::vector<int> ltTop;
  int ltBuild(std::vector<int>&id,int a,int b){LNode n;vec3 lo(INF),hi(-INF);n.pw=0;for(int i=a;i<b;i++){auto&p=S.pts[id[i]];lo=vmin(lo,p.p);hi=vmax(hi,p.p);n.pw+=lum(p.I)*(length2(p.n)>0?.6f:1.f);}n.c=(lo+hi)*.5f;n.r=length(hi-lo)*.5f;int me=lt.size();lt.push_back(n);if(b-a==1){lt[me].light=id[a];return me;}
    vec3 e=hi-lo;int ax=e.x>e.y?(e.x>e.z?0:2):(e.y>e.z?1:2);int m=(a+b)/2;std::nth_element(id.begin()+a,id.begin()+m,id.begin()+b,[&](int x,int y){return S.pts[x].p[ax]<S.pts[y].p[ax];});int L=ltBuild(id,a,m),R=ltBuild(id,m,b);lt[me].l=L;lt[me].rr=R;return me;}
  void buildTree(){lt.clear();ltTop.clear();if(S.pts.empty())return;std::vector<int> id(S.pts.size());for(size_t i=0;i<id.size();i++)id[i]=i;lt.reserve(id.size()*2);ltTop.push_back(ltBuild(id,0,id.size()));while(ltTop.size()<16){int k=-1;float br=-1;for(size_t i=0;i<ltTop.size();i++)if(lt[ltTop[i]].light<0&&lt[ltTop[i]].r>br){br=lt[ltTop[i]].r;k=i;}if(k<0)break;int n=ltTop[k];ltTop[k]=lt[n].l;ltTop.push_back(lt[n].rr);}printf("light tree: %zu lamps\n",S.pts.size());}
  float ltImp(int i,vec3 p,vec3 n,bool hemi)const{auto&N=lt[i];vec3 d=N.c-p;if(hemi&&dot(d,n)+N.r+.02f<=0)return 0;float d2=length2(d);float w=N.pw/(d2+.25f*N.r*N.r+.01f);if(N.light>=0){auto&P=S.pts[N.light];if(length2(P.n)>0){float c=-dot(d,P.n)/std::sqrt(d2+1e-9f);w*=std::max(.02f,c);}if(hemi)w*=std::max(.05f,dot(d,n)/std::sqrt(d2+1e-9f));}return w;}
  int ltPick(int i,vec3 p,vec3 n,bool hemi,float u,float&pdf)const{pdf=1;while(lt[i].light<0){float a=ltImp(lt[i].l,p,n,hemi),b=ltImp(lt[i].rr,p,n,hemi);if(a+b<=0)return -1;float q=a/(a+b);if(u<q){pdf*=q;u/=q;i=lt[i].l;}else{pdf*=1-q;u=std::min(.999999f,(u-q)/(1-q));i=lt[i].rr;}}return lt[i].light;}
  // ---- environment (aurora) as a light: luminance CDF on a lat-long grid + forward-blurred copy that makes the mist glow
  static constexpr int EW=720,EH=360,FW=96,FH=48; std::vector<float> eCdfV,eCdfU,eL; float ePow=0; std::vector<vec3> eFog;
  static vec3 llDir(float u,float v){float th=PI*v,ph=2*PI*u;return {std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph)};}
  static vec2 llUV(vec3 d){float u=std::atan2(d.z,d.x)/(2*PI);if(u<0)u+=1;return {std::min(u,.999999f),clampf(std::acos(clampf(d.y,-1,1))*INVPI,0,.999999f)};}
  void buildEnv(){if(!S.envSmooth)S.envSmooth=S.env;eL.assign(EW*EH,0);std::vector<vec3> c(EW*EH);pfor(EH,[&](size_t j){for(int i=0;i<EW;i++){c[j*EW+i]=S.envSmooth(llDir((i+.5f)/EW,(j+.5f)/EH));eL[j*EW+i]=lum(c[j*EW+i])*std::sin(PI*(j+.5f)/EH);}});
    eCdfU.assign((size_t)(EW+1)*EH,0);eCdfV.assign(EH+1,0);double tot=0;for(int j=0;j<EH;j++){float s=0;for(int i=0;i<EW;i++){s+=eL[j*EW+i];eCdfU[j*(EW+1)+i+1]=s;}tot+=s;eCdfV[j+1]=tot;}ePow=tot*(2*PI/EW)*(PI/EH)*.5f;
    eFog.assign(FW*FH,vec3(0));float g=S.fog.g;pfor(FW*FH,[&](size_t k){vec3 d=llDir((k%FW+.5f)/FW,(k/FW+.5f)/FH);vec3 s(0);for(int j=1;j<EH;j+=3)for(int i=1;i<EW;i+=3){vec3 e=llDir((i+.5f)/EW,(j+.5f)/EH);float dw=std::sin(PI*(j+.5f)/EH)*(6*PI/EW)*(3*PI/EH);vec3 L=c[j*EW+i];if(e.y<0){vec2 q=llUV({e.x,-e.y,e.z});L=c[(int)(q.y*EH)*EW+(int)(q.x*EW)]*.55f;}float co=dot(d,e);s+=L*(dw*(1-g*g)/(4*PI*std::pow(1+g*g-2*g*co,1.5f)));}eFog[k]=s;});
    {vec3 a(0);float w=0;for(int j=0;j<EH/2;j+=2)for(int i=0;i<EW;i+=2){float dw=std::sin(PI*(j+.5f)/EH);a+=c[j*EW+i]*dw;w+=dw;}a=a/std::max(1e-6f,w);/* mean sky; the snow below returns most of it plus its share of the low sun */furAmb=(a*.5f+(a+S.sun.E*(std::max(0.f,S.sun.dir.y)*INVPI))*.42f)*.62f;}
    printf("env power %.3f\n",ePow);}
  vec3 furAmb{0}; // light still diffusing inside white fur when a path is cut short
  float envPdf(vec3 d){if(ePow<=0)return 0;vec2 q=llUV(d);int i=q.x*EW,j=q.y*EH;float s=std::sin(PI*(j+.5f)/EH);float p=eL[j*EW+i]/eCdfV[EH]*(EW*EH);return p/(2*PI*PI*std::max(1e-4f,s));}
  vec3 envSample(vec2 u,float&pdf){float r=u.x*eCdfV[EH];int j=std::clamp(int(std::upper_bound(eCdfV.begin(),eCdfV.end(),r)-eCdfV.begin())-1,0,EH-1);float fv=(r-eCdfV[j])/std::max(1e-20f,eCdfV[j+1]-eCdfV[j]);const float*c=&eCdfU[j*(EW+1)];r=u.y*c[EW];int i=std::clamp(int(std::upper_bound(c,c+EW+1,r)-c)-1,0,EW-1);float fu=(r-c[i])/std::max(1e-20f,c[i+1]-c[i]);vec3 d=llDir((i+sat(fu))/EW,(j+sat(fv))/EH);pdf=envPdf(d);return d;}
  vec3 fogGlow(vec3 d){vec2 q=llUV(d);float x=q.x*FW-.5f,y=clampf(q.y*FH-.5f,0,FH-1.001f);int i=std::floor(x),j=y;float a=x-i,b=y-j;auto G=[&](int p,int r){return eFog[r*FW+(p+FW)%FW];};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b);}
  // ---- single scattering along one camera-chain segment. Marches the noisy near mist, integrates the far haze analytically, equiangular-samples every lamp
  vec3 inscatter(const Ray&r,float tmax,Sampler&sm,const MedStack&ms,float&Tr){const Fog&F=S.fog;const int N=18;float R=std::min(tmax,F.range);float ts[N+1],tau[N+1];tau[0]=0;vec3 L(0),amb=fogGlow(r.d)*F.tint;
    auto rho=[&](vec3 p){float y=std::max(0.f,p.y);float b=F.sig*std::exp(-y/F.H);if(F.dens&&b>1e-6f)b*=F.dens(p);b+=F.far;if(F.dust)b+=F.dust(p);return b;};
    for(int i=0;i<=N;i++)ts[i]=R*std::pow(i/float(N),1.35f);
    for(int i=0;i<N;i++){float t=mix(ts[i],ts[i+1],sm.r());float d=rho(r.o+r.d*t)*(ts[i+1]-ts[i]);L+=amb*(std::exp(-tau[i])*(1-std::exp(-d)));tau[i+1]=tau[i]+d;}
    Tr=std::exp(-tau[N]);if(tmax>R){float T1=std::min(tmax,9000.f),y0=r.o.y+r.d.y*R,y1=r.o.y+r.d.y*T1,dy=r.d.y;float I=std::fabs(dy)<1e-5f?std::exp(-std::max(0.f,y0)/F.H)*(T1-R):F.H*std::fabs(std::exp(-std::max(0.f,y0)/F.H)-std::exp(-std::max(0.f,y1)/F.H))/std::fabs(dy);float tf=F.sig*I*.8f+F.far*(T1-R);L+=amb*(Tr*(1-std::exp(-tf)));Tr*=std::exp(-tf);}
    auto TrAt=[&](float t){int i=0;while(i<N-1&&ts[i+1]<t)i++;return std::exp(-mix(tau[i],tau[i+1],sat((t-ts[i])/std::max(1e-6f,ts[i+1]-ts[i]))));};
    if(ltTop.size()&&F.sig>0)for(int k=0;k<F.lampSamples;k++){float pl;vec3 mid=r.o+r.d*(R*sm.r());int c0=0;{float w[16],sum=0;for(size_t i=0;i<ltTop.size();i++)sum+=w[i]=ltImp(ltTop[i],mid,vec3(0,1,0),false);float q=sm.r()*sum;for(c0=0;c0<(int)ltTop.size()-1;c0++){if(q<w[c0])break;q-=w[c0];}pl=w[c0]/sum;}float p2;int li=ltPick(ltTop[c0],mid,vec3(0,1,0),false,sm.r(),p2);if(li<0)continue;auto&P=S.pts[li];float ps1=pl*p2;vec3 lp=P.p+uniSphere({sm.r(),sm.r()})*P.r;float dl=dot(lp-r.o,r.d);float D=std::max(.004f,length(r.o+r.d*dl-lp));float a=std::atan((0-dl)/D),b=std::atan((R-dl)/D);if(b-a<1e-6f)continue;float t=dl+D*std::tan(mix(a,b,(k+sm.r())/F.lampSamples));t=clampf(t,0,R);float pdf=D/((b-a)*(D*D+sqr(t-dl)));vec3 p=r.o+r.d*t;float rh=rho(p);if(rh<1e-6f)continue;vec3 w=lp-p;float d=length(w);if(d<.004f)continue;w=w/d;vec3 T=shadow(p,w,std::max(1e-4f,d-P.r*2.5f),ms,false,-1);if(maxc(T)<=0)continue;float c=dot(r.d,w),g=F.g;float ph=(1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));vec3 q=P.I*T*F.tint*(F.lampGain*ph*rh*TrAt(t)*std::exp(-rh*d*.6f)/(d*d*pdf*F.lampSamples*ps1));float m=maxc(q);if(m>clampV)q*=clampV/m;L+=q;}
    if(lum(S.sun.E)>0){float t=sm.r()*R,pt=1/R;if(tau[N]>1e-6f){ // place the moon sample where the march found mist: 1/4 uniform, 3/4 by density
        if(sm.r()<.75f){float x=sm.r()*tau[N];int i=0;while(i<N-1&&tau[i+1]<x)i++;t=mix(ts[i],ts[i+1],sat((x-tau[i])/std::max(1e-9f,tau[i+1]-tau[i])));}int i=0;while(i<N-1&&ts[i+1]<t)i++;pt=.25f/R+.75f*(tau[i+1]-tau[i])/(tau[N]*std::max(1e-6f,ts[i+1]-ts[i]));}
      vec3 p=r.o+r.d*t;Frame f(S.sun.dir);vec2 q=uniDisk({sm.r(),sm.r()})*S.sun.sinA;vec3 w=normalize(S.sun.dir+f.t*q.x+f.b*q.y);float rh=rho(p);vec3 T=shadow(p,w,400,ms,false,-1);if(maxc(T)>0){float c=dot(r.d,w),g=F.g,du=F.dust?std::min(rh,F.dust(p)):0;float hg=(1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));
        // powder snow is made of large, multiply scattering grains: it glows nearly evenly under the moon, unlike the forward-scattering mist
        L+=S.sun.E*T*F.tint*(TrAt(t)/pt*((rh-du)*hg+du*1.8f*(.95f+.1f*c)/(4*PI)));}}
    return L;}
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
      if(m.UV.empty())h.T=vec3(h.po.x,0,h.po.z); /* turned parts: radial tangent about the local y axis */
      h.no=normalize(ns); if(I){ng=I->x.nrm(ng);ns=I->x.nrm(ns);h.T=I->x.vec(h.T);}h.ng=normalize(ng);h.ns=normalize(ns);if(dot(h.ns,h.ng)<0)h.ns=-h.ns;}
    else if(g->type==1){auto&c=g->cur;uint32_t i=c.I[h.prim];const vec4*P=&c.P[i];float t=h.u,t1=1-t;float d0=-.5f*t1*t1,d1=.5f*(3*t*t-4*t),d2=.5f*(-3*t*t+2*t+1),d3=.5f*t*t;vec3 T=P[0].xyz()*d0+P[1].xyz()*d1+P[2].xyz()*d2+P[3].xyz()*d3;
      float b0=t1*t1*t1/6,b1=(3*t*t*t-6*t*t+4)/6,b2=(-3*t*t*t+3*t*t+3*t+1)/6,b3=t*t*t/6;h.radius=P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3;if(I){T=I->x.vec(T);h.radius*=length(I->x.c0);}h.T=normalize(T);h.curve=true;h.A=c.A[h.prim];h.uv={mix(h.A.x,h.A.y,h.u),h.v};
      if(g->ribbon){vec3 n=h.wo-h.T*dot(h.wo,h.T);n=normalize(n);vec3 b=cross(h.T,n);float v=clampf(h.v,-.999f,.999f);h.ng=n;h.ns=normalize(n*std::sqrt(1-v*v)+b*v);h.no=h.ns;}else{if(I)ng=I->x.nrm(ng);h.ng=h.ns=normalize(ng);h.no=h.ns;}}
    else{if(I)ng=I->x.nrm(ng);h.ng=h.ns=normalize(ng);h.no=h.ns;h.uv={(float)h.prim,0};}
  }
  // ---- transmittance for NEE rays: opaque -> 0; dielectric/thin -> straight pass with Fresnel & absorption
  vec3 shadow(vec3 p,vec3 d,float dist,MedStack ms,bool killCaustic,int chan){
    RTCRay r;r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=1e-5f;r.tfar=dist;r.time=0;r.mask=M_OPAQUE;r.flags=0;rtcOccluded1(top,&r);if(r.tfar<0)return vec3(0);
    vec3 T(1);Ray q{p,d,1e-5f};float left=dist;
    for(int i=0;i<40;i++){Hit h;h.t=INF;bool ok=isect(q,h,left,M_TRANS);float seg=ok?h.t:std::min(left,50.f);int m=ms.top();if(m>=0){auto&M=S.media[m];T*=vexp((M.sigA+vec3(M.sigS*.22f*(M.dens?.5f:1.f)))*-seg);}
      if(!ok)return T;auto&mt=S.mats[h.mat];
      if(mt.kind==MK::DIELECTRIC){if(killCaustic&&usePh&&mt.caustic)return vec3(0);bool ent=dot(d,h.ng)<0;float ci=absdot(d,h.ns);float ior=S.media[mt.medium].ior;T*=1-frDiel(ent?ci:std::max(ci,.8f),ior);Surf s;s.n=h.ns;s.sh=true;mt.eval(h,s);T*=1-s.frost*.7f;if(ent)ms.push(mt.medium);else ms.pop(mt.medium);}
      else{Surf s;s.n=h.ns;s.T=h.T;mt.eval(h,s);T*=s.alphaTint*(1-s.alpha);}
      if(maxc(T)<1e-3f)return vec3(0);q.o=h.p+d*E(h.p);left-=h.t+E(h.p);if(left<=0)return T;}
    return vec3(0);}
  // ---- light selection ----
  struct LSample { vec3 wi; float dist; vec3 L; float pdf; bool mis=false; bool sun=false; };
  float quadW(const QuadLight&q,vec3 p,vec3 n,bool hemi){vec3 d=q.c-p;float d2=length2(d);if(dot(p-q.c,q.n)<=1e-4f)return 0;float ext2=q.area*.25f;float dd=std::sqrt(d2);float cl=std::max(.15f,dot(-d,q.n)/std::max(dd,1e-6f));float cs=1;if(hemi){cs=dot(d,n)/dd+std::sqrt(ext2)/dd;if(cs<=0)return 0;cs=clampf(cs,.05f,1);}return lum(q.L)*q.area*cl*cs/(d2+ext2);}
  float sunW(vec3 n,bool hemi){return lum(S.sun.E)*(hemi?std::max(0.f,dot(n,S.sun.dir))*.9f+.05f:.5f);}
  bool sampleLight(vec3 p,vec3 n,bool hemi,Sampler&sm,LSample&o){
    float w[96];int nq=S.quads.size(),np=ltTop.size();float sum=0;w[0]=sunW(n,hemi);sum=w[0];for(int i=0;i<nq;i++)sum+=w[1+i]=quadW(S.quads[i],p,n,hemi);for(int i=0;i<np;i++)sum+=w[1+nq+i]=ltImp(ltTop[i],p,n,hemi)*S.lampBias;sum+=w[1+nq+np]=ePow;
    if(sum<=0)return false;vec2 us=sm.d2(),u=sm.d2();float r=us.x*sum;int k=0,N=2+nq+np;for(;k<N-1;k++){if(r<w[k])break;r-=w[k];}while(w[k]<=0){if(--k<0)return false;}float ps=w[k]/sum;
    if(k==0){Frame f(S.sun.dir);vec2 d=uniDisk(u)*S.sun.sinA;o.wi=normalize(S.sun.dir+f.t*d.x+f.b*d.y);o.dist=3e4f;o.L=S.sun.E;o.pdf=ps;o.sun=true;return true;}
    if(k==1+nq+np){float pe;o.wi=envSample(u,pe);if(pe<=0)return false;o.dist=1e5f;o.L=S.envSmooth(o.wi);o.pdf=ps*pe;o.mis=true;return true;}
    if(k<=nq){auto&q=S.quads[k-1];vec3 x=q.c+q.u*(2*u.x-1)+q.v*(2*u.y-1);vec3 d=x-p;float d2=length2(d);o.dist=std::sqrt(d2);o.wi=d/o.dist;float c=dot(-o.wi,q.n);if(c<=1e-4f)return false;o.L=q.L*(q.spread<1?std::pow(c,1/q.spread-1):1.f)*q.shape(x);o.pdf=ps*d2/(c*q.area);o.dist*=.9999f;o.mis=true;return true;}
    float pl;int li=ltPick(ltTop[k-1-nq],p,n,hemi,sm.r(),pl);if(li<0)return false;auto&q=S.pts[li];vec3 x=q.p+uniSphere(u)*q.r;vec3 d=x-p;float d2=length2(d);o.dist=std::sqrt(d2);o.wi=d/o.dist;o.dist=std::max(1e-4f,o.dist-q.r*2.5f);o.L=q.I/std::max(d2,q.r*q.r);if(length2(q.n)>0){float c=-dot(o.wi,q.n);if(c<=0)return false;o.L*=c;}o.pdf=ps*pl;return true;}
  float selSum(vec3 p,vec3 n,bool hemi)const{float sum=0;for(int i:ltTop)sum+=ltImp(i,p,n,hemi)*S.lampBias;return sum;}
  float envSelPdf(vec3 p,vec3 n,bool hemi){float sum=sunW(n,hemi)+ePow+selSum(p,n,hemi);for(auto&q:S.quads)sum+=quadW(q,p,n,hemi);return sum>0?ePow/sum:0;}
  float quadPdf(int i,vec3 p,vec3 n,bool hemi,float t,float c){int nq=S.quads.size();float sum=sunW(n,hemi)+ePow+selSum(p,n,hemi),wi=0;for(int k=0;k<nq;k++){float w=quadW(S.quads[k],p,n,hemi);sum+=w;if(k==i)wi=w;}return sum>0?wi/sum*t*t/(c*S.quads[i].area):0;}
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
  bool walk(RTCScene sc,vec3&p,vec3&n,vec3 A,vec3 mfp,Sampler&sm,vec3&w){vec3 al,st;sssParams(A,mfp,al,st);Frame f(-n);vec3 d=f.toWorld(cosHemi(sm.d2()));vec3 o=p-n*E(p);w=vec3(1);
    for(int i=0;i<160;i++){vec3 pw=w*al;float sum=pw.x+pw.y+pw.z;if(sum<1e-6f)return false;pw=pw/sum;float r=sm.r();int c=r<pw.x?0:(r<pw.x+pw.y?1:2);float s=-std::log(std::max(1e-7f,1-sm.r()))/st[c];Hit h;Ray q{o,d,0};bool ok=isect(q,h,s,~0u,sc);float t=ok?h.t:s;vec3 tr=vexp(st*-t);
      if(ok){w=w*tr/dot(pw,tr);if(dot(h.ng,d)<0)return false;p=h.p;n=h.ng;return maxc(w)<50;}
      w=w*tr*st*al/dot(pw,tr*st);o=o+d*s;d=uniSphere({sm.r(),sm.r()});float m=maxc(w);if(i>8&&m<.2f){if(sm.r()>m*2)return false;w=w/(m*2);}if(m>50)return false;}
    return false;}
  // ---- photon map ----
  uint32_t cellh(int x,int y,int z)const{return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u)%hsize;}
  void buildPhotons(int64_t N,float R){if(N<=0||S.causticTargets.empty()||lum(S.sun.E)<=0)return;phR=R;std::mutex mu;float tot=0;for(auto&t:S.causticTargets)tot+=t.second*t.second;int blocks=512;
    pfor(blocks,[&](size_t b){Rng rng(b*977+5);std::vector<Photon> loc;for(auto&T:S.causticTargets){int64_t n=int64_t(N*(double)(T.second*T.second/tot)/blocks);vec3 pw=S.sun.E*(PI*T.second*T.second/(double(n)*blocks));Frame f(S.sun.dir);
        for(int64_t i=0;i<n;i++){vec2 d=uniDisk({rng.f(),rng.f()})*T.second;vec2 a=uniDisk({rng.f(),rng.f()})*S.sun.sinA;vec3 dir=-normalize(S.sun.dir+f.t*a.x+f.b*a.y);vec3 tp=T.first+f.t*d.x+f.b*d.y;Ray r{tp-dir*60.f,dir,0};
          vec3 b2=pw;MedStack ms;int ch=-1;bool any=false;for(int k=0;k<24;k++){Hit h;if(!isect(r,h,INF,M_OPAQUE|M_TRANS))break;int m=ms.top();if(m>=0){auto&M=S.media[m];if(M.sigS>0){float dn=M.dens?M.dens(h.p-r.d*h.t*.5f):1;if(rng.f()>std::exp(-M.sigS*dn*h.t*.6f))break;}b2*=vexp(M.sigA*-h.t);}
            auto&mt=S.mats[h.mat];Surf s;s.n=h.ns;s.T=h.T;if(mt.eval)mt.eval(h,s);
            if(mt.kind==MK::DIELECTRIC){if(rng.f()<s.frost)break;if(!any&&!mt.caustic)break;any=true;auto&M=S.media[mt.medium];bool ent=dot(r.d,h.ng)<0;vec3 n=s.n;if(dot(n,h.ng)<0)n=-n;if(!ent)n=-n;if(dot(r.d,n)>=0)n=ent?h.ng:-h.ng;float ior=M.ior;if(M.disp>0){if(ch<0){ch=rng.i(3);vec3 c(0);c[ch]=b2[ch]*3;b2=c;}ior+=M.disp*(ch-1);}
              float oi=1;if(ent){int t=ms.top();oi=t>=0?S.media[t].ior:1;}else{MedStack q=ms;q.pop(mt.medium);int t=q.top();oi=t>=0?S.media[t].ior:1;}float eta=ent?ior/oi:oi/ior;
              if(s.rough>.02f){Frame fr(n);vec3 wl=fr.toLocal(-r.d);float al=s.rough*s.rough;vec3 hh=ggxVNDF(wl,al,al,{rng.f(),rng.f()});n=fr.toWorld(hh);if(dot(r.d,n)>=0)break;}
              float ci=-dot(r.d,n),F=frDiel(ci,eta);if(rng.f()<F){r.d=reflect(r.d,n);r.o=h.p+(ent?h.ng:-h.ng)*E(h.p);}else{float s2=(1-ci*ci)/(eta*eta);if(s2>=1)break;r.d=normalize(r.d/eta+n*(ci/eta-std::sqrt(1-s2)));r.o=h.p-(ent?h.ng:-h.ng)*E(h.p);if(ent)ms.push(mt.medium);else ms.pop(mt.medium);}continue;}
            if(mt.thin&&rng.f()>s.alpha){b2*=s.alphaTint;r.o=h.p+r.d*E(h.p);continue;}
            if(any&&mt.kind==MK::SURFACE&&ms.n==0&&h.p.y>S.causticY)loc.push_back({h.p,b2,-r.d});break;}}}
      std::lock_guard<std::mutex> l(mu);ph.insert(ph.end(),loc.begin(),loc.end());});
    cell=R;hsize=std::max<uint32_t>(1024,ph.size());cellStart.assign(hsize+1,0);std::vector<uint32_t> hh(ph.size());for(size_t i=0;i<ph.size();i++){auto&p=ph[i].p;hh[i]=cellh((int)std::floor(p.x/cell),(int)std::floor(p.y/cell),(int)std::floor(p.z/cell));cellStart[hh[i]+1]++;}for(uint32_t i=0;i<hsize;i++)cellStart[i+1]+=cellStart[i];std::vector<Photon> s2(ph.size());auto cs=cellStart;for(size_t i=0;i<ph.size();i++)s2[cs[hh[i]]++]=ph[i];ph.swap(s2);usePh=true;printf("photons stored: %zu\n",ph.size());}
  vec3 gather(vec3 p,vec3 n){vec3 s(0);int cx=std::floor(p.x/cell),cy=std::floor(p.y/cell),cz=std::floor(p.z/cell);uint32_t seen[27];int ns=0;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t c=cellh(cx+i,cy+j,cz+k);bool d=false;for(int q=0;q<ns;q++)if(seen[q]==c)d=true;if(d)continue;seen[ns++]=c;for(uint32_t q=cellStart[c];q<cellStart[c+1];q++){vec3 e=ph[q].p-p;float d2=length2(e);if(d2<phR*phR&&dot(ph[q].wi,n)>0)s+=ph[q].f*(1-d2/(phR*phR));}}return s*(2/(PI*phR*phR));}

  struct Aov { vec3 alb{0},nrm{0},sky{0}; float depth=0; }; bool skyClean=true;
  vec3 trace(Ray ray,Sampler&sm,Aov&av,vec3 beta0=vec3(1),MedStack ms0=MedStack(),int depth0=0){
    vec3 L(0),beta=beta0;MedStack ms=ms0;Aov av2;float splitF=-1;bool spec=true,hadDiff=false,caus=false,hemi=false,camChain=true;float lastPdf=1;vec3 lastP=ray.o,lastN;int chan=-1,ndiff=0,pass=0,glD=-1;float gl=1;bool avDone=false;vec3 avb(1);
    auto add=[&](vec3 c){c=c*beta;if(!(c.x>=0&&c.y>=0&&c.z>=0)||!std::isfinite(c.x+c.y+c.z))return;if(hadDiff){float m=maxc(c);if(m>clampV)c*=clampV/m;}else{float m=maxc(c);if(m>200)c*=200/m;}L+=c;};
    for(int depth=depth0;depth<maxDepth;){
      Hit h;h.t=INF;bool ok=isect(ray,h,INF,~0u);float tmax=ok?h.t:60.f;int med=ms.top();
      if(spec&&!hadDiff&&med<0&&(S.fog.sig>0||S.fog.far>0)){float Tr=1;vec3 f=inscatter(ray,ok?h.t:INF,sm,ms,Tr);add(f);beta*=Tr;}
      if(S.aerial.beta>0&&spec&&!hadDiff&&med<0){auto&A=S.aerial;float T1=ok?h.t:A.skyDist,y0=std::max(0.f,ray.o.y),dy=ray.d.y;float I=std::fabs(dy)<1e-4f?std::exp(-y0/A.H)*T1:A.H*std::fabs(std::exp(-y0/A.H)-std::exp(-std::max(0.f,ray.o.y+dy*T1)/A.H))/std::fabs(dy);I=std::max(0.f,I-A.start);if(I>0){vec3 Tr=vexp(A.tint*(-A.beta*I));add(A.col(ray.d)*(vec3(1)-Tr));beta*=Tr;}}
      if(med>=0){auto&M=S.media[med];if(M.sigS>0){float t=0;bool sc=false;while(true){t-=std::log(std::max(1e-7f,1-sm.r()))/M.sigS;if(t>=tmax)break;if(!M.dens||sm.r()<M.dens(ray.o+ray.d*t)){sc=true;break;}}
          if(sc){beta*=vexp(M.sigA*-t);vec3 p=ray.o+ray.d*t;if(!avDone){avDone=true;av.alb=avb*oklch(.93f,.03f,215);av.nrm=-ray.d*.2f;}hadDiff=true;if(++ndiff>12)break;
            auto phase=[&](float c){float g=M.g;return (1-g*g)/(4*PI*std::pow(std::max(1e-5f,1+g*g-2*g*c),1.5f));};
            LSample ls;if(sampleLight(p,vec3(0,1,0),false,sm,ls)){float ph=phase(dot(ray.d,ls.wi));vec3 T=shadow(p,ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+ph):1;add(T*ls.L*(ph*w/ls.pdf));}}
            vec2 u=sm.d2();float g=M.g,c;if(std::fabs(g)<1e-3f)c=1-2*u.x;else{float q=(1-g*g)/(1-g+2*g*u.x);c=(1+g*g-q*q)/(2*g);}float s=std::sqrt(std::max(0.f,1-c*c));Frame f(ray.d);vec3 nd=f.toWorld({s*std::cos(2*PI*u.y),s*std::sin(2*PI*u.y),c});lastPdf=phase(c);lastP=p;hemi=false;spec=false;caus=false;ray={p,nd,0};depth++;
            if(depth>3){float q=std::min(.96f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}}
        beta*=vexp(M.sigA*-std::min(tmax,20.f));}
      if(!ok){bool dir=spec&&!hadDiff;vec3 e=(dir?S.env:S.envSmooth)(ray.d);if(dir&&skyClean){av.sky+=vmin(e*beta,vec3(400));}else if(!caus){float w=1;if(!spec){float pe=envPdf(ray.d)*envSelPdf(lastP,lastN,hemi);w=lastPdf/(lastPdf+pe);}add(e*w);}if(spec&&!hadDiff&&dot(ray.d,S.sun.dir)>S.sun.cosA)add(S.sun.E/(PI*sqr(S.sun.sinA)));if(!avDone){av.alb=avb*vmin(e,vec3(1));}break;}
      if(h.mat<-1){int qi=-2-h.mat;auto&q=S.quads[qi];float c=dot(-ray.d,q.n);bool prim=(depth==0);if(c<=0||(prim&&!q.camVisible)){ray.o=h.p+ray.d*1e-4f;if(++pass>60)break;continue;}
        vec3 Le=q.L*(q.spread<1?std::pow(c,1/q.spread-1):1.f)*q.shape(h.p);if(!caus){float w=1;if(!spec){float pl=quadPdf(qi,lastP,lastN,hemi,length(h.p-lastP),c);w=lastPdf/(lastPdf+pl);}if(glD==depth)w*=gl;add(Le*w);}if(!avDone)av.alb=avb;break;}
      auto&mt=S.mats[h.mat];Surf s;s.n=h.ns;s.T=h.T;if(mt.eval)mt.eval(h,s);
      if(mt.thin&&s.alpha<1&&sm.r()>=s.alpha){beta*=s.alphaTint;ray.o=h.p+ray.d*E(h.p);ray.tn=0;if(++pass>80)break;continue;}
      if(maxc(s.emit)>0&&!(s.nee&&hadDiff))add(s.emit);
      if(mt.kind==MK::DIELECTRIC&&!(s.frost>0&&sm.r()<s.frost)){
        auto&M=S.media[mt.medium];bool ent=dot(ray.d,h.ng)<0;vec3 gn=ent?h.ng:-h.ng;vec3 n=s.n;if(dot(n,gn)<0)n=-n;if(dot(ray.d,n)>-1e-3f)n=normalize(n+gn*(1e-2f-dot(ray.d,n)*-1.f>0?.0f:0)+(-ray.d)*(dot(ray.d,n)+.02f));if(dot(ray.d,n)>=0)n=gn;
        float ior=M.ior;if(M.disp>0){if(chan<0){chan=std::min(2,int(sm.r()*3));vec3 c(0);c[chan]=beta[chan]*3;beta=c;}ior+=M.disp*(chan-1);}
        float oi=1;if(ent){int t=ms.top();oi=t>=0?S.media[t].ior:1;}else{MedStack q=ms;q.pop(mt.medium);int t=q.top();oi=t>=0?S.media[t].ior:1;}float eta=ent?ior/oi:oi/ior;
        if(!avDone&&depth==0&&!mt.split){avDone=true;av.nrm=n;av.alb=oklch(.95f,.02f,210);av.depth=h.t;}
        float al=s.rough*s.rough;bool rough=s.rough>.03f;vec3 hw=n;vec3 wol;Frame fr(n);
        if(rough){wol=fr.toLocal(-ray.d);wol.z=std::max(wol.z,1e-3f);wol=normalize(wol);
          if(ent&&depth<6){LSample ls;if(sampleLight(h.p,n,true,sm,ls)){vec3 wi=fr.toLocal(ls.wi);if(wi.z>0&&dot(ls.wi,gn)>0){vec3 hh=normalize(wol+wi);float F=frDiel(dot(wol,hh),eta);float v=F*ggxD(hh,al,al)*ggxG2(wol,wi,al,al)/(4*wol.z);float pb=F*ggxVpdf(wol,hh,al,al)/(4*std::max(1e-5f,dot(wol,hh)));vec3 T=shadow(h.p+gn*E(h.p),ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;bool sd=hadDiff;add(T*ls.L*(v*w/ls.pdf));hadDiff=sd;}}}}
          vec3 hl=ggxVNDF(wol,al,al,sm.d2());hw=fr.toWorld(hl);if(dot(ray.d,hw)>=0)hw=n;}
        float ci=-dot(ray.d,hw),F=frDiel(ci,eta);if(ent&&s.boost>0)F=1-(1-F)*(1-s.boost);if(hadDiff)caus=true;vec3 nd;bool refl=sm.d1()<F;
        if(mt.split&&depth==0&&depth0==0&&!rough&&ent){vec3 rd=reflect(ray.d,hw);if(dot(rd,gn)>0){splitF=F;if(mt.glint!=1&&maxc(S.eyeL)>0)add(S.eyeL*smooth(.984f,.991f,dot(rd,S.eyeDir)));L+=trace({h.p+gn*E(h.p),rd,0},sm,av2,beta*F,ms,1);beta*=1-F;refl=false;}}
        if(refl){nd=reflect(ray.d,hw);if(dot(nd,gn)<=0){nd=reflect(ray.d,gn);}ray.o=h.p+gn*E(h.p);if(rough){vec3 wi=fr.toLocal(nd);if(wi.z>0){vec3 hh=normalize(wol+wi);lastPdf=F*ggxVpdf(wol,hh,al,al)/(4*std::max(1e-5f,dot(wol,hh)));beta*=std::min(1.f,ggxG2(wol,wi,al,al)/ggxG1(wol,al,al));spec=!ent;hemi=true;lastN=n;lastP=h.p;}else spec=true;}else spec=true;}
        else{float s2=(1-ci*ci)/(eta*eta);nd=normalize(ray.d/eta+hw*(ci/eta-std::sqrt(std::max(0.f,1-s2))));if(dot(nd,gn)>=0){nd=normalize(nd-gn*(dot(nd,gn)+.01f));}ray.o=h.p-gn*E(h.p);if(ent)ms.push(mt.medium);else ms.pop(mt.medium);spec=true;}
        if(!std::isfinite(beta.x+beta.y+beta.z)||!std::isfinite(nd.x+nd.y+nd.z))break;/* grazing rough facet: 0/0 in the masking ratio */ray.d=nd;ray.tn=0;depth++;if(refl&&mt.glint!=1&&!hadDiff){gl=mt.glint;glD=depth;}if(depth>10){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      if(mt.kind==MK::HAIR){
        vec3 wo=-ray.d;Frame f;f.t=h.T;vec3 nn=wo-h.T*dot(wo,h.T);nn=normalize(nn);f.n=nn;f.b=cross(f.n,f.t);vec3 b=f.b; // local: x=T,y=b,z=n
        float hh=clampf(h.v,-.98f,.98f); auto toL=[&](vec3 v){return vec3(dot(v,h.T),dot(v,b),dot(v,nn));};
        HairBSDF H(hh,s.hairSigma,s.hairBm,s.hairBn);vec3 wol=toL(wo);
        if(!avDone){avDone=true;av.alb=avb*s.base;av.nrm=h.ns;av.depth=h.t;}
        hadDiff=true;float off=std::max(h.radius*2.2f,E(h.p));
        LSample ls;if(sampleLight(h.p,nn,false,sm,ls)){float pb;vec3 fv=H.eval(wol,toL(ls.wi),pb);if(maxc(fv)>0){vec3 T=shadow(h.p+ls.wi*off,ls.wi,ls.dist-off,ms,false,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;add(T*ls.L*fv*(w/ls.pdf));}}}
        vec3 wi=H.sample(wol,sm.d2(),sm.d2());float pb;vec3 fv=H.eval(wol,wi,pb);if(pb<=1e-7f)break;beta*=fv/pb;ray.d=normalize(h.T*wi.x+b*wi.y+nn*wi.z);ray.o=h.p+ray.d*off;ray.tn=0;lastPdf=pb;lastP=h.p;hemi=false;spec=false;caus=false;depth++;bool pale=maxc(s.hairSigma)<.12f;/* white coats live on multiple scattering */if(++ndiff>(pale?8:10)){if(pale)add(furAmb);break;}if(pale&&ndiff>1)depth--;if(ndiff>2){float q=std::min(pale?.97f:.93f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      // principled surface (two-sided)
      bool back=dot(ray.d,h.ng)>0;vec3 gn=back?-h.ng:h.ng,n=s.n;if(dot(n,gn)<0)n=-n;if(dot(n,-ray.d)<.02f)n=normalize(n+(-ray.d)*(.03f-dot(n,-ray.d)));
      BS B(s,-ray.d,n);
      if(!avDone){avDone=true;av.alb=avb*vmin(vec3(1),s.base+s.trans*.5f+s.sheen*.2f+vec3(.04f));av.nrm=n;av.depth=h.t;}
      bool doSSS=s.sss&&mt.sssGroup>=0&&ndiff<3&&sm.r()<s.sssW; // subsurface replaces the diffuse lobe
      float ul=sm.d1();vec3 p=h.p;
      if(doSSS&&ul<B.pd&&!back){vec3 w,pp=p,pn=gn;vec3 A=s.base;hadDiff=true;ndiff++;caus=false;if(!walk(sssScenes[mt.sssGroup],pp,pn,A,s.sssMfp,sm,w))break;beta*=w*(vec3(1)*(lum(B.diff)/std::max(1e-4f,lum(A))))/B.pd;
        // direct light at exit point (white lambert)
        LSample ls;if(sampleLight(pp,pn,true,sm,ls)){float c=dot(ls.wi,pn);if(c>0){vec3 T=shadow(pp+pn*(E(pp)*2),ls.wi,ls.dist,ms,false,chan);if(maxc(T)>0){float pb=c*INVPI;float ww=ls.mis?ls.pdf/(ls.pdf+pb):1;add(T*ls.L*(c*INVPI*ww/ls.pdf));}}}
        Frame f(pn);vec3 d=cosHemi(sm.d2());lastPdf=d.z*INVPI;lastP=pp;lastN=pn;hemi=true;spec=false;ray={pp+pn*(E(pp)*2),f.toWorld(d),0};depth++;if(ndiff>1){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}continue;}
      BS Be=B;if(doSSS){Be.diff=vec3(0);} // NEE only for specular lobes here; diffuse handled by the walk
      bool wasDiff=hadDiff;
      {LSample ls;bool hemL=lum(B.trans)<=0;if(sampleLight(p,n,hemL,sm,ls)){vec3 wi=B.f.toLocal(ls.wi);float pb;bool side=dot(ls.wi,gn)>0;if((wi.z>0)==side){vec3 fv=Be.eval(wi,pb);if(maxc(fv)>0){vec3 T=shadow(p+(side?gn:-gn)*E(p),ls.wi,ls.dist,ms,ls.sun&&!wasDiff,chan);if(maxc(T)>0){float w=ls.mis?ls.pdf/(ls.pdf+pb):1;bool sv=hadDiff;hadDiff=true;add(T*ls.L*fv*(w/ls.pdf));hadDiff=sv;}}}}}
      if(usePh&&!wasDiff&&ms.n==0){vec3 g=gather(p,n);if(maxc(g)>0){bool sv=hadDiff;hadDiff=false;add(g*B.diff*INVPI);hadDiff=sv;}}
      vec3 wi,w;float pdf;if(!B.sample(ul,sm.d2(),wi,w,pdf))break;if(doSSS){float pb;vec3 e=Be.eval(wi,pb);w=e/pdf;if(wi.z>0&&maxc(w)<=0)break;}
      vec3 wd=B.f.toWorld(wi);if((dot(wd,gn)>0)!=(wi.z>0))break;
      bool smoothS=(ul>=B.pd+B.pt)&&std::min(B.ax,B.ay)<.004f;if(!smoothS||hadDiff){hadDiff=true;}ndiff++;beta*=w;lastPdf=pdf;lastP=p;lastN=n;hemi=lum(B.trans)<=0;spec=false;caus=false;ray={p+(wi.z>0?gn:-gn)*E(p),wd,0};depth++;if(ndiff>7)break;
      if(ndiff>1){float q=std::min(.95f,maxc(beta));if(sm.r()>q)break;beta=beta/q;}
    }
    if(splitF>=0){av.alb=mix(av.alb,av2.alb,splitF);av.nrm=mix(av.nrm,av2.nrm,splitF);av.sky+=av2.sky;}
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

bool gKeepRenderer=false;   // --serve: one scene, many cameras; reuse the BVH
void renderScene(Scene&S,const Camera&C,const RenderOpts&o){
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  static std::unique_ptr<Renderer> keep;std::unique_ptr<Renderer> once;if(gKeepRenderer){if(!keep)keep=std::make_unique<Renderer>(S);}else once=std::make_unique<Renderer>(S);Renderer&R=gKeepRenderer?*keep:*once;R.clampV=o.clamp;R.maxDepth=o.maxDepth;printf("bvh %.1fs\n",el());R.buildPhotons(o.photons,o.photonR);if(o.photons)printf("photon map %.1fs\n",el());
  int W=C.w*o.scale+.5f,H=C.h*o.scale+.5f;int x0=o.cx0*W,y0=o.cy0*H,x1=o.cx1*W,y1=o.cy1*H;int w=x1-x0,h=y1-y0;
  vec3 fw=normalize(C.at-C.pos),rt=normalize(cross(fw,C.up)),up=cross(rt,fw);float th=std::tan(C.fov*PI/360);R.pixAng=2*th/H;
  std::vector<vec3> sum(w*h),alb(w*h),nrm(w*h),sky(w*h);R.skyClean=o.skyClean;std::vector<float> cnt(w*h,0),l2(w*h,0);const int T=24;int tx=(w+T-1)/T,ty=(h+T-1)/T;std::vector<float> terr(tx*ty,1e9f);
  auto finish=[&](bool last){std::vector<vec3> c(w*h),a(w*h),n(w*h),d;for(int i=0;i<w*h;i++){float k=1/std::max(1.f,cnt[i]);c[i]=sum[i]*k;a[i]=alb[i]*k;n[i]=nrm[i]*k;}
    if(o.denoise)denoiseImg(w,h,c,a,n,d,true);else d=c;float keep=o.denoise?.06f:0;for(int i=0;i<w*h;i++){vec3 q=c[i];float m=maxc(q),md=maxc(d[i]);if(m>2*md+.05f)q=q*((2*md+.05f)/m);d[i]=mix(d[i],q,keep)+sky[i]*(1/std::max(1.f,cnt[i]));}
    writeRaw(o.out+".raw",w,h,d);writeRaw(o.out+".alb.raw",w,h,a);writeRaw(o.out+".nrm.raw",w,h,n);postProcess(o.out,C.exposure,o.bloom,o.out+".png");};
  double lastSave=el();int s=0;for(;s<o.spp;s++){std::atomic<int> act{0};
    pfor(tx*ty,[&](size_t ti){int tX=ti%tx,tY=ti/tx;if(o.adaptive>0&&s>=24&&terr[ti]<o.adaptive)return;act++;
      for(int y=tY*T;y<std::min(h,(tY+1)*T);y++)for(int x=tX*T;x<std::min(w,(tX+1)*T);x++){int px=x+x0,py=y+y0;Sampler sm(px,py,s,1);vec2 u=sm.d2(),l=sm.d2();
        auto tent=[](float v){return v<.5f?std::sqrt(2*v)-1:1-std::sqrt(2-2*v);};float fx=(px+.5f+tent(u.x)*.95f)/W*2-1,fy=1-(py+.5f+tent(u.y)*.95f)/H*2;vec3 d=normalize(fw+rt*(fx*th*W/H)+up*(fy*th));vec3 org=C.pos;
        if(C.aperture>0){vec3 fp=org+d*(C.focus/dot(d,fw));vec2 q=uniDisk(l)*C.aperture;org=org+rt*q.x+up*q.y;d=normalize(fp-org);}
        Renderer::Aov av;vec3 c=R.trace({org,d,0},sm,av);int i=y*w+x;auto bad=[](vec3 v){return !std::isfinite(v.x+v.y+v.z);};if(bad(c)||bad(av.sky)||bad(av.alb)||bad(av.nrm)){static std::atomic<int> nb{0};if(nb++<12)printf("dropped a non-finite sample at %d %d: col %d sky %d alb %d nrm %d\n",x,y,bad(c),bad(av.sky),bad(av.alb),bad(av.nrm));continue;}
        sum[i]+=c;alb[i]+=av.alb;nrm[i]+=av.nrm;sky[i]+=av.sky;cnt[i]+=1;float lm=lum(c);l2[i]+=lm*lm;}
      if(o.adaptive>0&&s>=23&&(s&7)==7){double e=0;int n=0;for(int y=tY*T;y<std::min(h,(tY+1)*T);y++)for(int x=tX*T;x<std::min(w,(tX+1)*T);x++){int i=y*w+x;float k=cnt[i],m=lum(sum[i])/k,v=std::max(0.f,l2[i]/k-m*m)/k;e+=std::sqrt(v)/(m+.05f);n++;}terr[ti]=e/n;}
    });
    double t=el();if(s==0||s==3||(s%32)==31){printf("spp %d  %.1fs  active %d/%d\n",s+1,t,(int)act,tx*ty);fflush(stdout);}
    if(t-lastSave>240&&s+1<o.spp){lastSave=t;finish(false);}
    if((o.timeLimit>0&&t>o.timeLimit)||act==0)break;}
  finish(true);printf("done %dx%d %d spp %.1fs\n",w,h,s,el());}
