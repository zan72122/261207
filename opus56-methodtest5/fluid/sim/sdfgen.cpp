// sdfgen: triangle soup objects (each closed) -> union signed distance grid (narrow band)
// usage: sdfgen in.tri out.sdf h x0 y0 z0 x1 y1 z1
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <omp.h>
using namespace std; struct V{float x,y,z;}; static V op(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static float D(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static float ptd2(V p,V a,V b,V c){ V ab=op(b,a),ac=op(c,a),ap=op(p,a); float d1=D(ab,ap),d2=D(ac,ap); V q; auto L=[&](V o,V d,float t){return V{o.x+d.x*t,o.y+d.y*t,o.z+d.z*t};};
  if(d1<=0&&d2<=0)q=a; else{ V bp=op(p,b); float d3=D(ab,bp),d4=D(ac,bp); if(d3>=0&&d4<=d3)q=b; else{ float vc=d1*d4-d3*d2; if(vc<=0&&d1>=0&&d3<=0)q=L(a,ab,d1/(d1-d3)); else{ V cp=op(p,c); float d5=D(ab,cp),d6=D(ac,cp); if(d6>=0&&d5<=d6)q=c; else{ float vb=d5*d2-d1*d6; if(vb<=0&&d2>=0&&d6<=0)q=L(a,ac,d2/(d2-d6)); else{ float va=d3*d6-d5*d4; if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0)q=L(b,op(c,b),(d4-d3)/((d4-d3)+(d5-d6))); else{ float dn=1/(va+vb+vc),v=vb*dn,w=vc*dn; q={a.x+ab.x*v+ac.x*w,a.y+ab.y*v+ac.y*w,a.z+ab.z*v+ac.z*w}; }}}}}} V r=op(p,q); return D(r,r); }
int main(int c,char**v){ if(c<10)return 1; float h=atof(v[3]); float lo[3],hi[3]; for(int i=0;i<3;i++){lo[i]=atof(v[4+i]);hi[i]=atof(v[7+i]);} int n[3]; for(int i=0;i<3;i++)n[i]=(int)ceilf((hi[i]-lo[i])/h)+1; const int B=4; const float big=B*h; size_t N=(size_t)n[0]*n[1]*n[2]; vector<float> out(N,big);
  FILE*f=fopen(v[1],"rb"); int no; if(!f||fread(&no,4,1,f)!=1)return 1; 
  for(int o=0;o<no;o++){ int nt; if(fread(&nt,4,1,f)!=1)return 1; vector<V> t(nt*3); if(fread(t.data(),36,nt,f)!=(size_t)nt)return 1; 
    float bl[3]={1e9,1e9,1e9},bh[3]={-1e9,-1e9,-1e9}; for(auto&p:t){bl[0]=min(bl[0],p.x);bl[1]=min(bl[1],p.y);bl[2]=min(bl[2],p.z);bh[0]=max(bh[0],p.x);bh[1]=max(bh[1],p.y);bh[2]=max(bh[2],p.z);} int a[3],b[3]; bool em=false; for(int i=0;i<3;i++){a[i]=max(0,(int)floorf((bl[i]-lo[i])/h)-B-1);b[i]=min(n[i]-1,(int)ceilf((bh[i]-lo[i])/h)+B+1); if(a[i]>b[i])em=true;} if(em)continue;
    int m[3]={b[0]-a[0]+1,b[1]-a[1]+1,b[2]-a[2]+1}; vector<float> d((size_t)m[0]*m[1]*m[2],big*big); vector<vector<float>> col((size_t)m[0]*m[1]);
    #pragma omp parallel for schedule(dynamic,1)
    for(int kb=0;kb<(m[2]+15)/16;kb++){ int k0=kb*16,k1=min(m[2],k0+16); // slab ownership avoids races
      for(int q=0;q<nt;q++){ V&A=t[3*q],&E=t[3*q+1],&F=t[3*q+2]; float zl=min({A.z,E.z,F.z}),zh=max({A.z,E.z,F.z}); int ka=max(k0,(int)floorf((zl-lo[2])/h)-B-a[2]),ke=min(k1-1,(int)ceilf((zh-lo[2])/h)+B-a[2]); if(ka>ke)continue; int ia=max(0,(int)floorf((min({A.x,E.x,F.x})-lo[0])/h)-B-a[0]),ie=min(m[0]-1,(int)ceilf((max({A.x,E.x,F.x})-lo[0])/h)+B-a[0]),ja=max(0,(int)floorf((min({A.y,E.y,F.y})-lo[1])/h)-B-a[1]),je=min(m[1]-1,(int)ceilf((max({A.y,E.y,F.y})-lo[1])/h)+B-a[1]);
        for(int k=ka;k<=ke;k++)for(int j=ja;j<=je;j++)for(int i=ia;i<=ie;i++){ V p={lo[0]+(i+a[0])*h,lo[1]+(j+a[1])*h,lo[2]+(k+a[2])*h}; float r=ptd2(p,A,E,F); float&w=d[((size_t)k*m[1]+j)*m[0]+i]; if(r<w)w=r; } } }
    const double ex=h*1.234567e-3,ey=h*2.345671e-3; for(int q=0;q<nt;q++){ V&A=t[3*q],&E=t[3*q+1],&F=t[3*q+2]; double d0=(double)(E.x-A.x)*(F.y-A.y)-(double)(E.y-A.y)*(F.x-A.x); if(d0==0)continue; int ia=max(0,(int)floorf((min({A.x,E.x,F.x})-lo[0])/h)-1-a[0]),ie=min(m[0]-1,(int)ceilf((max({A.x,E.x,F.x})-lo[0])/h)+1-a[0]),ja=max(0,(int)floorf((min({A.y,E.y,F.y})-lo[1])/h)-1-a[1]),je=min(m[1]-1,(int)ceilf((max({A.y,E.y,F.y})-lo[1])/h)+1-a[1]);
      for(int j=ja;j<=je;j++)for(int i=ia;i<=ie;i++){ double x=lo[0]+(double)(i+a[0])*h+ex,y=lo[1]+(double)(j+a[1])*h+ey; double u=((x-A.x)*(F.y-A.y)-(y-A.y)*(F.x-A.x))/d0,w=((E.x-A.x)*(y-A.y)-(E.y-A.y)*(x-A.x))/d0; if(u>=0&&w>=0&&u+w<1)col[(size_t)j*m[0]+i].push_back((float)(A.z+u*(E.z-A.z)+w*(F.z-A.z))); } }
    #pragma omp parallel for schedule(dynamic,8)
    for(int j=0;j<m[1];j++)for(int i=0;i<m[0];i++){ auto&cl=col[(size_t)j*m[0]+i]; sort(cl.begin(),cl.end()); size_t s=0; for(int k=0;k<m[2];k++){ float z=lo[2]+(k+a[2])*h; while(s<cl.size()&&cl[s]<z)s++; float r=min(sqrtf(d[((size_t)k*m[1]+j)*m[0]+i]),big); if(s&1)r=-r; float&w=out[((size_t)(k+a[2])*n[1]+(j+a[1]))*n[0]+(i+a[0])]; if(r<w)w=r; } } }
  FILE*g=fopen(v[2],"wb"); fwrite(n,4,3,g); fwrite(lo,4,3,g); fwrite(&h,4,1,g); fwrite(out.data(),4,N,g); fclose(g); size_t in=0; for(float q:out)in+=q<0; printf("sdf %dx%dx%d objects=%d solid=%.3f m3\n",n[0],n[1],n[2],no,in*h*h*h); }
