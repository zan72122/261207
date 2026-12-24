// 元の main.cpp の場面構築をそのまま使い、renderScene を差し替えて場面を生のバイナリに書き出す。
#include "world.h"
#include <map>
#include <cstdio>
#include <embree4/rtcore.h>
// 頂点ごとの日向(太陽の見え)と空の見えを元の形に対して焼く
static RTCScene OCC;
static bool see(vec3 o,vec3 d,float far){RTCRay r;r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=0;r.tfar=far;r.mask=~0u;r.flags=0;r.time=0;rtcOccluded1(OCC,&r);return r.tfar>=0;}
static vec2 light(vec3 p,vec3 n,vec3 sun,uint32_t seed,bool twoSided){Rng g(seed);if(twoSided&&dot(n,sun)<0)n=-n;vec3 o=p+n*.0025f;Frame s(sun),f(n);float a=0,b=0;
  for(int i=0;i<8;i++){vec2 d=uniDisk({g.f(),g.f()});a+=see(o,normalize(sun+(s.t*d.x+s.b*d.y)*.02f),60);}
  for(int i=0;i<24;i++){vec3 d=f.toWorld(cosHemi({g.f(),g.f()}));b+=see(o,d,3.f)*(d.y>-.15f?1.f:.35f);}
  return {a/8,b/24};}
static bool clearMat(const std::string&n){return n=="pane"||n=="blown glass"||n=="water"||n=="cornea"||n=="tulle"||n=="lace";}
static void buildOcc(Scene&S,RTCDevice dv){
  auto geom=[&](RTCScene sc,const Geo&g){if(g.type!=0||g.mesh.F.empty()||clearMat(S.mats[g.mat].name))return;RTCGeometry t=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);
    float*v=(float*)rtcSetNewGeometryBuffer(t,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,g.mesh.P.size());memcpy(v,g.mesh.P.data(),g.mesh.P.size()*12);
    unsigned*i=(unsigned*)rtcSetNewGeometryBuffer(t,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,g.mesh.F.size());memcpy(i,g.mesh.F.data(),g.mesh.F.size()*12);
    rtcCommitGeometry(t);rtcAttachGeometry(sc,t);rtcReleaseGeometry(t);};
  OCC=rtcNewScene(dv);for(auto&g:S.geos)geom(OCC,*g);
  std::vector<RTCScene> obj;for(auto&o:S.objs){RTCScene sc=rtcNewScene(dv);for(auto&g:o.g)geom(sc,*g);rtcCommitScene(sc);obj.push_back(sc);}
  for(auto&I:S.insts){if(length2(I.vel)>0)continue;RTCGeometry t=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(t,obj[I.obj]);rtcSetGeometryTransform(t,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&I.x);rtcCommitGeometry(t);rtcAttachGeometry(OCC,t);rtcReleaseGeometry(t);}
  rtcCommitScene(OCC);}
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void f32(float v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
struct Col{vec3 base;float rough,metal,alpha,sss;vec3 trans;};
static Col ev(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);Col c{s.base,s.rough,s.metal,s.alpha,s.sss?1.f:0.f,s.trans};
  if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)c.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}
  return c;}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=n;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0012f;h.t=2;return h;}
void renderScene(Scene&S,const Camera&,const RenderOpts&o){
  RTCDevice dv=rtcNewDevice(nullptr);buildOcc(S,dv);vec3 sun=S.sun.dir;
  F=fopen((o.out+".scene").c_str(),"wb");fwrite(&sun,12,1,F);
  u32(S.mats.size());for(auto&m:S.mats){str(m.name);u32((int)m.kind);vec3 sig(0);float ior=1.5f;if(m.medium>=0){sig=S.media[m.medium].sigA;ior=S.media[m.medium].ior;}fwrite(&sig,12,1,F);f32(ior);}
  // geos: top-level first, then object geos
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:S.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<S.objs.size();i++)for(auto&g:S.objs[i].g){gs.push_back(g);owner.push_back(i);}
  std::vector<int> first(S.objs.size(),-1);for(size_t i=0;i<S.insts.size();i++)if(first[S.insts[i].obj]<0)first[S.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&S.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=S.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<Col> C(M.P.size(),Col{vec3(.5f),.5f,0,1,0,vec3(0)});std::vector<char> done(M.P.size(),0);
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      auto one=[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;C[v]=ev(m,h);};
      if(m.name=="conjunctiva"||m.name=="skin"){for(size_t v=0;v<M.P.size();v++)one(v);} else pfor(M.P.size(),one,256);
      std::vector<vec2> L;if(own<0){L.resize(M.P.size());const std::string&n=m.name;bool two=n!="skin";pfor(M.P.size(),[&](size_t v){L[v]=light(M.P[v],M.N[v],sun,hash32(v),two);},256);}
      vec(M.P);vec(M.N);std::vector<vec2> uv=M.UV;uv.resize(M.P.size());vec(uv);vec(M.F);vec(C);vec(L);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);vec(c.A);{std::vector<vec2> L(c.I.size());pfor(c.I.size(),[&](size_t i){if(i%4){return;}vec3 p=c.P[c.I[i]+1].xyz();vec3 out=normalize(p-vec3(.33f,1.55f,.08f));L[i]=light(p,out,sun,hash32(i),true);},512);for(size_t i=0;i<L.size();i++)if(i%4)L[i]=L[i-i%4];vec(L);}std::vector<vec3> col(c.I.size(),vec3(.3f));
      pfor(c.I.size(),[&](size_t i){vec3 p=c.P[c.I[i]+1].xyz();if(I)p=I->x.pt(p);Hit h=mk(p,c.P[c.I[i]+1].xyz(),vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=normalize(c.P[c.I[i]+2].xyz()-c.P[c.I[i]+1].xyz());h.prim=i;col[i]=ev(m,h).base;},512);vec(col);}
    else {vec(g.sph.P);}
  }
  u32(S.insts.size());
  // per instance: object, 3x4, attribute, colour ratio against the first instance (leaf age, petal shade ...)
  std::vector<vec3> ratio(S.insts.size(),vec3(1));
  auto sample=[&](const Instance&I){Geo&g=*S.objs[I.obj].g[0];vec3 r(.5f);if(g.type!=0||g.mesh.F.empty())return r;size_t v=g.mesh.F[g.mesh.F.size()/2][0];const Material&m=S.mats[g.mat];if(m.kind!=MK::SURFACE)return vec3(.5f);
    vec3 po=g.mesh.P[v];Hit h=mk(I.x.pt(po),po,normalize(I.x.nrm(g.mesh.N[v])),vec2(.3f,.5f),vec4(),I.a);return ev(m,h).base;};
  for(size_t i=0;i<S.insts.size();i++){int ob=S.insts[i].obj;vec3 a=sample(S.insts[first[ob]]),b=sample(S.insts[i]);for(int k=0;k<3;k++)ratio[i][k]=clampf(b[k]/std::max(.01f,a[k]),.5f,1.8f);}
  std::vector<vec2> il(S.insts.size());pfor(S.insts.size(),[&](size_t i){auto&I=S.insts[i];vec3 c=I.x.t;float r=length(I.x.c1);vec3 up=vec3(0,1,0);vec2 a=light(c+up*(r*.6f),up,sun,hash32(i),false);il[i]=a;},64);
  for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];fwrite(&il[i],8,1,F);u32(I.obj);fwrite(&I.x,48,1,F);fwrite(&I.a,16,1,F);fwrite(&ratio[i],12,1,F);u32(length2(I.vel)>0?1:0);}
  // floor light map
  {const int W=256,H=1536;std::vector<uint8_t> img(W*H*3);pfor(H,[&](size_t y){for(int x=0;x<W;x++){vec3 p(mix(-PATH_W-.10f,PATH_W+.10f,(x+.5f)/W),.001f,mix(NAVE_ZF,NAVE_ZB,(y+.5f)/H));vec2 l=light(p,vec3(0,1,0),sun,hash32(y*W+x),false);img[(y*W+x)*3]=uint8_t(l.x*255);img[(y*W+x)*3+1]=uint8_t(l.y*255);}},8);
    FILE*t=fopen((o.out+".floorlight.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);fwrite(img.data(),1,img.size(),t);fclose(t);}
  fclose(F);
  // floor tile texture (the only pattern finer than the mesh)
  for(auto&m:S.mats)if(m.name=="encaustic tile"){const int W=1024,H=4096;std::vector<uint8_t> img(W*H*3);
    pfor(H,[&](size_t y){for(int x=0;x<W;x++){vec3 p(mix(-PATH_W-.10f,PATH_W+.10f,(x+.5f)/W),0,mix(NAVE_ZF,NAVE_ZB,(y+.5f)/H));Hit h=mk(p,p,vec3(0,1,0),vec2(),vec4(),vec4());h.pix=.0036f;Col c=ev(m,h);for(int k=0;k<3;k++)img[(y*W+x)*3+k]=uint8_t(lin2srgb(c.base[k])*255+.5f);}},8);
    FILE*t=fopen((o.out+".floor.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);fwrite(img.data(),1,img.size(),t);fclose(t);}
}
void postProcess(const std::string&,float,float,const std::string&){}
