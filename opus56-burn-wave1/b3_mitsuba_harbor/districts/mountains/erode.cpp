// 山用の浸食: 受け手を毎回確率的に選ぶ河川下刻(格子の軸へ流れが揃うのを防ぐ) / 8近傍の崩落 / 水滴(粒子)浸食
#include <cstdint>
#include <cmath>
#include <vector>
#include <queue>
#include <algorithm>
extern "C" {
static inline uint32_t hs(uint32_t a,uint32_t b){uint32_t h=a*668265263u+b*374761393u;h=(h^(h>>13))*1274126177u;h=(h^(h>>16))*2654435761u;return h^(h>>15);}
static const int ox[8]={1,1,0,-1,-1,-1,0,1},oy[8]={0,1,1,1,0,-1,-1,-1};
void river(float*H,const float*U,const uint8_t*fix,int nx,int ny,float dx,int steps,float K,float m,float p,uint32_t seed,float*Aout){
  int64_t N=(int64_t)nx*ny;std::vector<int>rec(N),ord(N),rk(N);std::vector<float>A(N),fill(N),len(N);std::vector<uint8_t>done(N);typedef std::pair<float,int>P;
  for(int s=0;s<steps;s++){std::fill(done.begin(),done.end(),0);std::priority_queue<P,std::vector<P>,std::greater<P>>pq;
    for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){int k=y*nx+x;rec[k]=k;if(x==0||y==0||x==nx-1||y==ny-1||fix[k]){bool b=x==0||y==0||x==nx-1||y==ny-1;if(!b&&fix[k]){bool in=true;for(int d=0;d<8;d++)if(!fix[k+oy[d]*nx+ox[d]])in=false;if(in){done[k]=1;fill[k]=H[k];continue;}}done[k]=1;fill[k]=H[k];pq.push({H[k],k});}}
    int64_t c=0;while(!pq.empty()){auto t=pq.top();pq.pop();int k=t.second;float h=t.first;rk[k]=c;ord[c++]=k;int x=k%nx,y=k/nx;for(int d=0;d<8;d++){int X=x+ox[d],Y=y+oy[d];if(X<0||Y<0||X>=nx||Y>=ny)continue;int j=Y*nx+X;if(done[j])continue;done[j]=1;fill[j]=std::max(H[j],h+1e-3f);rec[j]=k;len[j]=dx*((d&1)?1.41421356f:1.f);pq.push({fill[j],j});}}
#pragma omp parallel for
    for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){int k=y*nx+x;if(rec[k]==k||fix[k])continue;float w[8],tot=0;for(int d=0;d<8;d++){int j=(y+oy[d])*nx+x+ox[d];float L=dx*((d&1)?1.41421356f:1.f),sl=(fill[k]-fill[j])/L;w[d]=(sl>0&&rk[j]<rk[k])?powf(sl,p):0;tot+=w[d];}if(tot<=0)continue;float u=(hs(k,seed+s*7919u)&0xffffff)/16777216.f*tot;for(int d=0;d<8;d++){if(w[d]<=0)continue;if((u-=w[d])<=0){rec[k]=(y+oy[d])*nx+x+ox[d];len[k]=dx*((d&1)?1.41421356f:1.f);break;}}}
    std::fill(A.begin(),A.end(),dx*dx);for(int64_t i=c-1;i>=0;i--){int k=ord[i];if(rec[k]!=k)A[rec[k]]+=A[k];}
    for(int64_t i=0;i<c;i++){int k=ord[i];if(rec[k]==k||fix[k])continue;float h=H[k]+U[k];float f=K*powf(A[k],m)/len[k],hr=H[rec[k]];float hn=(h+f*hr)/(1+f);H[k]=hn<hr?std::min(hr+.02f*len[k]*.1f,hn+.35f*(hr-hn)):hn;}
  }
  if(Aout)std::copy(A.begin(),A.end(),Aout);
}
// 8近傍の崩落(ヤコビ)。S:動ける厚み, B:下地。tan: 距離あたりの限界勾配
double relax8(const float*B,float*S,const uint8_t*mk,int nx,int ny,float dx,const float*tn,int it){std::vector<float>D((size_t)nx*ny),T((size_t)nx*ny);std::vector<float>F((size_t)nx*ny*8);double mv=0;
  for(int q=0;q<it;q++){
#pragma omp parallel for reduction(+:mv)
    for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){int64_t k=(int64_t)y*nx+x;float*f=&F[k*8];for(int d=0;d<8;d++)f[d]=0;if(!mk[k]||S[k]<=1e-4f||x==0||y==0||x==nx-1||y==ny-1)continue;float h=B[k]+S[k],tot=0,mx=0;for(int d=0;d<8;d++){int64_t j=k+oy[d]*nx+ox[d];if(!mk[j])continue;float L=dx*((d&1)?1.41421356f:1.f);float e=h-B[j]-S[j]-L*tn[k];if(e>0){f[d]=e;tot+=e;mx=std::max(mx,e);}}
      if(tot<=0)continue;float m=std::min(S[k],mx*.42f);mv+=m;for(int d=0;d<8;d++)f[d]*=m/tot;}
#pragma omp parallel for
    for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){int64_t k=(int64_t)y*nx+x;float s=S[k];const float*f=&F[k*8];for(int d=0;d<8;d++){s-=f[d];int64_t j=k+oy[d]*nx+ox[d];s+=F[j*8+((d+4)&7)];}T[k]=std::max(0.f,s);}
#pragma omp parallel for
    for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){int64_t k=(int64_t)y*nx+x;S[k]=T[k];}}
  return mv*dx*dx;}
// 水滴: 高さはセル寸法で無次元化して渡す。wt: 出発確率の重み(0..1)、hard: 侵食されにくさ(0..1)
void drops(float*H,const float*wt,const float*hard,int nx,int ny,int n,int life,float inertia,float cap,float ero,float dep,float evap,float R,uint32_t seed,float*track){
  int r=(int)ceil(R);std::vector<float>bw;std::vector<int>bx,by;float s=0;for(int j=-r;j<=r;j++)for(int i=-r;i<=r;i++){float d=sqrtf(i*i+j*j);if(d<R){bx.push_back(i);by.push_back(j);bw.push_back(R-d);s+=R-d;}}for(auto&w:bw)w/=s;int nb=bw.size();
#pragma omp parallel for schedule(dynamic,2000)
  for(int q=0;q<n;q++){uint32_t a=hs(q,seed),b=hs(a,seed+1),c=hs(b,seed+2);float x=(a&0xffffff)/16777216.f*(nx-3)+1,y=(b&0xffffff)/16777216.f*(ny-3)+1;if((c&0xffff)/65536.f>wt[(int)y*nx+(int)x])continue;float dx=0,dy=0,sp=1,w=1,sed=0;
    for(int t=0;t<life;t++){int ix=x,iy=y;float u=x-ix,v=y-iy;int k=iy*nx+ix;float h00=H[k],h10=H[k+1],h01=H[k+nx],h11=H[k+nx+1];float gx=(h10-h00)*(1-v)+(h11-h01)*v,gy=(h01-h00)*(1-u)+(h11-h10)*u;float h=(h00*(1-u)+h10*u)*(1-v)+(h01*(1-u)+h11*u)*v;
      dx=dx*inertia-gx*(1-inertia);dy=dy*inertia-gy*(1-inertia);float l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<r+1||y<r+1||x>=nx-r-2||y>=ny-r-2)break;
      int jx=x,jy=y;float p=x-jx,o=y-jy;int m=jy*nx+jx;float hn=(H[m]*(1-p)+H[m+1]*p)*(1-o)+(H[m+nx]*(1-p)+H[m+nx+1]*p)*o;if(hn<0)break;float dh=hn-h;float C=std::max(-dh,.008f)*sp*w*cap;
      if(sed>C||dh>0){float d=dh>0?std::min(dh,sed):(sed-C)*dep;sed-=d;H[k]+=d*(1-u)*(1-v);H[k+1]+=d*u*(1-v);H[k+nx]+=d*(1-u)*v;H[k+nx+1]+=d*u*v;}
      else{float e=std::min((C-sed)*ero,-dh)*(1-hard[k]);for(int i=0;i<nb;i++){H[(iy+by[i])*nx+ix+bx[i]]-=e*bw[i];}sed+=e;if(track)track[k]+=w;}
      sp=sqrtf(std::max(0.f,sp*sp-dh*4.f))*.98f;sp=std::min(sp,6.f);w*=1-evap;}}
}
}
