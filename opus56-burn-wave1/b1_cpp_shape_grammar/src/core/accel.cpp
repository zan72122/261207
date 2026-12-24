// accel.cpp — Embree device, per-object BVHs, instance arrays, ray caster for scattering, light grid
#include "scene.h"
#include <numeric>
#include <unordered_map>
RTCDevice embreeDevice(){static RTCDevice d=rtcNewDevice(nullptr);return d;}
unsigned matMask(const Scene&S,int mat){auto&m=S.mats[mat];return (m.kind==MK::DIELECTRIC||m.thin)?M_TRANS:M_OPAQUE;}
RTCGeometry embreeGeo(Geo*g,unsigned mask){RTCDevice dev=embreeDevice();RTCGeometry e;
  if(g->type==0){auto&m=g->mesh;if(m.N.size()!=m.P.size())m.normals();auto tight=[](auto&v,size_t x){if(v.capacity()>v.size()+v.size()/16+64){std::decay_t<decltype(v)> t;t.reserve(v.size()+x);t.insert(t.end(),v.begin(),v.end());v.swap(t);}};tight(m.P,2);tight(m.N,0);tight(m.UV,0);tight(m.A,0);tight(m.F,0);m.P.reserve(m.P.size()+2);e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,m.P.data(),0,12,m.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,m.F.data(),0,12,m.F.size());}
  else if(g->type==1){auto&c=g->cur;e=rtcNewGeometry(dev,g->ribbon?RTC_GEOMETRY_TYPE_FLAT_BSPLINE_CURVE:RTC_GEOMETRY_TYPE_ROUND_BSPLINE_CURVE);if(g->ribbon)rtcSetGeometryTessellationRate(e,3);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT,c.I.data(),0,4,c.I.size());}
  else {auto&c=g->sph;e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_SPHERE_POINT);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());}
  rtcSetGeometryMask(e,mask);rtcCommitGeometry(e);return e;}
size_t compactOver=150000; // shapes with more triangles than this get the smaller kind of tree
RTCScene objectScene(Scene&S,int i){auto&o=S.objs[i];if(o.rs)return o.rs;o.rs=rtcNewScene(embreeDevice());size_t tris=0;for(auto&g:o.g)tris+=g->mesh.F.size();if(tris>compactOver)rtcSetSceneFlags(o.rs,RTC_SCENE_FLAG_COMPACT);
  unsigned k=0;for(auto&g:o.g){bool empty=g->type==0?g->mesh.F.empty():(g->type==1?g->cur.I.empty():g->sph.P.empty());if(empty){k++;continue;}auto e=embreeGeo(g.get(),matMask(S,g->mat));rtcAttachGeometryByID(o.rs,e,k++);rtcReleaseGeometry(e);}rtcCommitScene(o.rs);return o.rs;}
void sortInstances(Scene&S){std::stable_sort(S.insts.begin(),S.insts.end(),[](const Instance&a,const Instance&b){return a.obj<b.obj;});}
void attachInstances(Scene&S,RTCScene top,std::vector<InstRange>&rng,bool castOnly){
  for(size_t i=0;i<S.insts.size();){size_t j=i;while(j<S.insts.size()&&S.insts[j].obj==S.insts[i].obj)j++;int ob=S.insts[i].obj;if(castOnly&&!S.objs[ob].cast){i=j;continue;}
    auto e=rtcNewGeometry(embreeDevice(),RTC_GEOMETRY_TYPE_INSTANCE_ARRAY);rtcSetGeometryInstancedScene(e,objectScene(S,ob));rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_TRANSFORM,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&S.insts[i].x,0,sizeof(Instance),j-i);rtcSetGeometryMask(e,0xffffffff);rtcCommitGeometry(e);unsigned id=rtcAttachGeometry(top,e);if(rng.size()<=id)rng.resize(id+1);rng[id]={(int)i,(int)(j-i)};rtcReleaseGeometry(e);i=j;}}
RayCaster::RayCaster(Scene&s):S(s){sortInstances(S);top=rtcNewScene(embreeDevice());attachInstances(S,top,rng,true);
  for(auto&g:S.geos){bool empty=g->type==0?g->mesh.F.empty():true;if(empty||g->mat<0)continue;auto e=embreeGeo(g.get(),matMask(S,g->mat));rtcAttachGeometry(top,e);rtcReleaseGeometry(e);}rtcCommitScene(top);int er=rtcGetDeviceError(embreeDevice());if(er)printf("raycaster: embree error %d\n",er);}
RayCaster::~RayCaster(){if(top)rtcReleaseScene(top);}
RayCaster::R RayCaster::cast(vec3 o,vec3 d,float tmax)const{RTCRayHit q;q.ray.org_x=o.x;q.ray.org_y=o.y;q.ray.org_z=o.z;q.ray.dir_x=d.x;q.ray.dir_y=d.y;q.ray.dir_z=d.z;q.ray.tnear=0;q.ray.tfar=tmax;q.ray.time=0;q.ray.mask=M_OPAQUE;q.ray.flags=0;q.hit.geomID=RTC_INVALID_GEOMETRY_ID;q.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;q.hit.instPrimID[0]=RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(top,&q);R r;if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return r;r.ok=true;r.t=q.ray.tfar;r.p=o+d*r.t;vec3 n(q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z);if(q.hit.instID[0]!=RTC_INVALID_GEOMETRY_ID){auto&I=S.insts[rng[q.hit.instID[0]].first+q.hit.instPrimID[0]];n=I.x.nrm(n);r.obj=I.obj;r.geo=q.hit.geomID;}r.n=normalize(n);if(dot(r.n,d)>0){r.n=-r.n;r.back=true;}return r;}
void LightGrid::build(const std::vector<PointLight>&L,const std::vector<float>&w){hs=0;if(L.empty())return;const int CAP=20;std::unordered_map<uint64_t,std::vector<std::pair<float,uint32_t>>> m;m.reserve(L.size()*40);
  auto key=[](int x,int y,int z){return ((uint64_t)(uint32_t)(x+(1<<20))<<42)^((uint64_t)(uint32_t)(y+(1<<20))<<21)^(uint64_t)(uint32_t)(z+(1<<20));};
  for(size_t i=0;i<L.size();i++){float R=clampf(std::sqrt(w[i]/.004f),4.f,26.f);vec3 p=L[i].p;int x0=std::floor((p.x-R)/cell),x1=std::floor((p.x+R)/cell),y0=std::floor((p.y-R)/cell),y1=std::floor((p.y+R)/cell),z0=std::floor((p.z-R)/cell),z1=std::floor((p.z+R)/cell);
    for(int z=z0;z<=z1;z++)for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){vec3 lo(x*cell,y*cell,z*cell),hi=lo+vec3(cell);vec3 q=vmax(lo,vmin(hi,p));float d2=length2(q-p);if(d2>R*R)continue;float s=w[i]/(d2+1.f);auto&v=m[key(x,y,z)];if((int)v.size()<CAP)v.push_back({s,(uint32_t)i});else{auto it=std::min_element(v.begin(),v.end());if(it->first<s)*it={s,(uint32_t)i};}}}
  hs=std::max<uint32_t>(1024,m.size()*2+1);std::vector<uint32_t> cnt(hs+1,0);auto dec=[&](uint64_t k,int&x,int&y,int&z){x=(int)((k>>42)&0x1fffff)-(1<<20);y=(int)((k>>21)&0x1fffff)-(1<<20);z=(int)(k&0x1fffff)-(1<<20);};
  for(auto&e:m){int x,y,z;dec(e.first,x,y,z);cnt[h(x,y,z)+1]+=e.second.size();}for(uint32_t i=0;i<hs;i++)cnt[i+1]+=cnt[i];start=cnt;idx.resize(cnt[hs]);for(auto&e:m){int x,y,z;dec(e.first,x,y,z);auto&c=cnt[h(x,y,z)];for(auto&q:e.second)idx[c++]=q.second;}
  printf("light grid: %zu lamps, %zu cells\n",L.size(),m.size());}
