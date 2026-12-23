// 薄明の空: 球殻大気(レイリー+対流圏ミー+成層圏エアロゾル+オゾン)の分光 単一散乱+等方多重散乱LUT、3D密度場の雲、3Dの幕オーロラ
#include <cstdint>
#include <cmath>
#include <vector>
#include <algorithm>
extern "C" {
static const double RG=6371., TOP=90.;
static const int NL=28; // 380..720nm
struct Atm{double bR[NL],bM[NL],bS[NL],aO[NL],E[NL],lam[NL];double ssaM=.95,gM=.76,gS=.65;};
static double ozx(double l){static const double x[]={380,430,450,480,500,525,550,575,602,625,650,675,700,720},y[]={0,.03,.17,.68,1.2,2.1,3.3,4.7,5.1,4.0,2.55,1.55,.88,.55};
  if(l<=x[0])return 0;for(int i=0;i<13;i++)if(l<=x[i+1]){double t=(l-x[i])/(x[i+1]-x[i]);return y[i]+(y[i+1]-y[i])*t;}return .5;}
static const double HR=8.43,HM=1.25,OC=21.,OW=6.5,SC=19.,SW=2.6;
static Atm mk(double aod,double saod,double du){Atm a;for(int i=0;i<NL;i++){double l=380+(720-380)*i/(NL-1.),u=l*1e-3;a.lam[i]=l;
  double t=.008569*pow(u,-4)*(1+.0113*pow(u,-2)+.00013*pow(u,-4));a.bR[i]=t/HR;            // Hansen&Travis 1974 の光学的厚さ
  a.bM[i]=aod*pow(l/550.,-1.3)/HM;a.bS[i]=saod*pow(l/550.,-1.5)/(SW*sqrt(2*M_PI));
  a.aO[i]=du*2.687e16*ozx(l)*1e-21/(OW*sqrt(2*M_PI));                                       // シャピュイ帯
  double m=l*1e-9;a.E[i]=1./(pow(m,5)*(exp(1.4387769e-2/(m*5778.))-1))*1e-31;}return a;}     // 太陽=5778K黒体(相対)
static inline void dens(double h,double*d){if(h<0)h=0;d[0]=exp(-h/HR);d[1]=exp(-h/HM);double a=(h-SC)/SW;d[2]=fabs(a)<6?exp(-.5*a*a):0;a=(h-OC)/OW;d[3]=exp(-.5*a*a);}
// 点(半径r, 太陽天頂角cos=mu)から太陽への柱密度。地球に遮られたら false
static bool column(double r,double mu,double*c,int n=44){c[0]=c[1]=c[2]=c[3]=0;double b=r*mu,disc=b*b-(r*r-RG*RG);if(mu<0&&disc>0)return false;
  double RT=RG+TOP;double tm=-b+sqrt(std::max(0.,b*b-(r*r-RT*RT)));
  // 最も低い点の付近へ標本を集める
  double t0=mu<0?-b:0.; t0=std::min(t0,tm);double A=t0,B=tm-t0;
  auto seg=[&](double len,double dir,int m){double pt=0;for(int i=0;i<m;i++){double u=(i+1.)/m,t=len*u*u;double tc=.5*(pt+t),ds=t-pt;pt=t;double s=t0+dir*tc;double h=sqrt(r*r+s*s+2*r*mu*s)-RG;double d[4];dens(h,d);for(int k=0;k<4;k++)c[k]+=d[k]*ds;}};
  if(A>0)seg(A,-1,n/2);seg(B,1,n/2);return true;}
static inline double sstep(double a,double b,double x){double t=std::min(1.,std::max(0.,(x-a)/(b-a)));return t*t*(3-2*t);}
static inline double hg(double g,double c){return (1-g*g)/(4*M_PI*pow(1+g*g-2*g*c,1.5));}
static inline double cs(double g,double c){return 3./(8*M_PI)*(1-g*g)*(1+c*c)/((2+g*g)*pow(1+g*g-2*g*c,1.5));}
static inline double ray(double c){return 3./(16*M_PI)*(1+c*c);}
static const int NH=36,NM=80;
struct MS{std::vector<float>P;double hs[NH],ms[NM];};
static double hof(int i){double u=i/(NH-1.);return TOP*u*u;} static double mof(int j){return -.24+ (.44)*j/(NM-1.);} // cos(太陽天頂角) -0.24..0.20
// 1本の光線に沿う単一散乱(とMS)の積分。dir は z上の局所座標、太陽 sd。戻り値 NL 本
static void march(const Atm&a,const MS*ms,double h0,const double*v,const double*sd,int n,double tmax,double*L,double*Tr,bool iso,double*fms){
  double r0=RG+h0;double b=r0*v[2],RT=RG+TOP;double disc=b*b-(r0*r0-RG*RG);double te=-b+sqrt(b*b-(r0*r0-RT*RT));bool hit=false;if(v[2]<0&&disc>0){te=-b-sqrt(disc);hit=true;}if(tmax>0)te=std::min(te,tmax);
  double od[4]={0,0,0,0},pt=0;double c=v[0]*sd[0]+v[1]*sd[1]+v[2]*sd[2];double pR=iso?1/(4*M_PI):ray(c),pM=iso?1/(4*M_PI):cs(a.gM,c),pS=iso?1/(4*M_PI):hg(a.gS,c);
  for(int i=0;i<NL;i++){L[i]=0;if(fms)fms[i]=0;}
  for(int i=0;i<n;i++){double u=(i+1.)/n,t=te*u*u,ds=t-pt,tc=.5*(t+pt);pt=t;double X=v[0]*tc,Y=v[1]*tc,Z=r0+v[2]*tc,r=sqrt(X*X+Y*Y+Z*Z),h=r-RG;double mu=(X*sd[0]+Y*sd[1]+Z*sd[2])/r;double d[4];dens(h,d);
    double cc[4];bool vis=column(r,mu,cc);
    const float*P0=0,*P1=0,*P2=0,*P3=0;double fh=0,fm=0;
    if(ms){double x=sqrt(std::max(h,0.)/TOP)*(NH-1);int ih=std::min(NH-2,std::max(0,(int)x));fh=std::min(1.,std::max(0.,x-ih));double y=(mu+.24)/.44*(NM-1);int im=std::min(NM-2,std::max(0,(int)y));fm=std::min(1.,std::max(0.,y-im));P0=&ms->P[(ih*NM+im)*NL];P1=P0+NL;P2=P0+NM*NL;P3=P2+NL;}
    for(int l=0;l<NL;l++){double sR=a.bR[l]*d[0],sM=a.bM[l]*d[1],sS=a.bS[l]*d[2],aO=a.aO[l]*d[3];double ext=sR+sM+sS+aO;double sca=sR+sM*a.ssaM+sS;
      double tv=exp(-(a.bR[l]*(od[0]+.5*d[0]*ds)+a.bM[l]*(od[1]+.5*d[1]*ds)+a.bS[l]*(od[2]+.5*d[2]*ds)+a.aO[l]*(od[3]+.5*d[3]*ds)));
      double w=ext*ds<1e-4?ds:(1-exp(-ext*ds))/ext*exp(.5*ext*ds);
      double q=0;if(vis){double ts=exp(-(a.bR[l]*cc[0]+a.bM[l]*cc[1]+a.bS[l]*cc[2]+a.aO[l]*cc[3]));q=a.E[l]*ts*(sR*pR+sM*a.ssaM*pM+sS*pS);}
      if(ms)q+=sca*((P0[l]*(1-fm)+P1[l]*fm)*(1-fh)+(P2[l]*(1-fm)+P3[l]*fm)*fh);
      L[l]+=q*tv*w;if(fms)fms[l]+=sca*tv*w;}
    for(int k=0;k<4;k++)od[k]+=d[k]*ds;}
  if(Tr)for(int l=0;l<NL;l++)Tr[l]=hit?0:exp(-(a.bR[l]*od[0]+a.bM[l]*od[1]+a.bS[l]*od[2]+a.aO[l]*od[3]));
}
// el[ne](rad), daz[na](太陽方位からの差 rad) → out[ne][na][NL]
void clear_sky(double sun_el,double aod,double saod,double du,double alb,const double*el,int ne,const double*daz,int na,double*out,double*trans){
  Atm a=mk(aod,saod,du);MS ms;ms.P.assign((size_t)NH*NM*NL,0.f);
  const int ND=96;std::vector<double>dx(ND),dy(ND),dz(ND);for(int i=0;i<ND;i++){double z=1-(2*i+1.)/ND,p=i*2.399963;dx[i]=sqrt(1-z*z)*cos(p);dy[i]=sqrt(1-z*z)*sin(p);dz[i]=z;}
#pragma omp parallel for collapse(2) schedule(dynamic,8)
  for(int ih=0;ih<NH;ih++)for(int im=0;im<NM;im++){double h=std::max(.02,hof(ih)),mu=mof(im);double sd[3]={sqrt(1-mu*mu),0,mu};double S[NL]={0},F[NL]={0};
    for(int k=0;k<ND;k++){double v[3]={dx[k],dy[k],dz[k]},L[NL],f[NL],T[NL];march(a,0,h,v,sd,30,-1,L,T,true,f);
      for(int l=0;l<NL;l++){S[l]+=L[l]/ND;F[l]+=f[l]/ND;}
      if(v[2]<0){double r=RG+h;double b=r*v[2],D=b*b-(r*r-RG*RG);if(D>0){double t=-b-sqrt(D);double X=v[0]*t,Z=r+v[2]*t;double m2=(X*sd[0]+Z*sd[2])/RG;double od[4]={0};int n=16;for(int i=0;i<n;i++){double tt=t*(i+.5)/n;double hh=sqrt(r*r+tt*tt+2*r*v[2]*tt)-RG,d[4];dens(hh,d);for(int q=0;q<4;q++)od[q]+=d[q]*t/n;}
          double c[4];bool vis=m2>0&&column(RG+.001,m2,c);for(int l=0;l<NL;l++){double tr=exp(-(a.bR[l]*od[0]+a.bM[l]*od[1]+a.bS[l]*od[2]+a.aO[l]*od[3]));F[l]+=tr*alb*.75/ND;if(vis)S[l]+=tr*alb/M_PI*m2*a.E[l]*exp(-(a.bR[l]*c[0]+a.bM[l]*c[1]+a.bS[l]*c[2]+a.aO[l]*c[3]))/ND;}}}}
    // 等方多重散乱: Ψ = L2/(1-f) (Hillaire 2020 の近似)。L2,f は球面平均
    for(int l=0;l<NL;l++)ms.P[(ih*NM+im)*NL+l]=(float)(S[l]/(1-std::min(F[l],.92)));}
  double sd[3]={0,cos(sun_el),sin(sun_el)};
#pragma omp parallel for schedule(dynamic,1)
  for(int i=0;i<ne;i++)for(int j=0;j<na;j++){double v[3]={sin(daz[j])*cos(el[i]),cos(daz[j])*cos(el[i]),sin(el[i])},T[NL];march(a,&ms,.05,v,sd,150,-1,out+((size_t)i*na+j)*NL,T,false,0);if(j==0)for(int l=0;l<NL;l++)trans[i*NL+l]=T[l];}
}
// 高さh(km), 太陽方向へ s(km) 進んだ地点での太陽直達(分光透過率×E)
void sun_at(double sun_el,double aod,double saod,double du,const double*h,const double*s,int n,double*out){Atm a=mk(aod,saod,du);for(int i=0;i<n;i++){double e=sun_el+s[i]/RG;double c[4];bool v=column(RG+h[i],sin(e),c,80);for(int l=0;l<NL;l++)out[i*NL+l]=v?a.E[l]*exp(-(a.bR[l]*c[0]+a.bM[l]*c[1]+a.bS[l]*c[2]+a.aO[l]*c[3])):0;}}
// ---------- 雑音
static inline uint32_t h3(int x,int y,int z,uint32_t s){uint32_t h=s*374761393u+(uint32_t)x*668265263u+(uint32_t)y*2246822519u+(uint32_t)z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline float gr(int x,int y,int z,uint32_t s,float a,float b,float c){uint32_t h=h3(x,y,z,s)&15;float u=h<8?a:b,v=h<4?b:(h==12||h==14?a:c);return ((h&1)?-u:u)+((h&2)?-v:v);}
static float gn(float x,float y,float z,uint32_t s){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;auto f=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=f(x),v=f(y),w=f(z);auto L=[](float a,float b,float t){return a+(b-a)*t;};
  return L(L(L(gr(i,j,k,s,x,y,z),gr(i+1,j,k,s,x-1,y,z),u),L(gr(i,j+1,k,s,x,y-1,z),gr(i+1,j+1,k,s,x-1,y-1,z),u),v),L(L(gr(i,j,k+1,s,x,y,z-1),gr(i+1,j,k+1,s,x-1,y,z-1),u),L(gr(i,j+1,k+1,s,x,y-1,z-1),gr(i+1,j+1,k+1,s,x-1,y-1,z-1),u),v),w);}
static float fb(float x,float y,float z,int o,uint32_t s,float g=.5f){float a=1,t=0,n=0;for(int i=0;i<o;i++){t+=a*gn(x,y,z,s+i*131u);n+=a;a*=g;x*=2.03f;y*=2.03f;z*=2.03f;}return t/n;}
// ---------- 雲の密度場(km)。層ごと: 高度、厚み、風向への引き伸ばし、被覆率
struct Lay{float z0,z1,len,wid,cov,den,wind;uint32_t seed;float fine;};
static const int NLAY=5;static const Lay LY[5]={{3.1f,3.9f,15.f,4.0f,.19f,.75f,62.f,5u,.6f},{5.0f,6.2f,26.f,6.5f,.24f,.42f,74.f,17u,.8f},{8.6f,10.2f,40.f,6.f,.20f,.10f,96.f,29u,1.f},{10.4f,11.3f,24.f,3.4f,.22f,.05f,112.f,43u,1.f},{1.55f,2.95f,1.f,1.f,0.f,4.2f,82.f,59u,1.f}};
// 山越え気流の笠雲(レンズ雲)。{方位, 距離, 高度, 長半径, 奥行, 半厚} km
struct Lens{float az,d,z,a,b,h;};
static const Lens LN[9]={{17.5f,11.f,2.27f,1.25f,.75f,.075f},{18.8f,11.2f,2.45f,.92f,.6f,.055f},{16.2f,10.8f,2.12f,.95f,.6f,.045f},{-7.f,14.f,2.42f,2.9f,.8f,.045f},{-2.5f,14.2f,2.53f,1.9f,.6f,.028f},{-13.f,13.8f,2.31f,1.9f,.6f,.030f},{-26.f,16.f,2.05f,3.4f,.9f,.042f},{-18.f,16.3f,2.18f,2.2f,.7f,.030f},{31.f,12.f,2.35f,1.6f,.8f,.055f}};
static float lens(float x,float y,float z){float s=0;for(int i=0;i<9;i++){const Lens&l=LN[i];float a=l.az*.0174533f,cx=sinf(a)*l.d,cy=cosf(a)*l.d;float dx=x-cx,dy=y-cy;if(dx*dx+dy*dy>(l.a+l.b)*(l.a+l.b)*1.6f)continue;float u=dx*cosf(a)-dy*sinf(a),v=dx*sinf(a)+dy*cosf(a);
  float w=fb(u*1.1f,v*1.1f,i*3.7f,3,59);u+=w*.75f*l.a*.6f;v+=w*.45f;float zc=l.z-.055f*(u/l.a)*(u/l.a)+.03f*fb(u*.9f,v*.9f,i*1.3f+9.f,2,61);float r=u*u/(l.a*l.a)+v*v/(l.b*l.b);if(r>=1)continue;float t=l.h*powf(1-r,.75f);float q=(z-zc)/std::max(t,1e-4f);if(q>1.15f||q<-1.f)continue;
  float e=1-fabsf(q<0?q:q/1.15f);float ly=.72f+.28f*sinf((z-zc)/l.h*9.f+2.f*fb(u*2.5f,v*2.5f,i,2,63));float f=fb(u*5.f,v*5.f,z*14.f,4,65);float d=std::min(1.f,e*2.2f)*(1-r*r)*ly*(.8f+1.1f*f)-.10f;if(d>0)s+=d;}return s;}
static float cloud(float x,float y,float z,int L,bool lo){const Lay&q=LY[L];if(z<q.z0||z>q.z1)return 0;if(L==4)return q.den*lens(x,y,z);float a=q.wind*.0174533f,cx=sinf(a),cy=cosf(a);float u=x*cx+y*cy,v=-x*cy+y*cx;
  float w1=fb(x*.021f,y*.021f,1.3f,2,q.seed+7),w2=fb(x*.05f,y*.05f,4.1f,2,q.seed+9);u+=w1*14;v+=w2*5+w1*6;
  float zz=(z-q.z0)/(q.z1-q.z0);float shear=(zz-.5f)*q.len*.10f;
  float big=fb(u/q.len/1.9f,v/q.wid/2.6f,.5f,2,q.seed);          // 塊の有無
  float b=fb((u+shear)/q.len,v/q.wid,zz*.5f,lo?3:5,q.seed+1);    // たなびく筋
  float d=b*.62f+big*.75f-(.22f-q.cov);float prof=powf(std::max(0.f,4*zz*(1-zz)),.7f);d=d*1.9f-(1-prof)*.42f;if(d<=0)return 0;
  if(!lo){float f=fb(u/q.len*8.f,v/q.wid*9.f,z*2.2f,5,q.seed+3,.62f);float rp=sinf((u*.55f+v*1.3f)/q.wid*19.f+6.f*fb(u*.08f,v*.08f,z,2,q.seed+5));d+=(f*.95f+rp*.10f*(L==1||L==2))*q.fine*(1-std::min(.85f,d*.9f));if(d<=0)return 0;}
  return q.den*std::min(1.f,d)*std::min(1.f,d)*(.4f+.6f*std::min(1.f,d*1.4f));}
// 雲: nd方向のうち quad(K本, dir+RGB放射*立体角) で照らす。 sunT: [2層×..] は省略し直達は表(高度2×距離NS)で渡す
void clouds(const float*dir,int64_t n,const float*qd,const float*qL,int K,float saz,const float*sunrgb,int nsh,int nss,float ds_s,float gain,float glow_gain,float glow_grow,float*outL,float*outT){
  float sx=sinf(saz),sy=cosf(saz);
#pragma omp parallel for schedule(dynamic,512)
  for(int64_t i=0;i<n;i++){float dx=dir[3*i],dy=dir[3*i+1],dz=dir[3*i+2];float C[3]={0,0,0},T=1;float PA[3]={0,0,0},PB[3]={0,0,0},PC[3]={0,0,0};for(int m=0;m<K;m++){float c=dx*qd[3*m]+dy*qd[3*m+1]+dz*qd[3*m+2];float ph=.72f*(float)hg(.62,c)+.28f*(float)hg(-.15,c);float toS=qd[3*m]*sx+qd[3*m+1]*sy;float*Q=toS>.5f&&qd[3*m+2]<.35f?PA:toS>0?PB:PC;for(int c3=0;c3<3;c3++)Q[c3]+=qL[3*m+c3]*ph;}
    if(dz>.004f)for(int L4=0;L4<NLAY;L4++){int L=(L4+4)%NLAY;const Lay&q=LY[L];
      // 球面の地球: 高度zに達する距離
      auto dist=[&](double z){double b=RG*dz;return (float)(-b+sqrt(b*b+2*RG*z+z*z));};float t0=dist(q.z0),t1=dist(q.z1);if(t0>420)continue;if(L==4&&(dz<.09f||dz>.30f))continue;int ns=L<2?26:18;ns=L==4?110:std::min(60,std::max(ns,(int)((t1-t0)/2.2f)));float dt=(t1-t0)/ns;float jit=(h3((int)i,L,3,77)&0xffff)/65536.f;
      // まず粗く有無を見る
      float mx=0;for(int k=0;k<8;k++){float t=t0+(t1-t0)*(k+.5f)/8;float x=dx*t,y=dy*t,z=dz*t+t*t*(1-dz*dz)/(2*RG);mx=std::max(mx,cloud(x,y,z,L,true));}if(mx<=0&&L>=2&&L<4)continue;if(L==4){float az=atan2f(dx,dy)*57.29578f;if(az<-36||az>42)continue;}
      for(int k=0;k<ns&&T>.01f;k++){float t=t0+dt*(k+jit);float x=dx*t,y=dy*t,z=dz*t+t*t*(1-dz*dz)/(2*RG);float d=cloud(x,y,z,L,false);if(d<1e-4f)continue;d*=std::min(1.f,(420-t)/120);if(d<=0)continue;
        float ext=d,al=1-expf(-ext*dt);float S[3]={0,0,0};float s=x*sx+y*sy;float grow=expf(glow_grow*std::min(std::max(s,-150.f),300.f));
        float od=0;for(int m=0;m<4;m++){float R0=L==4?.10f:L<2?.9f:2.5f;float r=R0*(m*m+.6f);od+=cloud(x+sx*r,y+sy*r,z+r*(L==4?.05f:-.02f),L,true)*R0*(m==0?1:2*m);} // 残照方向の遮蔽
        float up=L==4?cloud(x,y,z+.05f,L,true)*.09f:cloud(x,y,z+.22f*(q.z1-q.z0),L,true)*(q.z1-z);
        float trA=(expf(-od*.8f)*.8f+.2f/(1+od))*grow,trB=expf(-up*.8f)*.7f+.3f/(1+up);for(int c3=0;c3<3;c3++)S[c3]+=PA[c3]*trA*glow_gain+PB[c3]*trB*grow+PC[c3]*trB;
        // 太陽直達(遠方の高い雲だけに当たる)
        float hh=(z-3.f)/9.f*(nsh-1);int ih=std::min(nsh-2,std::max(0,(int)hh));float fh=std::min(1.f,std::max(0.f,hh-ih));float ss=std::max(0.f,s)/ds_s;int is=std::min(nss-2,(int)ss);float fs=std::min(1.f,ss-is);float c=dx*sx+dy*sy;float ph=.72f*(float)hg(.62,c)+.28f*(float)hg(-.15,c);float tr=expf(-od*.6f);
        for(int c3=0;c3<3;c3++){const float*Q=sunrgb;float v=(Q[(ih*nss+is)*3+c3]*(1-fs)+Q[(ih*nss+is+1)*3+c3]*fs)*(1-fh)+(Q[((ih+1)*nss+is)*3+c3]*(1-fs)+Q[((ih+1)*nss+is+1)*3+c3]*fs)*fh;S[c3]+=v*ph*tr;}
        for(int c3=0;c3<3;c3++)C[c3]+=T*al*S[c3]*gain;T*=1-al;}}
    outT[i]=T;for(int c=0;c<3;c++)outL[3*i+c]=C[c];}
}
// ---------- オーロラ: 曲がった幕(折れ線 px,py km, 累積長 ps)を水平格子の距離場に焼き、光線積分
void aurora(const float*dir,int64_t n,const float*D,const float*S,int gx,int gy,float x0,float y0,float res,float width,float*G,float*R,float*V){
#pragma omp parallel for schedule(dynamic,256)
  for(int64_t i=0;i<n;i++){float dx=dir[3*i],dy=dir[3*i+1],dz=dir[3*i+2];G[i]=R[i]=V[i]=0;if(dz<.01f)continue;auto dist=[&](double z){double b=RG*dz;return (float)(-b+sqrt(b*b+2*RG*z+z*z));};float t0=dist(88),t1=std::min(dist(290),1900.f);float st=1.6f;float j=(h3((int)i,1,5,9)&0xffff)/65536.f;float g=0,r=0,v=0;
    for(float t=t0+st*j;t<t1;t+=st){float z=dz*t+t*t*(1-dz*dz)/(2*RG);float x=dx*t,y=dy*t+(z-100)*.23f;  // 磁力線の傾き(伏角77°)
      float fx=(x-x0)/res,fy=(y-y0)/res;if(fx<1||fy<1||fx>gx-2||fy>gy-2)continue;int ix=fx,iy=fy;float a=fx-ix,b=fy-iy;const float*q=D+(int64_t)iy*gx+ix;float d=(q[0]*(1-a)+q[1]*a)*(1-b)+(q[gx]*(1-a)+q[gx+1]*a)*b;float aw=width*(1+(z-90)*.004f);if(d>aw*3.2f){t+=std::max(0.f,(d-aw*3.2f)*.6f-st);continue;}
      float s=S[(int64_t)(iy+(b>.5f))*gx+ix+(a>.5f)];float e=expf(-d*d/(aw*aw));
      float ray=.45f+.55f*powf(std::max(0.f,.5f+.9f*gn(s*.11f,2.7f,z*.002f,61)+.45f*gn(s*.31f,9.1f,z*.004f,63)),1.5f);float env=std::max(0.f,.55f+1.1f*gn(s*.0065f,.4f,3.3f,65));float hb=100+7*gn(s*.02f,7.f,1.f,67),ht=38+46*std::max(0.f,.5f+gn(s*.05f,1.f,8.f,69));
      float lo=1/(1+expf(-(z-hb)/2.2f));float hi=expf(-std::max(0.f,z-hb)/ht);e*=env*ray*st;g+=e*lo*hi;float w=sstep(150,215,z);r+=e*lo*expf(-std::max(0.f,z-hb)/(ht*2.3f))*w;v+=e*lo*(expf(-std::max(0.f,z-hb)/6.f)*.35f+expf(-std::max(0.f,z-hb)/(ht*1.9f))*sstep(115,175,z)*.55f);}
    G[i]=g;R[i]=r;V[i]=v;}
}
}
