#pragma once
#include "human.h"
struct VoxSDF{ vec3 lo;float h;int nx,ny,nz;std::vector<float> d; float operator()(vec3 p)const{vec3 q=(p-lo)/h;if(q.x<0||q.y<0||q.z<0||q.x>=nx-1||q.y>=ny-1||q.z>=nz-1)return .2f;int i=q.x,j=q.y,k=q.z;float a=q.x-i,b=q.y-j,c=q.z-k;auto G=[&](int x,int y,int z){return d[(size_t)(z*ny+y)*nx+x];};return mix(mix(mix(G(i,j,k),G(i+1,j,k),a),mix(G(i,j+1,k),G(i+1,j+1,k),a),b),mix(mix(G(i,j,k+1),G(i+1,j,k+1),a),mix(G(i,j+1,k+1),G(i+1,j+1,k+1),a),b),c);}
  vec3 grad(vec3 p)const{float e=h*.7f;return normalize(vec3((*this)(p+vec3(e,0,0))-(*this)(p-vec3(e,0,0)),(*this)(p+vec3(0,e,0))-(*this)(p-vec3(0,e,0)),(*this)(p+vec3(0,0,e))-(*this)(p-vec3(0,0,e))));}
  void build(const std::vector<vec3>&P,const std::vector<vec3>&N,vec3 l,vec3 u,float H);};
const VoxSDF& bodyField(); // posed upper body
