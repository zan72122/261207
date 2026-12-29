// スペクトル表・波長サンプリング・OKLCH→反射率スペクトル(Jakob-Hanika 2019 のシグモイド)
#pragma once
#include "core.h"
#include "spectral_data.inc"
struct Table{const char*n;const float*d;};
static const Table TABLES[]={{"d65",SPD_D65},{"sky",SPD_SKY},{"sun",SPD_SUN},{"sunlow",SPD_SUNLOW},{"flame",SPD_FLAME},{"curtain",SPD_CURTAIN},{"led3",SPD_LED3},{"n_au",N_AU},{"k_au",K_AU},{"n_ag",N_AG},{"k_ag",K_AG},{"n_brass",N_BRASS},{"k_brass",K_BRASS},{"diamond",N_DIAMOND},{"corundum",N_CORUNDUM},{"water",N_WATER},{"sf11",N_SF11},{"sf10",N_SF10},{"sf66",N_SF66},{"bk7",N_BK7},{"spinel",N_SPINEL},{"oil",N_OIL},{"beryl",N_BERYL},{"quartz",N_QUARTZ},{"a_ruby",ABS_RUBY},{"a_sapphire",ABS_SAPPHIRE},{"a_emerald",ABS_EMERALD},{"a_amethyst",ABS_AMETHYST},{"a_aqua",ABS_AQUA},{"a_topaz",ABS_TOPAZ}};
static inline const float* table(const std::string&s){for(auto&t:TABLES)if(s==t.n)return t.d;fprintf(stderr,"表がありません: %s\n",s.c_str());exit(1);}
struct WL{ f8 lam,pdf,cx,cy,cz; bool rgb=false; int n=8; float lamRep[3]={611.f,549.f,465.f}; };
extern WL W;                        // 1イテレーションで全経路・全光子が共有する波長組
static const float M_XYZ2RGB[9]={3.2404542f,-1.5371385f,-0.4985314f,-0.9692660f,1.8760108f,0.0415560f,0.0556434f,-0.2040259f,1.0572252f};
static const float M_RGB2XYZ[9]={0.4124564f,0.3575761f,0.1804375f,0.2126729f,0.7151522f,0.0721750f,0.0193339f,0.1191920f,0.9503041f};
static inline V3 mul3(const float*m,V3 v){return{m[0]*v.x+m[1]*v.y+m[2]*v.z,m[3]*v.x+m[4]*v.y+m[5]*v.z,m[6]*v.x+m[7]*v.y+m[8]*v.z};}
static inline float tabAt(const float*d,float l){float x=clampf(l-360,0,469.999f);int i=(int)x;return d[i]+(d[i+1]-d[i])*(x-i);}
static inline f8 tabSpec(const float*d){f8 r=F8(0);for(int i=0;i<W.n;i++)r[i]=tabAt(d,W.lam[i]);return r;} // 屈折率・吸収: RGB時は代表波長の値
static inline V3 spdRGB(const float*d){V3 x;for(int i=0;i<SPD_N;i++){x.x+=d[i]*CIE_X[i];x.y+=d[i]*CIE_Y[i];x.z+=d[i]*CIE_Z[i];}V3 r=mul3(M_XYZ2RGB,x);return{std::max(0.f,r.x),std::max(0.f,r.y),std::max(0.f,r.z)};}
static inline f8 emitSpec(const float*d){if(W.rgb){V3 c=spdRGB(d);return f8{c.x,c.y,c.z,0,0,0,0,0};}return tabSpec(d);}
struct WLSampler{ std::vector<float> cdf; std::vector<float> pdf; int lo=20,hi=400; // 380..760
  WLSampler(){ // 三刺激値の和を平滑化した重点分布 + 一様成分
    std::vector<float> w(SPD_N,0.f); float s=0; for(int i=lo;i<hi;i++){float a=0;for(int k=-12;k<=12;k++){int j=std::clamp(i+k,0,SPD_N-1);a+=CIE_X[j]/106.9f+CIE_Y[j]/106.9f+CIE_Z[j]/106.9f;}w[i]=a/25+0.0016f;s+=w[i];}
    pdf.assign(SPD_N,0);cdf.assign(SPD_N+1,0);for(int i=0;i<SPD_N;i++){pdf[i]=w[i]/s;cdf[i+1]=cdf[i]+pdf[i];}}
  void sample(float u,float&l,float&p)const{int a=0,b=SPD_N;while(b-a>1){int m=(a+b)/2;if(cdf[m]<=u)a=m;else b=m;}float d=pdf[a]>0?(u-cdf[a])/pdf[a]:0;l=360+a+d;p=pdf[a];}
  void set(uint32_t it,bool rgb)const{ W.rgb=rgb; if(rgb){W.n=3;W.lam=f8{W.lamRep[0],W.lamRep[1],W.lamRep[2],0,0,0,0,0};W.pdf=F8(1);return;} W.n=8; double u0=0.5+it*0.6180339887498949;u0-=floor(u0);
    for(int i=0;i<8;i++){float u=(float)((i+u0)/8),l,p;sample(std::min(u,0.999999f),l,p);W.lam[i]=l;W.pdf[i]=p;W.cx[i]=tabAt(CIE_X,l)/p/8;W.cy[i]=tabAt(CIE_Y,l)/p/8;W.cz[i]=tabAt(CIE_Z,l)/p/8;}}
};
static inline V3 toXYZ(f8 L){if(W.rgb)return mul3(M_RGB2XYZ,V3{L[0],L[1],L[2]});return{hsum(L*W.cx),hsum(L*W.cy),hsum(L*W.cz)};}
static inline V3 oklch(float L,float C,float H){float a=C*std::cos(H*PI/180),b=C*std::sin(H*PI/180);float l=L+0.3963377774f*a+0.2158037573f*b,m=L-0.1055613458f*a-0.0638541728f*b,s=L-0.0894841775f*a-1.2914855480f*b;l=l*l*l;m=m*m*m;s=s*s*s;
  return{clampf(4.0767416621f*l-3.3077115913f*m+0.2309699292f*s,0,1),clampf(-1.2684380046f*l+2.6097574011f*m-0.3413193965f*s,0,1),clampf(-0.0041960863f*l-0.7034186147f*m+1.7076147010f*s,0,1)};}
// ---- linear sRGB -> シグモイド係数 ----
struct JH{ static constexpr int R=32; std::vector<V3> t[3]; float sc[R];
  static double sig(double x){return 0.5+x/(2*std::sqrt(1+x*x));}
  static void solve(const double rgb[3],double c[3]){ static double B[3][95]; static std::atomic<int> init{0}; // D65 下の sRGB 応答
    int st=0; if(init.load()!=2){ if(init.compare_exchange_strong(st,1)){ for(int k=0;k<95;k++){int i=std::min(470,k*5);double w=SPD_D65[i];double x=CIE_X[i]*w,y=CIE_Y[i]*w,z=CIE_Z[i]*w;for(int j=0;j<3;j++)B[j][k]=M_XYZ2RGB[j*3]*x+M_XYZ2RGB[j*3+1]*y+M_XYZ2RGB[j*3+2]*z;}for(int j=0;j<3;j++){double s=0;for(int k=0;k<95;k++)s+=B[j][k];for(int k=0;k<95;k++)B[j][k]/=s;}init=2;} else while(init.load()!=2); }
    for(int it=0;it<18;it++){double r[3]={-rgb[0],-rgb[1],-rgb[2]},J[3][3]={};for(int k=0;k<95;k++){double l=k/94.0,x=(c[0]*l+c[1])*l+c[2],q=std::sqrt(1+x*x),S=0.5+x/(2*q),dS=0.5/(q*q*q);for(int j=0;j<3;j++){double b=B[j][k];r[j]+=b*S;J[j][0]+=b*dS*l*l;J[j][1]+=b*dS*l;J[j][2]+=b*dS;}}
      double e=std::abs(r[0])+std::abs(r[1])+std::abs(r[2]);if(e<1e-6)break;for(int j=0;j<3;j++)J[j][j]+=1e-9;
      double a=J[0][0],b=J[0][1],cc=J[0][2],d=J[1][0],ee=J[1][1],f=J[1][2],g=J[2][0],h=J[2][1],i=J[2][2],det=a*(ee*i-f*h)-b*(d*i-f*g)+cc*(d*h-ee*g);if(std::abs(det)<1e-20)break;det=1/det;
      double x0=((ee*i-f*h)*r[0]+(cc*h-b*i)*r[1]+(b*f-cc*ee)*r[2])*det,x1=((f*g-d*i)*r[0]+(a*i-cc*g)*r[1]+(cc*d-a*f)*r[2])*det,x2=((d*h-ee*g)*r[0]+(b*g-a*h)*r[1]+(a*ee-b*d)*r[2])*det;
      double m=std::max({std::abs(x0),std::abs(x1),std::abs(x2)});double s=1;c[0]-=s*x0;c[1]-=s*x1;c[2]-=s*x2;double mx=std::max({std::abs(c[0]),std::abs(c[1]),std::abs(c[2])});if(mx>200){for(int j=0;j<3;j++)c[j]*=200/mx;}(void)m;}}
  void build(){ auto ss=[](double x){return x*x*(3-2*x);}; for(int i=0;i<R;i++)sc[i]=(float)ss(ss(i/(double)(R-1))); for(int l=0;l<3;l++)t[l].assign(R*R*R,V3{});
    parFor(3*R,1,[&](int a,int b,int){for(int q=a;q<b;q++){int l=q/R,j=q%R;for(int i=0;i<R;i++){double x=i/(double)(R-1),y=j/(double)(R-1);auto run=[&](int k0,int k1,int dk){double c[3]={0,0,0};for(int k=k0;k!=k1;k+=dk){double B=std::clamp((double)sc[k],1e-3,0.999);double v[3];v[l]=B;v[(l+1)%3]=x*B;v[(l+2)%3]=y*B;solve(v,c);t[l][(k*R+j)*R+i]=V3{(float)c[0],(float)c[1],(float)c[2]};}};run(R/5,R,1);run(R/5,-1,-1);}}});}
  V3 coef(V3 c)const{ float m=std::max({c.x,c.y,c.z}); c={clampf(c.x,0,1),clampf(c.y,0,1),clampf(c.z,0,1)}; m=clampf(m,1e-3f,0.9985f); int l=c.x>=c.y?(c.x>=c.z?0:2):(c.y>=c.z?1:2); float x=clampf(c[(l+1)%3]/m,0,1)*(R-1),y=clampf(c[(l+2)%3]/m,0,1)*(R-1);int k=0;while(k<R-2&&sc[k+1]<m)k++;float z=clampf((m-sc[k])/(sc[k+1]-sc[k]),0,1);int i=std::min((int)x,R-2),j=std::min((int)y,R-2);float fx=x-i,fy=y-j;
    auto g=[&](int kk,int jj,int ii){return t[l][(kk*R+jj)*R+ii];};auto p=[&](int kk){return (g(kk,j,i)*(1-fx)+g(kk,j,i+1)*fx)*(1-fy)+(g(kk,j+1,i)*(1-fx)+g(kk,j+1,i+1)*fx)*fy;};return p(k)*(1-z)+p(k+1)*z;}
};
extern JH gJH;
static inline f8 coefSpec(V3 c){f8 l=(W.lam-360.f)*(1/470.f);f8 x=(c.x*l+c.y)*l+c.z;return 0.5f+x/(2.f*vsqrt(1.f+x*x));}
static inline f8 reflSpec(V3 rgb){if(W.rgb)return f8{rgb.x,rgb.y,rgb.z,0,0,0,0,0};return coefSpec(gJH.coef(rgb));}
// ---- フレネル ----
static inline float frDiel(float ci,float eta){ // eta = nt/ni
  float s2=(1-ci*ci)/(eta*eta);if(s2>=1)return 1;float ct=std::sqrt(1-s2);float a=(eta*ci-ct)/(eta*ci+ct),b=(ci-eta*ct)/(ci+eta*ct);return 0.5f*(a*a+b*b);}
static inline f8 frCond(float c,f8 n,f8 k){float c2=c*c,s2=1-c2;f8 e2=n*n,k2=k*k,t0=e2-k2-s2;f8 ab=vsqrt(t0*t0+4.f*e2*k2),t1=ab+c2;f8 a=vsqrt(vmax(F8(0),0.5f*(ab+t0)));f8 t2=2.f*c*a,rs=(t1-t2)/(t1+t2);f8 t3=c2*ab+s2*s2,t4=t2*s2;f8 rp=rs*(t3-t4)/(t3+t4);return 0.5f*(rp+rs);}
// 薄膜干渉: Airy の多重反射和。n1|n2(厚さ d nm)|n3、s/p偏光を別々に波長ごとに計算
static inline float airy(float ci,float lam,float n1,float n2,float n3,float d){float s=std::sqrt(std::max(0.f,1-ci*ci))*n1;float c2=std::sqrt(std::max(0.f,1-sqr(s/n2)));float t3=1-sqr(s/n3);if(t3<=0)return 1;float c3=std::sqrt(t3);float ph=4*PI*n2*d*c2/lam,cp=std::cos(ph);float R=0;
  float rs1=(n1*ci-n2*c2)/(n1*ci+n2*c2),rs2=(n2*c2-n3*c3)/(n2*c2+n3*c3),rp1=(n2*ci-n1*c2)/(n2*ci+n1*c2),rp2=(n3*c2-n2*c3)/(n3*c2+n2*c3);
  for(int p=0;p<2;p++){float a=p?rp1:rs1,b=p?rp2:rs2;R+=0.5f*(a*a+b*b+2*a*b*cp)/(1+a*a*b*b+2*a*b*cp);}return clampf(R,0,1);}
