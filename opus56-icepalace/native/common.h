// 自作C++ツール共通部: ベクトル / SDF / サーフェスネット / BVH / 乱数 / 出力
#pragma once
#include <cmath>
#include <vector>
#include <string>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <algorithm>
#include <functional>
#include <thread>
#include <atomic>
#include <chrono>
#include <unordered_map>
struct V3{float x,y,z;V3(float a=0):x(a),y(a),z(a){}V3(float a,float b,float c):x(a),y(b),z(c){}
 float&operator[](int i){return (&x)[i];}float operator[](int i)const{return (&x)[i];}};
inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V3 operator*(V3 a,float s){return{a.x*s,a.y*s,a.z*s};}inline V3 operator*(float s,V3 a){return a*s;}inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
inline V3 operator/(V3 a,float s){return a*(1.f/s);}inline V3 operator-(V3 a){return{-a.x,-a.y,-a.z};}inline V3&operator+=(V3&a,V3 b){a=a+b;return a;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return std::sqrt(dot(a,a));}inline V3 norm(V3 a){float l=len(a);return l>1e-12f?a/l:V3(0,1,0);}
inline V3 mix(V3 a,V3 b,float t){return a+(b-a)*t;}inline float mix(float a,float b,float t){return a+(b-a)*t;}
inline float clamp(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}inline float sstep(float a,float b,float x){x=clamp((x-a)/(b-a));return x*x*(3-2*x);}
inline V3 vabs(V3 a){return{std::fabs(a.x),std::fabs(a.y),std::fabs(a.z)};}inline V3 vmax(V3 a,float b){return{std::max(a.x,b),std::max(a.y,b),std::max(a.z,b)};}
constexpr float PI=3.14159265358979f;
// --- 乱数・ノイズ
struct Rng{uint64_t s;Rng(uint64_t a=1):s(a*0x9E3779B97F4A7C15ull+0x1234567){}uint32_t u(){s^=s<<13;s^=s>>7;s^=s<<17;return uint32_t(s>>32);}float f(){return (u()>>8)*(1.f/16777216.f);}float r(float a,float b){return a+(b-a)*f();}};
inline float hash3(int x,int y,int z){uint32_t h=uint32_t(x)*374761393u+uint32_t(y)*668265263u+uint32_t(z)*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
inline float vnoise(V3 p){int X=(int)std::floor(p.x),Y=(int)std::floor(p.y),Z=(int)std::floor(p.z);float fx=p.x-X,fy=p.y-Y,fz=p.z-Z;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
 auto h=[&](int a,int b,int c){return hash3(X+a,Y+b,Z+c);};
 return mix(mix(mix(h(0,0,0),h(1,0,0),fx),mix(h(0,1,0),h(1,1,0),fx),fy),mix(mix(h(0,0,1),h(1,0,1),fx),mix(h(0,1,1),h(1,1,1),fx),fy),fz)*2-1;}
inline float fbm(V3 p,int o=4){float s=0,a=.5f;for(int i=0;i<o;i++){s+=a*vnoise(p);p=p*2.03f+V3(17.1f,3.7f,9.2f);a*=.5f;}return s;}
// --- SDF
inline float smin(float a,float b,float k){if(k<=0)return std::min(a,b);float h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;}
inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline float sdSphere(V3 p,float r){return len(p)-r;}
inline float sdEll(V3 p,V3 r){float k0=len({p.x/r.x,p.y/r.y,p.z/r.z}),k1=len({p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)});return k1<1e-9f?-std::min(r.x,std::min(r.y,r.z)):k0*(k0-1)/k1;}
inline float sdBox(V3 p,V3 b,float r=0){V3 q=vabs(p)-(b-V3(r));return len(vmax(q,0))+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
inline float sdCaps(V3 p,V3 a,V3 b,float r){V3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-r;}
inline float sdCone(V3 p,V3 a,V3 b,float r1,float r2){ // 丸い円錐（半径線形補間の近似, 十分滑らか）
 V3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1/l2;V3 pa=p-a;float y=dot(pa,ba),z=y-l2;V3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2;
 float k=(rr>0?1:-1)*rr*rr*x2;if((z>0?1:-1)*a2*z2>k)return std::sqrt(x2+z2)*il2-r2;if((y>0?1:-1)*a2*y2<k)return std::sqrt(x2+y2)*il2-r1;return (std::sqrt(x2*a2*il2)+y*rr)*il2-r1;}
inline V3 rotX(V3 p,float a){float c=cosf(a),s=sinf(a);return{p.x,c*p.y-s*p.z,s*p.y+c*p.z};}inline V3 rotY(V3 p,float a){float c=cosf(a),s=sinf(a);return{c*p.x+s*p.z,p.y,-s*p.x+c*p.z};}inline V3 rotZ(V3 p,float a){float c=cosf(a),s=sinf(a);return{c*p.x-s*p.y,s*p.x+c*p.y,p.z};}
inline V3 catmull(const std::vector<V3>&P,float t){int n=P.size()-1;float f=clamp(t)*n;int i=std::min((int)f,n-1);f-=i;auto g=[&](int k){return P[std::max(0,std::min(n,k))];};V3 a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
 return (b*2+(c-a)*f+(a*2-b*5+c*4-d)*f*f+(b*3-a-c*3+d)*f*f*f)*.5f;}
inline float lerpA(const std::vector<float>&P,float t){int n=P.size()-1;float f=clamp(t)*n;int i=std::min((int)f,n-1);return mix(P[i],P[i+1],sstep(0,1,f-i));}
typedef std::function<float(V3)> SDF;
inline V3 grad(const SDF&f,V3 p,float e){float a=f({p.x+e,p.y-e,p.z-e}),b=f({p.x-e,p.y-e,p.z+e}),c=f({p.x-e,p.y+e,p.z-e}),d=f({p.x+e,p.y+e,p.z+e});return V3(a-b-c+d,-a-b+c+d,-a+b-c+d)/(4*e);}
// --- 並列
template<class F>void parallel(int n,F f,int chunk=64){std::atomic<int> k{0};int T=std::max(1u,std::thread::hardware_concurrency());std::vector<std::thread> t;for(int i=0;i<T;i++)t.emplace_back([&,i]{for(;;){int a=k.fetch_add(chunk);if(a>=n)break;for(int j=a;j<std::min(n,a+chunk);j++)f(j);}});for(auto&x:t)x.join();}
struct Mesh{std::vector<V3> p,n;std::vector<uint32_t> i;};
// --- サーフェスネット + 等値面への射影
// 軸ごとの目盛り: 区間 [a,b] だけ細かく（hf）、外は粗く（h）。境目はなだらかに変える
inline std::vector<float> axis(float lo,float hi,float h,float a=1,float b=0,float hf=0){std::vector<float> X;float x=lo;while(true){X.push_back(x);if(x>=hi)break;float e=hf>0?clamp(std::max(a-x,x-b)/(h*5)):1.f;x+=hf>0?mix(hf,h,std::max(e,0.f)):h;}return X;}
inline Mesh surfaceNetsAx(const SDF&f,const std::vector<float>&X,const std::vector<float>&Y,const std::vector<float>&Z,int proj=3){
 int nx=X.size(),ny=Y.size(),nz=Z.size();std::vector<float> d((size_t)nx*ny*nz);auto I=[&](int x,int y,int z){return (size_t)z*nx*ny+(size_t)y*nx+x;};auto P=[&](int x,int y,int z){return V3(X[x],Y[y],Z[z]);};
 // 粗格子で遠い所を省く
 int B=8;int bx=nx/B+1,by=ny/B+1,bz=nz/B+1;
 parallel(bx*by*bz,[&](int k){int a=(k%bx)*B,b=(k/bx%by)*B,c=(k/bx/by)*B;if(a>=nx||b>=ny||c>=nz)return;V3 l=P(a,b,c),u=P(std::min(nx-1,a+B),std::min(ny-1,b+B),std::min(nz-1,c+B));float v=f((l+u)*.5f);bool far=std::fabs(v)>len(u-l)*.98f;
  for(int z=c;z<std::min(nz,c+B);z++)for(int y=b;y<std::min(ny,b+B);y++)for(int x=a;x<std::min(nx,a+B);x++)d[I(x,y,z)]=far?v:f(P(x,y,z));},4);
 Mesh m;std::vector<int> id((size_t)nx*ny*nz,-1);std::vector<float> H;
 for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){float c[8];int s=0;for(int k=0;k<8;k++){c[k]=d[I(x+(k&1),y+(k>>1&1),z+(k>>2))];s|=(c[k]<0)<<k;}if(s==0||s==255)continue;V3 a;int n=0;
  static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};for(auto&e:E){int u=e[0],v=e[1];if((s>>u&1)==(s>>v&1))continue;float t=c[u]/(c[u]-c[v]);V3 pu(u&1,u>>1&1,u>>2),pv(v&1,v>>1&1,v>>2);a+=mix(pu,pv,t);n++;}
  a=a/n;V3 l=P(x,y,z),u=P(x+1,y+1,z+1);id[I(x,y,z)]=m.p.size();m.p.push_back(V3(mix(l.x,u.x,a.x),mix(l.y,u.y,a.y),mix(l.z,u.z,a.z)));H.push_back(std::min(u.x-l.x,std::min(u.y-l.y,u.z-l.z)));}
 auto quad=[&](int a,int b,int c,int e,bool fl){if(a<0||b<0||c<0||e<0)return;if(fl)std::swap(b,e);bool s=len(m.p[a]-m.p[c])<=len(m.p[b]-m.p[e]);if(s)for(int k:{a,b,c,a,c,e})m.i.push_back(k);else for(int k:{a,b,e,b,c,e})m.i.push_back(k);};
 for(int z=1;z<nz-1;z++)for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){bool s=d[I(x,y,z)]<0;
  if(s!=(d[I(x+1,y,z)]<0))quad(id[I(x,y-1,z-1)],id[I(x,y,z-1)],id[I(x,y,z)],id[I(x,y-1,z)],!s);
  if(s!=(d[I(x,y+1,z)]<0))quad(id[I(x-1,y,z-1)],id[I(x-1,y,z)],id[I(x,y,z)],id[I(x,y,z-1)],!s);
  if(s!=(d[I(x,y,z+1)]<0))quad(id[I(x-1,y-1,z)],id[I(x,y-1,z)],id[I(x,y,z)],id[I(x-1,y,z)],!s);}
 if(proj<0){ // 稜線・谷を折れ目の上に置く（最小二乗, dual contouring）。法線は面の中央寄りで取って平均し、谷でのギザつきを防ぐ
  std::vector<V3> pn(m.p.size());parallel(m.p.size(),[&](int k){V3 a=m.p[k];float h=H[k];V3 p[7],n[7],c;int cnt=0;for(int j=0;j<7;j++){V3 o=j==0?V3():V3(j==1?1:j==2?-1:0,j==3?1:j==4?-1:0,j==5?1:j==6?-1:0)*(h*.55f);V3 q=a+o;for(int it=0;it<3;it++){float v=f(q);V3 g=grad(f,q,h*.06f);float l=dot(g,g);if(l<.05f)break;q=q-g*(v/std::max(l,.4f));}if(len(q-a)>h*1.3f||std::fabs(f(q))>h*.15f)continue;p[cnt]=q;n[cnt]=norm(grad(f,q,h*.06f));c+=q;cnt++;}
   if(cnt<3){pn[k]=a;return;}c=c/cnt;float A[3][3]={},b[3]={};for(int i=0;i<cnt;i++){float w=dot(n[i],p[i]-c);for(int r=0;r<3;r++){for(int e=0;e<3;e++)A[r][e]+=n[i][r]*n[i][e];b[r]+=n[i][r]*w;}}for(int r=0;r<3;r++)A[r][r]+=.03f*cnt;
   auto D3=[&](int e){float M[3][3];for(int i=0;i<3;i++)for(int j=0;j<3;j++)M[i][j]=j==e?b[i]:A[i][j];return M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);};float D=D3(-1);V3 x(D3(0)/D,D3(1)/D,D3(2)/D);float L=len(x);if(L>h*.8f)x=x*(h*.8f/L);pn[k]=c+x;},256);
  m.p=pn;size_t nt=m.i.size()/3;std::vector<V3> fn(nt);parallel(nt,[&](int t){V3 a=m.p[m.i[t*3]],b=m.p[m.i[t*3+1]],c=m.p[m.i[t*3+2]],q=(a+b+c)/3;V3 g=norm(cross(b-a,c-a)),e=norm(grad(f,q,len(b-a)*.25f));fn[t]=(dot(g,e)>.2f?norm(g*.35f+e*.65f):g)*len(cross(b-a,c-a));},256);
  m.n.assign(m.p.size(),V3());for(size_t t=0;t<nt;t++)for(int k=0;k<3;k++)m.n[m.i[t*3+k]]+=fn[t];for(auto&n:m.n)n=norm(n);return m;}
 m.n.resize(m.p.size());
 parallel(m.p.size(),[&](int k){V3 p=m.p[k],o=p;const float h=H[k];for(int j=0;j<proj;j++){float v=f(p);V3 g=grad(f,p,h*.25f);float l=dot(g,g);if(l<1e-4f)break;V3 s=g*(v/std::max(l,.25f));float L=len(s);if(L>h*.5f)s=s*(h*.5f/L);p=p-s;}if(len(p-o)<h*1.2f)m.p[k]=p;m.n[k]=norm(grad(f,m.p[k],h*.35f));},256);
 return m;}
inline Mesh surfaceNets(const SDF&f,V3 lo,V3 hi,float h,int proj=3){return surfaceNetsAx(f,axis(lo.x,hi.x,h),axis(lo.y,hi.y,h),axis(lo.z,hi.z,h),proj);}
// 辺の入れ替え: 四角形の対角線が稜線をまたぐと、縁がのこぎり状になる。三角形の面の向きと、形そのものの法線（SDFの勾配）のずれが小さくなる側へ対角線を替える
inline int flipEdges(Mesh&m,const SDF&f,float h,int pass=4){size_t T=m.i.size()/3;int tot=0;std::vector<float> co(T);auto cost=[&](uint32_t a,uint32_t b,uint32_t c){V3 A=m.p[a],B=m.p[b],C=m.p[c],g=cross(B-A,C-A);float l=len(g);if(l<1e-12f)return 1e-6f;g=g/l;float s=0;for(int k=0;k<3;k++){V3 q=(A+B+C)*(.5f/3)+(k==0?A:k==1?B:C)*.5f;s+=1-dot(g,norm(grad(f,q,h*.08f)));}float L=std::max(len(A-B),std::max(len(B-C),len(C-A)));return l*s+L*L*.004f+std::fabs(f((A+B+C)/3))*L*.6f;};
 for(int it=0;it<pass;it++){parallel(T,[&](int t){co[t]=cost(m.i[t*3],m.i[t*3+1],m.i[t*3+2]);},256);std::unordered_map<uint64_t,int> E;E.reserve(T*2);for(size_t t=0;t<T;t++)for(int e=0;e<3;e++)E[((uint64_t)m.i[t*3+e]<<32)|m.i[t*3+(e+1)%3]]=t*3+e;std::vector<uint8_t> used(T,0);struct F{float g;int t,u,e,k;};std::vector<F> cand(T*3);
  parallel(T*3,[&](int q){cand[q].g=0;int t=q/3,e=q%3;uint32_t a=m.i[q],b=m.i[t*3+(e+1)%3],c=m.i[t*3+(e+2)%3];if(a>b)return;auto w=E.find(((uint64_t)b<<32)|a);if(w==E.end())return;int u=w->second/3,k=w->second%3;uint32_t d=m.i[u*3+(k+2)%3];if(c==d||co[t]+co[u]<h*h*.02f)return;if(E.count(((uint64_t)c<<32)|d)||E.count(((uint64_t)d<<32)|c))return;V3 A=m.p[a],B=m.p[b],C=m.p[c],D=m.p[d];V3 n0=norm(cross(A-C,D-C)),n1=norm(cross(D-C,B-C));if(dot(n0,n1)<-.2f)return;float g=co[t]+co[u]-cost(a,d,c)-cost(d,b,c);if(g>h*h*.01f)cand[q]={g,t,u,e,k};},256);
  std::vector<F> L;for(auto&c:cand)if(c.g>0)L.push_back(c);std::sort(L.begin(),L.end(),[](const F&a,const F&b){return a.g>b.g;});int n=0;for(auto&c:L){if(used[c.t]||used[c.u])continue;bool ok=true;uint32_t a=m.i[c.t*3+c.e],b=m.i[c.t*3+(c.e+1)%3],x=m.i[c.t*3+(c.e+2)%3],d=m.i[c.u*3+(c.k+2)%3];used[c.t]=used[c.u]=1;(void)ok;m.i[c.t*3]=a;m.i[c.t*3+1]=d;m.i[c.t*3+2]=x;m.i[c.u*3]=d;m.i[c.u*3+1]=b;m.i[c.u*3+2]=x;n++;}tot+=n;if(!n)break;}
 return tot;}
// 双対輪郭法（Ju et al. 2002）: 格子の辺との交点と法線から角の位置を最小二乗で解き、稜線では法線を分けて持つ → 粗い格子でも縁が立つ
inline Mesh dualContour(const SDF&f,V3 lo,V3 hi,float h,float crease=.87f,bool soft=false){
 int nx=ceilf((hi.x-lo.x)/h)+1,ny=ceilf((hi.y-lo.y)/h)+1,nz=ceilf((hi.z-lo.z)/h)+1;std::vector<float> d((size_t)nx*ny*nz);auto I=[&](int x,int y,int z){return (size_t)z*nx*ny+(size_t)y*nx+x;};
 int B=8;int bx=nx/B+1,by=ny/B+1,bz=nz/B+1;
 parallel(bx*by*bz,[&](int k){int X=(k%bx)*B,Y=(k/bx%by)*B,Z=(k/bx/by)*B;if(X>=nx||Y>=ny||Z>=nz)return;V3 c=lo+V3(X+B*.5f,Y+B*.5f,Z+B*.5f)*h;float v=f(c);bool far=std::fabs(v)>B*h*1.6f;
  for(int z=Z;z<std::min(nz,Z+B);z++)for(int y=Y;y<std::min(ny,Y+B);y++)for(int x=X;x<std::min(nx,X+B);x++)d[I(x,y,z)]=far?v:f(lo+V3(x,y,z)*h);},4);
 struct Cel{int x,y,z,s;};std::vector<Cel> cl;Mesh m;std::vector<int> id((size_t)nx*ny*nz,-1);
 for(int z=0;z<nz-1;z++)for(int y=0;y<ny-1;y++)for(int x=0;x<nx-1;x++){int s=0;for(int k=0;k<8;k++)s|=(d[I(x+(k&1),y+(k>>1&1),z+(k>>2))]<0)<<k;if(s==0||s==255)continue;id[I(x,y,z)]=cl.size();cl.push_back({x,y,z,s});}
 m.p.resize(cl.size());std::vector<uint8_t> sh(cl.size());
 parallel(cl.size(),[&](int q){auto&C=cl[q];static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};V3 P[12],N[12],a;int n=0;auto at=[&](int k){return lo+V3(C.x+(k&1),C.y+(k>>1&1),C.z+(k>>2))*h;};auto val=[&](int k){return d[I(C.x+(k&1),C.y+(k>>1&1),C.z+(k>>2))];};
  for(auto&e:E){int u=e[0],v=e[1];if((C.s>>u&1)==(C.s>>v&1))continue;V3 pu=at(u),pv=at(v);float fu=val(u),fv=val(v);V3 p;for(int j=0;j<4;j++){p=mix(pu,pv,clamp(fu/(fu-fv),.05f,.95f));float w=f(p);if((w<0)==(fu<0)){pu=p;fu=w;}else{pv=p;fv=w;}}p=mix(pu,pv,clamp(fu/(fu-fv+1e-12f)));P[n]=p;N[n]=norm(grad(f,p,h*.05f));a+=p;n++;}
  a=a/n;float A[3][3]={},b[3]={};float mn=1;for(int i=0;i<n;i++){float k=dot(N[i],P[i]-a);for(int r=0;r<3;r++){for(int c=0;c<3;c++)A[r][c]+=N[i][r]*N[i][c];b[r]+=N[i][r]*k;}for(int j=0;j<i;j++)mn=std::min(mn,dot(N[i],N[j]));}
  for(int r=0;r<3;r++)A[r][r]+=.06f*n*.33f;float D=A[0][0]*(A[1][1]*A[2][2]-A[1][2]*A[2][1])-A[0][1]*(A[1][0]*A[2][2]-A[1][2]*A[2][0])+A[0][2]*(A[1][0]*A[2][1]-A[1][1]*A[2][0]);
  auto det=[&](int c){float M[3][3];for(int i=0;i<3;i++)for(int j=0;j<3;j++)M[i][j]=j==c?b[i]:A[i][j];return M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);};
  V3 x(det(0)/D,det(1)/D,det(2)/D);for(int j=0;j<3;j++)x[j]=clamp(a[j]+x[j],lo[j]+((j==0?C.x:j==1?C.y:C.z)-.15f)*h,lo[j]+((j==0?C.x:j==1?C.y:C.z)+1.15f)*h);m.p[q]=x;sh[q]=mn<.80f;},256);
 auto quad=[&](int a,int b,int c,int e,bool fl){if(a<0||b<0||c<0||e<0)return;if(fl)std::swap(b,e);bool ac=sh[a]&&sh[c],be=sh[b]&&sh[e];bool s=ac!=be?ac:len(m.p[a]-m.p[c])<=len(m.p[b]-m.p[e]);if(s)for(int k:{a,b,c,a,c,e})m.i.push_back(k);else for(int k:{a,b,e,b,c,e})m.i.push_back(k);};
 for(int z=1;z<nz-1;z++)for(int y=1;y<ny-1;y++)for(int x=1;x<nx-1;x++){bool s=d[I(x,y,z)]<0;
  if(s!=(d[I(x+1,y,z)]<0))quad(id[I(x,y-1,z-1)],id[I(x,y,z-1)],id[I(x,y,z)],id[I(x,y-1,z)],!s);
  if(s!=(d[I(x,y+1,z)]<0))quad(id[I(x-1,y,z-1)],id[I(x-1,y,z)],id[I(x,y,z)],id[I(x,y,z-1)],!s);
  if(s!=(d[I(x,y,z+1)]<0))quad(id[I(x-1,y-1,z)],id[I(x,y-1,z)],id[I(x,y,z)],id[I(x-1,y,z)],!s);}
 if(crease>-1){int k=flipEdges(m,f,h);printf("辺の入れ替え %d\n",k);}
 /* 雪の縁は角張らず、指1本ぶんの丸みがある: 頂点の近くの面の向きを四方から集めて平均し、頂点ごとに一つの向きにする（面ごとに分けると、縁に沿って分かれ方が交互に変わり、のこぎり状の陰影になる） */
 if(soft){m.n.resize(m.p.size());parallel(m.p.size(),[&](int v){V3 s;for(int k=0;k<20;k++){float y=1-2*(k+.5f)/20,a=k*2.39996323f,q=sqrtf(1-y*y);V3 o=m.p[v]+V3(q*cosf(a),y,q*sinf(a))*(h*.55f);V3 g=grad(f,o,h*.10f);float d=std::fabs(f(o))/h;s+=norm(g)*std::max(0.f,1-d*1.4f);}m.n[v]=norm(s);},256);return m;}
 size_t nt=m.i.size()/3;std::vector<V3> cn(nt*3);parallel(nt,[&](int t){V3 c=(m.p[m.i[t*3]]+m.p[m.i[t*3+1]]+m.p[m.i[t*3+2]])/3;for(int k=0;k<3;k++)cn[t*3+k]=norm(grad(f,mix(m.p[m.i[t*3+k]],c,.74f),h*.10f));},256);
 // 頂点での法線の分け方: 先着順にまとめると隣の頂点と分かれ方が変わり、縁の陰影がのこぎり状になる → 角ごとに「向きの近い面」だけを面積の重みで平均し、同じ値になった角どうしを1頂点へまとめる
 std::vector<float> ar(nt);for(size_t t=0;t<nt;t++)ar[t]=len(cross(m.p[m.i[t*3+1]]-m.p[m.i[t*3]],m.p[m.i[t*3+2]]-m.p[m.i[t*3]]));std::vector<std::vector<uint32_t>> at(m.p.size());for(size_t k=0;k<nt*3;k++)at[m.i[k]].push_back(k);std::vector<V3> sn(nt*3);
 parallel(m.p.size(),[&](int v){for(uint32_t k:at[v]){V3 s;for(uint32_t j:at[v]){float d=dot(cn[k],cn[j]);if(d>crease-.12f)s+=cn[j]*(ar[j/3]*sstep(crease-.12f,crease+.06f,d));}sn[k]=norm(s+cn[k]*(ar[k/3]*.02f+1e-12f));}},256);
 Mesh o;o.i.resize(nt*3);for(size_t v=0;v<m.p.size();v++){size_t b=o.p.size();for(uint32_t k:at[v]){int hit=-1;for(size_t j=b;j<o.p.size();j++)if(dot(o.n[j],sn[k])>.985f){hit=j;break;}if(hit<0){hit=o.p.size();o.p.push_back(m.p[v]);o.n.push_back(sn[k]);}o.i[k]=hit;}}
 return o;}
// 未使用頂点の除去
inline void compact(Mesh&m){std::vector<int> r(m.p.size(),-1);Mesh o;for(auto&i:m.i){if(r[i]<0){r[i]=o.p.size();o.p.push_back(m.p[i]);if(m.n.size())o.n.push_back(m.n[i]);}o.i.push_back(r[i]);}m=o;}
inline void append(Mesh&a,const Mesh&b){uint32_t o=a.p.size();a.p.insert(a.p.end(),b.p.begin(),b.p.end());a.n.insert(a.n.end(),b.n.begin(),b.n.end());for(auto i:b.i)a.i.push_back(i+o);}
// 間引き: 二次誤差（Garland & Heckbert 1997）の小さい辺から片方の頂点へ縮める。元の頂点だけが残るので、頂点に付けた値（法線・AO など）はそのまま使える。返り値=残った頂点の元番号
inline std::vector<int> decimate(Mesh&m,size_t target,float maxE,float maxL,bool band=false,const std::vector<float>*wt=nullptr,float bw=1.f){size_t N=m.p.size(),T=m.i.size()/3;/* band: 縁の丸みの帯（向きが急に変わる辺の両端）は、帯に沿ってしか縮めない。帯の外へ縮めると丸みの陰影が平らな面へ広がる */std::vector<uint8_t> fl(N,0);if(band)for(size_t t=0;t<T;t++)for(int e=0;e<3;e++){int a=m.i[t*3+e],b=m.i[t*3+(e+1)%3];if(dot(m.n[a],m.n[b])<.93f)fl[a]=fl[b]=1;}struct Q{double a[10]={};void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}double ev(V3 p)const{double x=p.x,y=p.y,z=p.z;return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
 std::vector<Q> q(N);std::vector<std::vector<int>> vt(N);for(size_t t=0;t<T;t++){V3 a=m.p[m.i[t*3]],n=cross(m.p[m.i[t*3+1]]-a,m.p[m.i[t*3+2]]-a);float A=len(n);if(A<1e-14f)continue;n=n/A;double d=-dot(n,a),v[4]={n.x,n.y,n.z,d};Q k;int c=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)k.a[c++]=v[i]*v[j]*A*.5;for(int e=0;e<3;e++){q[m.i[t*3+e]].add(k);vt[m.i[t*3+e]].push_back(t);}}
 std::vector<int> ver(N,0);std::vector<uint8_t> dead(T,0),gone(N,0),bnd(N,0);{std::unordered_map<uint64_t,int> E;E.reserve(T*2);for(size_t t=0;t<T;t++)for(int e=0;e<3;e++){uint32_t a=m.i[t*3+e],b=m.i[t*3+(e+1)%3];E[((uint64_t)std::min(a,b)<<32)|std::max(a,b)]++;}for(auto&e:E)if(e.second!=2)bnd[e.first>>32]=bnd[e.first&0xffffffff]=1;}
 struct H{float c;int a,b,va,vb;bool operator<(const H&o)const{return c>o.c;}};std::vector<H> hp;auto push=[&](int a,int b){float L=len(m.p[a]-m.p[b]);if(L>maxL)return;for(int s=0;s<2;s++){if(!bnd[a]){Q k=q[a];k.add(q[b]);float dn=m.n.size()?1-dot(m.n[a],m.n[b]):0;if(!(band&&fl[a]&&(!fl[b]||dn>.025f))){float c=(float)std::max(0.0,k.ev(m.p[b]))+L*L*L*L*dn*.30f+L*L*L*L*1e-4f;if(wt)c*=(*wt)[a];if(band&&fl[a])c*=bw;/* 曲がった稜線は輪郭になるので細かく残す */hp.push_back({c,a,b,ver[a],ver[b]});std::push_heap(hp.begin(),hp.end());}}std::swap(a,b);}};
 for(size_t t=0;t<T;t++)for(int e=0;e<3;e++){int a=m.i[t*3+e],b=m.i[t*3+(e+1)%3];if(a<b)push(a,b);}size_t live=T;
 while(live>target&&hp.size()){std::pop_heap(hp.begin(),hp.end());H h=hp.back();hp.pop_back();if(gone[h.a]||gone[h.b]||ver[h.a]!=h.va||ver[h.b]!=h.vb)continue;if(h.c>maxE)break;
  int a=h.a,b=h.b;std::vector<int> na,nbv;auto ring=[&](int v,std::vector<int>&o){for(int t:vt[v])if(!dead[t])for(int e=0;e<3;e++){int w=m.i[t*3+e];if(w!=v&&std::find(o.begin(),o.end(),w)==o.end())o.push_back(w);}};ring(a,na);ring(b,nbv);int sh=0;for(int x:na)sh+=std::find(nbv.begin(),nbv.end(),x)!=nbv.end();if(sh!=2)continue;
  bool ok=true;for(int t:vt[a]){if(dead[t])continue;int k[3];bool hb=false;for(int e=0;e<3;e++){k[e]=m.i[t*3+e];hb|=k[e]==b;}if(hb)continue;V3 P[3],R[3];for(int e=0;e<3;e++){P[e]=m.p[k[e]];R[e]=k[e]==a?m.p[b]:P[e];}V3 n0=cross(P[1]-P[0],P[2]-P[0]),n1=cross(R[1]-R[0],R[2]-R[0]);float l1=len(n1),le=std::max(len(R[1]-R[0]),std::max(len(R[2]-R[0]),len(R[2]-R[1])));if(dot(n0,n1)<.25f*len(n0)*l1||l1<le*le*.12f){ok=false;break;}/* 鋭い谷: 面の向きが頂点の向きと食い違う三角形を新しく作らない（裏返った面は白い三角の欠けに見える） */if(m.n.size()){V3 s0,s1;for(int e=0;e<3;e++){s0+=m.n[k[e]];s1+=m.n[k[e]==a?b:k[e]];}float d0=dot(n0,s0)/(len(n0)*len(s0)+1e-20f),d1=dot(n1,s1)/(l1*len(s1)+1e-20f);if(d1<.35f&&d1<d0+.02f){ok=false;break;}}}if(!ok)continue;
  for(int t:vt[a]){if(dead[t])continue;bool hb=false;for(int e=0;e<3;e++)hb|=(int)m.i[t*3+e]==b;if(hb){dead[t]=1;live--;continue;}for(int e=0;e<3;e++)if((int)m.i[t*3+e]==a)m.i[t*3+e]=b;vt[b].push_back(t);}gone[a]=1;q[b].add(q[a]);vt[a].clear();{auto&v=vt[b];v.erase(std::remove_if(v.begin(),v.end(),[&](int t){return dead[t];}),v.end());}ver[b]++;nbv.clear();ring(b,nbv);for(int x:nbv)push(b,x);}
 std::vector<uint32_t> ni;for(size_t t=0;t<T;t++)if(!dead[t])for(int e=0;e<3;e++)ni.push_back(m.i[t*3+e]);m.i=ni;std::vector<int> keep;std::vector<int> r(N,-1);Mesh o;for(auto&i:m.i){if(r[i]<0){r[i]=keep.size();keep.push_back(i);o.p.push_back(m.p[i]);if(m.n.size())o.n.push_back(m.n[i]);}o.i.push_back(r[i]);}m=o;return keep;}
// 谷の頂点の向きを面に合わせ直す: 面と頂点の向きが食い違う所だけ、まわりの面の平均へ置きかえる
inline int fixNormals(Mesh&m,float th=.30f){size_t N=m.p.size(),T=m.i.size()/3;std::vector<V3> g(N),f(T);std::vector<uint8_t> bad(N,0);int c=0;for(size_t t=0;t<T;t++){V3 a=m.p[m.i[t*3]],b=m.p[m.i[t*3+1]],d=m.p[m.i[t*3+2]];f[t]=cross(b-a,d-a);for(int e=0;e<3;e++)g[m.i[t*3+e]]+=f[t];}
 for(size_t t=0;t<T;t++){V3 s=m.n[m.i[t*3]]+m.n[m.i[t*3+1]]+m.n[m.i[t*3+2]];if(dot(f[t],s)<th*len(f[t])*len(s)){c++;for(int e=0;e<3;e++)bad[m.i[t*3+e]]=1;}}
 for(size_t i=0;i<N;i++)if(bad[i]&&len(g[i])>1e-14f)m.n[i]=norm(g[i]);return c;}
// --- BVH（三角形）
struct Hit{float t,u,v;int tri;};
struct BVH{struct N{V3 lo,hi;int a,n;};std::vector<N> nd;std::vector<int> id;const Mesh*m;
 void build(const Mesh&M){m=&M;int n=M.i.size()/3;id.resize(n);std::vector<V3> c(n),lo(n),hi(n);for(int k=0;k<n;k++){id[k]=k;V3 a=M.p[M.i[k*3]],b=M.p[M.i[k*3+1]],d=M.p[M.i[k*3+2]];for(int j=0;j<3;j++){lo[k][j]=std::min(a[j],std::min(b[j],d[j]));hi[k][j]=std::max(a[j],std::max(b[j],d[j]));}c[k]=(lo[k]+hi[k])*.5f;}nd.reserve(n*2);nd.push_back({});rec(0,0,n,c,lo,hi);}
 void rec(int k,int a,int b,std::vector<V3>&c,std::vector<V3>&lo,std::vector<V3>&hi){V3 L(1e9),H(-1e9),cl(1e9),ch(-1e9);for(int i=a;i<b;i++)for(int j=0;j<3;j++){L[j]=std::min(L[j],lo[id[i]][j]);H[j]=std::max(H[j],hi[id[i]][j]);cl[j]=std::min(cl[j],c[id[i]][j]);ch[j]=std::max(ch[j],c[id[i]][j]);}nd[k].lo=L;nd[k].hi=H;int n=b-a;if(n<=4){nd[k].a=a;nd[k].n=n;return;}
  // binned SAH
  int bx=0;float best=1e30;int bs=-1;const int B=16;for(int ax=0;ax<3;ax++){float e=ch[ax]-cl[ax];if(e<1e-7f)continue;V3 bl[B],bh[B];int cnt[B]={0};for(int j=0;j<B;j++){bl[j]=V3(1e9);bh[j]=V3(-1e9);}for(int i=a;i<b;i++){int q=std::min(B-1,int((c[id[i]][ax]-cl[ax])/e*B));cnt[q]++;for(int j=0;j<3;j++){bl[q][j]=std::min(bl[q][j],lo[id[i]][j]);bh[q][j]=std::max(bh[q][j],hi[id[i]][j]);}}
   float ra[B];int rc[B];V3 l(1e9),h(-1e9);int cc=0;for(int q=B-1;q>0;q--){for(int j=0;j<3;j++){l[j]=std::min(l[j],bl[q][j]);h[j]=std::max(h[j],bh[q][j]);}cc+=cnt[q];V3 d=h-l;ra[q]=d.x*d.y+d.y*d.z+d.z*d.x;rc[q]=cc;}l=V3(1e9);h=V3(-1e9);cc=0;for(int q=0;q<B-1;q++){for(int j=0;j<3;j++){l[j]=std::min(l[j],bl[q][j]);h[j]=std::max(h[j],bh[q][j]);}cc+=cnt[q];V3 d=h-l;if(!cc||!rc[q+1])continue;float s=(d.x*d.y+d.y*d.z+d.z*d.x)*cc+ra[q+1]*rc[q+1];if(s<best){best=s;bs=q;bx=ax;}}}
  int mid;if(bs<0)mid=(a+b)/2;else{float e=ch[bx]-cl[bx];mid=std::partition(id.begin()+a,id.begin()+b,[&](int i){return std::min(B-1,int((c[i][bx]-cl[bx])/e*B))<=bs;})-id.begin();if(mid==a||mid==b)mid=(a+b)/2;}
  int L0=nd.size();nd.push_back({});nd.push_back({});nd[k].a=L0;nd[k].n=0;rec(L0,a,mid,c,lo,hi);rec(L0+1,mid,b,c,lo,hi);}
 bool hit(V3 o,V3 d,float tmax,Hit&h,bool any=false)const{V3 iv(1/(std::fabs(d.x)<1e-9f?1e-9f:d.x),1/(std::fabs(d.y)<1e-9f?1e-9f:d.y),1/(std::fabs(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0;st[sp++]=0;h.t=tmax;h.tri=-1;
  while(sp){const N&n=nd[st[--sp]];float a=0,b=h.t;for(int j=0;j<3;j++){float t0=(n.lo[j]-o[j])*iv[j],t1=(n.hi[j]-o[j])*iv[j];if(t0>t1)std::swap(t0,t1);a=std::max(a,t0);b=std::min(b,t1);}if(a>b)continue;
   if(n.n){for(int k=n.a;k<n.a+n.n;k++){int t=id[k];V3 A=m->p[m->i[t*3]],e1=m->p[m->i[t*3+1]]-A,e2=m->p[m->i[t*3+2]]-A,q=cross(d,e2);float det=dot(e1,q);if(std::fabs(det)<1e-12f)continue;float inv=1/det;V3 s=o-A;float u=dot(s,q)*inv;if(u<0||u>1)continue;V3 r=cross(s,e1);float v=dot(d,r)*inv;if(v<0||u+v>1)continue;float w=dot(e2,r)*inv;if(w>1e-5f&&w<h.t){h={w,u,v,t};if(any)return true;}}}
   else{st[sp++]=n.a;st[sp++]=n.a+1;}}
  return h.tri>=0;}};
inline void basis(V3 n,V3&t,V3&b){float s=n.z>=0?1.f:-1.f,a=-1/(s+n.z),c=n.x*n.y*a;t={1+s*n.x*n.x*a,s*c,-s*n.x};b={c,s+n.y*n.y*a,-n.y};}
inline V3 cosDir(V3 n,float u,float v){V3 t,b;basis(n,t,b);float r=sqrtf(u),a=2*PI*v;return norm(t*(r*cosf(a))+b*(r*sinf(a))+n*sqrtf(std::max(0.f,1-u)));}
// --- 出力（名前.型.形状.bin → tools/pack.py が読む）
extern std::string OUT;
template<class T>void save(const std::string&name,const char*ty,const std::vector<T>&d,int comps){size_t cnt=d.size()*sizeof(T)/(4*comps);FILE*f=fopen((OUT+"/"+name+"."+ty+"."+std::to_string(cnt)+"x"+std::to_string(comps)+".bin").c_str(),"wb");fwrite(d.data(),sizeof(T),d.size(),f);fclose(f);}
inline void saveMesh(const std::string&n,const Mesh&m){save(n+"@p","f4",m.p,3);if(m.n.size())save(n+"@n","f4",m.n,3);save(n+"@i","u4",m.i,1);printf("%-14s v=%zu t=%zu\n",n.c_str(),m.p.size(),m.i.size()/3);}
struct Timer{std::chrono::steady_clock::time_point t=std::chrono::steady_clock::now();double s(){return std::chrono::duration<double>(std::chrono::steady_clock::now()-t).count();}};
