// シーン読込(テキスト+バイナリメッシュ) と Embree 登録
#pragma once
#include "color.h"
#include <embree4/rtcore.h>
#include <fstream>
#include <sstream>
enum MT{M_PRINC,M_COND,M_DIEL,M_SHELL,M_FILMW,M_SKIN,M_SSS,M_HAIR,M_EMIT};
enum{ MASK_SOLID=1, MASK_CLEAR=2 /*影光線は通す*/, MASK_SKIN=4, MASK_WAX=8, MASK_HAIR=16 };
struct Img{int w=0,h=0,c=0;std::vector<float> d;
  V3 at(float u,float v)const{u=(u-floorf(u))*w-0.5f;v=(v-floorf(v))*h-0.5f;int x=(int)floorf(u),y=(int)floorf(v);float fx=u-x,fy=v-y;auto g=[&](int i,int j){i=(i%w+w)%w;j=(j%h+h)%h;const float*p=&d[(size_t)(j*w+i)*c];return c==1?V3{p[0],p[0],p[0]}:V3{p[0],p[1],p[2]};};
    return (g(x,y)*(1-fx)+g(x+1,y)*fx)*(1-fy)+(g(x,y+1)*(1-fx)+g(x+1,y+1)*fx)*fy;}
  float f(float u,float v)const{u=(u-floorf(u))*w-0.5f;v=(v-floorf(v))*h-0.5f;int x=(int)floorf(u),y=(int)floorf(v);float fx=u-x,fy=v-y;auto g=[&](int i,int j){i=(i%w+w)%w;j=(j%h+h)%h;return d[(size_t)(j*w+i)*c];};return (g(x,y)*(1-fx)+g(x+1,y)*fx)*(1-fy)+(g(x,y+1)*(1-fx)+g(x+1,y+1)*fx)*fy;}
};
struct Mat{ std::string name; MT type=M_PRINC; V3 rgb{0.5f,0.5f,0.5f},specRGB{1,1,1},sheenRGB{0,0,0},transRGB{0,0,0}; int tex=-1,bump=-1,rtex=-1; float bumpH=0,pore=0; int vcol=0; // vcol=1:頂点色を乗算
  float rough=0.5f,ry=-1,f0=0.04f,sheen=0,sheenR=0.3f,trans=0,alpha=1,coat=0; const float*nT=nullptr,*kT=nullptr,*aT=nullptr;float aS=0;float cn=1.5f; const float*eT=nullptr;float lum=0;bool photon=false;
  int caster=-1; bool clearShadow=false; float filmN=0,filmMin=0,filmMax=0; const float*n3T=nullptr; const float*fT=nullptr;
  float mel=0.02f,blood=0.02f,sat=0.7f,mfp=0.001f,musScale=1,epi=0.006f; float eum=1.3f,phe=0.2f,bm=0.3f,bn=0.3f,hairAlpha=2.f,hvar=0.2f,hcoat=0;
  float glint=0,glintScale=0; int weave=0;float weaveScale=0;
  // イテレーション毎
  f8 sBase,sSpec,sSheen,sTrans,eta,sigA,cN,cK,emit,mus,muBase,muMel,muO,muD,hE,hP,nF,n3; V3 cBase; };
struct Geom{ bool curve=false; int mat=0; int obj=0; int nv=0,nt=0; std::vector<V3> P,N,C; std::vector<float> UV; std::vector<int> I; std::vector<float> CV; std::vector<int> S,SID; std::vector<float> T; bool hasN=false,hasUV=false,hasC=false; std::string name; float seed=0; };
struct SunAp{V3 c,u,v; float cone=0.00465f; float E=0; const float*spd=nullptr; int n=0; int shape=0; float glintCone=0.0f,glintL=0,hz=1;};
struct Cam{V3 p,at,up{0,1,0};float fov=35,lens=0,focus=0;int w=960,h=600;float ev=0;};
struct Sphere{V3 c;float r;};
struct TriLight{int g,t;float area;V3 a,e1,e2,n;float lumi;};
static std::map<std::string,std::string> kvs(std::istringstream&ss){std::map<std::string,std::string> m;std::string t;while(ss>>t){size_t e=t.find('=');if(e==std::string::npos)m[t]="1";else m[t.substr(0,e)]=t.substr(e+1);}return m;}
static std::vector<float> nums(const std::string&s){std::vector<float> r;std::stringstream ss(s);std::string t;while(std::getline(ss,t,','))r.push_back(strtof(t.c_str(),nullptr));return r;}
static inline V3 v3(const std::string&s){auto n=nums(s);n.resize(3);return{n[0],n[1],n[2]};}
static inline V3 lch(const std::string&s){auto n=nums(s);n.resize(3);return oklch(n[0],n[1],n[2]);}
struct Scene{ RTCDevice dev; RTCScene sc; std::string dir; std::vector<Mat> mats; std::map<std::string,int> mid; std::vector<Img> imgs; std::map<std::string,int> iid; std::vector<Geom> geo; std::vector<SunAp> aps; V3 sunDir{0.7f,-0.7f,0}; std::map<std::string,Cam> cams; std::map<int,Sphere> casters; std::vector<TriLight> lights; std::vector<float> lcdf; float lsum=0; std::vector<int> triToLight; std::map<std::pair<int,int>,int> tl; float haze=0,hazeG=0.6f; std::map<std::string,float> par;
  int img(const std::string&n){auto it=iid.find(n);if(it!=iid.end())return it->second;std::string p=dir+"/"+n;FILE*f=fopen(p.c_str(),"rb");if(!f){fprintf(stderr,"テクスチャ無し %s\n",p.c_str());exit(1);}int h[3];if(fread(h,4,3,f)!=3)exit(1);Img m;m.w=h[0];m.h=h[1];m.c=h[2];size_t n2=(size_t)h[0]*h[1]*h[2];std::vector<uint16_t> b(n2);if(fread(b.data(),2,n2,f)!=n2)exit(1);fclose(f);m.d.resize(n2);for(size_t i=0;i<n2;i++)m.d[i]=b[i]/65535.f;imgs.push_back(std::move(m));return iid[n]=(int)imgs.size()-1;}
  void material(const std::string&n,std::map<std::string,std::string>&k){ Mat m;m.name=n;auto has=[&](const char*q){return k.count(q)>0;};auto F=[&](const char*q,float&d){if(has(q))d=strtof(k[q].c_str(),nullptr);};
    std::string t=k["type"];std::map<std::string,MT> ty={{"princ",M_PRINC},{"cond",M_COND},{"diel",M_DIEL},{"shell",M_SHELL},{"filmw",M_FILMW},{"skin",M_SKIN},{"sss",M_SSS},{"hair",M_HAIR},{"emit",M_EMIT}};if(!ty.count(t)){fprintf(stderr,"材質型 %s\n",t.c_str());exit(1);}m.type=ty[t];
    if(has("lch"))m.rgb=lch(k["lch"]);if(has("spec"))m.specRGB=lch(k["spec"]);if(has("sheenlch"))m.sheenRGB=lch(k["sheenlch"]);if(has("translch"))m.transRGB=lch(k["translch"]);else m.transRGB=m.rgb;
    if(has("tex"))m.tex=img(k["tex"]);if(has("bump"))m.bump=img(k["bump"]);if(has("rtex"))m.rtex=img(k["rtex"]);F("bumph",m.bumpH);F("pore",m.pore);{float q=0;F("vcol",q);m.vcol=(int)q;}if(m.vcol&&!has("lch"))m.rgb={1,1,1};
    F("rough",m.rough);F("ry",m.ry);if(m.ry<0)m.ry=m.rough;F("f0",m.f0);F("sheen",m.sheen);F("sheenr",m.sheenR);F("trans",m.trans);F("alpha",m.alpha);F("coat",m.coat);
    if(has("n"))m.nT=table(k["n"]);if(has("k"))m.kT=table(k["k"]);if(has("abs"))m.aT=table(k["abs"]);F("absscale",m.aS);if(has("emit"))m.eT=table(k["emit"]);F("lum",m.lum);{float q=0;F("photon",q);m.photon=q>0;}{float q=-1;F("caster",q);m.caster=(int)q;}{float q=0;F("clear",q);m.clearShadow=q>0;}
    if(has("film"))m.fT=table(k["film"]);if(has("n3"))m.n3T=table(k["n3"]);F("mel",m.mel);F("blood",m.blood);F("sat",m.sat);F("mfp",m.mfp);F("musscale",m.musScale);F("epi",m.epi);F("eum",m.eum);F("phe",m.phe);F("bm",m.bm);F("bn",m.bn);F("ha",m.hairAlpha);F("hvar",m.hvar);F("glint",m.glint);F("glintscale",m.glintScale);{float q=0;F("weave",q);m.weave=(int)q;}F("weavescale",m.weaveScale);
    if(m.type==M_SHELL)m.clearShadow=true; mid[n]=(int)mats.size();mats.push_back(m);}
  Geom loadMesh(const std::string&fn){Geom g;std::string p=dir+"/"+fn;FILE*f=fopen(p.c_str(),"rb");if(!f){fprintf(stderr,"メッシュ無し %s\n",p.c_str());exit(1);}int h[4];auto rd=[&](void*d,size_t n){if(fread(d,1,n,f)!=n){fprintf(stderr,"短い %s\n",p.c_str());exit(1);}};rd(h,16);
    if(h[0]==0x3148534D){g.nv=h[1];g.nt=h[2];g.P.resize(g.nv);rd(g.P.data(),12ull*g.nv);if(h[3]&1){g.hasN=true;g.N.resize(g.nv);rd(g.N.data(),12ull*g.nv);}if(h[3]&2){g.hasUV=true;g.UV.resize(2*g.nv);rd(g.UV.data(),8ull*g.nv);}if(h[3]&4){g.hasC=true;g.C.resize(g.nv);rd(g.C.data(),12ull*g.nv);}g.I.resize(3*g.nt);rd(g.I.data(),12ull*g.nt);}
    else{g.curve=true;g.nv=h[1];g.nt=h[2];g.CV.resize(4ull*g.nv+8);rd(g.CV.data(),16ull*g.nv);g.T.resize(g.nv);rd(g.T.data(),4ull*g.nv);g.S.resize(g.nt);rd(g.S.data(),4ull*g.nt);g.SID.resize(g.nt);rd(g.SID.data(),4ull*g.nt);}fclose(f);return g;}
  void load(const std::string&file);
  void build();
  void prepare(){ // 波長組に応じた材質定数
    static std::vector<std::array<V3,4>> cf; if(cf.empty())for(auto&m:mats)cf.push_back({gJH.coef(m.rgb),gJH.coef(m.specRGB),gJH.coef(m.sheenRGB),gJH.coef(m.transRGB)});
    auto rs=[&](V3 rgb,V3 c){return W.rgb?f8{rgb.x,rgb.y,rgb.z,0,0,0,0,0}:coefSpec(c);};
    for(size_t i=0;i<mats.size();i++){Mat&m=mats[i];m.sBase=rs(m.rgb,cf[i][0]);m.sSpec=rs(m.specRGB,cf[i][1]);m.sSheen=rs(m.sheenRGB,cf[i][2]);m.sTrans=rs(m.transRGB,cf[i][3]);
      m.eta=m.nT?tabSpec(m.nT):F8(m.cn);m.sigA=m.aT?tabSpec(m.aT)*(m.aS*100.f):F8(0);m.cN=m.nT?tabSpec(m.nT):F8(1);m.cK=m.kT?tabSpec(m.kT):F8(0);if(m.eT)m.emit=emitSpec(m.eT)*m.lum;m.nF=m.fT?tabSpec(m.fT):F8(1.33f);m.n3=m.n3T?tabSpec(m.n3T):F8(1);
      if(m.type==M_SKIN){m.mus=tabSpec(MUS_SKIN)*(100.f*m.musScale);m.muBase=tabSpec(MUA_BASE)*100.f;m.muMel=tabSpec(MUA_MEL);m.muO=tabSpec(MUA_HBO2)*100.f;m.muD=tabSpec(MUA_HB)*100.f;}
      if(m.type==M_HAIR){m.hE=tabSpec(SH_EUMEL);m.hP=tabSpec(SH_PHEO);}
      for(int l=W.n;l<8;l++){m.eta[l]=1.5f;m.cN[l]=1;m.cK[l]=1;m.nF[l]=1.33f;m.n3[l]=1.0f;}}}
};
extern Scene S; extern thread_local Rng tlRng;
struct Isect{RTCRay ray; int g=-1,prim=-1; float u,v,t; V3 p,ng,ns,d; float uv[2]={0,0}; V3 col{1,1,1}; bool hit=false;};
static void alphaFilter(const RTCFilterFunctionNArguments*a){ if(!a->valid[0])return; Geom*g=(Geom*)a->geometryUserPtr;const Mat&m=S.mats[g->mat]; RTCHit*h=(RTCHit*)a->hit;RTCRay*r=(RTCRay*)a->ray; float al=m.alpha; V3 n=norm({h->Ng_x,h->Ng_y,h->Ng_z}),d=norm({r->dir_x,r->dir_y,r->dir_z}); float c=std::max(0.08f,fabsf(dot(n,d))); al=1-powf(1-al,1/c); if(tlRng.f()>al)a->valid[0]=0; }
void Scene::load(const std::string&file){ std::ifstream f(file);if(!f){fprintf(stderr,"シーン無し\n");exit(1);}dir=file.substr(0,file.find_last_of('/'));std::string line;std::map<std::string,int> oid;
  while(std::getline(f,line)){if(line.empty()||line[0]=='#')continue;std::istringstream ss(line);std::string cmd,name;ss>>cmd>>name;auto k=kvs(ss);
    if(cmd=="material")material(name,k);
    else if(cmd=="mesh"||cmd=="curves"){Geom g=loadMesh(k["file"]);g.name=name;if(!mid.count(k["mat"])){fprintf(stderr,"材質無し %s\n",k["mat"].c_str());exit(1);}g.mat=mid[k["mat"]];g.obj=(int)geo.size();g.seed=(hash32(g.obj*77+5)>>8)/16777216.f;geo.push_back(std::move(g));}
    else if(cmd=="sundir")sunDir=norm(v3(k["d"]));
    else if(cmd=="aperture"){SunAp a;a.c=v3(k["c"]);a.u=v3(k["u"]);a.v=v3(k["v"]);a.E=strtof(k["E"].c_str(),0);a.spd=table(k["spd"]);if(k.count("cone"))a.cone=strtof(k["cone"].c_str(),0);if(k.count("shape"))a.shape=atoi(k["shape"].c_str());a.n=k.count("frac")?atoi(k["frac"].c_str()):1;if(k.count("glint"))a.glintCone=strtof(k["glint"].c_str(),0);if(k.count("haze"))a.hz=strtof(k["haze"].c_str(),0);aps.push_back(a);}
    else if(cmd=="camera"){Cam c;c.p=v3(k["p"]);c.at=v3(k["at"]);if(k.count("up"))c.up=v3(k["up"]);if(k.count("fov"))c.fov=strtof(k["fov"].c_str(),0);if(k.count("lens"))c.lens=strtof(k["lens"].c_str(),0);if(k.count("focus"))c.focus=strtof(k["focus"].c_str(),0);else if(k.count("fp"))c.focus=len(v3(k["fp"])-c.p);if(k.count("w"))c.w=atoi(k["w"].c_str());if(k.count("h"))c.h=atoi(k["h"].c_str());cams[name]=c;}
    else if(cmd=="caster"){auto n=nums(k["s"]);casters[atoi(name.c_str())]={{n[0],n[1],n[2]},n[3]};}
    else if(cmd=="haze"){haze=strtof(name.c_str(),0);if(k.count("g"))hazeG=strtof(k["g"].c_str(),0);}
    else if(cmd=="param")par[name]=strtof(k["v"].c_str(),0);
    else{fprintf(stderr,"不明: %s\n",line.c_str());exit(1);}}}
void Scene::build(){ dev=rtcNewDevice("threads=4");rtcSetDeviceErrorFunction(dev,[](void*,RTCError c,const char*s){fprintf(stderr,"Embree %d %s\n",(int)c,s);},nullptr);if(!rtcGetDeviceProperty(dev,RTC_DEVICE_PROPERTY_RAY_MASK_SUPPORTED))fprintf(stderr,"警告: レイマスク非対応\n");
  sc=rtcNewScene(dev);rtcSetSceneBuildQuality(sc,RTC_BUILD_QUALITY_HIGH);
  for(size_t gi=0;gi<geo.size();gi++){Geom&g=geo[gi];Mat&m=mats[g.mat];RTCGeometry e;
    if(!g.curve){g.P.resize(g.nv+1);e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,g.P.data(),0,12,g.nv);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,g.I.data(),0,12,g.nt);}
    else{e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_FLAT_CATMULL_ROM_CURVE);rtcSetGeometryTessellationRate(e,4);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,g.CV.data(),0,16,g.nv);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT,g.S.data(),0,4,g.nt);}
    unsigned mk=m.clearShadow?MASK_CLEAR:MASK_SOLID;if(m.type==M_SKIN)mk|=MASK_SKIN;if(m.type==M_SSS)mk|=MASK_WAX;if(g.curve)mk=MASK_HAIR;rtcSetGeometryMask(e,mk);
    rtcSetGeometryUserData(e,&g);if(m.alpha<1){rtcSetGeometryIntersectFilterFunction(e,alphaFilter);rtcSetGeometryOccludedFilterFunction(e,alphaFilter);}
    rtcCommitGeometry(e);rtcAttachGeometryByID(sc,e,(unsigned)gi);rtcReleaseGeometry(e);
    if(m.type==M_EMIT){float Lm=m.lum;for(int t=0;t<g.nt;t++){TriLight l;l.g=(int)gi;l.t=t;l.a=g.P[g.I[t*3]];l.e1=g.P[g.I[t*3+1]]-l.a;l.e2=g.P[g.I[t*3+2]]-l.a;V3 n=cross(l.e1,l.e2);l.area=0.5f*len(n);l.n=norm(n);float c=g.hasC?(g.C[g.I[t*3]].x+g.C[g.I[t*3+1]].x+g.C[g.I[t*3+2]].x)/3:1;l.lumi=l.area*Lm*c;if(l.lumi<=0)continue;tl[{(int)gi,t}]=(int)lights.size();lights.push_back(l);}}}
  rtcCommitScene(sc);lcdf.assign(1,0);for(auto&l:lights){lsum+=l.lumi;lcdf.push_back(lsum);}
  size_t nt=0,nc=0;for(auto&g:geo){(g.curve?nc:nt)+=g.nt;}fprintf(stderr,"三角形 %zu 曲線区間 %zu 光源三角形 %zu\n",nt,nc,lights.size());}
static inline V3 offs(V3 p,V3 n){float e=4e-7f*std::max({1.f,fabsf(p.x),fabsf(p.y),fabsf(p.z)})*6;return p+n*e;}
static inline void curvePos(const Geom&g,int prim,float u,V3&p,V3&t,float&r){const float*c=&g.CV[4*(size_t)g.S[prim]];float u2=u*u,u3=u2*u;float b0=0.5f*(-u3+2*u2-u),b1=0.5f*(3*u3-5*u2+2),b2=0.5f*(-3*u3+4*u2+u),b3=0.5f*(u3-u2),d0=0.5f*(-3*u2+4*u-1),d1=0.5f*(9*u2-10*u),d2=0.5f*(-9*u2+8*u+1),d3=0.5f*(3*u2-2*u);
  auto P=[&](int i){return V3{c[i*4],c[i*4+1],c[i*4+2]};};p=P(0)*b0+P(1)*b1+P(2)*b2+P(3)*b3;t=P(0)*d0+P(1)*d1+P(2)*d2+P(3)*d3;r=c[3]*b0+c[7]*b1+c[11]*b2+c[15]*b3;}
static inline bool trace(V3 o,V3 d,float tmin,float tmax,unsigned mask,Isect&is){ RTCRayHit rh;rh.ray.org_x=o.x;rh.ray.org_y=o.y;rh.ray.org_z=o.z;rh.ray.dir_x=d.x;rh.ray.dir_y=d.y;rh.ray.dir_z=d.z;rh.ray.tnear=tmin;rh.ray.tfar=tmax;rh.ray.time=0;rh.ray.mask=mask;rh.ray.flags=0;rh.hit.geomID=RTC_INVALID_GEOMETRY_ID;rh.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;
  RTCIntersectArguments a;rtcInitIntersectArguments(&a);a.flags=RTC_RAY_QUERY_FLAG_INCOHERENT;rtcIntersect1(S.sc,&rh,&a);is.hit=rh.hit.geomID!=RTC_INVALID_GEOMETRY_ID;is.d=d;if(!is.hit)return false;
  is.g=rh.hit.geomID;is.prim=rh.hit.primID;is.u=rh.hit.u;is.v=rh.hit.v;is.t=rh.ray.tfar;is.p=o+d*is.t;const Geom&g=S.geo[is.g];is.ng=norm({rh.hit.Ng_x,rh.hit.Ng_y,rh.hit.Ng_z});
  if(!g.curve){int a0=g.I[is.prim*3],a1=g.I[is.prim*3+1],a2=g.I[is.prim*3+2];float w=1-is.u-is.v;is.p=g.P[a0]*w+g.P[a1]*is.u+g.P[a2]*is.v; if(g.hasN)is.ns=norm(g.N[a0]*w+g.N[a1]*is.u+g.N[a2]*is.v);else is.ns=is.ng;if(g.hasUV)for(int i=0;i<2;i++)is.uv[i]=g.UV[a0*2+i]*w+g.UV[a1*2+i]*is.u+g.UV[a2*2+i]*is.v;if(g.hasC)is.col=g.C[a0]*w+g.C[a1]*is.u+g.C[a2]*is.v;else is.col={1,1,1};}
  return true;}
static inline bool occluded(V3 a,V3 b,unsigned mask=MASK_SOLID|MASK_HAIR){V3 d=b-a;float l=len(d);d=d*(1/l);RTCRay r;r.org_x=a.x;r.org_y=a.y;r.org_z=a.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=0;r.tfar=l*(1-1e-4f)-1e-6f;r.time=0;r.mask=mask;r.flags=0;RTCOccludedArguments q;rtcInitOccludedArguments(&q);q.flags=RTC_RAY_QUERY_FLAG_INCOHERENT;rtcOccluded1(S.sc,&r,&q);return r.tfar<0;}
