// w2_flat.h — all parts as one Embree scene
#pragma once
#include "w2_ov.h"
#include <embree4/rtcore.h>
struct Flat{std::vector<uint32_t> tp,tl;std::vector<size_t> t0,v0;std::vector<vec3> P;std::vector<uint32_t> I;RTCScene sc=nullptr;
  void build(const std::vector<const OPart*>&o){size_t nv=0,nt=0;for(auto*p:o){t0.push_back(nt);v0.push_back(nv);nv+=p->V.size();nt+=p->I.size()/3;}P.resize(nv+4);I.resize(nt*3);tp.resize(nt);tl.resize(nt);for(size_t k=0;k<o.size();k++){auto&p=*o[k];size_t v=v0[k],t=t0[k];for(size_t i=0;i<p.V.size();i++)P[v+i]=p.V[i].p;for(size_t i=0;i<p.I.size();i++)I[t*3+i]=p.I[i]+v;for(size_t i=0;i<p.I.size()/3;i++){tp[t+i]=k;tl[t+i]=i;}}
    RTCDevice dev=rtcNewDevice(nullptr);sc=rtcNewScene(dev);rtcSetSceneFlags(sc,RTC_SCENE_FLAG_ROBUST);RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,12,nv);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,I.data(),0,12,nt);rtcCommitGeometry(g);rtcAttachGeometryByID(sc,g,0);rtcReleaseGeometry(g);rtcCommitScene(sc);}
  bool hit(vec3 o,vec3 d,float tn,float tf,uint32_t&tri,float&t,float&u,float&v,vec3&ng)const{RTCRayHit q;q.ray={o.x,o.y,o.z,tn,d.x,d.y,d.z,0,tf,~0u,0,0};q.hit.geomID=q.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc,&q);if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;tri=q.hit.primID;t=q.ray.tfar;u=q.hit.u;v=q.hit.v;ng=vec3(q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z);return true;}
  bool occ(vec3 o,vec3 d,float tn,float tf)const{RTCRay r={o.x,o.y,o.z,tn,d.x,d.y,d.z,0,tf,~0u,0,0};rtcOccluded1(sc,&r);return r.tfar<0;} };
