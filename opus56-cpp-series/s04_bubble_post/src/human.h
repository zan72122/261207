// human.h — parametric body: CC0 MakeHuman base topology + morph targets, morphed / posed / subdivided / detailed in C++
#pragma once
#include "geom.h"
#include <map>
struct Bone{std::string name;int parent=-1;vec3 h,t;Xf G;bool set=false;};
struct Human{ std::vector<vec3> P;/*morphed rest, dm*/ std::vector<vec3> W;/*posed world, m*/ std::vector<vec2> VT; struct Face{std::vector<uint32_t> v,t;int grp;}; std::vector<Face> F; std::vector<std::string> grp; std::map<std::string,int> gid;
  std::vector<Bone> B;std::map<std::string,int> bi;std::vector<std::vector<std::pair<int,float>>> wt; std::map<std::string,std::vector<uint32_t>> joint; std::vector<std::string> usedTargets; Xf world;
  std::vector<uint8_t> mLips,mNails,mLids,mEars,mMouth;
  void load(); void target(const std::string&f,float w); vec3 jc(const std::string&n)const; void rig(); // rig(): joint positions from morphed mesh
  int b(const std::string&n){auto i=bi.find(n);if(i==bi.end()){printf("no bone %s\n",n.c_str());exit(1);}return i->second;}
  void solve(int upto=-1); void rot(const std::string&bone,vec3 axis,float deg); // local rotation in rest axes (accumulates)
  void rotG(const std::string&bone,const Xf&R); // absolute global rotation (body space)
  vec3 jpos(const std::string&bone); // posed joint head, body space (dm)
  std::string jointSpec; std::map<int,Xf> loc,glob; void skin(); vec3 toWorld(vec3 rest,const std::string&bone); };
float sampleMask(const std::vector<uint8_t>&m,vec2 uv); std::vector<uint8_t> gunzip(const std::string&fn);
struct Princess{ Human H; vec3 eyeC[2]; float eyeR; vec3 eyeAxis[2]; float headS=1; int look=0; /*0 blue-eyed blonde, 1 brown*/ void aim(vec3 target); void proportion(float neck,float head); /* after the head and neck are posed */ };
struct World; void buildPerson(World&w,Princess&P); // skin, eyes, lashes, brows
Princess& princess(); // built once, shared by dress/hair/unicorn
struct HandRest{vec3 fd,pn;}; void curl(Human&H,const std::string&s,int f,float a1,float a2,float a3,float spread=0); void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn); // body space (dm)
void sculptPrincess(Human&H); void faceReport(Human&H);
