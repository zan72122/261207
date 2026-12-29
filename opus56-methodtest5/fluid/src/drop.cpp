// 表面張力の校正：無重力の水滴を落ち着かせ、凝集力の位置エネルギー U を測る。半径の違う水滴で U/V = -u + 3σ/R に当てはめ、実効の表面張力 σ を出す
//   drop <dx> <coh> <半径1> <半径2> ...
#include "sph.h"
#include <cstdlib>
struct Free{bool hasBody=false;WallHit wall(V3)const{return{1e3f,{0,1,0}};}WallHit bodyWall(V3)const{return{1e9f,{0,1,0}};}V3 bodyVel(V3)const{return{};}V3 bodyCenter()const{return{};}void advance(double,float){}};
static void one(float dx,float R,float coh,double&UV,double&Re,int&n){Free F;SphParams p;p.dx=dx;p.coh=coh;p.nu=2e-4f;p.g=V3(0);p.lo=V3(-1.6f*R-.02f);p.hi=V3(1.6f*R+.02f);p.cfl=.4f;p.dtMax=.0008f;p.beta=.05f;p.itD=20;p.itV=4;p.wallFric=0;Sph<Free> s(F,p);s.airGain=0;Rng r(1);for(float x=-1.5f*R;x<1.5f*R;x+=dx)for(float y=-1.5f*R;y<1.5f*R;y+=dx)for(float z=-1.5f*R;z<1.5f*R;z+=dx){V3 q=V3(x,y,z)+V3(r.r(-.05f,.05f),r.r(-.05f,.05f),r.r(-.05f,.05f))*dx;if(dot(q,q)<R*R)s.add(q,V3());}
  auto kill=[](V3){return false;};while(s.t<.20)s.step(kill,1e30);n=s.n;double V=s.n*std::pow(dx,3);Re=std::cbrt(V*3/(4*M_PI));const double h=2*dx,cn=32/(M_PI*std::pow(h,9))*std::pow(dx,3);
  // 対の位置エネルギー φ(r) = -m ∫_r^h coh·cn·W ds（表にする）
  const int K=2000;std::vector<double> ph(K+1,0);for(int k=K-1;k>=0;k--){double q=(k+.5)*h/K,w=std::pow(h-q,3)*q*q*q;if(2*q<h)w=2*w-std::pow(h,6)/64;ph[k]=ph[k+1]-coh*cn*w*(h/K)*1000*std::pow(dx,3);}
  double U=0;for(int i=0;i<s.n;i++)for(int j=0;j<i;j++){double q=std::sqrt(std::pow(s.x[i]-s.x[j],2)+std::pow(s.y[i]-s.y[j],2)+std::pow(s.z[i]-s.z[j],2));if(q<h)U+=ph[(int)(q/h*K)];}UV=U/V;}
int main(int c,char**v){float dx=atof(v[1]),coh=atof(v[2]);std::vector<double> X,Y;for(int i=3;i<c;i++){double uv,re;int n;one(dx,atof(v[i]),coh,uv,re,n);X.push_back(3/re);Y.push_back(uv);printf("{\"dx\":%.4f,\"coh\":%.1f,\"R\":%.4f,\"n\":%d,\"U_over_V\":%.4f}\n",dx,coh,re,n,uv);}
  double mx=0,my=0,a=0,b=0;int n=X.size();for(int i=0;i<n;i++){mx+=X[i]/n;my+=Y[i]/n;}for(int i=0;i<n;i++){a+=(X[i]-mx)*(Y[i]-my);b+=(X[i]-mx)*(X[i]-mx);}printf("{\"dx\":%.4f,\"coh\":%.1f,\"sigma_eff_N_per_m\":%.4f}\n",dx,coh,a/b);}
