// cloth.h — small-step XPBD grid cloth (row-parallel Gauss-Seidel), SDF colliders, multi-resolution upsampling
#pragma once
#include "geom.h"
struct Cloth{ int nu,nv; bool wrap=true; std::vector<vec3> x,xp; std::vector<float> inv; std::vector<float> lu,lv,lue; /*lue: optional per-vertex row spacing (flared patterns)*/ // lu[j]: rest spacing in row j ; lv[i]: rest spacing in column i
  float bend=.12f,shear=.6f,damp=.985f,thick=.0025f,fric=.35f,pressure=0; vec3 g{0,-9.8f,0}; std::function<float(vec3)> sdf; std::function<vec3(vec3,int)> wind;
  int id(int i,int j)const{return j*nu+i;} int U()const{return wrap?nu:nu-1;}
  void init(int a,int b,const std::function<vec3(float,float)>&p0,const std::function<float(float)>&circ,const std::function<float(float)>&len,int pinRows,int pinEnd=0){nu=a;nv=b;x.resize(nu*nv);inv.assign(nu*nv,1);lu.resize(nv);lv.resize(nu);float D=wrap?nu:nu-1;for(int j=0;j<nv;j++){float v=j/float(nv-1);lu[j]=circ(v)/D;for(int i=0;i<nu;i++){x[id(i,j)]=p0(i/D,v);if(j<pinRows||j>=nv-pinEnd)inv[id(i,j)]=0;}}for(int i=0;i<nu;i++)lv[i]=len(i/D)/(nv-1);xp=x;}
  static inline void solve(vec3&a,vec3&b,float wa,float wb,float L,float k){float w=wa+wb;if(w==0)return;vec3 d=b-a;float l=length(d);if(l<1e-9f)return;float c=(l-L)/l*k/w;a+=d*(c*wa);b-=d*(c*wb);}
  void step(float h){int N=nu*nv;std::vector<vec3> nr;if(pressure!=0){nr=normals();}
    pfor(N,[&](size_t i){if(inv[i]==0){xp[i]=x[i];return;}vec3 v=(x[i]-xp[i])*damp;xp[i]=x[i];vec3 a=g;if(wind)a+=wind(x[i],i);if(pressure!=0)a+=nr[i]*pressure;x[i]+=v+a*(h*h);},2048);
    auto LU=[&](int i,int j){return lue.empty()?lu[j]:lue[id(i,j)];};
    pfor(nv,[&](size_t j){int u=U();for(int c=0;c<2;c++)for(int i=c;i<u;i+=2){int i1=(i+1)%nu;solve(x[id(i,j)],x[id(i1,j)],inv[id(i,j)],inv[id(i1,j)],LU(i,j),1);}
      int m=wrap?nu:nu-2;for(int c=0;c<4;c++)for(int i=c;i<m;i+=4){int i1=(i+2)%nu;solve(x[id(i,j)],x[id(i1,j)],inv[id(i,j)],inv[id(i1,j)],2*LU(i,j),bend);}},4);
    for(int c=0;c<2;c++)pfor((nv-1-c+1)/2,[&](size_t q){int j=c+2*q;if(j+1>=nv)return;for(int i=0;i<nu;i++)solve(x[id(i,j)],x[id(i,j+1)],inv[id(i,j)],inv[id(i,j+1)],lv[i],1);int u=U();for(int i=0;i<u;i++){int i1=(i+1)%nu;float la=.5f*(LU(i,j)+LU(i,j+1));float D=std::sqrt(la*la+lv[i]*lv[i]);solve(x[id(i,j)],x[id(i1,j+1)],inv[id(i,j)],inv[id(i1,j+1)],D,shear);}for(int i=0;i<u;i++){int i1=(i+1)%nu;float la=.5f*(LU(i,j)+LU(i,j+1));float D=std::sqrt(la*la+lv[i]*lv[i]);solve(x[id(i1,j)],x[id(i,j+1)],inv[id(i1,j)],inv[id(i,j+1)],D,shear);}},4);
    for(int c=0;c<2;c++)pfor(nv/4+1,[&](size_t q){for(int e=0;e<2;e++){int j=q*4+c*2+e;if(j+2>=nv)continue;for(int i=0;i<nu;i++)solve(x[id(i,j)],x[id(i,j+2)],inv[id(i,j)],inv[id(i,j+2)],2*lv[i],bend);}},2);
    if(sdf)pfor(N,[&](size_t i){if(inv[i]==0)return;float d=sdf(x[i])-thick;if(d<0){float e=.0015f;vec3 p=x[i];vec3 n=normalize(vec3(sdf(p+vec3(e,0,0))-sdf(p-vec3(e,0,0)),sdf(p+vec3(0,e,0))-sdf(p-vec3(0,e,0)),sdf(p+vec3(0,0,e))-sdf(p-vec3(0,0,e))));x[i]-=n*d;vec3 v=x[i]-xp[i];vec3 vt=v-n*dot(v,n);xp[i]+=vt*fric;}},1024);}
  std::vector<vec3> normals()const{std::vector<vec3> n(x.size());pfor(nv,[&](size_t j){for(int i=0;i<nu;i++){int a=wrap?(i+nu-1)%nu:std::max(0,i-1),b=wrap?(i+1)%nu:std::min(nu-1,i+1);int c=std::max(0,(int)j-1),d=std::min(nv-1,(int)j+1);n[id(i,j)]=normalize(cross(x[id(b,j)]-x[id(a,j)],x[id(i,d)]-x[id(i,c)]));}});return n;}
  void run(int frames,int sub){float h=1/60.f/sub;for(int f=0;f<frames;f++)for(int s=0;s<sub;s++)step(h);}
  // bicubic x2 upsample (periodic in u)
  Cloth up()const{Cloth c=*this;c.nu=wrap?nu*2:nu*2-1;c.nv=nv*2-1;c.x.resize((size_t)c.nu*c.nv);auto W=[&](int i){return wrap?(i%nu+nu)%nu:std::clamp(i,0,nu-1);};auto J=[&](int j){return std::clamp(j,0,nv-1);};auto cub=[](vec3 a,vec3 b,vec3 c2,vec3 d){return (b+c2)*.5625f-(a+d)*.0625f;};
    std::vector<vec3> t((size_t)c.nu*nv);for(int j=0;j<nv;j++)for(int i=0;i<c.nu;i++){int k=i/2;t[j*c.nu+i]=(i&1)?cub(x[id(W(k-1),j)],x[id(W(k),j)],x[id(W(k+1),j)],x[id(W(k+2),j)]):x[id(W(k),j)];}
    for(int j=0;j<c.nv;j++)for(int i=0;i<c.nu;i++){int k=j/2;c.x[(size_t)j*c.nu+i]=(j&1)?cub(t[J(k-1)*c.nu+i],t[J(k)*c.nu+i],t[J(k+1)*c.nu+i],t[J(k+2)*c.nu+i]):t[k*c.nu+i];}
    c.lu.resize(c.nv);for(int j=0;j<c.nv;j++)c.lu[j]=((j&1)?.5f*(lu[j/2]+lu[std::min(nv-1,j/2+1)]):lu[j/2])*.5f;if(!lue.empty()){c.lue.resize((size_t)c.nu*c.nv);for(int j=0;j<c.nv;j++)for(int i=0;i<c.nu;i++){int a=j/2,b=std::min(nv-1,j/2+(j&1)),p=W(i/2),q=W(i/2+(i&1));c.lue[(size_t)j*c.nu+i]=.125f*(lue[id(p,a)]+lue[id(p,b)]+lue[id(q,a)]+lue[id(q,b)]);}}
    c.lv.resize(c.nu);for(int i=0;i<c.nu;i++)c.lv[i]=((i&1)?.5f*(lv[i/2]+lv[W(i/2+1)]):lv[i/2])*.5f;
    c.inv.assign(c.x.size(),1);for(int j=0;j<c.nv;j++)for(int i=0;i<c.nu;i++)if(inv[id(W(i/2),j/2)]==0&&(!(j&1)||inv[id(W(i/2),std::min(nv-1,j/2+1))]==0))c.inv[(size_t)j*c.nu+i]=0;c.xp=c.x;return c;}
  Mesh mesh()const{Mesh m;int U2=wrap?nu+1:nu;for(int j=0;j<nv;j++)for(int i=0;i<U2;i++){m.P.push_back(x[id(i%nu,j)]);m.UV.push_back({i/float(wrap?nu:nu-1),j/float(nv-1)});}for(int j=0;j+1<nv;j++)for(int i=0;i+1<U2;i++){uint32_t a=j*U2+i;m.quad(a,a+1,a+1+U2,a+U2);}auto n=normals();m.N.resize(m.P.size());for(int j=0;j<nv;j++)for(int i=0;i<U2;i++)m.N[j*U2+i]=n[id(i%nu,j)];return m;}
};
