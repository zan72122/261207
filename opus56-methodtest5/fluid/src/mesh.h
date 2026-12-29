// 網の部品。頂点は 位置・法線・反射率(線形)・補助・木目座標・濡れ
#pragma once
#include "vec.h"
#include <cstdio>
#include <string>
inline V3 oklch(float L,float C,float h){h*=3.14159265f/180;float a=C*std::cos(h),b=C*std::sin(h);auto c=[](float x){return x*x*x;};float l=c(L+.3963377774f*a+.2158037573f*b),m=c(L-.1055613458f*a-.0638541728f*b),s=c(L-.0894841775f*a-1.2914855480f*b);return vmax(V3(4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s),V3(6e-4f));}
struct Vx{V3 p,n,c;float a=0,u=0,v=0,w=0;V3 irr,dir;};
enum Mat{M_TERRAIN,M_WOOD,M_ROOF,M_STONE,M_IRON,M_GLASS,M_LEAF,M_BARK,M_GRASS,M_PETAL,M_SKIN,M_SILK,M_HAIR,M_METAL,M_PEARL,M_SCLERA,M_IRIS,M_CORNEA,M_FAR,M_PLASTER};
struct Mesh{std::string name;int mat=0;bool dyn=false;std::vector<Vx> v;std::vector<uint32_t> i;
  uint32_t add(V3 p,V3 n,V3 c,float a=0,float u=0,float w=0){Vx x;x.p=p;x.n=n;x.c=c;x.a=a;x.u=u;x.v=w;v.push_back(x);return v.size()-1;}
  void tri(uint32_t a,uint32_t b,uint32_t c){i.push_back(a);i.push_back(b);i.push_back(c);} void quad(uint32_t a,uint32_t b,uint32_t c,uint32_t d){tri(a,b,c);tri(a,c,d);}
  void append(const Mesh&m){uint32_t o=v.size();v.insert(v.end(),m.v.begin(),m.v.end());for(auto q:m.i)i.push_back(q+o);}
  void normals(){for(auto&x:v)x.n=V3();for(size_t t=0;t<i.size();t+=3){V3 n=cross(v[i[t+1]].p-v[i[t]].p,v[i[t+2]].p-v[i[t]].p);for(int e=0;e<3;e++)v[i[t+e]].n+=n;}for(auto&x:v)x.n=norm(x.n);}
};
struct Fr{V3 o,x,y,z;V3 at(float a,float b,float c)const{return o+x*a+y*b+z*c;}V3 dir(float a,float b,float c)const{return x*a+y*b+z*c;}};
inline Fr frame(V3 a,V3 b,V3 up){Fr f;f.o=(a+b)*.5f;f.x=norm(b-a);f.z=norm(cross(f.x,up));f.y=cross(f.z,f.x);return f;}
// 角を落とした板。x が長さ（木目の向き）、y が厚み、z が幅。半分の寸法で渡す
inline void plank(Mesh&m,const Fr&f,float hx,float hy,float hz,float bev,int seg,float wob,uint32_t seed,V3 col,float aux=0){Rng r(seed);float uo=r.r(0,37),vo=r.r(0,37);bev=std::min(bev,std::min(hy,hz)*.49f);const float P[8][4]={{hy,hz-bev,1,0},{hy-bev,hz,0,1},{-hy+bev,hz,0,1},{-hy,hz-bev,-1,0},{-hy,-hz+bev,-1,0},{-hy+bev,-hz,0,-1},{hy-bev,-hz,0,-1},{hy,-hz+bev,1,0}};
  float ph=r.r(0,99);uint32_t b=m.v.size();auto W=[&](float x,float y,float z){V3 q=V3(x*1.3f+ph,y*9.f,z*9.f+ph);return f.y*(wob*vnoise(q))+f.z*(wob*1.3f*vnoise(q+V3(31,7,3)));};
  for(int s=0;s<=seg;s++){float x=-hx+2*hx*s/seg;for(int k=0;k<8;k++){float y=P[k][0],z=P[k][1];m.add(f.at(x,y,z)+W(x,y,z),norm(f.dir(0,P[k][2]+.25f*(y>0?1:-1)*(P[k][3]!=0),P[k][3]+.25f*(z>0?1:-1)*(P[k][2]!=0))),col,aux,x+uo,(P[k][2]!=0?z:y+hz)+vo);}}
  for(int s=0;s<seg;s++)for(int k=0;k<8;k++){uint32_t a=b+s*8+k,c=b+s*8+(k+1)%8;m.quad(a,a+8,c+8,c);}
  for(int e=0;e<2;e++){float x=e?hx:-hx;uint32_t o=m.v.size();m.add(f.at(x,0,0)+W(x,0,0),f.x*(e?1.f:-1.f),col*.8f,aux+100,uo,vo);for(int k=0;k<8;k++){float y=P[k][0],z=P[k][1];m.add(f.at(x,y,z)+W(x,y,z),f.x*(e?1.f:-1.f),col*.8f,aux+100,y*1.f+uo,z+vo);}for(int k=0;k<8;k++){uint32_t a=o+1+k,c=o+1+(k+1)%8;if(e)m.tri(o,a,c);else m.tri(o,c,a);}}
  // 向きをそろえる
  if(dot(cross(f.x,f.y),f.z)<0)for(size_t q=0;q<0;q++);}
inline void beam(Mesh&m,V3 a,V3 b,float hy,float hz,V3 up,uint32_t seed,V3 col,float bev=.008f,float wob=.004f,float aux=0){Fr f=frame(a,b,up);float L=len(b-a);plank(m,f,L/2,hy,hz,bev,std::max(1,(int)(L/.22f)),wob,seed,col,aux);}
// 石積みの石：丸めた直方体をゆがめる
inline void stone(Mesh&m,const Fr&f,V3 h,uint32_t seed,V3 col,int N=5,float rough=.10f){Rng r(seed);V3 ph(r.r(0,99),r.r(0,99),r.r(0,99));float mn=std::min(h.x,std::min(h.y,h.z));for(int fc=0;fc<6;fc++){uint32_t b=m.v.size();int ax=fc/2;float sg=fc&1?1:-1;for(int j=0;j<=N;j++)for(int i=0;i<=N;i++){float u=2.f*i/N-1,w=2.f*j/N-1;float q[3];q[ax]=sg;q[(ax+1)%3]=u;q[(ax+2)%3]=w;V3 c(q[0],q[1],q[2]);V3 s=c;float l=std::pow(std::pow(std::fabs(c.x),7.f)+std::pow(std::fabs(c.y),7.f)+std::pow(std::fabs(c.z),7.f),1/7.f);s=c/l;V3 p=s*h;p+=norm(s)*(mn*rough*(1.6f*vnoise(p*(.7f/mn)+ph)+.6f*vnoise(p*(2.1f/mn)+ph)));m.add(f.at(p.x,p.y,p.z),V3(0,1,0),col*(1+.12f*vnoise(p*9.f+ph)),0,p.x*3+ph.x,p.z*3+p.y*3);}
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){uint32_t a=b+j*(N+1)+i;if(sg>0)m.quad(a,a+1,a+N+2,a+N+1);else m.quad(a,a+N+1,a+N+2,a+1);}}}
inline void tube(Mesh&m,const std::vector<V3>&p,const std::vector<float>&r,int n,V3 col,float aux=0,bool cap=true){uint32_t b=m.v.size();V3 t=norm(p[1]-p[0]),u=norm(cross(t,std::fabs(t.y)<.9f?V3(0,1,0):V3(1,0,0)));float L=0;for(size_t k=0;k<p.size();k++){V3 t2=norm(p[std::min(k+1,p.size()-1)]-p[k?k-1:0]);u=norm(u-t2*dot(u,t2));V3 w=cross(t2,u);if(k)L+=len(p[k]-p[k-1]);for(int i=0;i<=n;i++){float a=6.2831853f*i/n;V3 d=u*std::cos(a)+w*std::sin(a);m.add(p[k]+d*r[k],d,col,aux,L,6.2831853f*r[0]*i/n);}}
  for(size_t k=0;k+1<p.size();k++)for(int i=0;i<n;i++){uint32_t a=b+k*(n+1)+i;m.quad(a,a+1,a+n+2,a+n+1);}
  if(cap)for(int e=0;e<2;e++){size_t k=e?p.size()-1:0;V3 d=norm(e?p[k]-p[k-1]:p[0]-p[1]);uint32_t o=m.add(p[k],d,col,aux+(aux<100?100:0),0,0);uint32_t s=b+k*(n+1);uint32_t q=m.v.size();for(int i=0;i<=n;i++)m.add(m.v[s+i].p,d,col,m.v[o].a,m.v[s+i].p.x,m.v[s+i].p.y);for(int i=0;i<n;i++){if(e)m.tri(o,q+i,q+i+1);else m.tri(o,q+i+1,q+i);}}}
inline void lathe(Mesh&m,V3 o,const std::vector<V3>&pr/*r,y,-*/,int n,V3 col,float wob=0,float ell=1){uint32_t b=m.v.size();int k=pr.size();for(int i=0;i<=n;i++){float a=6.2831853f*i/n;for(int j=0;j<k;j++){V3 p(pr[j].x*std::cos(a)*ell,pr[j].y,pr[j].x*std::sin(a));p+=V3(p.x,0,p.z)*(wob*vnoise(V3(std::cos(a)*2,p.y*7,std::sin(a)*2)));p.y+=wob*.5f*vnoise(p*6.f+V3(9,1,4));m.add(o+p,V3(),col,0,a*.4f,p.y);}}for(int i=0;i<n;i++)for(int j=0;j+1<k;j++){uint32_t a=b+i*k+j;m.quad(a,a+1,a+k+1,a+k);}}
// 姫の網（.msh）
inline bool loadMsh(Mesh&m,const std::string&f){FILE*o=fopen(f.c_str(),"rb");if(!o)return false;uint32_t h[4];if(fread(h,4,4,o)!=4){fclose(o);return false;}size_t n=h[1],t=h[2];std::vector<float> P(n*3),N(n*3),C(n*3,.5f),A(n,0);bool ok=fread(P.data(),4,n*3,o)==n*3;if(h[3]&1)ok&=fread(N.data(),4,n*3,o)==n*3;if(h[3]&2)ok&=fread(C.data(),4,n*3,o)==n*3;if(h[3]&4)ok&=fread(A.data(),4,n,o)==n;std::vector<uint32_t>I(t*3);ok&=fread(I.data(),4,t*3,o)==t*3;fclose(o);if(!ok)return false;m.v.resize(n);for(size_t i=0;i<n;i++){m.v[i].p={P[i*3],P[i*3+1],P[i*3+2]};m.v[i].n={N[i*3],N[i*3+1],N[i*3+2]};m.v[i].c={C[i*3],C[i*3+1],C[i*3+2]};m.v[i].a=A[i];m.v[i].u=P[i*3];m.v[i].v=P[i*3+1];}m.i=I;if(!(h[3]&1))m.normals();return true;}
