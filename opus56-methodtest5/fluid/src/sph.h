// 粒子法の核：DFSPH（Bender & Koschier 2015/2017）。
//  - 核関数は Wendland C2。勾配が r で割り算にならず、束計算（SIMD）に載せやすい
//  - 壁は粒子で敷き詰めず、距離場の平面近似で「壁の中の核の積分」を引く（Koschier & Bender 2017 の考え方の簡略）
//  - 水車は動く距離場。粒子が受けた圧力と摩擦の反作用を回転力として積む（双方向）
#pragma once
#include "vec.h"
#include "simd.h"
#include <cstdio>
#include <cstring>
#include <memory>
#ifdef _OPENMP
#include <omp.h>
#else
inline double omp_get_wtime(){return 0;} inline int omp_get_max_threads(){return 1;} inline int omp_get_thread_num(){return 0;}
#endif
#if defined(__wasm__)
#define PAR(x)
#else
#define PRAG(x) _Pragma(#x)
#define PAR(x) PRAG(x)
#endif
typedef std::vector<float> VF;
struct SphParams{
  float dx=.04f;        // 粒子の間隔
  float nu=.0025f;      // 動粘性（数値粘性ぶんを含む）
  float coh=0;          // 凝集力（Akinci 2013 の核、係数は加速度の大きさで調整）
  float adh=0;          // 壁のぬれ（水どうしの凝集力に対する比。接触角 θ は cosθ≈2·adh-1）
  float wallFric=.6f;   // 壁の摩擦（1/s ではなく、壁に触れている割合 × 係数 × |v|）
  float cfl=.5f,dtMax=.004f,dtMin=1e-5f; V3 g{0,-9.81f,0};
  float etaD=.0005f,etaV=.05f; int itD=30,itV=12; int minD=2,minV=1;  // 密度誤差（平均, 比）/ 発散誤差（平均, 1歩あたりの比）
  float warmV=.5f,warmD=.9f,relax=.5f,beta=.12f;/* warmD は前の歩の圧力を引き継ぐ割合。1 にすると圧力が行き過ぎ続け、静かな水が毎秒 10 cm ほどで弾み続ける（検算で確認）。.9 で止まる */ float drag=0;         // 空気抵抗（まばらな粒子ほど効く）
  V3 lo,hi;             // 計算領域
};
struct WallHit{float d;V3 n;};
struct SphStat{ // 実測の記録
  long steps=0,itDsum=0,itVsum=0; double simT=0; double pairs=0,cand=0,tSort=0,tWall=0,tDens=0,tDiv=0,tForce=0,tPres=0,tMove=0,tAll=0; double nbSum=0,nbCnt=0; double errD=0,comp=0; int nMax=0; long loops=0; double vmaxMax=0; double massIn=0,massOut=0;
};
// S は場面。static WallHit wall(V3) / bool body / WallHit bodyWall(V3) / V3 bodyVel(V3) を持つ
template<class S> struct Sph{
  SphParams P; S&sc; int n=0,cap=0; VF x,y,z,vx,vy,vz,kd,kv,air,age; std::vector<uint32_t> id;
  VF rho,S_,rb,gbx,gby,gbz,gv,gwx,gwy,gwz,ax,ay,az,D,k,tmp,nbc,ox,oy,oz,wd; std::vector<int> cell,cs,ord; std::vector<int> ne;
  int nx,ny,nz; float h,ih,V0,sig,gfac; double t=0; float dt=1e-3f,dtOld=1e-3f,dtNom=1e-3f; SphStat st; double torque=0,torqueP=0; V3 force; float airGain=1.5f,airTau=2.1f; float avgErr=0; int lastD=0,lastV=0;
  static constexpr int NT=257; float tB[NT],tA[NT],tC[NT];
  Sph(S&s,SphParams p):P(p),sc(s){init();}
  void init(){h=2.f*P.dx;ih=1/h;V0=P.dx*P.dx*P.dx;sig=21.f/(2*3.14159265f*h*h*h);gfac=-20.f*sig*ih*ih;
    // 壁：A(s)=平面で切った断面積分、B(d)=壁側の体積積分
    auto Aint=[&](double s){int m=400;double r=0;for(int i=0;i<m;i++){double q=s*ih+(1-s*ih)*(i+.5)/m;r+=pow(1-q,4)*(4*q+1)*q;}return 2*M_PI*sig*h*h*r*(1-s*ih)/m;};
    double acc=0;tB[NT-1]=0;tA[NT-1]=0;for(int i=NT-2;i>=0;i--){double a=Aint(h*i/(NT-1.)),b=Aint(h*(i+1)/(NT-1.));acc+=(a+b)*.5*h/(NT-1);tB[i]=acc;tA[i]=a;}
    // 壁のぬれ：凝集力の核を壁側の半空間で積分した表
    {auto Wc=[&](double r){double w=pow(h-r,3)*r*r*r;if(2*r<h)w=2*w-pow(h,6)/64;return w*32/(M_PI*pow(h,9));};const int m=NT-1;std::vector<double> I(NT,0);for(int i=m-1;i>=0;i--)I[i]=I[i+1]+Wc((i+.5)*h/m)*h/m;tC[m]=0;for(int i=m-1;i>=0;i--)tC[i]=tC[i+1]+(float)(2*M_PI*((i+.5)*h/m)*.5*(I[i]+I[i+1])*h/m);}
    // 格子配置の Σ V W が 1 になるように体積を補正する
    double w=0;int R=2;for(int i=-R;i<=R;i++)for(int j=-R;j<=R;j++)for(int l=-R;l<=R;l++){double q=sqrt(double(i*i+j*j+l*l))*P.dx*ih;if(q<1)w+=sig*pow(1-q,4)*(4*q+1);}w*=V0;V0=(float)(V0/w);massScale=w;
    nx=(int)ceil((P.hi.x-P.lo.x)*ih)+3;ny=(int)ceil((P.hi.y-P.lo.y)*ih)+3;nz=(int)ceil((P.hi.z-P.lo.z)*ih)+3;cs.assign((size_t)nx*ny*nz+2,0);}
  double massScale=1;
  void reserve(int c){if(c<=cap)return;c=(int)(c*1.3)+4096;for(VF*a:{&x,&y,&z,&vx,&vy,&vz,&kd,&kv,&air,&age,&rho,&S_,&rb,&gbx,&gby,&gbz,&gv,&gwx,&gwy,&gwz,&ax,&ay,&az,&D,&k,&tmp,&nbc,&ox,&oy,&oz,&wd})a->resize(c+32);id.resize(c+32);cell.resize(c+32);ord.resize(c+32);cap=c;}
  uint32_t nid=0;
  void add(V3 p,V3 v,float a=0){reserve(n+1);x[n]=p.x;y[n]=p.y;z[n]=p.z;vx[n]=v.x;vy[n]=v.y;vz[n]=v.z;kd[n]=kv[n]=0;air[n]=a;age[n]=0;id[n]=nid++;n++;}
  int cellOf(float a,float b,float c)const{int i=(int)((a-P.lo.x)*ih)+1,j=(int)((b-P.lo.y)*ih)+1,l=(int)((c-P.lo.z)*ih)+1;return ((l*ny)+j)*nx+i;}
  // 粒子を升目の順に並べ替える。領域の外に出た粒子はここで消す
  template<class Kill> void sortCells(Kill kill){double t0=omp_get_wtime();int m=0;for(int i=0;i<n;i++){bool in=x[i]>P.lo.x&&x[i]<P.hi.x&&y[i]>P.lo.y&&y[i]<P.hi.y&&z[i]>P.lo.z&&z[i]<P.hi.z&&!kill(V3(x[i],y[i],z[i]));if(!in){st.massOut+=1;continue;}if(m!=i){x[m]=x[i];y[m]=y[i];z[m]=z[i];vx[m]=vx[i];vy[m]=vy[i];vz[m]=vz[i];kd[m]=kd[i];kv[m]=kv[i];air[m]=air[i];age[m]=age[i];id[m]=id[i];}m++;}n=m;
    size_t nc=(size_t)nx*ny*nz;std::memset(cs.data(),0,sizeof(int)*(nc+1));
    PAR(omp parallel for)
    for(int i=0;i<n;i++)cell[i]=cellOf(x[i],y[i],z[i]);
    for(int i=0;i<n;i++)cs[cell[i]+1]++;for(size_t c=0;c<nc;c++)cs[c+1]+=cs[c];
    for(int i=0;i<n;i++)ord[cs[cell[i]]++]=i;for(size_t c=nc;c>0;c--)cs[c]=cs[c-1];cs[0]=0;
    auto perm=[&](auto&a){auto*s=a.data();if constexpr(sizeof(s[0])==4){uint32_t*d=(uint32_t*)tmp.data();const uint32_t*q=(const uint32_t*)s;
      PAR(omp parallel for)
      for(int i=0;i<n;i++)d[i]=q[ord[i]];std::memcpy(s,d,4ul*n);}};
    perm(x);perm(y);perm(z);perm(vx);perm(vy);perm(vz);perm(kd);perm(kv);perm(air);perm(age);perm(id);
    ne.clear();for(size_t c=0;c<nc;c++)if(cs[c+1]>cs[c])ne.push_back((int)c);st.tSort+=omp_get_wtime()-t0;}
  void sampleWall(){double t0=omp_get_wtime();
    PAR(omp parallel for schedule(dynamic,2048))
    for(int i=0;i<n;i++){V3 p{x[i],y[i],z[i]};float B=0;V3 g,gw;float s=0;WallHit w=sc.wall(p);wd[i]=w.d;auto put=[&](const WallHit&w,V3 vb,bool body){float u=clampf(w.d*ih,0,1)*(NT-1);int q=std::min((int)u,NT-2);float f=u-q;float b=mix(tB[q],tB[q+1],f),a=mix(tA[q],tA[q+1],f);B+=b;V3 G=w.n*(-a);g+=G;s+=dot(vb,G);if(body)gw+=G;};
      if(w.d<h)put(w,V3(),false);if(sc.hasBody){WallHit b=sc.bodyWall(p);if(b.d<h){put(b,sc.bodyVel(p),true);wd[i]=std::min(wd[i],b.d);}}
      if(B>.9f)B=.9f;rb[i]=B;gbx[i]=g.x;gby[i]=g.y;gbz[i]=g.z;gv[i]=s;gwx[i]=gw.x;gwy[i]=gw.y;gwz[i]=gw.z;}
    st.tWall+=omp_get_wtime()-t0;}
  // 近い粒子の走査：升目ごとに隣の行（9 本）の連続範囲を集め、範囲の中を束で計算する
  template<class F> void each(F f){st.loops++;int m=(int)ne.size();
    PAR(omp parallel for schedule(dynamic,256))
    for(int e=0;e<m;e++){int c=ne[e];int ra[9],rb_[9],r=0;for(int l=-1;l<=1;l++)for(int j=-1;j<=1;j++){int q=c+(l*ny+j)*nx;int a=cs[q-1],b=cs[q+2];if(b>a){ra[r]=a;rb_[r]=b;r++;}}
      for(int i=cs[c];i<cs[c+1];i++)f(i,ra,rb_,r);}}
  // 範囲 [a,b) を束で回す共通の骨組み。差と距離を渡す
  template<class G> inline void run(int i,const int*ra,const int*rbb,int r,G g){const float*X=x.data(),*Y=y.data(),*Z=z.data();const vf xi(X[i]),yi(Y[i]),zi(Z[i]),h2(h*h);
    for(int q=0;q<r;q++)for(int j=ra[q],e=rbb[q];j<e;j+=vf::W){vf dx=xi-vf::load(X+j),dy=yi-vf::load(Y+j),dz=zi-vf::load(Z+j),r2=dx*dx+dy*dy+dz*dz;vm m=mand(lt(r2,h2),head(e-j));if(none(m))continue;g(j,m,dx,dy,dz,r2);}}
  void density(){double t0=omp_get_wtime();const vf ih_(ih),gf(gfac*V0),one(1.f);const float sv=sig*V0;double nb=0,cd=0;std::vector<double> NB(omp_get_max_threads()*16),CD(omp_get_max_threads()*16);
    each([&](int i,const int*ra,const int*rbb,int r){vf s(0.f),gx(0.f),gy(0.f),gz(0.f),sq(0.f),c(0.f);int cc=0;for(int q=0;q<r;q++)cc+=rbb[q]-ra[q];
      run(i,ra,rbb,r,[&](int,vm m,vf dx,vf dy,vf dz,vf r2){vf o=one-vsqrt(r2)*ih_;vf o3=sel(m,o*o*o);s+=o3*o*(vf(5.f)-vf(4.f)*o);vf g=gf*o3;gx+=g*dx;gy+=g*dy;gz+=g*dz;sq+=g*g*r2;c+=sel(m,one);});
      float X_=hsum(gx)+gbx[i],Y_=hsum(gy)+gby[i],Z_=hsum(gz)+gbz[i];rho[i]=hsum(s)*sv+rb[i];S_[i]=1.f/std::max(X_*X_+Y_*Y_+Z_*Z_+hsum(sq),1e-4f*ih*ih);float C=hsum(c)-1;nbc[i]=C;int T=omp_get_thread_num()*16;NB[T]+=C;CD[T]+=cc;ox[i]=X_;oy[i]=Y_;oz[i]=Z_;});
    for(double v:NB)nb+=v;for(double v:CD)cd+=v;st.nbSum+=nb;st.cand+=cd;st.nbCnt+=n;pairsPerLoop=nb;st.tDens+=omp_get_wtime()-t0;}
  double pairsPerLoop=0;
  void divergence(){const float*U=vx.data(),*V=vy.data(),*W=vz.data();const vf ih_(ih),gf(gfac*V0),one(1.f);
    each([&](int i,const int*ra,const int*rbb,int r){vf ui(U[i]),vi(V[i]),wi(W[i]),s(0.f);
      run(i,ra,rbb,r,[&](int j,vm m,vf dx,vf dy,vf dz,vf r2){vf o=one-vsqrt(r2)*ih_;s+=sel(m,o*o*o*((ui-vf::load(U+j))*dx+(vi-vf::load(V+j))*dy+(wi-vf::load(W+j))*dz));});
      D[i]=hsum(s)*gfac*V0+U[i]*gbx[i]+V[i]*gby[i]+W[i]*gbz[i]-gv[i];});}
  // 圧力の撃力を速度に加える。水車が受けた反作用はその場で足し込む
  void applyK(const VF&K){const float*Kp=K.data();const vf ih_(ih),one(1.f);const float gf=gfac*V0;
    each([&](int i,const int*ra,const int*rbb,int r){vf ki(Kp[i]),a(0.f),b(0.f),c(0.f);
      run(i,ra,rbb,r,[&](int j,vm m,vf dx,vf dy,vf dz,vf r2){vf o=one-vsqrt(r2)*ih_;vf g=sel(m,o*o*o*(ki+vf::load(Kp+j)));a+=g*dx;b+=g*dy;c+=g*dz;});
      ax[i]=-gf*hsum(a)-Kp[i]*gbx[i];ay[i]=-gf*hsum(b)-Kp[i]*gby[i];az[i]=-gf*hsum(c)-Kp[i]*gbz[i];});
    double tq=0,fx=0,fy=0,fz=0;const float M=1000.f*P.dx*P.dx*P.dx;V3 c=sc.bodyCenter();
    PAR(omp parallel for reduction(+:tq,fx,fy,fz))
    for(int i=0;i<n;i++){vx[i]+=ax[i];vy[i]+=ay[i];vz[i]+=az[i];if(gwx[i]!=0||gwy[i]!=0||gwz[i]!=0){float a=M*K[i]*gwx[i],b=M*K[i]*gwy[i];tq+=(double)(x[i]-c.x)*b-(double)(y[i]-c.y)*a;fx+=a;fy+=b;fz+=M*K[i]*gwz[i];}}
    impulse+=tq;}
  double impulse=0;
  float maxV(){float m=0;
    PAR(omp parallel for reduction(max:m))
    for(int i=0;i<n;i++)m=std::max(m,vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]);return std::sqrt(m);}
  // 圧力は負にならない（水は引っ張り合わない）。反復ごとに「足しすぎ」も取り戻せる射影つきヤコビ法で解く
  void solveDiv(){double t0=omp_get_wtime();
    PAR(omp parallel for)
    for(int i=0;i<n;i++)kv[i]=k[i]=(nbc[i]<14||rho[i]<.9f)?0:kv[i]*P.warmV;
    applyK(k);
    int it=0;for(;it<P.itV;){divergence();double e=0;
      PAR(omp parallel for reduction(+:e))
      for(int i=0;i<n;i++){float d=D[i];if(nbc[i]<14||rho[i]<.9f){k[i]=0;continue;}float dk=std::max(-kv[i],P.relax*d*S_[i]);e+=std::fabs(dk)/(P.relax*S_[i]);kv[i]+=dk;k[i]=dk;}
      applyK(k);it++;if(it>=P.minV&&e/n*dt<P.etaV*.01)break;}
    lastV=it;st.itVsum+=it;st.tDiv+=omp_get_wtime()-t0;}
  void solveDens(){double t0=omp_get_wtime();float r=dt/dtOld*P.warmD;
    PAR(omp parallel for)
    for(int i=0;i<n;i++)kd[i]=k[i]=kd[i]*r;
    applyK(k);
    const float bt=P.beta*std::min(1.f,dt/dtNom);/* 1 歩で戻す割合。短い歩では、その短さに応じて少しだけ戻す */int it=0;double e=0;for(;it<P.itD;){divergence();e=0;
      PAR(omp parallel for reduction(+:e))
      for(int i=0;i<n;i++){float d0=rho[i]-1;float d=(d0>0?d0*bt:d0)+dt*D[i];float dk=std::max(-kd[i],P.relax*d*S_[i]/dt);e+=std::fabs(dk)*dt/(P.relax*S_[i]);kd[i]+=dk;k[i]=dk;}
      applyK(k);it++;if(it>=P.minD&&e/n<P.etaD)break;}
    avgErr=(float)(e/n);st.errD+=avgErr;lastD=it;st.itDsum+=it;double c=0;
    PAR(omp parallel for reduction(+:c))
    for(int i=0;i<n;i++)c+=std::max(rho[i]-1.f,0.f);
    st.comp+=c/n;st.tPres+=omp_get_wtime()-t0;}
  // 重力以外の力：粘性、凝集力、空気抵抗、壁の摩擦。ついでに「巻き込んだ空気」の量を更新する
  void forces(){double t0=omp_get_wtime();const float*U=vx.data(),*V=vy.data(),*W=vz.data(),*A=air.data();const float h2=h*h,gf=gfac*V0,mu=10.f*P.nu,sv=sig*V0;
    const float coh=P.coh,h6=h2*h2*h2/64,cn=32.f/(3.14159265f*h2*h2*h2*h2*h)*V0;const float eps=.01f*h2;
    const vf Ih(ih),one(1.f),H(h),two(2.f),vm_(mu*gf),ve(eps),vc(coh*cn),vh6(h6);
    each([&](int i,const int*ra,const int*rbb,int r){vf ui(U[i]),vi(V[i]),wi(W[i]),a(0.f),b(0.f),c(0.f),ta(0.f),am(0.f),wm(0.f);
      run(i,ra,rbb,r,[&](int j,vm m,vf dx,vf dy,vf dz,vf r2){vf rr=vsqrt(r2),o=one-rr*Ih,o3=sel(m,o*o*o),du=ui-vf::load(U+j),dv=vi-vf::load(V+j),dw=wi-vf::load(W+j),vr=du*dx+dv*dy+dw*dz;
        vf g=vm_*vr/(r2+ve)*o3; // 圧縮・伸長の両方に効く粘性（運動量は保存）
        vf ir=one/(rr+vf(1e-6f));if(coh>0){vf hr=H-rr;vf cc=hr*hr*hr*rr*rr*rr;cc=sel(lt(H,two*rr),cc,two*cc-vh6);g=g-sel(m,vc*cc*ir);}
        a+=g*dx;b+=g*dy;c+=g*dz;vf w=o3*o*(vf(5.f)-vf(4.f)*o);ta+=w*(vsqrt(du*du+dv*dv+dw*dw)-vr*ir);am+=w*vf::load(A+j);wm+=w;});
      ax[i]=hsum(a);ay[i]=hsum(b);az[i]=hsum(c);tmp[i]=hsum(ta)*sv;D[i]=hsum(am)/hsum(wm);});
    double tq=0;const float M=1000.f*P.dx*P.dx*P.dx;V3 ctr=sc.bodyCenter();
    PAR(omp parallel for reduction(+:tq))
    for(int i=0;i<n;i++){float sp=std::sqrt(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]);float ex=1-ss(.45f,.95f,rho[i]);float dr=P.drag*ex*sp;ax[i]+=P.g.x-dr*vx[i];ay[i]+=P.g.y-dr*vy[i];az[i]+=P.g.z-dr*vz[i];
      if(rb[i]>.02f){V3 g{gbx[i],gby[i],gbz[i]};float gl=len(g);if(gl>1e-6f){V3 nn=g/(-gl);if(P.adh>0&&wd[i]<h){float q=std::max(0.f,wd[i])*ih*(NT-1);int e=std::min((int)q,NT-2);float A=P.adh*P.coh*mix(tC[e],tC[e+1],q-e);ax[i]-=nn.x*A;ay[i]-=nn.y*A;az[i]-=nn.z*A;}bool bw=gwx[i]!=0||gwy[i]!=0||gwz[i]!=0;V3 vb=bw?sc.bodyVel(V3(x[i],y[i],z[i])):V3();V3 rv=V3(vx[i],vy[i],vz[i])-vb;rv-=nn*dot(rv,nn);float rl=len(rv);float f=std::min(P.wallFric*rb[i]*2*rl*ih*.05f,.5f/dt);V3 fa=rv*(-f);ax[i]+=fa.x;ay[i]+=fa.y;az[i]+=fa.z;if(bw)tq+=-(double)M*((x[i]-ctr.x)*fa.y-(y[i]-ctr.y)*fa.x);}}
      // 空気：近くの粒子が激しくぶつかる所で増え（Ihmsen 2012 の trapped air の考え方）、浮いて抜けて減る
      float src=ss(.7f,3.6f,tmp[i])*ss(.08f,1.2f,.5f*sp*sp);float fall=ex*ss(1.5f,5.f,sp);float na=air[i]+(D[i]-air[i])*std::min(1.f,dt*6.f);na+=dt*(airGain*(5.f*src+2.2f*fall)*(1-na)-na/airTau);air[i]=clampf(na,0,1);age[i]+=dt;}
    frTorque=tq;st.tForce+=omp_get_wtime()-t0;}
  double frTorque=0;
  template<class Kill> void step(Kill kill,double tEnd=1e30){double t0=omp_get_wtime();sortCells(kill);if(!n)return;sampleWall();density();impulse=0;solveDiv();float vm=maxV();st.vmaxMax=std::max(st.vmaxMax,(double)vm);dtOld=dt;float d=P.cfl*P.dx/std::max(vm+std::sqrt(9.81f*P.dx),.05f);d=std::min(d,P.dtMax);d=std::min(d,dt*1.15f);dt=std::max(d,P.dtMin);dtNom=dt;// 決まった時刻に合わせる時、残りをそのまま 1 歩にすると極端に短い歩ができ、密度のずれを一瞬で戻そうとして水が弾ける（実際に起きた）。残りが 2 歩ぶんを切ったら半分ずつ進む
    {double rem=tEnd-t;if(rem<=dt)dt=(float)std::max(rem,1e-6);else if(rem<2.0*dt)dt=(float)(rem*.5);}
    forces();
    PAR(omp parallel for)
    for(int i=0;i<n;i++){vx[i]+=dt*ax[i];vy[i]+=dt*ay[i];vz[i]+=dt*az[i];}
    solveDens();double t1=omp_get_wtime();torqueP=impulse/dt;torque=torqueP+frTorque;
    PAR(omp parallel for schedule(static))
    for(int i=0;i<n;i++){x[i]+=dt*vx[i];y[i]+=dt*vy[i];z[i]+=dt*vz[i];if(wd[i]<h){for(int q=0;q<2;q++){V3 p{x[i],y[i],z[i]};WallHit w=sc.wall(p);V3 vb;if(sc.hasBody){WallHit b=sc.bodyWall(p);if(b.d<w.d){w=b;vb=sc.bodyVel(p);}}float lim=.12f*P.dx;if(w.d<lim){float m=std::min(lim-w.d,P.dx);x[i]+=w.n.x*m;y[i]+=w.n.y*m;z[i]+=w.n.z*m;float un=(vx[i]-vb.x)*w.n.x+(vy[i]-vb.y)*w.n.y+(vz[i]-vb.z)*w.n.z;if(un<0){vx[i]-=un*w.n.x;vy[i]-=un*w.n.y;vz[i]-=un*w.n.z;}}else break;}}}
    if(sc.hasBody)sc.advance(torque,dt);t+=dt;st.simT+=dt;st.steps++;st.nMax=std::max(st.nMax,n);st.tMove+=omp_get_wtime()-t1;st.tAll+=omp_get_wtime()-t0;}
  void statJson(FILE*f){double s=std::max(1L,st.steps);fprintf(f,"{\"steps\":%ld,\"sim_time_s\":%.4f,\"particles_now\":%d,\"particles_max\":%d,\"created\":%u,\"removed\":%.0f,\"neighbors_avg\":%.2f,\"candidates_avg\":%.2f,\"density_iters_avg\":%.2f,\"divergence_iters_avg\":%.2f,\"solver_residual_avg_pct\":%.4f,\"compression_avg_pct\":%.4f,\"neighbor_loops_per_step\":%.2f,\"pair_evals_total\":%.3e,\"dt_avg_ms\":%.4f,\"vmax\":%.2f,\"wall_s\":{\"total\":%.2f,\"sort\":%.2f,\"boundary\":%.2f,\"density\":%.2f,\"divergence\":%.2f,\"forces_air\":%.2f,\"pressure\":%.2f,\"move_wheel\":%.2f},\"threads\":%d}",
    st.steps,st.simT,n,st.nMax,nid,st.massOut,st.nbSum/std::max(1.,st.nbCnt),st.cand/std::max(1.,st.nbCnt),st.itDsum/s,st.itVsum/s,100*st.errD/s,100*st.comp/s,st.loops/s,st.nbSum/s*st.loops,1000*st.simT/s,st.vmaxMax,st.tAll,st.tSort,st.tWall,st.tDens,st.tDiv,st.tForce,st.tPres,st.tMove,omp_get_max_threads());}
};
