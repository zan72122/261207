// 確認専用の軽い z バッファ描画(制作中の形・配置の点検用。納品画には使わない)
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
extern "C" void rast(const float*V,int64_t nv,const uint32_t*F,int64_t nf,const double*M/*3x4 world->cam(right,up,fwd)*/,double k,int w,int h,float*Z,int32_t*I,float*B){
  std::vector<float>P(3*nv);
  #pragma omp parallel for
  for(int64_t i=0;i<nv;i++){double x=V[3*i],y=V[3*i+1],z=V[3*i+2];double a=M[0]*x+M[1]*y+M[2]*z+M[3],b=M[4]*x+M[5]*y+M[6]*z+M[7],c=M[8]*x+M[9]*y+M[10]*z+M[11];P[3*i]=w*.5+k*a/c;P[3*i+1]=h*.5-k*b/c;P[3*i+2]=c;}
  for(int64_t i=0;i<(int64_t)w*h;i++){Z[i]=1e9;I[i]=-1;}
  const int T=8;
  #pragma omp parallel for schedule(dynamic,1)
  for(int t=0;t<T;t++){int Y0=h*t/T,Y1=h*(t+1)/T;
    for(int64_t f=0;f<nf;f++){const float*a=&P[3*F[3*f]],*b=&P[3*F[3*f+1]],*c=&P[3*F[3*f+2]];if(a[2]<.02||b[2]<.02||c[2]<.02)continue;
      float y0=std::min(a[1],std::min(b[1],c[1])),y1=std::max(a[1],std::max(b[1],c[1]));if(y1<Y0||y0>=Y1)continue;float x0=std::min(a[0],std::min(b[0],c[0])),x1=std::max(a[0],std::max(b[0],c[0]));if(x1<0||x0>=w)continue;
      float d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(d)<1e-9f)continue;
      int ya=std::max(Y0,(int)ceilf(y0-.5f)),yb=std::min(Y1-1,(int)floorf(y1-.5f)),xa=std::max(0,(int)ceilf(x0-.5f)),xb=std::min(w-1,(int)floorf(x1-.5f));
      for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){float px=x+.5f,py=y+.5f;float u=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/d,v=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/d;if(u<-1e-5f||v<-1e-5f||u+v>1.00001f)continue;
        float iz=(1-u-v)/a[2]+u/b[2]+v/c[2],z=1/iz;int64_t q=(int64_t)y*w+x;if(z<Z[q]){Z[q]=z;I[q]=f;B[2*q]=u*z/b[2];B[2*q+1]=v*z/c[2];}}}}
}
