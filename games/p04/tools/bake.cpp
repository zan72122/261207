// 焼き付け器（Embree 4）。ライトマップ昼夜＋灯籠8層、SHプローブ、歩行面、参照画像。
// bake scene.bin out_prefix mode args...
//  lm A spp S [印]     : 面 A(1=地形,2=世界) を焼く（印の画素だけなら prefix_in_lmA） → prefix_lmA.f32 (16ch) + _nA.f32(法線) + _mA.u8(有効)
//  pts spp             : 点(葉) → prefix_pts.f32 (16ch)
//  probe spp           : SH → prefix_probe.f32 (96ch)
//  walk                : 歩行面と人物用の日向 → prefix_walk.f32 (5ch)
//  cam name W H spp px py pz yaw pitch fov lampmask : 参照画像 → name.f32 (昼3, 夜3, 灯3)
//  env name W H spp px py pz                        : 反射用の全周 → name.f32 (昼3, 夜3, 灯1)
//  irr spp file        : 任意点(pos,normal)の放射照度 → file.out
#include <embree4/rtcore.h>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <functional>
#include <algorithm>
using namespace std; typedef float f;
struct V{f x,y,z;}; static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static inline V operator*(V a,f b){return{a.x*b,a.y*b,a.z*b};} static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} static inline V norm(V a){f l=sqrtf(dot(a,a));return l>1e-12f?a*(1/l):V{0,1,0};} static inline f lum(V a){return .2126f*a.x+.7152f*a.y+.0722f*a.z;}
struct Rng{uint64_t s;Rng(uint64_t k){s=k*0x9E3779B97F4A7C15ull+0x1234567;next();next();}uint32_t next(){s=s*6364136223846793005ull+1442695040888963407ull;uint32_t x=((s>>18)^s)>>27,r=s>>59;return(x>>r)|(x<<((-r)&31));}f u(){return (next()>>8)*(1.f/16777216.f);}};
struct Lamp{V p;f I;};
int nV,nT,nP,nPr,nL; vector<V> P[2],N,A;vector<f>LU;vector<int>F;vector<uint8_t>AT;vector<f>TR;vector<V>PP,PN,PR;vector<Lamp>LP; V sunD[2];V sunE[2]; f sunR=.013f;
int SW,SH_;vector<V>sky[2]; RTCDevice dev;RTCScene sc[2];
static void rd(FILE*fp,void*p,size_t n){if(n&&fread(p,1,n,fp)!=n){printf("read error\n");exit(1);}}
static V skyL(int s,V d){f e=asinf(max(-1.f,min(1.f,d.y)));f v=.5f+.5f*(e<0?-1:1)*sqrtf(fabsf(e)/1.5707963f);f u=(atan2f(d.x,d.z)+3.14159265f)/6.2831853f;f x=u*SW-.5f,y=(1-v)*SH_-.5f;int i=floorf(x),j=floorf(y);f a=x-i,b=y-j;auto g=[&](int i,int j){i=((i%SW)+SW)%SW;j=max(0,min(SH_-1,j));return sky[s][j*SW+i];};return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;}
static inline bool occl(int s,V o,V d,f t){RTCRay r;r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=1e-4f;r.tfar=t;r.mask=-1;r.flags=0;r.time=0;rtcOccluded1(sc[s],&r);return r.tfar<0;}
struct Hit{int t;f u,v,d;};
static inline bool isect(int s,V o,V d,Hit&h,f tmax=1e9f){RTCRayHit r;r.ray.org_x=o.x;r.ray.org_y=o.y;r.ray.org_z=o.z;r.ray.dir_x=d.x;r.ray.dir_y=d.y;r.ray.dir_z=d.z;r.ray.tnear=1e-4f;r.ray.tfar=tmax;r.ray.mask=-1;r.ray.flags=0;r.ray.time=0;r.hit.geomID=RTC_INVALID_GEOMETRY_ID;r.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc[s],&r);if(r.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;h={(int)r.hit.primID,r.hit.u,r.hit.v,r.ray.tfar};return true;}
static inline void onb(V n,V&a,V&b){f s=n.z>=0?1.f:-1.f,c=-1/(s+n.z),d=n.x*n.y*c;a={1+s*n.x*n.x*c,s*d,-s*n.x};b={d,s+n.y*n.y*c,-n.y};}
static inline V cosd(V n,Rng&r){f a=6.2831853f*r.u(),u=r.u(),q=sqrtf(u);V x,y;onb(n,x,y);return norm(x*(q*cosf(a))+y*(q*sinf(a))+n*sqrtf(max(0.f,1-u)));}
static inline V sund(int s,Rng&r){V x,y;onb(sunD[s],x,y);f a=6.2831853f*r.u(),q=sqrtf(r.u())*sunR;return norm(sunD[s]+x*(q*cosf(a))+y*(q*sinf(a)));}
// 結果: 色(空と太陽/月) と 灯籠8層
struct Res{V c;f l[8];};
static inline f lampDirect(int s,int k,V p,V n,Rng&r){V q=LP[k].p+V{r.u()-.5f,r.u()-.5f,r.u()-.5f}*.16f;V d=q-p;f d2=dot(d,d);if(d2>400)return 0;f l=sqrtf(d2);d=d*(1/l);f c=dot(n,d);if(c<=0)return 0;if(l>.34f&&occl(s,p,d,l-.30f))return 0;return LP[k].I*c/(d2+.02f)/3.14159265f;}
static void path(int s,V o,V d,Res&R,Rng&r,bool lamps,int*back=nullptr,f*first=nullptr,int maxb=6){
 V thr={1,1,1};for(int b=0;b<maxb;b++){Hit h;if(!isect(s,o,d,h)){R.c=R.c+thr*skyL(s,d);if(b==0&&first)*first=1e9f;return;}
  int*fi=&F[h.t*3];f w=1-h.u-h.v;V a=P[s][fi[0]],bb=P[s][fi[1]],c=P[s][fi[2]];V ng=norm(cross(bb-a,c-a));V n=norm(N[fi[0]]*w+N[fi[1]]*h.u+N[fi[2]]*h.v);V al=A[fi[0]]*w+A[fi[1]]*h.u+A[fi[2]]*h.v;f tr=TR[h.t];bool bk=dot(ng,d)>0;if(b==0&&first)*first=h.d;
  if(tr<0){/* 両面・不透過 */if(bk){ng=ng*-1;n=n*-1;}}
  else if(tr>0){if(bk){ng=ng*-1;n=n*-1;}if(r.u()<tr){ng=ng*-1;n=n*-1;}}
  else if(bk){if(b==0&&back)(*back)++;return;}
  if(dot(n,ng)<0.05f)n=ng; V p=a*w+bb*h.u+c*h.v+ng*1.5e-3f; thr=thr*al;
  V sd=sund(s,r);f cs=dot(n,sd);if(cs>0&&!occl(s,p,sd,1e9f))R.c=R.c+thr*sunE[s]*(cs/3.14159265f);
  if(lamps){f W[8],t=0;for(int k=0;k<nL;k++){V q=LP[k].p-p;W[k]=LP[k].I/(dot(q,q)+.3f);t+=W[k];}f x=r.u()*t;int k=0;while(k<nL-1&&x>W[k]){x-=W[k];k++;}f v=lampDirect(s,k,p,n,r);if(v>0)R.l[k]+=lum(thr)*v*t/W[k];}
  if(b>2){f q=min(.95f,max(thr.x,max(thr.y,thr.z)));if(r.u()>q)return;thr=thr*(1/q);}
  o=p;d=cosd(n,r);if(dot(d,ng)<=0)return;}}
static void par(int n,int chunk,function<void(int,int)>g){atomic<int>c{0};vector<thread>t;for(int k=0;k<4;k++)t.emplace_back([&]{for(;;){int i=c.fetch_add(chunk);if(i>=n)break;g(i,min(n,i+chunk));}});for(auto&x:t)x.join();}
static void save(string n,const void*p,size_t b){FILE*fp=fopen(n.c_str(),"wb");fwrite(p,1,b,fp);fclose(fp);}
// 一点の放射照度/π（16ch）: 昼rgb 日向 夜rgb 月向 灯8。戻り値=裏面に当たった割合
static f gather(V pd,V pn,V n,V ng,int spp,Rng&r,f*o){int back=0,near=0;Res D{},M{};f sv=0,mv=0;f ld[8]={0};for(int i=0;i<spp;i++){int b0=back;f fd=0;V d=cosd(n,r);if(dot(d,ng)<=0)continue;path(0,pd,d,D,r,false,&back,&fd);if(back>b0&&fd<.5f)near++;
   V sd=sund(0,r);if(dot(ng,sd)>0&&!occl(0,pd,sd,1e9f))sv++; V md=sund(1,r);if(dot(ng,md)>0&&!occl(1,pn,md,1e9f))mv++;
   d=cosd(n,r);if(dot(d,ng)>0)path(1,pn,d,M,r,true);
   if((i&3)==0)for(int k=0;k<nL;k++)ld[k]+=4*lampDirect(1,k,pn,n,r);}
  f q=1.f/spp;o[0]=D.c.x*q;o[1]=D.c.y*q;o[2]=D.c.z*q;o[3]=sv*q;o[4]=M.c.x*q;o[5]=M.c.y*q;o[6]=M.c.z*q;o[7]=mv*q;for(int k=0;k<8;k++)o[8+k]=(M.l[k]+ld[k])*q;return (f)near/spp;}
int main(int ac,char**av){FILE*fp=fopen(av[1],"rb");string out=av[2],mode=av[3];rd(fp,&nV,4);rd(fp,&nT,4);for(int s=0;s<2;s++){P[s].resize(nV);rd(fp,P[s].data(),nV*12);}N.resize(nV);A.resize(nV);LU.resize(nV*2);F.resize(nT*3);AT.resize(nT);TR.resize(nT);rd(fp,N.data(),nV*12);rd(fp,A.data(),nV*12);rd(fp,LU.data(),nV*8);rd(fp,F.data(),nT*12);rd(fp,AT.data(),nT);rd(fp,TR.data(),nT*4);rd(fp,&nP,4);PP.resize(nP);PN.resize(nP);rd(fp,PP.data(),nP*12);rd(fp,PN.data(),nP*12);rd(fp,&nPr,4);PR.resize(nPr);rd(fp,PR.data(),nPr*12);rd(fp,&nL,4);LP.resize(nL);rd(fp,LP.data(),nL*16);rd(fp,sunD,24);rd(fp,sunE,24);rd(fp,&SW,4);rd(fp,&SH_,4);for(int s=0;s<2;s++){sky[s].resize(SW*SH_);rd(fp,sky[s].data(),SW*SH_*12);}
 dev=rtcNewDevice(nullptr);for(int s=0;s<2;s++){sc[s]=rtcNewScene(dev);RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P[s].data(),0,12,nV);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,12,nT);rtcCommitGeometry(g);rtcAttachGeometry(sc[s],g);rtcReleaseGeometry(g);rtcSetSceneFlags(sc[s],RTC_SCENE_FLAG_ROBUST);rtcCommitScene(sc[s]);}
 if(mode=="lm"){int at=atoi(av[4]),spp=atoi(av[5]);int S=atoi(av[6]);struct T{int t;f u,v;f d;};vector<T>tx(S*S,T{-1,0,0,1e9f});
  for(int t=0;t<nT;t++)if(AT[t]==at){f x[3],y[3];for(int k=0;k<3;k++){x[k]=LU[F[t*3+k]*2]*S;y[k]=LU[F[t*3+k]*2+1]*S;}f den=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2]);if(fabsf(den)<1e-9f)continue;int x0=max(0,(int)floorf(min({x[0],x[1],x[2]})-1.f)),x1=min(S-1,(int)ceilf(max({x[0],x[1],x[2]})+1.f)),y0=max(0,(int)floorf(min({y[0],y[1],y[2]})-1.f)),y1=min(S-1,(int)ceilf(max({y[0],y[1],y[2]})+1.f));
    for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){f px=i+.5f,py=j+.5f;f a=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/den,b=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/den,c=1-a-b;f d=0;if(a<0||b<0||c<0){a=max(a,0.f);b=max(b,0.f);c=max(c,0.f);f s=a+b+c;a/=s;b/=s;c/=s;f qx=a*x[0]+b*x[1]+c*x[2]-px,qy=a*y[0]+b*y[1]+c*y[2]-py;d=sqrtf(qx*qx+qy*qy);if(d>1.0f)continue;}T&q=tx[j*S+i];if(d<q.d)q={t,b,c,d};}}
  vector<uint8_t>only;if(ac>7){only.resize(S*S);FILE*g=fopen(av[7],"rb");rd(g,only.data(),S*S);fclose(g);out+="_in";} // 印のある画素だけを焼く（室内を多い光線で焼き足す）
  vector<f>img((size_t)S*S*16,0.f),nm((size_t)S*S*3,0.f);vector<uint8_t>ok(S*S,0);atomic<int>done{0};
  par(S,4,[&](int a,int b){for(int j=a;j<b;j++)for(int i=0;i<S;i++){T&q=tx[j*S+i];if(q.t<0||(!only.empty()&&!only[j*S+i]))continue;Rng r((only.empty()?0ull:1ull<<50)^((uint64_t)j<<20)^i^(at*7777777ull));int*fi=&F[q.t*3];f u=q.u,v=q.v,w=1-u-v;auto L=[&](vector<V>&B){return B[fi[0]]*w+B[fi[1]]*u+B[fi[2]]*v;};V ng=norm(cross(P[0][fi[1]]-P[0][fi[0]],P[0][fi[2]]-P[0][fi[0]]));V n=norm(L(N));if(dot(n,ng)<.05f)n=ng;V p0=L(P[0])+ng*3e-3f,p1=L(P[1])+ng*3e-3f;f bk=gather(p0,p1,n,ng,spp,r,&img[(size_t)(j*S+i)*16]);nm[(j*S+i)*3]=n.x;nm[(j*S+i)*3+1]=n.y;nm[(j*S+i)*3+2]=n.z;ok[j*S+i]=bk>.30f?1:255;}});
  string s=to_string(at);save(out+"_lm"+s+".f32",img.data(),img.size()*4);save(out+"_n"+s+".f32",nm.data(),nm.size()*4);save(out+"_m"+s+".u8",ok.data(),ok.size());}
 if(mode=="pts"){int spp=atoi(av[4]);vector<f>o((size_t)nP*16);par(nP,64,[&](int a,int b){for(int i=a;i<b;i++){Rng r(i+99);f x[16],y[16];V n=PN[i];gather(PP[i]+n*.02f,PP[i]+n*.02f,n,n,spp,r,x);n=n*-1;gather(PP[i]+n*.02f,PP[i]+n*.02f,n,n,spp,r,y);for(int k=0;k<16;k++)o[i*16+k]=.68f*x[k]+.32f*y[k];o[i*16+3]=.5f*(x[3]+y[3]);o[i*16+7]=.5f*(x[7]+y[7]);}});save(out+"_pts.f32",o.data(),o.size()*4);}
 auto shp=[&](V q,int spp,Rng&r,f*o){memset(o,0,96*4);int bk=0,bn=0;for(int i=0;i<spp;i++){f z=1-2*(i+r.u())/spp,a=6.2831853f*r.u(),c=sqrtf(max(0.f,1-z*z));V d={c*cosf(a),z,c*sinf(a)};f Y[9]={.282095f,.488603f*d.y,.488603f*d.z,.488603f*d.x,1.092548f*d.x*d.y,1.092548f*d.y*d.z,.315392f*(3*d.z*d.z-1),1.092548f*d.x*d.z,.546274f*(d.x*d.x-d.y*d.y)};static const f K[9]={1,.6666667f,.6666667f,.6666667f,.25f,.25f,.25f,.25f,.25f};f w=12.566371f/spp;Res D{},M{};f fd=0;int b0=bk;path(0,q,d,D,r,false,&bk,&fd);if(bk>b0&&fd<1.2f)bn++;path(1,q,d,M,r,true);D.c.x=min(D.c.x,20.f);for(int k=0;k<9;k++){f s=w*Y[k]*K[k];o[k*3]+=D.c.x*s;o[k*3+1]+=D.c.y*s;o[k*3+2]+=D.c.z*s;o[27+k*3]+=M.c.x*s;o[27+k*3+1]+=M.c.y*s;o[27+k*3+2]+=M.c.z*s;}for(int l=0;l<nL;l++)for(int k=0;k<4;k++)o[54+l*4+k]+=min(M.l[l],8.f)*w*Y[k]*K[k];}
   for(int l=0;l<nL;l++){int v=0;for(int i=0;i<16;i++){V t=LP[l].p+V{r.u()-.5f,r.u()-.5f,r.u()-.5f}*.2f-q;f L=sqrtf(dot(t,t));if(L<.4f||!occl(1,q,t*(1/L),L-.32f))v++;}o[86+l]=v/16.f;}o[94]=(f)bn/spp;};
 if(mode=="probe"){int spp=atoi(av[4]);vector<f>o((size_t)nPr*96);par(nPr,8,[&](int a,int b){for(int i=a;i<b;i++){Rng r(i+31337);shp(PR[i],spp,r,&o[(size_t)i*96]);}});save(out+"_probe.f32",o.data(),o.size()*4);}
 if(mode=="walk"){int S=atoi(av[4]);f R=atof(av[5]);FILE*g=fopen(av[6],"rb");vector<f>base(S*S);rd(g,base.data(),S*S*4);fclose(g);vector<f>o(S*S*5);par(S,4,[&](int a,int b){for(int j=a;j<b;j++)for(int i=0;i<S;i++){Rng r(j*S+i+5);f x=-R+2*R*(i+.5f)/S,z=-R+2*R*(j+.5f)/S,y=base[j*S+i];Hit h;V p={x,y+1.15f,z};f hy=y;if(isect(0,p,{0,-1,0},h,4))hy=p.y-h.d;f*q=&o[(j*S+i)*5];q[0]=hy;for(int s=0;s<2;s++)for(int k=0;k<2;k++){f v=0;for(int m=0;m<24;m++)if(!occl(s,{x+(r.u()-.5f)*.16f,hy+(k?.95f:.35f),z+(r.u()-.5f)*.16f},sund(s,r),1e9f))v++;q[1+s*2+k]=v/24;}}});save(out+"_walk.f32",o.data(),o.size()*4);}
 if(mode=="cam"){string nm=av[4];int W=atoi(av[5]),H=atoi(av[6]),spp=atoi(av[7]);V o={(f)atof(av[8]),(f)atof(av[9]),(f)atof(av[10])};f yaw=atof(av[11])*.0174533f,pit=atof(av[12])*.0174533f,fv=tanf(atof(av[13])*.5f*.0174533f);int mask=atoi(av[14]);V fw={sinf(yaw)*cosf(pit),sinf(pit),-cosf(yaw)*cosf(pit)},rt=norm(cross(fw,{0,1,0})),up=cross(rt,fw);vector<f>im((size_t)W*H*9);par(H,4,[&](int a,int b){for(int j=a;j<b;j++)for(int i=0;i<W;i++){Rng r(j*W+i+17);f*q=&im[(j*W+i)*9];for(int s=0;s<spp;s++){f x=((i+r.u())/W*2-1)*fv*W/H,y=(1-(j+r.u())/H*2)*fv;V d=norm(fw+rt*x+up*y);Res D{},M{};path(0,o,d,D,r,false);path(1,o,d,M,r,true);f l=0;for(int k=0;k<8;k++)if(mask>>k&1)l+=M.l[k];q[0]+=D.c.x/spp;q[1]+=D.c.y/spp;q[2]+=D.c.z/spp;q[3]+=M.c.x/spp;q[4]+=M.c.y/spp;q[5]+=M.c.z/spp;q[6]+=l/spp;}}});save(nm,im.data(),im.size()*4);}
 if(mode=="env"){string nm=av[4];int W=atoi(av[5]),H=atoi(av[6]),spp=atoi(av[7]);V o={(f)atof(av[8]),(f)atof(av[9]),(f)atof(av[10])};vector<f>im((size_t)W*H*7);par(H,2,[&](int a,int b){for(int j=a;j<b;j++)for(int i=0;i<W;i++){Rng r(j*W+i+3);f*q=&im[(j*W+i)*7];for(int s=0;s<spp;s++){f e=(.5f-(j+r.u())/H)*3.14159265f,u=(i+r.u())/W*6.2831853f-3.14159265f;V d={sinf(u)*cosf(e),sinf(e),cosf(u)*cosf(e)};Res D{},M{};path(0,o,d,D,r,false);path(1,o,d,M,r,true);f l=0;for(int k=0;k<8;k++)l+=M.l[k];q[0]+=D.c.x/spp;q[1]+=D.c.y/spp;q[2]+=D.c.z/spp;q[3]+=M.c.x/spp;q[4]+=M.c.y/spp;q[5]+=M.c.z/spp;q[6]+=l/spp;}}});save(nm,im.data(),im.size()*4);}
 if(mode=="irr"){int spp=atoi(av[4]);FILE*g=fopen(av[5],"rb");int n;rd(g,&n,4);vector<V>q(n*2);rd(g,q.data(),n*24);fclose(g);vector<f>o((size_t)n*16);par(n,8,[&](int a,int b){for(int i=a;i<b;i++){Rng r(i+4242);V m=norm(q[i*2+1]);gather(q[i*2],q[i*2],m,m,spp,r,&o[i*16]);}});save(string(av[5])+".out",o.data(),o.size()*4);}
}
