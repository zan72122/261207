// 元の main.cpp の場面構築をそのまま使い、renderScene を差し替えて場面を生のバイナリに書き出す。
// 色は元の材質関数を頂点ごとに評価し、太陽の当たり(sun)と周囲の開き具合(ao)は embree で頂点に焼く。
#include "world.h"
#include "human.h"
#include <cstdio>
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void f32(float v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
static const Scene*gS;static vec4 ev(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);vec3 c=s.base;float a=s.alpha;
  if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)c[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}
  if(m.kind==MK::DIELECTRIC){c=vec3(1);a=1;if(m.name.find("gem")!=std::string::npos&&m.medium>=0)c=vexp(gS->media[m.medium].sigA*-.012f);}
  return vec4(c,a);}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=n;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0012f;h.t=2;return h;}
// ---- visibility bake ----
static RTCDevice dev; static RTCScene top;
static RTCGeometry tri(const Mesh&m){RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.P.size());memcpy(v,m.P.data(),m.P.size()*12);auto*f=(uint32_t*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.F.size());memcpy(f,m.F.data(),m.F.size()*12);rtcCommitGeometry(g);return g;}
static bool blocker(const Material&m){return m.kind!=MK::DIELECTRIC&&!m.thin;}
static void buildOccluders(Scene&S){dev=rtcNewDevice(nullptr);top=rtcNewScene(dev);
  for(auto&g:S.geos)if(g->type==0&&g->mesh.F.size()&&blocker(S.mats[g->mat])){auto e=tri(g->mesh);rtcAttachGeometry(top,e);rtcReleaseGeometry(e);}
  std::vector<RTCScene> os(S.objs.size(),nullptr);for(size_t i=0;i<S.objs.size();i++){os[i]=rtcNewScene(dev);for(auto&g:S.objs[i].g)if(g->type==0&&g->mesh.F.size()&&blocker(S.mats[g->mat])){auto e=tri(g->mesh);rtcAttachGeometry(os[i],e);rtcReleaseGeometry(e);}rtcCommitScene(os[i]);}
  for(auto&I:S.insts){auto e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(e,os[I.obj]);rtcSetGeometryTransform(e,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&I.x);rtcCommitGeometry(e);rtcAttachGeometry(top,e);rtcReleaseGeometry(e);}
  rtcCommitScene(top);}
static bool occ(vec3 o,vec3 d,float far){RTCRay r{};r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.0004f;r.tfar=far;r.mask=~0u;rtcOccluded1(top,&r);return r.tfar<0;}
static vec2 light(vec3 p,vec3 n,uint32_t seed){Rng r(seed*2654435761u+1);vec3 sun=SUN_DIR;Frame fs(sun),fn(n);int vis=0;vec3 o=p+n*.0006f,ob=p-n*.0006f;
  for(int i=0;i<6;i++){vec2 d=uniDisk({r.f(),r.f()})*.035f;vec3 w=normalize(sun+fs.t*d.x+fs.b*d.y);if(!occ(dot(w,n)>0?o:ob,w,60))vis++;}
  int open=0;for(int i=0;i<20;i++){vec3 w=fn.toWorld(cosHemi({(i+r.f())/20.f,r.f()}));if(!occ(o,w,.22f))open++;}
  return vec2(vis/6.f,open/20.f);}
void renderScene(Scene&S,const Camera&,const RenderOpts&o){
  buildOccluders(S);gS=&S;
  F=fopen((o.out+".scene").c_str(),"wb");
  u32(S.mats.size());for(auto&m:S.mats){str(m.name);u32((int)m.kind);u32(m.thin);}
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:S.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<S.objs.size();i++)for(auto&g:S.objs[i].g){gs.push_back(g);owner.push_back(i);}
  std::vector<int> first(S.objs.size(),-1);for(size_t i=0;i<S.insts.size();i++)if(first[S.insts[i].obj]<0)first[S.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&S.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=S.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<vec4> C(M.P.size(),vec4(.5f,.5f,.5f,1));std::vector<vec2> L(M.P.size(),vec2(1,1));
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      // water-like surfaces are rebuilt / shaded in the viewer: no bake
      bool bake=m.kind!=MK::DIELECTRIC;
      pfor(M.P.size(),[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;C[v]=ev(m,h);
        if(bake)L[v]=light(p,n,v);},256);
      vec(M.P);vec(M.N);vec(M.F);vec(C);vec(L);printf("geo %zu %s V %zu F %zu\n",gi,m.name.c_str(),M.P.size(),M.F.size());fflush(stdout);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);std::vector<vec4> col(c.I.size(),vec4(.3f,.3f,.3f,1));std::vector<vec2> L(c.I.size(),vec2(1,1));
      pfor(c.I.size(),[&](size_t i){vec3 po=c.P[c.I[i]+1].xyz(),p=po;if(I)p=I->x.pt(p);vec3 T=normalize(c.P[c.I[i]+2].xyz()-po);Hit h=mk(p,po,vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=T;h.prim=i;col[i]=ev(m,h);
        // hair: the sampled strands (every 4th segment) get baked visibility
        if(i%4==0&&m.name!="grass"){vec3 n=normalize(SUN_DIR-T*dot(T,SUN_DIR));L[i]=light(p,n,i);}},512);vec(col);vec(L);printf("geo %zu %s C %zu\n",gi,m.name.c_str(),c.I.size());fflush(stdout);}
    else {vec(g.sph.P);}
  }
  // instances: object, 3x4 transform, colour ratio against the first instance of the same object, baked light
  auto sample=[&](const Instance&I){Geo&g=*S.objs[I.obj].g[0];vec3 r(.5f);if(g.type!=0||g.mesh.F.empty())return r;size_t v=g.mesh.F[g.mesh.F.size()/2][0];const Material&m=S.mats[g.mat];if(m.kind!=MK::SURFACE)return vec3(.5f);
    vec3 po=g.mesh.P[v];Hit h=mk(I.x.pt(po),po,normalize(I.x.nrm(g.mesh.N[v])),vec2(.3f,.5f),vec4(),I.a);return ev(m,h).xyz();};
  std::vector<vec3> base(S.objs.size());for(size_t i=0;i<S.objs.size();i++)if(first[i]>=0)base[i]=sample(S.insts[first[i]]);
  std::vector<std::array<float,17>> rec(S.insts.size());
  pfor(S.insts.size(),[&](size_t i){auto&I=S.insts[i];auto&r=rec[i];r[0]=I.obj;memcpy(&r[1],&I.x,48);vec3 b=sample(I);for(int k=0;k<3;k++)r[13+k]=clampf(b[k]/std::max(.01f,base[I.obj][k]),.4f,2.f);
    vec3 up=normalize(I.x.c1);vec2 L=light(I.x.t+up*.004f,up,i);r[16]=std::floor(L.x*10)+std::min(.999f,L.y);},64);
  vec(rec);fclose(F);
  F=fopen((o.out+".vol").c_str(),"wb");u32(S.vols.size());
  for(auto&v:S.vols){str(v->name);u32(v->nx);u32(v->ny);u32(v->nz);fwrite(&v->lo,12,1,F);f32(v->h);u32(v->sx);u32(v->sy);u32(v->sz);f32(v->sh);f32(v->smax);vec(v->d);vec(v->hue);vec(v->amt);vec(v->tau);std::vector<vec3> l(v->lutR.begin(),v->lutR.end());vec(l);}
  fclose(F);
  FILE*t=fopen((o.out+".info").c_str(),"w");Princess&P=princess();vec3 e=(P.eyeC[0]+P.eyeC[1])*.5f,c=handCup().c;
  fprintf(t,"{\"sun\":[%f,%f,%f],\"eye\":[%f,%f,%f],\"cup\":[%f,%f,%f]}\n",SUN_DIR.x,SUN_DIR.y,SUN_DIR.z,e.x,e.y,e.z,c.x,c.y,c.z);fclose(t);
}
void postProcess(const std::string&,float,float,const std::string&){}
