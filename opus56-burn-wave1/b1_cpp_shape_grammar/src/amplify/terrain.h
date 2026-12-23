// terrain.h — sea bed: macro shapes from the grammar -> hydraulic erosion + deposition -> flats and roads stamped back in
#pragma once
#include "../core/geom.h"
struct Path { std::vector<vec3> P; std::vector<float> w; bool closed=false; std::vector<float> L; vec3 up{0,1,0}; void finish(); float len()const{return L.empty()?0:L.back();} void at(float s,vec3&p,vec3&t)const; float width(float s)const; float nearest(float x,float z,float&y)const; vec3 lo,hi; };
struct Terrain {
  static constexpr int N=1280; float lo=-640,cell=1.f; std::vector<float> h,sed; bool eroded=false; uint32_t seed=7;
  struct Stamp{int type=0;/*0 disc,1 rect,2 road*/ vec3 c; float r=1,y=0,blend=1; vec3 ax{1,0,0}; float hx=1,hz=1; std::shared_ptr<Path> path; float w=1; float paint=1;}; std::vector<Stamp> st;
  void init(uint32_t seed); void hill(vec3 c,float r,float ht,float p); void ridge(const Path&p,float w,float ht); void erode(int drops); void indexStamps();
  float macro(float x,float z)const; float H(float x,float z)const; float H(float x,float z,float&road,float&sediment)const; vec3 normal(float x,float z,float e=.25f)const; Mesh mesh(float detail)const;
  std::vector<std::vector<int>> cells; static constexpr int SC=16; };
