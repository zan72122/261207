// 水B：木の樋の先から姫の手のひらへ、そして石の鉢へ落ちる細い流れ。場面全体（水A）とは別に、細かい粒で計算する
//   sim_hand <粒間> <終了時刻> <作業フォルダ> <hand_col.msh> [resume=状態] [rec=コマ数] [fps=30] [v=流速]
#include "grid.h"
#include "scene.h"
#include "mesh.h"
#include <sys/stat.h>
using namespace std;
static const V3 LO{.02f,.10f,.42f},HI{.74f,1.26f,1.10f};
struct Hdr{char m[4]={'S','P','H','1'};int n;float dx;double t,th,om;float dt;int pad=0;};
struct Still{SGrid g;bool hasBody=false;WallHit wall(V3 p)const{return g.get(p);}WallHit bodyWall(V3)const{return{1e9f,{0,1,0}};}V3 bodyVel(V3)const{return{};}V3 bodyCenter()const{return{};}void advance(double,float){}};
// 樋（build_scene の spout と同じ寸法）
static const V3 SPT{.470f,1.005f,.649f},SD=norm(V3(-.80f,-.10f,.55f)),SS=norm(cross(SD,V3(0,1,0))),SU=cross(SS,SD);
static float spoutSDF(V3 p){V3 q=p-SPT;float a=dot(q,SD),s=dot(q,SS),u=dot(q,SU);float d=max(fabs(hypot(s,u)-.037f)-.007f,u-.004f);return max(d,max(a,-.62f-a));}
// 鉢（回転体の断面）
static float basinSDF(V3 p){static const sc::P2 B[]={{-.02f,.0f},{.17f,0},{.215f,.035f},{.245f,.12f},{.262f,.20f},{.262f,.225f},{.250f,.238f},{.225f,.236f},{.212f,.22f},{.195f,.15f},{.15f,.085f},{.08f,.068f},{-.02f,.064f}};V3 q=p-V3(.40f,.155f,.76f);return sc::poly({hypot(q.x,q.z),q.y},B,13);}
// 閉じた三角網の距離場：近くだけ正確、符号は x 方向の光線の交差数で決める
static void meshSDF(const Mesh&m,V3 lo,float c,int nx,int ny,int nz,VF&f){f.assign((size_t)nx*ny*nz,.0125f);const float band=.0125f;vector<vector<float>> X((size_t)ny*nz);
  auto tri=[](V3 p,V3 a,V3 b,V3 c){V3 ab=b-a,ac=c-a,ap=p-a;float d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return dot(ap,ap);V3 bp=p-b;float d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return dot(bp,bp);float vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){V3 q=ap-ab*(d1/(d1-d3));return dot(q,q);}V3 cp=p-c;float d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return dot(cp,cp);float vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){V3 q=ap-ac*(d2/(d2-d6));return dot(q,q);}float va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){V3 q=bp-(c-b)*((d4-d3)/((d4-d3)+(d5-d6)));return dot(q,q);}float de=1/(va+vb+vc);V3 q=ap-ab*(vb*de)-ac*(vc*de);return dot(q,q);};
  for(size_t t=0;t<m.i.size();t+=3){V3 a=m.v[m.i[t]].p,b=m.v[m.i[t+1]].p,d=m.v[m.i[t+2]].p;V3 L=(vmin(a,vmin(b,d))-lo)*(1/c),H=(vmax(a,vmax(b,d))-lo)*(1/c);float R=band/c;int i0=max(0,(int)(L.x-R)),i1=min(nx-1,(int)(H.x+R)+1),j0=max(0,(int)(L.y-R)),j1=min(ny-1,(int)(H.y+R)+1),k0=max(0,(int)(L.z-R)),k1=min(nz-1,(int)(H.z+R)+1);if(i0>i1||j0>j1||k0>k1)continue;
    for(int k=k0;k<=k1;k++)for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float&q=f[((size_t)k*ny+j)*nx+i];float e=tri(lo+V3(i,j,k)*c,a,b,d);if(e<q*q)q=sqrt(e);}
    // x 方向の光線
    for(int k=max(0,(int)L.z);k<=min(nz-1,(int)H.z+1);k++)for(int j=max(0,(int)L.y);j<=min(ny-1,(int)H.y+1);j++){float y=lo.y+(j+1e-3f)*c,z=lo.z+(k+1e-3f)*c;float A=(b.y-a.y)*(z-a.z)-(b.z-a.z)*(y-a.y),B=(d.y-b.y)*(z-b.z)-(d.z-b.z)*(y-b.y),C=(a.y-d.y)*(z-d.z)-(a.z-d.z)*(y-d.y);if((A>0&&B>0&&C>0)||(A<0&&B<0&&C<0)){float s=A+B+C;X[(size_t)k*ny+j].push_back((a.x*B+b.x*C+d.x*A)/s);}}}
  for(int k=0;k<nz;k++)for(int j=0;j<ny;j++){auto&v=X[(size_t)k*ny+j];if(v.size()<2)continue;sort(v.begin(),v.end());for(size_t e=0;e+1<v.size();e+=2)for(int i=max(0,(int)ceil((v[e]-lo.x)/c));i<=min(nx-1,(int)((v[e+1]-lo.x)/c));i++){float&q=f[((size_t)k*ny+j)*nx+i];q=-fabs(q);}}}
int main(int c,char**v){float dx=atof(v[1]);double tEnd=atof(v[2]);string W=v[3],HM=v[4],res;int rec=0;double fps=30;float vin=.75f;for(int i=5;i<c;i++){string a=v[i];if(a.rfind("resume=",0)==0)res=a.substr(7);if(a.rfind("rec=",0)==0)rec=stoi(a.substr(4));if(a.rfind("fps=",0)==0)fps=stod(a.substr(4));if(a.rfind("v=",0)==0)vin=stof(a.substr(2));}
  mkdir(W.c_str(),0755);Still w;double T0=omp_get_wtime();const float gc=.0025f;string gf=W+"/wall_25.bin";if(!w.g.load(gf.c_str())){Mesh h;if(!loadMsh(h,HM)){fprintf(stderr,"手の網が読めない\n");return 1;}V3 a=LO-V3(.02f),b=HI+V3(.02f);int nx=(int)ceil((b.x-a.x)/gc)+1,ny=(int)ceil((b.y-a.y)/gc)+1,nz=(int)ceil((b.z-a.z)/gc)+1;VF hd;meshSDF(h,a,gc,nx,ny,nz,hd);fprintf(stderr,"手の距離場 %.1fs\n",omp_get_wtime()-T0);sc::Ground G;G.build();SGrid gg;gg.build(a,b,.0125f,[&](V3 p){return G.eval(p);});
    w.g.build(a,b,gc,[&](V3 p){V3 q=(p-a)*(1/gc);size_t e=((size_t)lrintf(q.z)*ny+lrintf(q.y))*nx+lrintf(q.x);return min(min(basinSDF(p),spoutSDF(p)),min(hd[e],gg.d(p)));});w.g.save(gf.c_str());fprintf(stderr,"距離場 %d×%d×%d %.1fs\n",nx,ny,nz,omp_get_wtime()-T0);}
  SphParams p;p.dx=dx;p.lo=LO;p.hi=HI;p.nu=2e-4f;p.drag=.03f;p.coh=1000*(.004f/dx)*(.004f/dx);p.adh=.62f;p.wallFric=3.0f;p.cfl=.5f;p.beta=.10f;p.etaD=.0012f;p.itD=14;p.itV=2;p.minD=2;p.dtMax=.0012f;Sph<Still> s(w,p);s.airGain=.30f;s.airTau=.5f;Rng r(3);
  if(res.size()){FILE*f=fopen(res.c_str(),"rb");Hdr h;if(!f||!fread(&h,sizeof h,1,f))return 1;vector<float> b((size_t)h.n*7);if(!fread(b.data(),4,b.size(),f))return 1;fclose(f);s.t=h.t;for(int i=0;i<h.n;i++){float*a=&b[(size_t)i*7];s.add({a[0],a[1],a[2]},{a[3],a[4],a[5]},a[6]);}s.dt=s.dtOld=h.dt;}
  else{const V3 bc{.40f,.155f,.76f};for(float y=.21f;y<bc.y+.212f;y+=dx)for(float x=bc.x-.24f;x<bc.x+.24f;x+=dx)for(float z=bc.z-.24f;z<bc.z+.24f;z+=dx){V3 q=V3(x,y,z)+V3(r.r(-.1f,.1f),r.r(-.1f,.1f),r.r(-.1f,.1f))*dx;if(hypot(q.x-bc.x,q.z-bc.z)<.24f&&basinSDF(q)>.45f*dx&&w.g.d(q)>.45f*dx)s.add(q,V3());}}
  fprintf(stderr,"はじめの粒子 %d 凝集 %.0f\n",s.n,p.coh);
  auto save=[&](string f){FILE*o=fopen(f.c_str(),"wb");Hdr h;h.n=s.n;h.dx=dx;h.t=s.t;h.th=0;h.om=0;h.dt=s.dt;fwrite(&h,sizeof h,1,o);vector<float> b((size_t)s.n*7);for(int i=0;i<s.n;i++){float*a=&b[(size_t)i*7];a[0]=s.x[i];a[1]=s.y[i];a[2]=s.z[i];a[3]=s.vx[i];a[4]=s.vy[i];a[5]=s.vz[i];a[6]=s.air[i];}fwrite(b.data(),4,b.size(),o);fclose(o);};
  // 鉢からあふれて外を伝った水は、地面で消す
  auto kill=[](V3 q){return q.y<.165f&&hypot(q.x-.40f,q.z-.76f)>.24f?true:(q.x<LO.x+.01f||q.x>HI.x-.01f||q.z<LO.z+.01f||q.z>HI.z-.01f||q.y<LO.y+.01f);};
  double ea=0,emT=dx/vin,tw0=omp_get_wtime(),tS=s.t,nl=s.t;int fr=0;double nf=s.t;
  while(rec?fr<rec:s.t<tEnd){ea+=s.dt;while(ea>emT){ea-=emT;float a0=-.17f+vin*ea;for(float a=-.03f;a<.03f;a+=dx)for(float u=-.03f;u<-.005f;u+=dx){V3 q=SPT+SD*a0+SS*(a+r.r(-.08f,.08f)*dx)+SU*(u+r.r(-.08f,.08f)*dx);if(w.g.d(q)>.45f*dx)s.add(q,SD*vin);}}
    double tT=rec?nf:1e30;if(rec&&s.t>=nf-1e-7){char f[300];snprintf(f,300,"%s/f%04d.bin",W.c_str(),fr++);save(f);nf+=1/fps;continue;}
    s.step(kill,tT);if(s.t>=nl){nl+=.1;int hand=0;for(int i=0;i<s.n;i++)hand+=s.y[i]>.72f&&s.y[i]<.90f;fprintf(stderr,"t=%.2f n=%d dt=%.2fms it=%d/%d 圧縮=%.3f%% v=%.1f 手のまわりの粒=%d  %.1fs/実秒\n",s.t,s.n,s.dt*1e3,s.lastD,s.lastV,100*s.st.comp/s.st.steps,s.maxV(),hand,(omp_get_wtime()-tw0)/max(1e-6,s.t-tS));}}
  save(W+"/state.bin");FILE*o=fopen((W+(rec?"/stats_rec.json":"/stats_warm.json")).c_str(),"w");fprintf(o,"{\"dx\":%.4f,\"frames\":%d,\"fps\":%.1f,\"solver\":",dx,fr,fps);s.statJson(o);fprintf(o,"}\n");fclose(o);}
