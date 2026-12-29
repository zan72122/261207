// 場面の水を計算する。 sim <dx> <終了時刻> <作業フォルダ> [resume=状態] [split] [rec=コマ数] [phase=羽根1枚あたりのコマ数] [part=up：上の池・樋・水車だけ] [merge=その状態]
#include "world.h"
#include <string>
using namespace std;
static const V3 LO{-5.6f,-1.6f,-5.25f},HI{4.35f,4.2f,4.15f};
struct Hdr{char m[4]={'S','P','H','1'};int n;float dx;double t,th,om;float dt;int pad=0;};
int main(int c,char**v){float dx=atof(v[1]);double tEnd=atof(v[2]);string W=v[3],res;string mrg;bool split=false,up=false;int rec=0,phase=9;double thr=0;for(int i=4;i<c;i++){string a=v[i];if(a.rfind("resume=",0)==0)res=a.substr(7);if(a=="split")split=true;if(a=="part=up")up=true;if(a.rfind("merge=",0)==0)mrg=a.substr(6);if(a.rfind("rec=",0)==0)rec=stoi(a.substr(4));if(a.rfind("phase=",0)==0)phase=stoi(a.substr(6));}
  mkdir(W.c_str(),0755);sc::Ground G;G.build();World w;w.hasBody=true;w.wheelTable();double T0=omp_get_wtime();float gc=max(.02f,dx*.75f);char gf[300];snprintf(gf,300,"%s/wall_%.0f.bin",W.c_str(),gc*1e4);if(!w.g.load(gf)){w.g.build(LO-V3(.1f),HI+V3(.1f),gc,[&](V3 p){return min(G.eval(p),sc::solids(p));});w.g.save(gf);}fprintf(stderr,"距離場 %d×%d×%d %.1fs\n",w.g.nx,w.g.ny,w.g.nz,omp_get_wtime()-T0);
  SphParams p;p.dx=dx;p.lo=LO;p.hi=HI;p.nu=.0016f*(dx/.03f);p.drag=.10f;p.coh=0;p.wallFric=.7f;p.cfl=.6f;p.beta=.12f;p.etaD=.0012f;p.itD=14;p.itV=2;p.minD=2;p.dtMax=.004f;Sph<World> s(w,p);w.om=-.7;w.hold=res.size()?0:5;
  // 上の区画：崖の上の水たまり、樋、水車。水車が満ちるまでの長い助走を、この区画だけで先に済ませて合流させる
  auto upper=[](V3 q){return q.x>-1.55f?q.y>.12f&&q.z<-2.1f:q.y>2.62f;};
  auto spawnable=[&](V3 q){return w.g.d(q)>.45f*dx&&w.bodyWall(q).d>.45f*dx;};
  if(res.size()){FILE*f=fopen(res.c_str(),"rb");Hdr h;if(!f||!fread(&h,sizeof h,1,f))return 1;vector<float> b((size_t)h.n*7);if(!fread(b.data(),4,b.size(),f))return 1;fclose(f);w.th=h.th;w.om=h.om;s.t=split?0:h.t;Rng r(5);for(int i=0;i<h.n;i++){float*a=&b[(size_t)i*7];V3 x{a[0],a[1],a[2]},u{a[3],a[4],a[5]};if(!split){if((mrg.size()&&upper(x))||(up&&!upper(x)))continue;if(w.g.d(x)>-.2f*dx)s.add(x,u,a[6]);continue;}for(int k=0;k<8;k++){V3 o{(k&1?.25f:-.25f)*h.dx,(k&2?.25f:-.25f)*h.dx,(k&4?.25f:-.25f)*h.dx};V3 q=x+o+V3(r.r(-.04f,.04f),r.r(-.04f,.04f),r.r(-.04f,.04f))*h.dx;if(w.g.d(q)>.2f*dx)s.add(q,u,a[6]);}}s.dt=s.dtOld=h.dt*(split?.4f:1);if(mrg.size()){FILE*f=fopen(mrg.c_str(),"rb");Hdr g;if(!f||!fread(&g,sizeof g,1,f))return 1;b.resize((size_t)g.n*7);if(!fread(b.data(),4,b.size(),f))return 1;fclose(f);w.th=g.th;w.om=g.om;int m0=s.n;for(int i=0;i<g.n;i++){float*a=&b[(size_t)i*7];V3 x{a[0],a[1],a[2]};if(upper(x))s.add(x,{a[3],a[4],a[5]},a[6]);}fprintf(stderr,"合流 %d＋%d\n",m0,s.n-m0);}s.st.massOut=0;}
  else{ // はじめの水：池・川・上の水たまりを静かな水で満たす
    const float lv[]={.04f,.04f,.00f,-.44f,-.62f,-.84f,-.9f,-1.1f};Rng r(3);for(float z=LO.z+dx;z<HI.z;z+=dx)for(float y=LO.y+dx;y<3.4f;y+=dx)for(float x=LO.x+dx;x<HI.x;x+=dx){V3 q=V3(x,y,z)+V3(r.r(-.1f,.1f),r.r(-.1f,.1f),r.r(-.1f,.1f))*dx;bool in=false;if(y>2.8f)in=z<-3.f&&y<3.05f&&sc::Ground::basin(q)<-.3f*dx;else{float t;float d=sc::line({x,z},sc::ST,8,t);in=(t<2.02f?(y<.04f&&z<.95f&&x>-4.6f):(d<1.6f&&y<sc::tab(lv,8,t)));if(in&&y<.05f){float hh,ww;hh=sc::Ground::height(x,z,ww);in=y>hh;}}if(in&&spawnable(q))s.add(q,V3());}}
  fprintf(stderr,"はじめの粒子 %d\n",s.n);
  double emitAcc=0;const float vin=1.30f;const double emT=dx/vin;double nextLog=s.t,qF=0,qW=0;auto kill=[&](V3 q){return (up&&!upper(q))||q.x<-5.5f||q.y<-1.5f||q.z>4.05f||q.z<-5.2f;};Rng er(99);
  auto save=[&](string f,bool q16){FILE*o=fopen(f.c_str(),"wb");Hdr h;h.n=s.n;h.dx=dx;h.t=s.t;h.th=w.th;h.om=w.om;h.dt=s.dt;fwrite(&h,sizeof h,1,o);vector<float> b((size_t)s.n*7);for(int i=0;i<s.n;i++){float*a=&b[(size_t)i*7];a[0]=s.x[i];a[1]=s.y[i];a[2]=s.z[i];a[3]=s.vx[i];a[4]=s.vy[i];a[5]=s.vz[i];a[6]=s.air[i];}fwrite(b.data(),4,b.size(),o);fclose(o);(void)q16;};
  FILE*lg=fopen((W+"/log.jsonl").c_str(),"a");int fr=0;const double dth=2*M_PI/sc::NB/phase;double nth=0;if(rec){nth=floor(-w.th/dth)+1;}
  uint32_t born0=s.nid;double tw0=omp_get_wtime(),tS=s.t,wl=tw0;double sumTq=0,sumOm=0,sumT=0;
  while(rec?fr<rec:s.t<tEnd){
    emitAcc+=s.dt;while(emitAcc>emT){emitAcc-=emT;float z=-5.0f+vin*emitAcc;for(float x=-3.6f;x<-1.8f;x+=dx)for(float y=2.8f;y<3.10f;y+=dx){V3 q{x+er.r(-.08f,.08f)*dx,y+er.r(-.08f,.08f)*dx,z};if(sc::Ground::basin(q)<-.45f*dx&&w.g.d(q)>.45f*dx)s.add(q,{0,0,vin});}}
    double tTarget=1e30;if(rec){double rem=(nth*dth+w.th)/max(.05,-w.om);tTarget=s.t+max(rem,1e-5);}
    s.step(kill,tTarget);for(int i=0;i<s.n;i++)if(s.z[i]<-4.8f){s.vx[i]*=.5f;s.vy[i]*=.5f;s.vz[i]=vin;}
    sumTq+=s.torque*s.dt;sumOm+=w.om*s.dt;sumT+=s.dt;
    if(rec&&-w.th>=nth*dth-1e-4){char f[300];snprintf(f,300,"%s/f%04d.bin",W.c_str(),fr++);save(f,true);nth+=1;}
    if(s.t>=nextLog||omp_get_wtime()-wl>20){wl=omp_get_wtime();if(s.t>=nextLog){nextLog+=.25;if(!rec)save(W+"/live.bin",false);}int nf=0,nb=0,fall=0,pool=0;double ke=0,lev=0;int nl=0;float ff=0;for(int i=0;i<s.n;i++){V3 q{s.x[i],s.y[i],s.z[i]};if(fabs(q.z-sc::FZ)<sc::FW&&q.x>.4f&&q.x<.6f&&q.y>2.7f){nf++;ff+=s.vx[i];}if(q.z>-3.0f&&q.x<-1.9f&&q.x>-3.6f&&q.y>.5f&&q.y<2.7f)fall++;if(w.bodyWall(q).d<.3f)nb++;}
      double qf=nf?ff/nf*nf*pow(dx,3)/.2:0; // 樋の流量 m3/s
      fprintf(stderr,"t=%.2f n=%d dt=%.2fms it=%d/%d 圧縮=%.3f%% v=%.1f 樋=%.0fL/s 滝の粒=%d 水車の水=%.0fkg ω=%.2f τ=%.0f  %.1fs/実秒\n",s.t,s.n,s.dt*1e3,s.lastD,s.lastV,100*s.st.comp/s.st.steps,s.maxV(),qf*1e3,fall,nb*pow(dx,3)*1e3,w.om,w.tqAvg,(omp_get_wtime()-tw0)/max(1e-6,s.t-tS));
      fprintf(lg,"{\"t\":%.3f,\"n\":%d,\"dx\":%.4f,\"flume_Lps\":%.1f,\"wheel_water_kg\":%.1f,\"omega\":%.4f,\"torque_Nm\":%.1f,\"iters_density\":%d,\"wall_per_sim_s\":%.1f}\n",s.t,s.n,dx,qf*1e3,nb*pow(dx,3)*1e3,w.om,w.tqAvg,s.lastD,(omp_get_wtime()-tw0)/max(1e-6,s.t-tS));fflush(lg);}
  }
  save(W+"/state.bin",false);FILE*o=fopen((W+(rec?"/stats_rec.json":"/stats_warm.json")).c_str(),"w");fprintf(o,"{\"dx\":%.4f,\"frames\":%d,\"mean_torque_Nm\":%.2f,\"mean_omega\":%.4f,\"mean_power_W\":%.1f,\"solver\":",dx,fr,sumTq/sumT,sumOm/sumT,sumTq/sumT*sumOm/sumT);s.statJson(o);fprintf(o,"}\n");fclose(o);s.statJson(stderr);fprintf(stderr,"\n");
}
