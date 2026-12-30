// 粒子 → 水面の網、しぶきの弾道、霧の濃さ。
//  surface <計算フォルダ> <出力> <壁の距離場> N=<一巡のコマ数> B=<継ぎ目のコマ数> [cell=格子/粒間] [err=間引き誤差 m]
//  水面は Yu & Turk 2013 の異方性カーネル。輪の継ぎ目は「場」の段階で二つの時刻を混ぜてから網にするので、網が途切れない
#include "world.h"
#include "../third_party/meshoptimizer/meshoptimizer.h"
#include <string>
#include <map>
using namespace std;
static float s_iso=.92f;/* 離れた一粒の核の大きさ */static int SFLAG=0;static float STR=2.2f,LAT=.30f,RMIN=.40f,YS=.35f,BUB=.045f;  // 流れの向きの引き伸ばし／横の細り
struct Hdr{char m[4];int n;float dx;double t,th,om;float dt;int pad;};
struct Part{Hdr h;vector<float> b;};
static bool loadF(const string&f,Part&p){FILE*o=fopen(f.c_str(),"rb");if(!o)return false;if(!fread(&p.h,sizeof(Hdr),1,o)){fclose(o);return false;}p.b.resize((size_t)p.h.n*7);bool ok=fread(p.b.data(),4,p.b.size(),o)==p.b.size();fclose(o);return ok;}
static void eig(float a[3][3],float v[3][3],float w[3]){for(int i=0;i<3;i++)for(int j=0;j<3;j++)v[i][j]=i==j;for(int s=0;s<8;s++)for(int p=0;p<2;p++)for(int q=p+1;q<3;q++){if(fabs(a[p][q])<1e-14f)continue;float th=(a[q][q]-a[p][p])/(2*a[p][q]),t=(th>=0?1:-1)/(fabs(th)+sqrt(th*th+1)),c=1/sqrt(t*t+1),si=t*c;for(int k=0;k<3;k++){float x=a[k][p],y=a[k][q];a[k][p]=c*x-si*y;a[k][q]=si*x+c*y;}for(int k=0;k<3;k++){float x=a[p][k],y=a[q][k];a[p][k]=c*x-si*y;a[q][k]=si*x+c*y;}for(int k=0;k<3;k++){float x=v[k][p],y=v[k][q];v[k][p]=c*x-si*y;v[k][q]=si*x+c*y;}}for(int i=0;i<3;i++)w[i]=a[i][i];}
// 粒子の集まりと近傍探索
struct Set{int n=0;float dx,R,iR;V3 lo;int nx,ny,nz;vector<int> cs;VF x,y,z,vx,vy,vz,air,rho,cx,cy,cz;vector<float> G;/*6*/VF ext;
  void build(const Part&p,V3 l,V3 hi){n=p.h.n;dx=p.h.dx;R=3*dx;iR=1/R;lo=l;nx=(int)((hi.x-lo.x)*iR)+3;ny=(int)((hi.y-lo.y)*iR)+3;nz=(int)((hi.z-lo.z)*iR)+3;cs.assign((size_t)nx*ny*nz+2,0);vector<int>c(n),o(n);for(int i=0;i<n;i++){const float*b=&p.b[i*7ul];c[i]=ci(V3(b[0],b[1],b[2]));cs[c[i]+1]++;}for(size_t i=0;i+1<cs.size();i++)cs[i+1]+=cs[i];vector<int>s(cs.begin(),cs.end());for(int i=0;i<n;i++)o[s[c[i]]++]=i;for(VF*a:{&x,&y,&z,&vx,&vy,&vz,&air,&rho,&cx,&cy,&cz,&ext})a->resize(n);for(int i=0;i<n;i++){const float*b=&p.b[o[i]*7ul];x[i]=b[0];y[i]=b[1];z[i]=b[2];vx[i]=b[3];vy[i]=b[4];vz[i]=b[5];air[i]=b[6];}G.resize(n*6ul);}
  int ci(V3 p)const{auto k=[](float a,int m){return min(max((int)a+1,1),m-2);};return (k((p.z-lo.z)*iR,nz)*ny+k((p.y-lo.y)*iR,ny))*nx+k((p.x-lo.x)*iR,nx);}
  template<class F> void near(V3 p,F f)const{int c=ci(p);for(int l=-1;l<=1;l++)for(int j=-1;j<=1;j++){int q=c+(l*ny+j)*nx;for(int i=cs[q-1];i<cs[q+2];i++){float a=p.x-x[i],b=p.y-y[i],d=p.z-z[i],r2=a*a+b*b+d*d;if(r2<R*R)f(i,a,b,d,r2);}}}
  // 空気の量と速度を、まわりの粒と平均する。一粒ごとのばらつきが、白い点やのこぎり状の帯になって見えるのを防ぐ
  void calm(int it){VF a(n),b(n),d(n),e(n);for(int k=0;k<it;k++){
    PAR(omp parallel for schedule(dynamic,512))
    for(int i=0;i<n;i++){float W=0,s=0,u=0,v=0,w_=0;near({x[i],y[i],z[i]},[&](int j,float,float,float,float r2){float w=1-sqrt(r2)*iR;w*=w;W+=w;s+=w*air[j];u+=w*vx[j];v+=w*vy[j];w_+=w*vz[j];});a[i]=s/W;b[i]=mix(vx[i],u/W,.6f);d[i]=mix(vy[i],v/W,.6f);e[i]=mix(vz[i],w_/W,.6f);}
    air.swap(a);vx.swap(b);vy.swap(d);vz.swap(e);}}
  void aniso(){const float h=2*dx,sig=21.f/(2*3.14159265f*h*h*h),V0=dx*dx*dx;
    PAR(omp parallel for schedule(dynamic,512))
    for(int i=0;i<n;i++){V3 p{x[i],y[i],z[i]};float W=0,r=0;V3 m;int nn=0;near(p,[&](int j,float a,float b,float c,float r2){float q=sqrt(r2);float u=q*iR,w=1-u*u*u;W+=w;m+=V3(x[j],y[j],z[j])*w;nn++;if(q<h){float o=1-q/h;r+=o*o*o*o*(5-4*o);}});m=m/W;rho[i]=r*sig*V0;float C[3][3]={},V[3][3],e[3];near(p,[&](int j,float,float,float,float r2){float u=sqrt(r2)*iR,w=(1-u*u*u)/W;V3 d=V3(x[j],y[j],z[j])-m;float D[3]={d.x,d.y,d.z};for(int a=0;a<3;a++)for(int b=0;b<3;b++)C[a][b]+=w*D[a]*D[b];});
      float s0=dx*1.18f;V3 u{vx[i],vy[i],vz[i]};float sp=len(u),ff=ss(1.4f,3.6f,sp)*(1-ss(.80f,1.05f,rho[i]));u=u/max(sp,1e-6f);
      // 落ちる水では、粒が横一列に並んで縦に間のびする。流れの向きの散らばりを外して核の形を決めないと、列ごとに横へつながって梯子に見える
      if(ff>.01f){float U[3]={u.x,u.y,u.z},Q[3][3],T[3][3];for(int a=0;a<3;a++)for(int b=0;b<3;b++)Q[a][b]=(a==b)-U[a]*U[b];for(int a=0;a<3;a++)for(int b=0;b<3;b++){T[a][b]=0;for(int c=0;c<3;c++)T[a][b]+=Q[a][c]*C[c][b];}for(int a=0;a<3;a++)for(int b=0;b<3;b++){float o=0;for(int c=0;c<3;c++)o+=T[a][c]*Q[c][b];C[a][b]=mix(C[a][b],o+s0*s0*U[a]*U[b],ff);}}
      eig(C,V,e);/* 一様に詰まった時の広がり s0 */float k[3];float mx=max(e[0],max(e[1],e[2]));float full=ss(4,16,nn);for(int a=0;a<3;a++){float q=sqrt(max(e[a],mx/12.f))/s0;q=clampf(q,.50f,1.45f);k[a]=mix(s_iso,q,full);}
      float vol=k[0]*k[1]*k[2];float f=vol>1.35f?cbrt(1.35f/vol):1;for(int a=0;a<3;a++)k[a]=1/(k[a]*f);auto E=[&](int a,int b){return V[a][0]*V[b][0]*k[0]+V[a][1]*V[b][1]*k[1]+V[a][2]*V[b][2]*k[2];};float M[3][3];for(int a=0;a<3;a++)for(int b=0;b<3;b++)M[a][b]=E(a,b);float ex=1/min(k[0],min(k[1],k[2]));
      // 落ちる薄い水は、一粒が受け持つ水を流れの向きへ引き伸ばす。粒間より薄い膜が、網目ではなく縦の筋に見えるようにする（体積は変えない）
      if(ff>.01f){float st=1+STR*ff*(1+.6f*ss(3.f,7.f,sp)),al=1/st,be=pow(st,LAT);float D[3][3];float U[3]={u.x,u.y,u.z};for(int a=0;a<3;a++)for(int b=0;b<3;b++)D[a][b]=(a==b?be:0)+(al-be)*U[a]*U[b];float T[3][3];for(int a=0;a<3;a++)for(int b=0;b<3;b++){T[a][b]=0;for(int c=0;c<3;c++)T[a][b]+=D[a][c]*M[c][b];}for(int a=0;a<3;a++)for(int b=0;b<3;b++){M[a][b]=0;for(int c=0;c<3;c++)M[a][b]+=T[a][c]*D[c][b];}for(int a=0;a<3;a++)for(int b=0;b<a;b++)M[a][b]=M[b][a]=.5f*(M[a][b]+M[b][a]);ex*=st;}
      float*g=&G[i*6ul];g[0]=M[0][0];g[1]=M[1][1];g[2]=M[2][2];g[3]=M[0][1];g[4]=M[0][2];g[5]=M[1][2];ext[i]=ex;V3 sh=(m-p)*(.88f*full);sh=sh-u*(dot(sh,u)*ff);sh=sh*(1-.4f*ff);cx[i]=p.x+sh.x;cy[i]=p.y+sh.y;cz[i]=p.z+sh.z;}}
};
static float g_cell,g_cy;/* 格子：横は細かく、縦は粗く。落ちる水は薄い膜が縦に長いので、横の細かさだけが効く */static V3 g_lo;static int NX,NY,NZ;static VF phi;
static inline size_t at(int i,int j,int k){return ((size_t)k*NY+j)*NX+i;}
static void splat(const Set&s,float wt){const float h=2*s.dx,sig=21.f/(2*3.14159265f*h*h*h),V0=s.dx*s.dx*s.dx;float ic=1/g_cell,icy=1/g_cy;int slab=(int)ceil(2*h*1.5f*(1+1.6f*STR)*ic)+2;int ns=NZ/slab+1;vector<vector<int>>bin(ns);for(int i=0;i<s.n;i++){int k=(int)((s.cz[i]-g_lo.z)*ic);if(k<0||k>=NZ)continue;bin[k/slab].push_back(i);}
  for(int par=0;par<2;par++){
    PAR(omp parallel for schedule(dynamic,1))
    for(int b=par;b<ns;b+=2)for(int i:bin[b]){const float*G=&s.G[i*6ul];float r=h*s.ext[i];V3 c{s.cx[i],s.cy[i],s.cz[i]};V3 q=(c-g_lo)*ic;q.y=(c.y-g_lo.y)*icy;float R=r*ic,Ry=r*icy;int i0=max(0,(int)ceil(q.x-R)),i1=min(NX-1,(int)(q.x+R)),j0=max(0,(int)ceil(q.y-Ry)),j1=min(NY-1,(int)(q.y+Ry)),k0=max(0,(int)ceil(q.z-R)),k1=min(NZ-1,(int)(q.z+R));float det=G[0]*(G[1]*G[2]-G[5]*G[5])-G[3]*(G[3]*G[2]-G[5]*G[4])+G[4]*(G[3]*G[5]-G[1]*G[4]);float A=wt*sig*det*V0/max(RMIN,s.rho[i]),ih=1/h;
      for(int k=k0;k<=k1;k++)for(int j=j0;j<=j1;j++){float dy=g_lo.y+j*g_cy-c.y,dz=g_lo.z+k*g_cell-c.z;float*o=&phi[at(0,j,k)];float bx=G[3]*dy+G[4]*dz,by=G[1]*dy+G[5]*dz,bz=G[5]*dy+G[2]*dz;
        #pragma omp simd
        for(int l=i0;l<=i1;l++){float dx=g_lo.x+l*g_cell-c.x;float X=G[0]*dx+bx,Y=G[3]*dx+by,Z=G[4]*dx+bz;float o1=1-sqrtf(X*X+Y*Y+Z*Z)*ih;o1=o1>0?o1:0;o[l]+=A*o1*o1*o1*o1*(5-4*o1);}}}}}
static float phiAt(V3 p){V3 q=(p-g_lo)*(1/g_cell);q.y=(p.y-g_lo.y)/g_cy;if(q.x<0||q.y<0||q.z<0||q.x>=NX-1||q.y>=NY-1||q.z>=NZ-1)return 0;int i=q.x,j=q.y,k=q.z;float u=q.x-i,v=q.y-j,w=q.z-k;return mix(mix(mix(phi[at(i,j,k)],phi[at(i+1,j,k)],u),mix(phi[at(i,j+1,k)],phi[at(i+1,j+1,k)],u),v),mix(mix(phi[at(i,j,k+1)],phi[at(i+1,j,k+1)],u),mix(phi[at(i,j+1,k+1)],phi[at(i+1,j+1,k+1)],u),v),w);}
struct Vtx{uint16_t p[3];uint8_t air,wet;int16_t n[2];int8_t v[3];uint8_t th;};static_assert(sizeof(Vtx)==16);
static void oct(V3 n,int16_t*o){float s=fabs(n.x)+fabs(n.y)+fabs(n.z);float a=n.x/s,b=n.y/s;if(n.z<0){float c=(1-fabs(b))*(a>=0?1:-1),d=(1-fabs(a))*(b>=0?1:-1);a=c;b=d;}o[0]=lrintf(a*32767);o[1]=lrintf(b*32767);}
struct Drop{float x,y,z,vx,vy,vz,t0,life,r;};
int main(int c,char**v){string W=v[1],O=v[2];int N=0,B=0;float cr=.8f,cy_=0,err=.0012f,mg=.05f;for(int i=4;i<c;i++){string a=v[i];if(a[0]=='N')N=stoi(a.substr(2));if(a[0]=='B')B=stoi(a.substr(2));if(a.rfind("cell=",0)==0)cr=stof(a.substr(5));if(a.rfind("fl=",0)==0)SFLAG=stoi(a.substr(3));if(a.rfind("ys=",0)==0)YS=stof(a.substr(3));if(a.rfind("cy=",0)==0)cy_=stof(a.substr(3));if(a.rfind("err=",0)==0)err=stof(a.substr(4));if(a.rfind("mg=",0)==0)mg=stof(a.substr(3));if(a.rfind("str=",0)==0)STR=stof(a.substr(4));if(a.rfind("lat=",0)==0)LAT=stof(a.substr(4));}
  mkdir(O.c_str(),0755);SGrid wall;if(!wall.load(v[3]))return 1;World wh;wh.wheelTable();Part P;char fn[400];auto fname=[&](int k){snprintf(fn,400,"%s/f%04d.bin",W.c_str(),k);return string(fn);};if(!loadF(fname(0),P))return 1;float dx=P.h.dx;g_cell=cr*dx;g_cy=(cy_>0?cy_:cr)*dx;double T0=P.h.t;Part Pe;loadF(fname(N),Pe);double Ttot=Pe.h.t-T0;double thA=P.h.th;
  g_lo=wall.lo+V3(mg);V3 hi=wall.lo+V3(wall.nx-1,wall.ny-1,wall.nz-1)*wall.c-V3(mg);hi.y=min(hi.y,3.7f);const float SC_=max(hi.x-g_lo.x,max(hi.y-g_lo.y,hi.z-g_lo.z));NX=(hi.x-g_lo.x)/g_cell;NY=(hi.y-g_lo.y)/g_cy;NZ=(hi.z-g_lo.z)/g_cell;phi.resize((size_t)NX*NY*NZ);fprintf(stderr,"格子 %d×%d×%d  一巡 %.3f 秒 %d コマ\n",NX,NY,NZ,Ttot,N);
  // 池の水位が一巡のあいだにわずかに上がり（下がり）続けていると、継ぎ目で水面が沈んで見える。頭と終わりの水位の差を測り、池の中だけ直線で差し引く
  auto level=[&](const Part&p){static const float q[5][2]={{-1.2f,-1.3f},{-.9f,-.3f},{1.6f,-2.2f},{-1.95f,.4f},{-3.0f,-.6f}};double s=0;int k=0;for(auto&c:q){vector<float> h;for(int i=0;i<p.h.n;i++){const float*b=&p.b[i*7ul];if(fabs(b[0]-c[0])<.12f&&fabs(b[2]-c[1])<.12f&&b[1]<.5f)h.push_back(b[1]);}if(h.size()<20)continue;size_t m=h.size()*95/100;nth_element(h.begin(),h.begin()+m,h.end());s+=h[m];k++;}return k?s/k:0.;};
  double drift=0;if(SC_>3&&B>0){int m=0;for(int e=0;e<B;e+=4){Part a,b;if(loadF(fname(e),a)&&loadF(fname(N+e),b)){drift+=level(b)-level(a);m++;}}if(m)drift/=m;fprintf(stderr,"一巡での池の水位の上がり %.1f mm（差し引く）\n",drift*1e3);}
  auto detrend=[&](Part&p,double f){if(drift==0)return;for(int i=0;i<p.h.n;i++){float*b=&p.b[i*7ul];float m=ss(.55f,.25f,b[1])*ss(1.0f,.5f,b[2])*ss(-4.9f,-4.4f,b[0]);b[1]-=(float)(drift*(f/N-.5))*m;}};
  VF tm(N+1);vector<Drop> drops;const int MX=72,MY=44,MZ=60;VF mist(MX*MY*MZ,0);if(SC_<3)s_iso=.46f;V3 mlo{-5.4f,-.3f,-3.6f},mhi{3.4f,3.7f,3.8f};long tv=0,tt=0,tb=0,rawT=0;FILE*meta=fopen((O+"/frames.json").c_str(),"w");fprintf(meta,"{\"loop_s\":%.5f,\"th0\":%.5f,\"dx\":%.4f,\"cell\":%.5f,\"frames\":[",Ttot,thA,dx,g_cell);double tw=omp_get_wtime();
  for(int f=0;f<N;f++){Part Q;if(!loadF(fname(f),P))return 1;float w=1;bool mixb=f<B;if(mixb){float u=(f+.5f)/B;w=u*u*(3-2*u);if(!loadF(fname(f+N),Q))mixb=false;else detrend(Q,f+N);}detrend(P,f);double tf=P.h.t-T0;tm[f]=tf;
    Set a,b;a.build(P,g_lo-V3(.2f),hi+V3(.2f));a.aniso();if(mixb){b.build(Q,g_lo-V3(.2f),hi+V3(.2f));b.aniso();}
    // 岸へ跳ねて孤立した粒は、土に染みたとみなして水面にしない（描くと雪の塊に見える）
    auto soak=[&](Set&s){if(SC_<3)return;PAR(omp parallel for schedule(static))for(int i=0;i<s.n;i++)if(s.rho[i]<.72f){V3 p{s.x[i],s.y[i],s.z[i]};if(s.vx[i]*s.vx[i]+s.vy[i]*s.vy[i]+s.vz[i]*s.vz[i]>9.f)continue;float d=wall.d(p);if(d<1.7f*s.dx&&wall.get(p).n.y>.5f)s.cz[i]=-1e9f;}};soak(a);if(mixb)soak(b);
    fill(phi.begin(),phi.end(),0.f);splat(a,w);if(mixb)splat(b,1-w);VF rawA=a.air,rvx=a.vx,rvy=a.vy,rvz=a.vz;if(SC_>3){a.calm(3);if(mixb)b.calm(3);}
    // 壁ぎわ：壁に食い込む側の不足を補い、水面が石の縁まで届くようにする
    const float h=2*dx;
    PAR(omp parallel for schedule(dynamic,2))
    for(int k=0;k<NZ;k++)for(int j=0;j<NY;j++)for(int i=0;i<NX;i++){float&q=phi[at(i,j,k)];if(q<.02f)continue;V3 p=g_lo+V3(i*g_cell,j*g_cy,k*g_cell);float d=wall.d(p);if(d<h){float u=clampf(d/h,-.05f,1);float Bd=.5f*(1-u)*(1-u)*(1-u)*(1+.6f*u);q/=(1-min(.55f,Bd*1.05f));}}
    // サーフェスネット
    const float iso=.5f;vector<int> id((size_t)NX*NY*2,-1);vector<V3> vp;vector<unsigned> ix;vector<vector<V3>> vs(NZ);vector<vector<int>> ci(NZ);
    PAR(omp parallel for schedule(dynamic,2))
    for(int k=0;k<NZ-1;k++)for(int j=0;j<NY-1;j++)for(int i=0;i<NX-1;i++){float q[8];int m=0;for(int e=0;e<8;e++){q[e]=phi[at(i+(e&1),j+(e>>1&1),k+(e>>2))];m|=(q[e]>iso)<<e;}if(m==0||m==255)continue;V3 s;int cnt=0;for(int e=0;e<8;e++)for(int d=0;d<3;d++)if(!(e>>d&1)){int g=e|1<<d;if((q[e]>iso)!=(q[g]>iso)){float t=(iso-q[e])/(q[g]-q[e]);V3 a_{float(e&1),float(e>>1&1),float(e>>2)};(d==0?a_.x:d==1?a_.y:a_.z)+=t;s+=a_;cnt++;}}{V3 o_=V3(i,j,k)+s/cnt;vs[k].push_back(g_lo+V3(o_.x*g_cell,o_.y*g_cy,o_.z*g_cell));}ci[k].push_back(j*NX+i);}
    vector<int> off(NZ+1,0);for(int k=0;k<NZ;k++)off[k+1]=off[k]+vs[k].size();vp.resize(off[NZ]);for(int k=0;k<NZ;k++)copy(vs[k].begin(),vs[k].end(),vp.begin()+off[k]);
    vector<int> l0(NX*NY,-1),l1(NX*NY,-1);for(int k=0;k<NZ-1;k++){swap(l0,l1);fill(l1.begin(),l1.end(),-1);for(size_t q=0;q<ci[k].size();q++)l1[ci[k][q]]=off[k]+q;for(size_t q=0;q<ci[k].size();q++){int i=ci[k][q]%NX,j=ci[k][q]/NX;if(!i||!j)continue;auto V=[&](int a,int b,int cc){return cc?l0[(j-b)*NX+i-a]:l1[(j-b)*NX+i-a];};auto quad=[&](int a,int b,int cc,int d,bool fl){if(a<0||b<0||cc<0||d<0)return;if(fl)swap(b,d);unsigned t[6]={(unsigned)a,(unsigned)b,(unsigned)cc,(unsigned)a,(unsigned)cc,(unsigned)d};ix.insert(ix.end(),t,t+6);};bool s0=phi[at(i,j,k)]>iso;if(k>0&&s0!=(phi[at(i+1,j,k)]>iso))quad(V(0,0,0),V(0,1,0),V(0,1,1),V(0,0,1),!s0);if(k>0&&s0!=(phi[at(i,j+1,k)]>iso))quad(V(0,0,0),V(0,0,1),V(1,0,1),V(1,0,0),!s0);if(s0!=(phi[at(i,j,k+1)]>iso))quad(V(0,0,0),V(1,0,0),V(1,1,0),V(0,1,0),!s0);}}
    int nv=vp.size();rawT+=ix.size()/3;
    // ならし：粒の大きさより細かい凹凸だけを取る（Taubin。体積を保つ）
    {vector<vector<int>>dummy;vector<int> deg(nv,0);vector<V3> ac(nv);const int nit=g_cell<.6f*dx?10:6;for(int it=0;it<nit;it++){fill(ac.begin(),ac.end(),V3());fill(deg.begin(),deg.end(),0);for(size_t t=0;t<ix.size();t+=3)for(int e=0;e<3;e++){unsigned p=ix[t+e],q=ix[t+(e+1)%3];ac[p]+=vp[q];ac[q]+=vp[p];deg[p]++;deg[q]++;}float l=it%2?-.52f:.50f;for(int i=0;i<nv;i++)if(deg[i])vp[i]+=(ac[i]/deg[i]-vp[i])*l;}}
    // 川底に貼りつく裏面を捨てる
    vector<float> dw(nv);vector<V3> nr(nv),nm(nv);
    PAR(omp parallel for schedule(dynamic,1024))
    for(int i=0;i<nv;i++){WallHit w_=wall.get(vp[i]);dw[i]=w_.d;nr[i]=w_.n;float e=g_cell*.75f;V3 g{phiAt(vp[i]+V3(e,0,0))-phiAt(vp[i]-V3(e,0,0)),phiAt(vp[i]+V3(0,e,0))-phiAt(vp[i]-V3(0,e,0)),phiAt(vp[i]+V3(0,0,e))-phiAt(vp[i]-V3(0,0,e))};nm[i]=norm(-g);}
    // 泡の厚み：水の柱に含まれる空気の量を、真下まで足した地図（m）。計算では泡が浮かび上がる動きを省いているので、水面の白さはこの量で決める
    const float bc=.05f;const int BX=(hi.x-g_lo.x)/bc+2,BZ=(hi.z-g_lo.z)/bc+2;VF bub((size_t)BX*BZ,0);auto addB=[&](const Set&s,float wt){const float V=s.dx*s.dx*s.dx/(bc*bc);for(int i=0;i<s.n;i++){if(s.y[i]>.30f)continue;int I=(s.x[i]-g_lo.x)/bc,K=(s.z[i]-g_lo.z)/bc;if(I>=0&&K>=0&&I<BX&&K<BZ)bub[(size_t)K*BX+I]+=wt*s.air[i]*V;}};if(SC_>3){addB(a,w);if(mixb)addB(b,1-w);for(int it=0;it<9;it++){VF g=bub;for(int K=1;K+1<BZ;K++)for(int I=1;I+1<BX;I++){size_t q=(size_t)K*BX+I;bub[q]=.25f*g[q]+.125f*(g[q-1]+g[q+1]+g[q-BX]+g[q+BX])+.0625f*(g[q-BX-1]+g[q-BX+1]+g[q+BX-1]+g[q+BX+1]);}}}
    auto bubAt=[&](V3 p){float x=clampf((p.x-g_lo.x)/bc-.5f,0,BX-1.01f),z=clampf((p.z-g_lo.z)/bc-.5f,0,BZ-1.01f);int I=x,K=z;float u=x-I,v_=z-K;const float*q=&bub[(size_t)K*BX+I];return mix(mix(q[0],q[1],u),mix(q[BX],q[BX+1],u),v_);};
    size_t o=0;for(size_t t=0;t<ix.size();t+=3){unsigned p=ix[t],q=ix[t+1],r=ix[t+2];bool hid=true;for(unsigned e:{p,q,r})hid=hid&&dw[e]<.45f*dx&&dot(nm[e],nr[e])<-.25f;if(dw[p]<-.6f*dx&&dw[q]<-.6f*dx&&dw[r]<-.6f*dx)hid=true;if(!hid){ix[o++]=p;ix[o++]=q;ix[o++]=r;}}ix.resize(o);
    // 網の法線（面積重み）と場の勾配を半分ずつ
    {vector<V3> an(nv);for(size_t t=0;t<ix.size();t+=3){V3 q=cross(vp[ix[t+1]]-vp[ix[t]],vp[ix[t+2]]-vp[ix[t]]);for(int e=0;e<3;e++)an[ix[t+e]]+=q;}for(int i=0;i<nv;i++)if(dot(an[i],an[i])>0){V3 q=norm(an[i]);nm[i]=norm(q*.75f+nm[i]*.25f);}}
    // 間引き
    vector<float> at_((size_t)nv*3);for(int i=0;i<nv;i++){at_[i*3ul]=nm[i].x;at_[i*3ul+1]=nm[i].y;at_[i*3ul+2]=nm[i].z;}float aw[3]={.012f,.012f,.012f};vector<unsigned> sx(ix.size());float re;// 落ちる水の高さでは縦のずれが目に付かない。縦を縮めた空間で間引くと、三角が縦長に残って数が減る
    vector<V3> sq=vp;if(SC_>3)for(auto&q:sq)q.y=q.y<.30f?q.y:q.y<2.60f?.30f+(q.y-.30f)*YS:q.y-2.30f*(1-YS);
    size_t m=meshopt_simplifyWithAttributes(sx.data(),ix.data(),ix.size(),&sq[0].x,nv,12,at_.data(),12,aw,3,nullptr,ix.size()/60,err,meshopt_SimplifyErrorAbsolute|SFLAG,&re);sx.resize(m);
    vector<unsigned> rm(nv);size_t uv=meshopt_optimizeVertexFetchRemap(rm.data(),sx.data(),m,nv);vector<Vtx> out(uv);
    // 頂点の属性：空気・速度（二つの時刻を同じ割合で混ぜる）
    PAR(omp parallel for schedule(dynamic,512))
    for(int i=0;i<nv;i++){if(rm[i]==~0u)continue;Vtx&o=out[rm[i]];V3 p=vp[i];float sw=1e-6f,sa=0;V3 su;auto ga=[&](const Set&s,float wt){s.near(p,[&](int j,float,float,float,float r2){float u=1-sqrt(r2)*s.iR;float q=wt*u*u*u;sw+=q;sa+=q*s.air[j];su+=V3(s.vx[j],s.vy[j],s.vz[j])*q;});};ga(a,w);if(mixb)ga(b,1-w);sa/=sw;su=su/sw;if(SC_>3&&p.y<.30f){
      // 浅くて速い流れ：粒より細かい乱れは計算に出ないので、速さと深さの比（フルード数）から、巻き込む泡を補う
      float dp=max(.012f,dw[i]),fr=len(su)/sqrt(9.81f*dp);sa*=mix(1.f,ss(.008f,.055f,dw[i]),1-ss(.8f,2.f,len(su)));/* 岸に残った薄い水は泡立たない */float rough=ss(1.5f,3.9f,fr)*ss(.75f,1.9f,len(su))*.42f;
      sa=max(sa+rough*(1-sa),(1-exp(-bubAt(p)/BUB))*.55f*ss(.0f,.5f,nm[i].y)*ss(.012f,.09f,dw[i]));}
      if(SC_>3&&p.x>.95f&&p.y>.35f){float hit=ss(.95f,1.35f,p.x)*(1-ss(2.35f,2.75f,p.y));sa=max(sa,hit*(.34f+.30f*ss(.6f,2.6f,len(su))));}/* 水車の羽根に打たれた水は、羽根の縁で砕けて泡を含む。粒より細かい砕け方は計算に出ないので補う */
      if(SC_>3&&p.x>2.9f&&p.y<1.2f)sa*=mix(1.f,.10f+.90f*ss(.03f,.09f,dw[i]),ss(3.0f,3.4f,p.x));/* 水車の裏の岸を伝う薄い水 */V3 u=(p-g_lo)*(1/SC_);for(int e=0;e<3;e++)o.p[e]=(uint16_t)clampf((e==0?u.x:e==1?u.y:u.z)*65535.f+.5f,0,65535);o.air=(uint8_t)(clampf(sa,0,1)*255);o.wet=(uint8_t)clampf(dw[i]/.1f*255,0,255);oct(nm[i],o.n);float vv[3]={su.x,su.y,su.z};for(int e=0;e<3;e++)o.v[e]=(int8_t)clampf(vv[e]*12.f,-127,127);o.th=0;
      // 目に見えない細かさの桁を丸める（位置 約 1 mm、向き 約 0.2 度、速さ 0.17 m/s）。束の大きさが 4 割ほど減る
      {const int ps=SC_>3?8:2;for(int e=0;e<3;e++)o.p[e]=min(65535/ps*ps,(o.p[e]+ps/2)/ps*ps);for(int e=0;e<2;e++)o.n[e]=(int16_t)clampf(lrintf(o.n[e]/128.f)*128.f,-32640,32640);for(int e=0;e<3;e++)o.v[e]=(int8_t)(lrintf(o.v[e]/2.f)*2);o.air=(uint8_t)min(255,(o.air+2)/4*4);o.wet=(uint8_t)min(255,(o.wet+4)/8*8);}}
    for(auto&q:sx)q=rm[q];meshopt_optimizeVertexCache(sx.data(),sx.data(),m,uv);{vector<unsigned> r2(uv);meshopt_optimizeVertexFetchRemap(r2.data(),sx.data(),m,uv);vector<Vtx> o2(uv);for(size_t i=0;i<uv;i++)o2[r2[i]]=out[i];for(auto&q:sx)q=r2[q];out.swap(o2);}
    vector<unsigned char> eb(meshopt_encodeVertexBufferBound(uv,16)),ei(meshopt_encodeIndexBufferBound(m,uv));eb.resize(meshopt_encodeVertexBuffer(eb.data(),eb.size(),out.data(),uv,16));ei.resize(meshopt_encodeIndexBuffer(ei.data(),ei.size(),sx.data(),m));
    snprintf(fn,400,"%s/w%03d.bin",O.c_str(),f);FILE*oo=fopen(fn,"wb");fwrite(eb.data(),1,eb.size(),oo);fwrite(ei.data(),1,ei.size(),oo);fclose(oo);
    fprintf(meta,"%s{\"t\":%.5f,\"th\":%.5f,\"nv\":%zu,\"ni\":%zu,\"vb\":%zu,\"ib\":%zu,\"particles\":%d}",f?",":"",tf,P.h.th-thA,uv,m,eb.size(),ei.size(),P.h.n);tv+=uv;tt+=m/3;tb+=eb.size()+ei.size();
    // しぶき：空気を巻き込んだ速い水の表面から、細かい粒を放つ。以後は弾道（空気抵抗つき）で、水か石に当たるまで
    {Rng r(f*131+7);float fdt=Ttot/N;const float kd=.9f;for(int i=0;i<a.n;i++){V3 u{rvx[i],rvy[i],rvz[i]};float sp=len(u);V3 p0{a.x[i],a.y[i],a.z[i]};if(p0.z<-3.35f&&p0.y>2.6f)continue;float ex=1-ss(.5f,.95f,a.rho[i]);float e=ex*ss(1.6f,5.f,sp)*(.25f+rawA[i]);bool hit=p0.y<.30f&&sp>2&&SC_>3;float lam=e*fdt*pow(dx/.02f,3)*(hit?9.f:3.f)*(f<B?w:1);int k=(int)lam+(r.f()<lam-(int)lam);for(int q=0;q<k;q++){Drop d;float back=r.f()*fdt;V3 rd{r.g(),r.g(),r.g()};bool sp_=p0.y<.35f||r.f()<.06f;V3 vv=u*r.r(.8f,1.1f)+rd*(sp*(sp_?.10f:.03f));if(p0.y<.30f&&sp>2){/* 水面を打って王冠のように跳ねる：低い粒ほど多い */float q_=r.f();vv.y=sp*(.10f+.42f*q_*q_);float th_=r.r(0,6.2832f),ro_=sp*r.r(.05f,.22f);vv.x=u.x*.35f+cos(th_)*ro_;vv.z=u.z*.35f+sin(th_)*ro_+.15f;}V3 pp=p0+V3(r.r(-.7f,.7f),r.r(-.7f,.7f),r.r(-.7f,.7f))*dx-u*back;d.r=hit?.0010f+.0036f*pow(r.f(),3.f):.0012f+.0038f*pow(r.f(),2.6f);
          // 着水・着石まで進める（描画と同じ閉じた式）
          float vt=9.81f/kd;float L=0;for(float t=.02f;t<1.1f;t+=.02f){float E=(1-exp(-kd*t))/kd;V3 x{pp.x+vv.x*E,pp.y+(vv.y+vt)*E-vt*t,pp.z+vv.z*E};L=t;if(wall.d(x)<.0f||(t>.05f&&phiAt(x)>.45f&&x.y<.3f)||x.y<-1.4f)break;}
          if(L<.06f||wall.d(pp)<0)continue;d.x=pp.x;d.y=pp.y;d.z=pp.z;d.vx=vv.x;d.vy=vv.y;d.vz=vv.z;d.t0=tf-back;d.life=L;drops.push_back(d);for(float t=0;t<L;t+=.05f){float E=(1-exp(-kd*t))/kd;V3 x{pp.x+vv.x*E,pp.y+(vv.y+vt)*E-vt*t,pp.z+vv.z*E};V3 g=(x-mlo);int I=g.x/(mhi.x-mlo.x)*MX,J=g.y/(mhi.y-mlo.y)*MY,K=g.z/(mhi.z-mlo.z)*MZ;if(I>=0&&J>=0&&K>=0&&I<MX&&J<MY&&K<MZ)mist[(K*MY+J)*MX+I]+=1;}}}}
    if(f%12==0)fprintf(stderr,"コマ %d 頂点 %zu 三角 %zu 圧縮 %.0fKB しぶき計 %zu  %.1fs\n",f,uv,m/3,(eb.size()+ei.size())/1024.,drops.size(),omp_get_wtime()-tw);}
  // しぶきの書き出し（16 バイト/粒）
  {const size_t cap=170000;Rng r(1);if(drops.size()>cap){for(size_t i=0;i<cap;i++)swap(drops[i],drops[i+r.u()%(drops.size()-i)]);}size_t nd=min(cap,drops.size());vector<uint8_t> q(nd*16);for(size_t i=0;i<nd;i++){Drop&d=drops[i];uint16_t a[5];a[0]=clampf((d.x-g_lo.x)/SC_*65535,0,65535);a[1]=clampf((d.y-g_lo.y)/SC_*65535,0,65535);a[2]=clampf((d.z-g_lo.z)/SC_*65535,0,65535);double t0=fmod(d.t0+Ttot,Ttot);a[3]=clampf(t0/Ttot*65535,0,65535);a[4]=clampf(d.life/1.2f*65535,0,65535);memcpy(&q[i*16],a,10);int8_t*vv=(int8_t*)&q[i*16+10];vv[0]=clampf(d.vx*12,-127,127);vv[1]=clampf(d.vy*12,-127,127);vv[2]=clampf(d.vz*12,-127,127);q[i*16+13]=clampf(d.r/.008f*255,1,255);q[i*16+14]=i&255;q[i*16+15]=(i>>8)&255;}FILE*o=fopen((O+"/drops.bin").c_str(),"wb");fwrite(q.data(),1,q.size(),o);fclose(o);
   // 霧：しぶきの通り道の濃さをぼかしたもの
   for(int it=0;it<5;it++){VF g=mist;for(int ax=0;ax<3;ax++){VF n=g;int st=ax==0?1:ax==1?MX:MX*MY,L=ax==0?MX:ax==1?MY:MZ;for(int k=0;k<MZ;k++)for(int j=0;j<MY;j++)for(int i=0;i<MX;i++){int p=ax==0?i:ax==1?j:k;size_t q=(k*MY+j)*MX+i;float a_=p>0?g[q-st]:g[q],b_=p<L-1?g[q+st]:g[q];n[q]=.25f*a_+.5f*g[q]+.25f*b_;}g=n;}mist=g;}
   float mx=0;for(float m:mist)mx=max(mx,m);vector<uint8_t> mb(mist.size());for(size_t i=0;i<mist.size();i++)mb[i]=255*sqrt(mist[i]/mx);o=fopen((O+"/mist.bin").c_str(),"wb");fwrite(mb.data(),1,mb.size(),o);fclose(o);
   fprintf(meta,"],\"pool_drift_removed_m\":%.5f,\"lo\":[%.5f,%.5f,%.5f],\"scale\":%.6f,\"drops\":%zu,\"drops_generated\":%zu,\"mist\":[%d,%d,%d],\"mist_lo\":[%.3f,%.3f,%.3f],\"mist_hi\":[%.3f,%.3f,%.3f],\"avg_vertices\":%ld,\"avg_triangles\":%ld,\"avg_triangles_before_simplify\":%ld,\"bytes\":%ld,\"extract_wall_s\":%.1f}\n",drift,g_lo.x,g_lo.y,g_lo.z,SC_,nd,drops.size(),MX,MY,MZ,mlo.x,mlo.y,mlo.z,mhi.x,mhi.y,mhi.z,tv/N,tt/N,rawT/N,tb,omp_get_wtime()-tw);fclose(meta);}
  fprintf(stderr,"平均 頂点 %ld 三角 %ld（間引き前 %ld） 合計 %.1fMB しぶき %zu\n",tv/N,tt/N,rawT/N,tb/1048576.,drops.size());}
