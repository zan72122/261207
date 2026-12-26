// ガウスの場面を「設計・生成」するための共通部品。三角形は一枚も扱わない。
#pragma once
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <functional>
#include <algorithm>
#include <unordered_map>
#include <map>
#include <omp.h>
using std::vector; using std::string; using std::min; using std::max;
constexpr float PI=3.14159265358979f, TAU=6.28318530717959f;
struct V3{float x=0,y=0,z=0; V3(){} V3(float a):x(a),y(a),z(a){} V3(float a,float b,float c):x(a),y(b),z(c){}
 float&operator[](int i){return (&x)[i];} float operator[](int i)const{return (&x)[i];}};
inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};} inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};} inline V3 operator*(V3 a,float s){return{a.x*s,a.y*s,a.z*s};} inline V3 operator*(float s,V3 a){return a*s;}
inline V3 operator/(V3 a,float s){return a*(1/s);} inline V3 operator/(V3 a,V3 b){return{a.x/b.x,a.y/b.y,a.z/b.z};} inline V3 operator-(V3 a){return{-a.x,-a.y,-a.z};}
inline V3&operator+=(V3&a,V3 b){a=a+b;return a;} inline V3&operator-=(V3&a,V3 b){a=a-b;return a;} inline V3&operator*=(V3&a,float s){a=a*s;return a;} inline V3&operator*=(V3&a,V3 s){a=a*s;return a;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return std::sqrt(dot(a,a));} inline V3 nrm(V3 a){float l=len(a);return l>1e-20f?a/l:V3(0,1,0);}
template<class T>inline T mix(T a,T b,float t){return a*(1-t)+b*t;} inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;} inline float sat(float x){return clampf(x,0,1);}
inline float sstep(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);} inline float sq(float x){return x*x;}
inline float gaus(float x,float s){return std::exp(-.5f*sq(x/s));}
inline float smin(float a,float b,float k){float h=max(k-std::fabs(a-b),0.f)/k;return min(a,b)-h*h*h*k*(1/6.f);} inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline V3 perp(V3 n){return nrm(std::fabs(n.y)<.9f?cross(n,V3(0,1,0)):cross(n,V3(1,0,0)));}
inline V3 rotAx(V3 v,V3 k,float a){float c=std::cos(a),s=std::sin(a);return v*c+cross(k,v)*s+k*(dot(k,v)*(1-c));}
struct M3{V3 x{1,0,0},y{0,1,0},z{0,0,1}; V3 operator*(V3 v)const{return x*v.x+y*v.y+z*v.z;}}; // 列ベクトル
inline M3 mul(const M3&a,const M3&b){return{a*b.x,a*b.y,a*b.z};}
inline M3 frameZ(V3 z,V3 up=V3(0,1,0)){z=nrm(z);V3 x=cross(up,z);if(len(x)<1e-4f)x=cross(V3(1,0,0),z);x=nrm(x);return{x,cross(z,x),z};}
inline M3 euler(float ax,float ay,float az){auto r=[](V3 v,V3 k,float a){return rotAx(v,k,a);};M3 m;for(V3*c:{&m.x,&m.y,&m.z}){*c=r(*c,V3(0,0,1),az);*c=r(*c,V3(1,0,0),ax);*c=r(*c,V3(0,1,0),ay);}return m;}
// ---- 乱数・雑音 ----
struct Rng{uint64_t s; Rng(uint64_t a=1):s(a*0x9E3779B97F4A7C15ull+0x1234567ull){next();next();} uint32_t next(){s^=s<<13;s^=s>>7;s^=s<<17;return uint32_t((s*0x2545F4914F6CDD1Dull)>>32);}
 float f(){return (next()>>8)*(1.f/16777216.f);} float u(float a,float b){return a+(b-a)*f();} float n(){float a=max(f(),1e-7f),b=f();return std::sqrt(-2*std::log(a))*std::cos(TAU*b);} int i(int n){return next()%n;}};
inline uint32_t hsh(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);} inline float h01(int x,int y,int z){return (hsh(x,y,z)>>8)*(1.f/16777216.f);}
inline float vnoise(V3 p){int x=(int)std::floor(p.x),y=(int)std::floor(p.y),z=(int)std::floor(p.z);float fx=p.x-x,fy=p.y-y,fz=p.z-z;auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};fx=q(fx);fy=q(fy);fz=q(fz);
 auto L=[&](int k){return mix(mix(h01(x,y,z+k),h01(x+1,y,z+k),fx),mix(h01(x,y+1,z+k),h01(x+1,y+1,z+k),fx),fy);};return mix(L(0),L(1),fz)*2-1;}
inline float fbm(V3 p,int o=4,float g=.5f){float a=1,s=0,w=0;for(int i=0;i<o;i++){s+=a*vnoise(p);w+=a;a*=g;p=p*2.03f+V3(17.1f,3.7f,9.2f);}return s/w;}
// ---- 色：全て OKLCH から。結果は線形 sRGB ----
inline V3 labLin(float L,float a,float b){float l=L+.3963377774f*a+.2158037573f*b,m=L-.1055613458f*a-.0638541728f*b,s=L-.0894841775f*a-1.2914855480f*b;l=l*l*l;m=m*m*m;s=s*s*s;
 return{4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s};}
inline V3 linLab(V3 c){float l=std::cbrt(.4122214708f*c.x+.5363325363f*c.y+.0514459929f*c.z),m=std::cbrt(.2119034982f*c.x+.6806995451f*c.y+.1073969566f*c.z),s=std::cbrt(.0883024619f*c.x+.2817188376f*c.y+.6299787005f*c.z);
 return{.2104542553f*l+.7936177850f*m-.0040720468f*s,1.9779984951f*l-2.4285922050f*m+.4505937099f*s,.0259040371f*l+.7827717662f*m-.8086757660f*s};}
inline V3 oklch(float L,float C,float h){L=clampf(L,.03f,.985f);C=max(C,.006f);float a=std::cos(h*PI/180),b=std::sin(h*PI/180);for(int i=0;i<24;i++){V3 c=labLin(L,C*a,C*b);if(min(c.x,min(c.y,c.z))>=0.0004f&&max(c.x,max(c.y,c.z))<=1.f)return c;C*=.94f;}V3 c=labLin(L,C*a,C*b);return{clampf(c.x,.0004f,1),clampf(c.y,.0004f,1),clampf(c.z,.0004f,1)};}
struct LCH{float L,C,h; V3 lin()const{return oklch(L,C,h);}}; 
inline LCH lmix(LCH a,LCH b,float t){float k=PI/180,x=mix(a.C*std::cos(a.h*k),b.C*std::cos(b.h*k),t),y=mix(a.C*std::sin(a.h*k),b.C*std::sin(b.h*k),t);return{mix(a.L,b.L,t),std::sqrt(x*x+y*y),std::atan2(y,x)/k};} // 直交座標で混ぜる＝色相が他の色を経由しない
// ---- ガウス ----
enum Mat:uint8_t{MATTE=0,GLOSS=1,FIBER=2,WET=3,DROP=4,GLASS=5,SHAFT=6,CORNEA=7,SKIN=8,EMIT=9};
enum Sway:uint8_t{SW_NONE=0,SW_LEAF=1,SW_HAIR=2,SW_DRESS=3,SW_BREATH=4,SW_FALL=5,SW_RING=6};
enum Fl:uint8_t{F_MIRROR=1,F_NOSHADOW=2,F_NOAO=4,F_LOD=8};
struct G{V3 p,s;float q[4];V3 a,b;float tau=6,trans=0,spec=0,rough=.5f;uint8_t mat=0,sway=0,fl=F_MIRROR,part=0;float ao=1;uint16_t obj=0;float ph=0; }; // obj: 動く単位の番号、ph: その中での開く順番 0..1
inline void setQ(G&g,V3 x,V3 y,V3 z){float m00=x.x,m10=x.y,m20=x.z,m01=y.x,m11=y.y,m21=y.z,m02=z.x,m12=z.y,m22=z.z,t=m00+m11+m22,X,Y,Z,W;
 if(t>0){float s=std::sqrt(t+1)*2;W=.25f*s;X=(m21-m12)/s;Y=(m02-m20)/s;Z=(m10-m01)/s;}else if(m00>m11&&m00>m22){float s=std::sqrt(1+m00-m11-m22)*2;W=(m21-m12)/s;X=.25f*s;Y=(m01+m10)/s;Z=(m02+m20)/s;}
 else if(m11>m22){float s=std::sqrt(1+m11-m00-m22)*2;W=(m02-m20)/s;X=(m01+m10)/s;Y=.25f*s;Z=(m12+m21)/s;}else{float s=std::sqrt(1+m22-m00-m11)*2;W=(m10-m01)/s;X=(m02+m20)/s;Y=(m12+m21)/s;Z=.25f*s;}
 float l=std::sqrt(X*X+Y*Y+Z*Z+W*W);g.q[0]=X/l;g.q[1]=Y/l;g.q[2]=Z/l;g.q[3]=W/l;}
inline M3 getR(const G&g){float x=g.q[0],y=g.q[1],z=g.q[2],w=g.q[3];return{{1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)},{2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)},{2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)}};}
struct Set{vector<G> g; int bad=0; void add(const G&x){float z=x.p.x+x.p.y+x.p.z+x.s.x+x.s.y+x.s.z+x.q[0]+x.q[1]+x.q[2]+x.q[3];uint32_t u;memcpy(&u,&z,4);if((u&0x7f800000u)==0x7f800000u){bad++;return;}g.push_back(x);} size_t size()const{return g.size();}
 void append(const Set&o){g.insert(g.end(),o.g.begin(),o.g.end());}
 // 剛体＋一様拡大で複製
 void inst(const Set&o,V3 t,const M3&R,float k,const std::function<void(G&)>&f=nullptr){size_t s0=g.size();g.reserve(s0+o.g.size());for(G x:o.g){x.p=R*(x.p*k)+t;x.s=x.s*k;M3 r=getR(x);setQ(x,R*r.x,R*r.y,R*r.z);if(f)f(x);g.push_back(x);}}
 void save(const string&fn,float smoothR=0){FILE*f=fopen(fn.c_str(),"wb");uint64_t n=g.size();fwrite(&n,8,1,f);fwrite(&smoothR,4,1,f);fwrite(g.data(),sizeof(G),n,f);fclose(f);printf("%-26s %9zu  壊れ %d\n",fn.c_str(),g.size(),bad);}};
// 円盤：法線 n、接線 t に沿って su、直交方向に sv
inline G disc(V3 p,V3 n,V3 t,float su,float sv,float sn,V3 col,float tau=6){G g;g.p=p;n=nrm(n);t=nrm(t-n*dot(t,n));g.s=V3(su,sv,sn);setQ(g,t,cross(n,t),n);g.a=g.b=col;g.tau=tau;return g;}
inline G blob(V3 p,float r,V3 col,float tau=2){G g;g.p=p;g.s=V3(r);g.q[0]=g.q[1]=g.q[2]=0;g.q[3]=1;g.a=g.b=col;g.tau=tau;return g;}
// 針：a から b へ伸びる毛・骨組みの一節
inline G needle(V3 a,V3 b,float w,V3 col,float tau=4,float ov=.42f){V3 d=b-a;float l=len(d);V3 t=nrm(d);G g;g.p=(a+b)*.5f;V3 n=perp(t);g.s=V3(max(l*ov,w),w,w*.9f);setQ(g,t,cross(n,t),n);g.a=g.b=col;g.tau=tau;return g;}
// 曲面 P(u,v) 上の格子点を、偏微分から共分散を作って置く（partial → 主軸）
inline G patch(V3 p,V3 du,V3 dv,float k,float sn,V3 col,float tau){ // du,dv は格子1目ぶんの接ベクトル
 float A=dot(du,du),B=dot(du,dv),D=dot(dv,dv);float tr=.5f*(A+D),di=std::sqrt(max(sq(.5f*(A-D))+B*B,0.f));float l1=tr+di,l2=max(tr-di,1e-12f);
 // 接平面での共分散 = du duᵀ + dv dvᵀ（の主軸）
 if(A<1e-14f&&D<1e-14f)du=V3(1e-6f,0,0),dv=V3(0,0,1e-6f);else if(A<1e-14f)du=perp(dv)*(std::sqrt(D)*.05f);else if(D<1e-14f)dv=perp(du)*(std::sqrt(A)*.05f);
 V3 n=cross(du,dv);float ln=len(n);V3 e=nrm(du);n=ln>1e-5f*(A+D)*.5f?n/ln:perp(e);V3 f=cross(n,e);float ax=dot(du,e),bx=dot(dv,e),by=dot(dv,f);
 float XX=ax*ax+bx*bx,XY=bx*by,YY=by*by;float T=.5f*(XX+YY),Q=std::sqrt(max(sq(.5f*(XX-YY))+XY*XY,0.f));l1=T+Q;l2=max(T-Q,1e-12f);
 float th=.5f*std::atan2(2*XY,XX-YY);V3 t=e*std::cos(th)+f*std::sin(th);G g;g.p=p;g.s=V3(max(std::sqrt(l1)*k,sn),max(std::sqrt(l2)*k,sn),sn);setQ(g,t,cross(n,t),n);g.a=g.b=col;g.tau=tau;return g;}
template<class F,class C>inline void surface(Set&o,F P,int nu,int nv,C fin,float k=.55f,float sn=.0004f,float tau=6,uint64_t seed=1,float jit=.25f){
 Rng r(seed);float hu=1.f/nu,hv=1.f/nv;for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){float u=(i+.5f+r.u(-jit,jit))*hu,v=(j+.5f+r.u(-jit,jit))*hv;V3 p=P(u,v);float eu=hu*.5f,ev=hv*.5f;
  float u0=max(u-eu,0.f),u1=min(u+eu,1.f),v0=max(v-ev,0.f),v1=min(v+ev,1.f);V3 du=(P(u1,v)-P(u0,v))*(hu/(u1-u0)),dv=(P(u,v1)-P(u,v0))*(hv/(v1-v0));G g=patch(p,du,dv,k,sn,V3(.5f),tau);if(fin(g,u,v,r))o.add(g);}}
// 陰関数の零面へ、間隔 r(p) の青色雑音で円盤を敷く。曲率の強い向きは短くする
struct Hash3{float h;std::unordered_map<uint64_t,vector<int>>m;Hash3(float h):h(h){}uint64_t k(int x,int y,int z)const{return (uint64_t(x+(1<<20))<<42)|(uint64_t(y+(1<<20))<<21)|uint64_t(z+(1<<20));}
 void add(V3 p,int i){m[k((int)floorf(p.x/h),(int)floorf(p.y/h),(int)floorf(p.z/h))].push_back(i);}
 template<class F>void near(V3 p,F f)const{int x=(int)floorf(p.x/h),y=(int)floorf(p.y/h),z=(int)floorf(p.z/h);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){auto it=m.find(k(x+a,y+b,z+c));if(it!=m.end())for(int i:it->second)f(i);}}};
struct SurfPt{V3 p,n,t;float r,su,sv;};
template<class F,class R>inline vector<SurfPt> implicitPoints(F f,V3 lo,V3 hi,R rad,float rmax,uint64_t seed=7,float coarse=0){
 if(coarse<=0)coarse=rmax*3; int nx=(int)ceilf((hi.x-lo.x)/coarse),ny=(int)ceilf((hi.y-lo.y)/coarse),nz=(int)ceilf((hi.z-lo.z)/coarse);
 auto grad=[&](V3 p,float e){return V3(f(p+V3(e,0,0))-f(p-V3(e,0,0)),f(p+V3(0,e,0))-f(p-V3(0,e,0)),f(p+V3(0,0,e))-f(p-V3(0,0,e)))/(2*e);};
 vector<vector<V3>> th(omp_get_max_threads()); vector<vector<uint64_t>> key(omp_get_max_threads());
 #pragma omp parallel for schedule(dynamic,1) collapse(2)
 for(int k=0;k<nz;k++)for(int j=0;j<ny;j++){auto&o=th[omp_get_thread_num()];auto&ky=key[omp_get_thread_num()];for(int i=0;i<nx;i++){V3 c=lo+V3(i+.5f,j+.5f,k+.5f)*coarse;float d=f(c);if(std::fabs(d)>coarse*1.6f)continue;
   Rng r(hsh(i,j,k)+seed);float rr=rad(c);int cnt=(int)ceilf(coarse*coarse/(rr*rr)*3.4f);for(int q=0;q<cnt;q++){V3 p=c+V3(r.u(-.5f,.5f),r.u(-.5f,.5f),r.u(-.5f,.5f))*coarse;bool ok=true;
     for(int it=0;it<5;it++){float v=f(p);V3 g=grad(p,rr*.25f);float gg=dot(g,g);if(gg<1e-8f){ok=false;break;}V3 st=g*(v/gg);if(len(st)>coarse){ok=false;break;}p-=st;}
     if(ok&&std::fabs(f(p))<rr*.08f){o.push_back(p);ky.push_back((uint64_t(hsh(i,j,k)^(q*2654435761u))<<32)|uint32_t(hsh(q,i*31+k,j)));}}}}
 vector<std::pair<uint64_t,V3>> all;for(size_t t=0;t<th.size();t++)for(size_t i=0;i<th[t].size();i++)all.push_back({key[t][i],th[t][i]});
 std::sort(all.begin(),all.end(),[](auto&a,auto&b){return a.first!=b.first?a.first<b.first:(a.second.x!=b.second.x?a.second.x<b.second.x:a.second.y<b.second.y);});
 vector<SurfPt> out;Hash3 H(rmax);for(auto&a:all){float r=rad(a.second);bool ok=true;H.near(a.second,[&](int i){if(ok&&dot(out[i].p-a.second,out[i].p-a.second)<sq(min(r,out[i].r)))ok=false;});if(!ok)continue;H.add(a.second,(int)out.size());out.push_back({a.second,{},{},r,r,r});}
 #pragma omp parallel for schedule(static)
 for(size_t i=0;i<out.size();i++){auto&s=out[i];float e=s.r*.6f;V3 g=grad(s.p,e);s.n=nrm(g);float gl=max(len(g),1e-4f);V3 t=perp(s.n),b=cross(s.n,t);auto K=[&](V3 d){return dot(grad(s.p+d*e,e)-grad(s.p-d*e,e),d)/(2*e*gl);};
  float a=K(t),c=K(b),m=K(nrm(t+b))-.5f*(a+c);float an=.5f*std::atan2(2*m,a-c);V3 t2=t*std::cos(an)+b*std::sin(an);V3 b2=cross(s.n,t2);float k1=std::fabs(K(t2)),k2=std::fabs(K(b2));
  float lim=.35f*s.r; s.t=t2; s.su=min(s.r,max(std::sqrt(2*.16f*s.r/max(k1,1e-3f)),lim)); s.sv=min(s.r,max(std::sqrt(2*.16f*s.r/max(k2,1e-3f)),lim));}
 return out;}
// カトマル＝ロム
inline V3 crom(const vector<V3>&p,float t){int n=(int)p.size()-1;t=clampf(t,0,1)*n;int i=min((int)t,n-1);float f=t-i;V3 a=p[max(i-1,0)],b=p[i],c=p[i+1],d=p[min(i+2,n)];return (b*2+(c-a)*f+(a*2-b*5+c*4-d)*(f*f)+(b*3-a-c*3+d)*(f*f*f))*.5f;}
inline float cromf(const vector<float>&p,float t){int n=(int)p.size()-1;t=clampf(t,0,1)*n;int i=min((int)t,n-1);float f=t-i;float a=p[max(i-1,0)],b=p[i],c=p[i+1],d=p[min(i+2,n)];return (b*2+(c-a)*f+(a*2-b*5+c*4-d)*(f*f)+(b*3-a-c*3+d)*(f*f*f))*.5f;}
// ---- 場面の約束ごと ----
const V3 SUN=nrm(V3(-.76f,.62f,-.20f)); // 太陽の方向（左やや奥・高さ約 38 度）。顔の手前側の頬へ斜めに当たる
