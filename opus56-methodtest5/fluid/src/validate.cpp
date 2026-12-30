// 核の検算：1) 静水圧 2) ダムブレイク（実験と比べる） 3) 速さの実測
#include "sph.h"
struct Box{V3 lo,hi;bool hasBody=true;
  void two(V3 p,WallHit*o)const{o[0].d=o[1].d=1e9;auto t=[&](float a,V3 m){if(a<o[0].d){o[1]=o[0];o[0]={a,m};}else if(a<o[1].d)o[1]={a,m};};t(p.x-lo.x,{1,0,0});t(hi.x-p.x,{-1,0,0});t(p.y-lo.y,{0,1,0});t(p.z-lo.z,{0,0,1});t(hi.z-p.z,{0,0,-1});}
 WallHit wall(V3 p)const{float d=1e9;V3 n;auto t=[&](float a,V3 m){if(a<d){d=a;n=m;}};t(p.x-lo.x,{1,0,0});t(hi.x-p.x,{-1,0,0});t(p.y-lo.y,{0,1,0});t(p.z-lo.z,{0,0,1});t(hi.z-p.z,{0,0,-1});return{d,n};}
  // 角では二面が効くので、残りの面はまとめて別の壁として返す
  WallHit bodyWall(V3 p)const{WallHit o[2];two(p,o);return o[1];}V3 bodyVel(V3)const{return V3();}V3 bodyCenter()const{return V3();}void advance(double,float){}};
int main(int c,char**v){float dx=c>1?atof(v[1]):.015f;float wv=c>2?atof(v[2]):.5f,wd=c>3?atof(v[3]):.9f,rx=c>4?atof(v[4]):.5f,bt=c>5?atof(v[5]):.12f,eta=c>6?atof(v[6]):.0012f;/* 初期値は本番と同じ */auto kill=[](V3){return false;};int only=c>7?atoi(v[7]):3;
  if(only&1){// 静水：0.6 m 角、深さ 0.45 m
    SphParams p;p.dx=dx*1.6f;float L=round(.6f/p.dx)*p.dx;Box b;b.lo={0,0,0};b.hi={L,1,L};p.lo={-.05f,-.05f,-.05f};p.hi={.65f,.8f,.65f};p.nu=.004f;p.warmV=wv;p.warmD=wd;p.relax=rx;p.beta=bt;if(c>8)p.warmV=atof(v[8]);p.etaD=eta;Sph<Box>s(b,p);for(float x=p.dx/2;x<L;x+=p.dx)for(float y=p.dx/2;y<.45f;y+=p.dx)for(float z=p.dx/2;z<L;z+=p.dx)s.add({x,y,z},{});
    if(c>9)s.P.itD=atoi(v[9]);if(c>10)s.P.minD=atoi(v[10]);if(c>11)s.P.cfl=atof(v[11]);s.P.dtMax=c>12?atof(v[12]):.0013f;if(c>13)s.P.nu=atof(v[13]);
    // 水面の揺れが収まるまで 1.5 秒待ち、続く 1 秒のあいだの平均と揺れ幅で見る（一瞬の値は大きく揺れるので使わない）
    double t0=omp_get_wtime(),sm=0,s2=0,sv=0,tt=0;float vm=0,top=0;while(s.t<2.5&&omp_get_wtime()-t0<90){s.step(kill);if(s.t<1.5)continue;top=0;for(int i=0;i<s.n;i++)top=std::max(top,s.y[i]);
      double a=0,b_=0,ab=0,bb=0,ke=0;int k=0;for(int i=0;i<s.n;i++){V3 q{s.x[i],s.y[i],s.z[i]};float u=len(V3(s.vx[i],s.vy[i],s.vz[i]));ke+=u*u;vm=std::max(vm,u);if(q.x<.12||q.x>.48||q.z<.12||q.z>.48||q.y<.08)continue;double dep=top+p.dx/2-q.y,P=(s.kd[i]+s.kv[i])/s.dt*1000*s.V0/(p.dx*p.dx*p.dx);a+=dep;b_+=P;ab+=dep*P;bb+=dep*dep;k++;}double sl=ab/bb/9810;sm+=sl*s.dt;s2+=sl*sl*s.dt;sv+=ke/s.n*s.dt;tt+=s.dt;}
    sm/=tt;printf("{\"case\":\"hydrostatic\",\"dx\":%.4f,\"particles\":%d,\"p_slope_mean\":%.3f,\"p_slope_sd\":%.3f,\"rms_speed\":%.4f,\"max_speed\":%.3f,\"height_final\":%.4f,\"height_initial\":0.45,\"stat\":",p.dx,s.n,sm,sqrt(std::max(0.,s2/tt-sm*sm)),sqrt(sv/tt),vm,top+p.dx/2);s.statJson(stdout);printf("}\n");fflush(stdout);}
  if(only&2){// ダムブレイク：Lobovský ほか 2014 の寸法（水柱 0.6×0.3×0.15 m、水槽の長さ 1.61 m）
    Box b;b.lo={0,0,0};b.hi={1.61f,3,.15f};SphParams p;p.dx=dx*.8f;p.lo={-.05f,-.05f,-.05f};p.hi={1.66f,1.f,.2f};p.nu=.0008f;p.warmV=wv;p.warmD=wd;p.relax=rx;p.beta=bt;if(c>8)p.warmV=atof(v[8]);p.etaD=eta;p.wallFric=.2f;Sph<Box>s(b,p);for(float x=p.dx/2;x<.6f;x+=p.dx)for(float y=p.dx/2;y<.3f;y+=p.dx)for(float z=p.dx/2;z<.15f;z+=p.dx)s.add({x,y,z},{});
    double t0=omp_get_wtime();printf("{\"case\":\"dambreak\",\"dx\":%.4f,\"particles\":%d,\"T_X\":[",p.dx,s.n);double nt=0;int k=0;float tw=-1;while(s.t<.62&&omp_get_wtime()-t0<40){s.step(kill);float f=0;for(int i=0;i<s.n;i++)f=std::max(f,s.x[i]);f+=p.dx/2;if(s.t>=nt){printf("%s[%.3f,%.3f]",k++?",":"",s.t*sqrt(9.81/.3),(f-.6)/.3);nt+=.04;}if(tw<0&&f>1.60){tw=s.t;break;}}
    printf("],\"arrival_T\":%.3f,\"stat\":",tw*sqrt(9.81/.3));s.statJson(stdout);printf("}\n");}
}
