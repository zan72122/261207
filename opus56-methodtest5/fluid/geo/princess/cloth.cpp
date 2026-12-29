// 布：XPBD（小刻み積分・彩色した並列拘束）。当たり＝体の距離場、縁石（式）、床、水面、布どうしの厚み（点の反発）。
// 使い方: cloth 入力.bin 出力.bin   入力は geo/cloth.py が書く
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
#include <cstring>
#include <omp.h>
using std::vector; struct V{float x,y,z;}; static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));} static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
struct Sdf{int n[3]; float lo[3],h; vector<float> d; bool get(V p,float&D,V&g)const{ float a=(p.x-lo[0])/h,b=(p.y-lo[1])/h,c=(p.z-lo[2])/h; int i=floorf(a),j=floorf(b),k=floorf(c); if(i<0||j<0||k<0||i>=n[0]-1||j>=n[1]-1||k>=n[2]-1)return false; float u=a-i,v=b-j,w=c-k; const float*q=&d[(size_t(i)*n[1]+j)*n[2]+k]; size_t X=size_t(n[1])*n[2],Y=n[2]; float a0=q[0],a1=q[X],b0=q[Y],b1=q[X+Y],c0=q[1],c1=q[X+1],d0=q[Y+1],d1=q[X+Y+1];
    float e0=a0+(a1-a0)*u,e1=b0+(b1-b0)*u,e2=c0+(c1-c0)*u,e3=d0+(d1-d0)*u; D=(e0+(e1-e0)*v)*(1-w)+(e2+(e3-e2)*v)*w; g={((a1-a0)*(1-v)+(b1-b0)*v)*(1-w)+((c1-c0)*(1-v)+(d1-d0)*v)*w,(e1-e0)*(1-w)+(e3-e2)*w,(e2-e0)*(1-v)+(e3-e1)*v}; g=g*(1/(len(g)+1e-9f)); return true; }};
struct Par{float dt,T,g,damp,th,thb,mu,press,selfh,as,ah,ab,abu,yw,PX,PZ,W,top,bot,r; int closed,rimOn;};
static float rim(V p,const Par&P){ float ax=fabsf(p.x),az=fabsf(p.z),qx=ax-P.PX,qz=az-P.PZ; auto box=[](float a,float b){return hypotf(std::max(a,0.f),std::max(b,0.f))+std::min(std::max(a,b),0.f);}; float di=box(qx,qz),dout=box(qx-P.W,qz-P.W),a=std::max(dout,-di)+P.r,b=std::max(p.y-P.top,P.bot-p.y)+P.r; return box(a,b)-P.r; }
int main(int c,char**v){ FILE*f=fopen(v[1],"rb"); if(!f)return 1; int n,m,ns; Par P; auto rd=[&](void*p,size_t s){ if(fread(p,1,s,f)!=s){fprintf(stderr,"入力が短い\n");exit(1);} }; rd(&n,4);rd(&m,4);rd(&ns,4);rd(&P,sizeof P); size_t N=size_t(n)*m; vector<V> X(N),Q(N),U(N,V{0,0,0}),O(N); vector<float> im(N),Lu(N),Lv(N); rd(X.data(),N*12);rd(im.data(),N*4);rd(Lu.data(),N*4);rd(Lv.data(),N*4); vector<V> pinEnd; int anim; rd(&anim,4); if(anim){pinEnd.resize(N);rd(pinEnd.data(),N*12);} vector<V> pin0=X;
  vector<Sdf> S(ns); for(auto&s:S){rd(s.n,12);rd(s.lo,12);rd(&s.h,4);s.d.resize(size_t(s.n[0])*s.n[1]*s.n[2]);rd(s.d.data(),s.d.size()*4);} fclose(f);
  float a=1/(P.dt*P.dt),as=P.as*a,ah=P.ah*a,ab=P.ab*a,abu=P.abu*a; int M=int(P.T/P.dt+.5); const int H=1<<20; vector<int> cnt(H+1),ord(N),key(N); double t0=omp_get_wtime(); int nc=P.closed?n:n-1; bool str=Lu[0]<0; if(str)nc=0; // 横糸の長さが負＝毛（縦糸だけ）
  auto id=[&](int i,int j){return size_t(i)*m+j;}; auto wr=[&](int i){return i>=n?i-n:i;};
  auto link=[&](size_t p,size_t q,float L,float al){ float w=im[p]+im[q]; if(w==0)return; V d=Q[p]-Q[q]; float l=len(d)+1e-12f,s=(l-L)/((w+al)*l); Q[p]=Q[p]-d*(im[p]*s); Q[q]=Q[q]+d*(im[q]*s); };
  for(int s=0;s<M;s++){ float ta=anim?std::min(1.f,(s+1)/(M*.7f)):0; ta=ta*ta*(3-2*ta);
#pragma omp parallel
    {
#pragma omp for schedule(static)
    for(int i=0;i<n;i++)for(int j=0;j<m;j++){ size_t p=id(i,j); if(im[p]==0){Q[p]=anim?pin0[p]*(1-ta)+pinEnd[p]*ta:X[p];continue;} V u=U[p]*P.damp; u.y+=P.g*P.dt; if(P.press!=0){ V A=X[id(wr(i+1),j)]-X[id(i?i-1:n-1,j)],B=X[id(i,std::min(j+1,m-1))]-X[id(i,std::max(j-1,0))],q=cross(A,B); u=u+q*(P.press*P.dt/(len(q)+1e-12f)); } float l=len(u); if(l>3.5f)u=u*(3.5f/l); U[p]=u; Q[p]=X[p]+u*P.dt; }
    for(int k=0;k<2;k++){
#pragma omp for schedule(static)
      for(int i=0;i<n;i++)for(int j=k;j<m-1;j+=2)link(id(i,j),id(i,j+1),Lv[id(i,j)],as); }
    for(int k=0;k<2;k++){
#pragma omp for schedule(static)
      for(int i=k;i<nc;i+=2)for(int j=0;j<m;j++)link(id(i,j),id(wr(i+1),j),Lu[id(i,j)],as); }
    for(int k=0;k<2;k++){
#pragma omp for schedule(static)
      for(int i=k;i<nc;i+=2)for(int j=0;j<m-1;j++){ float hl=.5f*(Lu[id(i,j)]+Lu[id(i,j+1)]),L=sqrtf(hl*hl+Lv[id(i,j)]*Lv[id(i,j)]); link(id(i,j),id(wr(i+1),j+1),L,ah); link(id(i,j+1),id(wr(i+1),j),L,ah); } }
    for(int k=0;k<4;k++){
#pragma omp for schedule(static)
      for(int i=0;i<n;i++)for(int j=k;j<m-2;j+=4)link(id(i,j),id(i,j+2),Lv[id(i,j)]+Lv[id(i,j+1)],ab);
#pragma omp for schedule(static)
      for(int i=k;i<(str?0:P.closed?n:n-2);i+=4)for(int j=0;j<m;j++)link(id(i,j),id(wr(i+2),j),Lu[id(i,j)]+Lu[id(wr(i+1),j)],abu); }
#pragma omp for schedule(static)
    for(size_t p=0;p<N;p++){ if(im[p]==0)continue; auto hit=[&](float d,V g,float mu){ Q[p]=Q[p]+g*-d; V D=Q[p]-X[p]; D=D-g*dot(D,g); float l=len(D)+1e-12f; Q[p]=Q[p]-D*std::min(1.f,mu*-d/l); }; float d;V g; for(auto&b:S)if(b.get(Q[p],d,g)&&(d-=P.thb)<0)hit(d,g,P.mu);
      if(P.rimOn){ d=rim(Q[p],P)-P.th; if(d<0){ const float e=1e-4f; V q=Q[p]; g={rim({q.x+e,q.y,q.z},P)-d-P.th,rim({q.x,q.y+e,q.z},P)-d-P.th,rim({q.x,q.y,q.z+e},P)-d-P.th}; g=g*(1/(len(g)+1e-12f)); hit(d,g,P.mu); } bool in=fabsf(Q[p].x)<P.PX+.01f&&fabsf(Q[p].z)<P.PZ+.01f; float fl=(in?P.yw:-.32f)+P.th; if(Q[p].y<fl){ Q[p].y=fl; Q[p].x+=(X[p].x-Q[p].x)*.6f; Q[p].z+=(X[p].z-Q[p].z)*.6f; } } }
    if(P.selfh>0&&s%3==2){ float h=P.selfh; auto cell=[&](int a,int b,int c){return int((uint32_t(a)*73856093u^uint32_t(b)*19349663u^uint32_t(c)*83492791u)&(H-1));};
#pragma omp for schedule(static)
      for(size_t p=0;p<N;p++)key[p]=cell(floorf(Q[p].x/h),floorf(Q[p].y/h),floorf(Q[p].z/h));
#pragma omp single
      { std::fill(cnt.begin(),cnt.end(),0); for(size_t p=0;p<N;p++)cnt[key[p]+1]++; for(int i=0;i<H;i++)cnt[i+1]+=cnt[i]; vector<int> t(cnt.begin(),cnt.end()-1); for(size_t p=0;p<N;p++)ord[t[key[p]]++]=p; }
#pragma omp for schedule(dynamic,2048)
      for(size_t p=0;p<N;p++){ O[p]=Q[p]; if(im[p]==0)continue; int i=p/m,j=p%m,a=floorf(Q[p].x/h),b=floorf(Q[p].y/h),c=floorf(Q[p].z/h),k=0; V s{0,0,0}; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ int q=cell(a+x,b+y,c+z); for(int t=cnt[q];t<cnt[q+1];t++){ int r=ord[t],i2=r/m,j2=r%m,di=abs(i-i2),dj=abs(j-j2); if(P.closed)di=std::min(di,n-di); if(str?i==i2:(di<=3&&dj<=3))continue; V d=Q[p]-Q[r]; float d2=dot(d,d); if(d2<h*h&&d2>1e-14f){ float l=sqrtf(d2); s=s+d*(.5f*(h-l)/l); k++; } } } if(k)O[p]=Q[p]+s*std::min(1.f,1.6f/k); }
#pragma omp single
      std::swap(O,Q); }
#pragma omp for schedule(static)
    for(size_t p=0;p<N;p++){ U[p]=(Q[p]-X[p])*(1/P.dt); X[p]=Q[p]; }
    } }
  double e=0; for(auto&u:U)e+=len(u); printf("  布 %dx%d %d歩 %.1fs 残る速さ %.3f m/s\n",n,m,M,omp_get_wtime()-t0,e/N); f=fopen(v[2],"wb"); fwrite(X.data(),12,N,f); fclose(f); }
