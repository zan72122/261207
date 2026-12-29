#pragma once
#include "sph.h"
// 静止した壁の距離場（一様格子、三重線形）。陰関数 f を |∇f| で割って距離にそろえる
struct SGrid{V3 lo;float c=1;int nx=0,ny=0,nz=0;VF v;
  float at(int i,int j,int k)const{return v[((size_t)k*ny+j)*nx+i];}
  template<class F> void build(V3 a,V3 b,float cell,F f){lo=a;c=cell;nx=(int)ceil((b.x-a.x)/c)+1;ny=(int)ceil((b.y-a.y)/c)+1;nz=(int)ceil((b.z-a.z)/c)+1;v.assign((size_t)nx*ny*nz,0);
    PAR(omp parallel for schedule(dynamic,1))
    for(int k=0;k<nz;k++)for(int j=0;j<ny;j++)for(int i=0;i<nx;i++)v[((size_t)k*ny+j)*nx+i]=f(lo+V3(i,j,k)*c);
    VF o=v;
    PAR(omp parallel for schedule(dynamic,1))
    for(int k=1;k<nz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++){float a=at(i,j,k);if(std::fabs(a)>.6f)continue;auto g=[&](float m,float p){float x=p-a,y=a-m;return std::fabs(a)<.03f?(x+y)*.5f:(std::fabs(x)>std::fabs(y)?x:y);};V3 q{g(at(i-1,j,k),at(i+1,j,k)),g(at(i,j-1,k),at(i,j+1,k)),g(at(i,j,k-1),at(i,j,k+1))};float l=len(q)/c;o[((size_t)k*ny+j)*nx+i]=a/clampf(l,.55f,2.f);}
    v.swap(o);}
  WallHit get(V3 p)const{V3 q=(p-lo)*(1/c);q=vmin(vmax(q,V3(0)),V3(nx-1.001f,ny-1.001f,nz-1.001f));int i=(int)q.x,j=(int)q.y,k=(int)q.z;float u=q.x-i,w=q.y-j,t=q.z-k;const float*a=&v[((size_t)k*ny+j)*nx+i],*b=a+nx,*d=a+(size_t)nx*ny,*e=d+nx;
    float x00=mix(a[0],a[1],u),x10=mix(b[0],b[1],u),x01=mix(d[0],d[1],u),x11=mix(e[0],e[1],u);float y0=mix(x00,x10,w),y1=mix(x01,x11,w);WallHit r;r.d=mix(y0,y1,t);
    V3 g{mix(mix(a[1]-a[0],b[1]-b[0],w),mix(d[1]-d[0],e[1]-e[0],w),t),mix(x10-x00,x11-x01,t),y1-y0};r.n=norm(g);return r;}
  float d(V3 p)const{return get(p).d;}
  bool load(const char*f){FILE*h=fopen(f,"rb");if(!h)return false;bool ok=fread(&lo,sizeof lo,1,h)&&fread(&c,4,1,h)&&fread(&nx,4,1,h)&&fread(&ny,4,1,h)&&fread(&nz,4,1,h);v.resize((size_t)nx*ny*nz);ok=ok&&fread(v.data(),4,v.size(),h)==v.size();fclose(h);return ok;}
  void save(const char*f){FILE*h=fopen(f,"wb");fwrite(&lo,sizeof lo,1,h);fwrite(&c,4,1,h);fwrite(&nx,4,1,h);fwrite(&ny,4,1,h);fwrite(&nz,4,1,h);fwrite(v.data(),4,v.size(),h);fclose(h);}
};
