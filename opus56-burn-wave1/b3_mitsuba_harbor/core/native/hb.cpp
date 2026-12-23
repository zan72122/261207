// 増幅器ネイティブ部: 真上ラスタ化 / 雪の堆積緩和 / 河川浸食(FastScape) / ノイズ
#include <cstdint>
#include <cmath>
#include <vector>
#include <queue>
#include <algorithm>
#include <cstring>
extern "C" {
static inline uint32_t h3(int x,int y,int z,uint32_t s){uint32_t h=s*374761393u+(uint32_t)x*668265263u+(uint32_t)y*2147483647u*3u+(uint32_t)z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline float r01(int x,int y,int z,uint32_t s){return (h3(x,y,z,s)&0xffffff)/16777216.f;}
static inline float grad(int x,int y,int z,uint32_t s,float fx,float fy,float fz){
  float a=r01(x,y,z,s)*6.2831853f, c=r01(x,y,z,s+91u)*2-1, q=sqrtf(std::max(0.f,1-c*c)); return fx*q*cosf(a)+fy*q*sinf(a)+fz*c;}
static float gnoise(float x,float y,float z,uint32_t s){int ix=floorf(x),iy=floorf(y),iz=floorf(z);float fx=x-ix,fy=y-iy,fz=z-iz;
  auto f=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=f(fx),v=f(fy),w=f(fz);
  auto L=[](float a,float b,float t){return a+(b-a)*t;};
  float c[8];for(int i=0;i<8;i++){int a=i&1,b=(i>>1)&1,d=i>>2;c[i]=grad(ix+a,iy+b,iz+d,s,fx-a,fy-b,fz-d);}
  return 1.5f*L(L(L(c[0],c[1],u),L(c[2],c[3],u),v),L(L(c[4],c[5],u),L(c[6],c[7],u),v),w);}
// kind 0: fbm, 1: ridged, 2: billow
void fbm(const float*P,int64_t n,float freq,int oct,float lac,float gain,uint32_t seed,int kind,float*out){
#pragma omp parallel for schedule(static,4096)
  for(int64_t i=0;i<n;i++){float a=1,fr=freq,sum=0,nm=0,w=1;for(int o=0;o<oct;o++){float v=gnoise(P[3*i]*fr,P[3*i+1]*fr,P[3*i+2]*fr,seed+o*131u);
    if(kind==1){v=1-fabsf(v);v*=v;v*=w;w=std::min(1.f,std::max(0.f,v*1.6f));}else if(kind==2)v=fabsf(v)*2-1; sum+=a*v;nm+=a;a*=gain;fr*=lac;}
    out[i]=sum/nm;}
}
// 真上からのラスタ化: 各セルの最上面高さ・法線z・面番号
void raster_top(const float*V,const uint32_t*F,int64_t nf,double x0,double y0,double res,int nx,int ny,float*Z,float*NZ,int32_t*ID){
  for(int64_t i=0;i<(int64_t)nx*ny;i++){Z[i]=-1e9f;NZ[i]=0;ID[i]=-1;}
  for(int64_t f=0;f<nf;f++){const float*a=V+3*F[3*f],*b=V+3*F[3*f+1],*c=V+3*F[3*f+2];
    double ax=(a[0]-x0)/res,ay=(a[1]-y0)/res,bx=(b[0]-x0)/res,by=(b[1]-y0)/res,cx=(c[0]-x0)/res,cy=(c[1]-y0)/res;
    double D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay); if(fabs(D)<1e-12)continue;
    float e1[3]={b[0]-a[0],b[1]-a[1],b[2]-a[2]},e2[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]};
    float n0=e1[1]*e2[2]-e1[2]*e2[1],n1=e1[2]*e2[0]-e1[0]*e2[2],n2=e1[0]*e2[1]-e1[1]*e2[0];float nl=sqrtf(n0*n0+n1*n1+n2*n2)+1e-20f;float nz=fabsf(n2/nl);
    int xa=std::max(0,(int)ceil(std::min({ax,bx,cx})-.5)),xb=std::min(nx-1,(int)floor(std::max({ax,bx,cx})-.5));
    int ya=std::max(0,(int)ceil(std::min({ay,by,cy})-.5)),yb=std::min(ny-1,(int)floor(std::max({ay,by,cy})-.5));
    for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){double px=x+.5,py=y+.5;
      double u=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/D,v=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;
      float z=(float)(a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));int64_t k=(int64_t)y*nx+x;if(z>Z[k]){Z[k]=z;NZ[k]=nz;ID[k]=(int32_t)f;}}}
}
// 雪の堆積: 降雪→安息角による崩れ(粒の移動)→平滑化。S:雪厚(in/out) B:下地高さ mask:積もれるセル
// 返り値: 崩れて移動した総量
double snow_relax(const float*B,const uint8_t*mask,float*S,int nx,int ny,float res,float tan_rep,int iters){
  double moved=0;std::vector<float>D((size_t)nx*ny);const int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};
  for(int it=0;it<iters;it++){std::fill(D.begin(),D.end(),0.f);
    for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){int64_t k=(int64_t)y*nx+x;if(!mask[k]||S[k]<=1e-5f)continue;float h=B[k]+S[k];float ex[4],tot=0;
      for(int d=0;d<4;d++){int X=x+dx[d],Y=y+dy[d];float q=0;if(X>=0&&Y>=0&&X<nx&&Y<ny){int64_t j=(int64_t)Y*nx+X;float hj=mask[j]?B[j]+S[j]:std::max(B[j],h-res*tan_rep*2.f);q=h-hj-res*tan_rep;}ex[d]=q>0?q:0;tot+=ex[d];}
      if(tot<=0)continue;float mv=std::min(S[k],tot*.25f);moved+=mv;D[k]-=mv;
      for(int d=0;d<4;d++)if(ex[d]>0){int X=x+dx[d],Y=y+dy[d];int64_t j=(int64_t)Y*nx+X;if(mask[j])D[j]+=mv*ex[d]/tot;}}
    for(size_t k=0;k<D.size();k++)S[k]=std::max(0.f,S[k]+D[k]);}
  return moved*res*res;
}
// ユークリッド距離変換(2パス Felzenszwalb) in: mask!=0 の外側セルまでの距離(セル)
static void dt1(const float*f,int n,float*d,int*v,float*z){int k=0;v[0]=0;z[0]=-1e20f;z[1]=1e20f;for(int q=1;q<n;q++){float s;do{int p=v[k];s=((f[q]+(float)q*q)-(f[p]+(float)p*p))/(2.f*q-2.f*p);}while(s<=z[k]&&--k>=0);k++;if(k<0)k=0;v[k]=q;z[k]=s;if(k==0)z[0]=-1e20f;z[k+1]=1e20f;}k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;float t=(float)(q-v[k]);d[q]=t*t+f[v[k]];}}
void edt(const uint8_t*m,int nx,int ny,float*out){std::vector<float>g((size_t)nx*ny);for(size_t i=0;i<g.size();i++)g[i]=m[i]?1e12f:0.f;
  int N=std::max(nx,ny);
#pragma omp parallel
  {std::vector<float>f(N),d(N),z(N+1);std::vector<int>v(N);
#pragma omp for
  for(int x=0;x<nx;x++){for(int y=0;y<ny;y++)f[y]=g[(size_t)y*nx+x];dt1(f.data(),ny,d.data(),v.data(),z.data());for(int y=0;y<ny;y++)g[(size_t)y*nx+x]=std::min(d[y],1e12f);}
#pragma omp for
  for(int y=0;y<ny;y++){dt1(&g[(size_t)y*nx],nx,d.data(),v.data(),z.data());for(int x=0;x<nx;x++)out[(size_t)y*nx+x]=sqrtf(d[x]);}}
}
// 河川浸食 (Braun&Willett 陰解法 + priority-flood)。H in/out, U: 隆起(m/step), 海面以下は境界
void fastscape(float*H,const float*U,int nx,int ny,float dx,int steps,float K,float mexp,float diff,float sea,float*Aout){
  int64_t N=(int64_t)nx*ny;std::vector<int64_t>rec(N),ord(N);std::vector<float>A(N),fill(N),len(N);std::vector<uint8_t>done(N);
  const int ox[8]={1,1,0,-1,-1,-1,0,1},oy[8]={0,1,1,1,0,-1,-1,-1};
  typedef std::pair<float,int64_t>P;
  for(int s=0;s<steps;s++){
    std::fill(done.begin(),done.end(),0);std::priority_queue<P,std::vector<P>,std::greater<P>>pq;
    for(int64_t k=0;k<N;k++)rec[k]=k;
    for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){int64_t k=(int64_t)y*nx+x;if(x==0||y==0||x==nx-1||y==ny-1||H[k]<=sea){done[k]=1;fill[k]=H[k];pq.push({H[k],k});}}
    int64_t c=0;
    while(!pq.empty()){auto[h,k]=pq.top();pq.pop();ord[c++]=k;int x=k%nx,y=k/nx;for(int d=0;d<8;d++){int X=x+ox[d],Y=y+oy[d];if(X<0||Y<0||X>=nx||Y>=ny)continue;int64_t j=(int64_t)Y*nx+X;if(done[j])continue;done[j]=1;fill[j]=std::max(H[j],h+1e-4f*dx*0.01f);rec[j]=k;len[j]=dx*((d&1)?1.41421356f:1.f);pq.push({fill[j],j});}}
    // 最急降下の受け手に差し替え
#pragma omp parallel for
    for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){int64_t k=(int64_t)y*nx+x;if(rec[k]==k)continue;float best=(fill[k]-fill[rec[k]])/len[k];for(int d=0;d<8;d++){int64_t j=(int64_t)(y+oy[d])*nx+x+ox[d];float L=dx*((d&1)?1.41421356f:1.f),sl=(fill[k]-fill[j])/L;if(sl>best){best=sl;rec[k]=j;len[k]=L;}}}
    std::fill(A.begin(),A.end(),dx*dx);for(int64_t i=c-1;i>=0;i--){int64_t k=ord[i];if(rec[k]!=k)A[rec[k]]+=A[k];}
    for(int64_t i=0;i<c;i++){int64_t k=ord[i];if(rec[k]==k)continue;float h=std::max(H[k],0.f)+U[k];float f=K*powf(A[k],mexp)/len[k];float hr=H[rec[k]];float hn=(h+f*hr)/(1+f);H[k]=std::max(hn,hr);}
    if(diff>0){std::vector<float>T(H,H+N);
#pragma omp parallel for
      for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){int64_t k=(int64_t)y*nx+x;if(H[k]<=sea)continue;H[k]=T[k]+diff*(T[k-1]+T[k+1]+T[k-nx]+T[k+nx]-4*T[k]);}}
  }
  if(Aout)std::copy(A.begin(),A.end(),Aout);
}
}
