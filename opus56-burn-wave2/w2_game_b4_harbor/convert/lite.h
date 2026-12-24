// lite.h — the exported scene (scene.bin), an Embree view of it, and small helpers for the cull / bake / preview tools
#pragma once
#include "core.h"
#include <embree4/rtcore.h>
#include <atomic>
#include <chrono>
#include <string>
#include <fstream>
#include <sstream>
#include <map>
#include <unordered_map>
enum Cls:uint8_t{PLAIN=0,SNOW,TROD,ICE,METAL,BRICK,STONE,COBBLE,PLANKS,CLAP,WOOD,TILE,GLASS,WINLIT,GLOW,ROCK,TERRAIN,FOL,CANVAS,WATER,CLOTH,SKIP,GROUND};
struct OV{vec3 p,n;vec3 col;vec2 uv;float snow;vec3 em;float rough,metal;};
struct OPart{int src,idx,geo,mat,cls,door;std::vector<OV> V;std::vector<uint32_t> I;};
inline double nowS(){static auto t0=std::chrono::steady_clock::now();return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();}
inline std::vector<OPart> loadScene(const std::string&fn){std::vector<OPart> o;FILE*f=fopen(fn.c_str(),"rb");if(!f){printf("no %s\n",fn.c_str());exit(1);}uint32_t n;if(fread(&n,4,1,f)!=1)exit(1);o.resize(n);for(auto&p:o){int32_t h[8];if(fread(h,4,8,f)!=8)exit(1);p.src=h[0];p.idx=h[1];p.geo=h[2];p.mat=h[3];p.cls=h[4];p.door=h[5];p.V.resize(h[6]);p.I.resize(h[7]*3);if(fread(p.V.data(),sizeof(OV),p.V.size(),f)!=p.V.size()||fread(p.I.data(),4,p.I.size(),f)!=p.I.size())exit(1);}fclose(f);return o;}
inline void saveScene(const std::string&fn,const std::vector<OPart>&o){FILE*f=fopen(fn.c_str(),"wb");uint32_t n=0;for(auto&p:o)n+=!p.I.empty();fwrite(&n,4,1,f);for(auto&p:o){if(p.I.empty())continue;int32_t h[8]={p.src,p.idx,p.geo,p.mat,p.cls,p.door,(int)p.V.size(),(int)p.I.size()/3};fwrite(h,4,8,f);fwrite(p.V.data(),sizeof(OV),p.V.size(),f);fwrite(p.I.data(),4,p.I.size(),f);}fclose(f);}
struct MatRow{std::string name;int cls;bool nee=false;};
inline std::vector<MatRow> loadMats(const std::string&fn){std::vector<MatRow> r;std::ifstream f(fn);std::string l;while(std::getline(f,l)){std::stringstream s(l);std::string a,b,c;std::getline(s,a,'\t');std::getline(s,b,'\t');std::getline(s,c,'\t');MatRow m;m.name=b;m.cls=atoi(c.c_str());auto k=b.rfind('_');if((m.cls==GLOW||m.cls==WINLIT)&&k!=std::string::npos)m.nee=atof(b.c_str()+k+1)>.5f;r.push_back(m);}return r;}
struct Flat{std::vector<uint32_t> tp,tl;std::vector<size_t> t0;/*first tri of a part*/std::vector<vec3> P;std::vector<uint32_t> I;RTCDevice dev=nullptr;RTCScene sc=nullptr;
  void build(const std::vector<OPart>&o){size_t nv=0,nt=0;for(auto&p:o){t0.push_back(nt);nv+=p.V.size();nt+=p.I.size()/3;}P.resize(nv+4);I.resize(nt*3);tp.resize(nt);tl.resize(nt);size_t v=0,t=0;for(size_t k=0;k<o.size();k++){auto&p=o[k];for(size_t i=0;i<p.V.size();i++)P[v+i]=p.V[i].p;for(size_t i=0;i<p.I.size();i++)I[t*3+i]=p.I[i]+v;for(size_t i=0;i<p.I.size()/3;i++){tp[t+i]=k;tl[t+i]=i;}v+=p.V.size();t+=p.I.size()/3;}
    dev=rtcNewDevice(nullptr);sc=rtcNewScene(dev);rtcSetSceneFlags(sc,RTC_SCENE_FLAG_ROBUST);rtcSetSceneBuildQuality(sc,RTC_BUILD_QUALITY_MEDIUM);RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,sizeof(vec3),nv);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,I.data(),0,12,nt);rtcCommitGeometry(g);rtcAttachGeometryByID(sc,g,0);rtcReleaseGeometry(g);rtcCommitScene(sc);}
  bool hit(vec3 o,vec3 d,float tn,float tf,uint32_t&tri,float&t,float&u,float&v,vec3&ng)const{RTCRayHit q;q.ray={o.x,o.y,o.z,tn,d.x,d.y,d.z,0,tf,~0u,0,0};q.hit.geomID=RTC_INVALID_GEOMETRY_ID;q.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc,&q);if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;tri=q.hit.primID;t=q.ray.tfar;u=q.hit.u;v=q.hit.v;ng=vec3(q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z);return true;}
  bool occ(vec3 o,vec3 d,float tn,float tf)const{RTCRay r={o.x,o.y,o.z,tn,d.x,d.y,d.z,0,tf,~0u,0,0};rtcOccluded1(sc,&r);return r.tfar<0;} };
inline void writePPM(const std::string&fn,int w,int h,const std::vector<vec3>&c,float ex){std::vector<uint8_t> b(w*h*3);for(int i=0;i<w*h;i++)for(int k=0;k<3;k++){float x=c[i][k]*ex;x=x/(1+x*.35f);b[i*3+k]=(uint8_t)(255*lin2srgb(x)+.5f);}FILE*f=fopen(fn.c_str(),"wb");fprintf(f,"P6 %d %d 255\n",w,h);fwrite(b.data(),1,b.size(),f);fclose(f);}
