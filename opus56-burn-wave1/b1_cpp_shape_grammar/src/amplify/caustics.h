// caustics.h — sunlight focused by a rippled surface: rays are refracted through a periodic wave field and collected on a plane
#pragma once
#include "../core/geom.h"
struct CausticMap { int n=0; float L=1; std::vector<float> v; // mean 1
  void build(int res,float period,float depth,float steep,int kmin,int kmax,int waves,uint32_t seed,vec3 toSun,int rays=2600);
  float at(float x,float z)const{float X=x/L,Z=z/L;X=(X-std::floor(X))*n;Z=(Z-std::floor(Z))*n;int i=(int)X,j=(int)Z;float a=X-i,b=Z-j;i%=n;j%=n;int i1=(i+1)%n,j1=(j+1)%n;return mix(mix(v[j*n+i],v[j*n+i1],a),mix(v[j1*n+i],v[j1*n+i1],a),b);} };
