// 間引きと梱包：焼き上がったガウスから、実時間で描ける場面をつくる。
//  1) 通路のどこからも見えないガウスを捨てる（64 地点 × 6 方向で、実際に画素へ届いた量を測る）
//  2) 256 個ごとのかたまりに分け、近いものどうしを「共分散を足して」一つにまとめた 1/4・1/16 の段を作る
//  3) 位置 12bit などに詰めて書き出す
// 使い方: prep baked.bin objects.bin scene.bin [--novis]
#include "world.h"
#include <chrono>
static double now(){return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}
struct S{V3 p,s;float q[4];V3 a,b;float tau,spec,rough,sv,ph,w;uint8_t mat,sway,part;uint16_t obj;};
inline M3 rotOf(const float*q){G g;for(int i=0;i<4;i++)g.q[i]=q[i];return getR(g);}
vector<S> sp;vector<string> parts;struct OB{float v[12];};vector<OB> obs;
// ---- 可視性 ----
struct Cam{V3 e;M3 R;};
void visView(const Cam&c,const vector<uint8_t>&use,vector<float>&best,int W){const float f=W*.5f;struct P{float z;int i;};vector<P> l;for(size_t i=0;i<sp.size();i++){if(!use[i])continue;V3 d=sp[i].p-c.e;float z=dot(d,c.R.z);if(z<.12f)continue;float x=dot(d,c.R.x),y=dot(d,c.R.y);float m=.15f;if(std::fabs(x)>z+m||std::fabs(y)>z+m)continue;l.push_back({z,(int)i});}
 std::sort(l.begin(),l.end(),[](const P&a,const P&b){return a.z<b.z;});vector<float> T(W*W,1.f);
 for(auto&k:l){auto&s=sp[k.i];V3 d=s.p-c.e;float z=k.z,iz=1/z;float cx=dot(d,c.R.x)*iz*f+W*.5f,cy=dot(d,c.R.y)*iz*f+W*.5f;M3 R=rotOf(s.q);V3 ax[3]={R.x*s.s.x,R.y*s.s.y,R.z*s.s.z};float A=0,B=0,D=0;for(int a=0;a<3;a++){float zz=dot(ax[a],c.R.z),u=(dot(ax[a],c.R.x)-(cx-W*.5f)/f*zz)*f*iz,v=(dot(ax[a],c.R.y)-(cy-W*.5f)/f*zz)*f*iz;A+=u*u;B+=u*v;D+=v*v;}
  float d0=max(A*D-B*B,1e-9f);A+=.12f;D+=.12f;float det=A*D-B*B;float ar=std::sqrt(d0/det);float te=min(s.tau,8.f)*ar;if(te<1e-3f)continue;float ex=2.2f*std::sqrt(A),ey=2.2f*std::sqrt(D);int x0=max(0,(int)(cx-ex)),x1=min(W-1,(int)(cx+ex)),y0=max(0,(int)(cy-ey)),y1=min(W-1,(int)(cy+ey));float ia=D/det,ib=-B/det,id=A/det;float bm=0;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float&t=T[y*W+x];if(t<.004f)continue;float u=x+.5f-cx,v=y+.5f-cy;float m=ia*u*u+2*ib*u*v+id*v*v;if(m>5)continue;float al=1-std::exp(-te*std::exp(-.5f*m));bm=max(bm,t*al);t*=1-al;}
  if(bm>best[k.i])best[k.i]=bm;}}
// ---- まとめ ----
void jacobi(float a[3][3],float v[3][3]){for(int i=0;i<3;i++)for(int j=0;j<3;j++)v[i][j]=i==j;for(int it=0;it<12;it++){float off=std::fabs(a[0][1])+std::fabs(a[0][2])+std::fabs(a[1][2]);if(off<1e-14f)break;for(int p=0;p<2;p++)for(int q=p+1;q<3;q++){if(std::fabs(a[p][q])<1e-16f)continue;float th=(a[q][q]-a[p][p])/(2*a[p][q]),t=(th>=0?1:-1)/(std::fabs(th)+std::sqrt(th*th+1)),c=1/std::sqrt(t*t+1),s=t*c;for(int k=0;k<3;k++){float x=a[k][p],y=a[k][q];a[k][p]=c*x-s*y;a[k][q]=s*x+c*y;}for(int k=0;k<3;k++){float x=a[p][k],y=a[q][k];a[p][k]=c*x-s*y;a[q][k]=s*x+c*y;}for(int k=0;k<3;k++){float x=v[k][p],y=v[k][q];v[k][p]=c*x-s*y;v[k][q]=s*x+c*y;}}}}
S fuse(const S*const*l,int n){if(n==1)return *l[0];S o=*l[0];float W=0,AS=0,TS=0;V3 p(0),a(0),b(0),N(0);float spc=0,ro=0,sv=0,ph=0,sw=0;V3 n0=rotOf(l[0]->q).z;
 auto area=[](const S&s){return s.s.x*s.s.y;};for(int i=0;i<n;i++){auto&s=*l[i];float w=area(s)*min(s.tau,3.f);V3 z=rotOf(s.q).z;bool fl=dot(z,n0)<0;W+=w;AS+=area(s);TS+=area(s)*s.tau;p+=s.p*w;N+=(fl?-z:z)*w;a+=(fl?s.b:s.a)*w;b+=(fl?s.a:s.b)*w;spc+=s.spec*w;ro+=s.rough*w;sv+=s.sv*w;ph+=s.ph*w;sw+=(s.sway&31)*w;}
 float iw=1/W;p=p*iw;float C[3][3]={};for(int i=0;i<n;i++){auto&s=*l[i];float w=area(s)*min(s.tau,3.f)*iw;M3 R=rotOf(s.q);V3 d=s.p-p;for(int x=0;x<3;x++)for(int y=0;y<3;y++)C[x][y]+=w*(d[x]*d[y]+R.x[x]*R.x[y]*sq(s.s.x)+R.y[x]*R.y[y]*sq(s.s.y)+R.z[x]*R.z[y]*sq(s.s.z));}
 float V[3][3];jacobi(C,V);int id[3]={0,1,2};std::sort(id,id+3,[&](int x,int y){return C[x][x]>C[y][y];});V3 e[3];float sg[3];for(int k=0;k<3;k++){e[k]=V3(V[0][id[k]],V[1][id[k]],V[2][id[k]]);sg[k]=std::sqrt(max(C[id[k]][id[k]],1e-12f));}
 V3 z=e[2];if(dot(z,N)<0)z=-z;V3 x=e[0],y=cross(z,x);G g;setQ(g,x,y,z);for(int k=0;k<4;k++)o.q[k]=g.q[k];
 float A=sg[0]*sg[1];float k=std::sqrt(clampf(AS/A,1.0f,1.70f));o.p=p;o.s=V3(sg[0]*k,sg[1]*k,min(sg[2],sg[1]*k*.8f));o.tau=clampf(TS/(A*k*k),.02f,9.f);o.a=a*iw;o.b=b*iw;o.spec=spc*iw;o.rough=ro*iw;o.sv=sv*iw;o.ph=ph*iw;o.sway=(o.sway&0xE0)|(uint8_t)clampf(sw*iw+.5f,0,31);o.w=W;return o;}
// 256 個以下の組を target 個へ：費用の小さい隣どうしから順にまとめる
vector<S> reduce(const vector<S>&in,int target){int n=in.size();if(n<=target)return in;struct F{V3 p,n,c;float w,R;};vector<F> f(n);float ar=0;for(auto&s:in)ar+=s.s.x*s.s.y;float h=std::sqrt(ar/n)*1.6f+1e-6f;for(int i=0;i<n;i++){auto&s=in[i];f[i]={s.p/h,rotOf(s.q).z*1.1f,linLab(s.a+V3(1e-4f))*7.f,s.s.x*s.s.y*min(s.tau,3.f),s.s.x*1.5f/h};}
 auto cost=[&](int i,int j){V3 d=f[i].p-f[j].p,c=f[i].c-f[j].c;float nd=1-std::fabs(dot(f[i].n,f[j].n))/1.21f;/* 離れた物どうし（別々の花びらなど）は橋渡ししない */if(std::sqrt(dot(d,d))>f[i].R+f[j].R+.45f*min(f[i].R,f[j].R)+.15f)return 1e29f;return f[i].w*f[j].w/(f[i].w+f[j].w)*(dot(d,d)+1.6f*nd+dot(c,c));};
 vector<int> alive(n),nn(n);vector<float> nc(n);vector<vector<int>> mem(n);for(int i=0;i<n;i++){alive[i]=i;mem[i]={i};}auto find=[&](int i){float b=1e30f;int k=-1;for(int j:alive)if(j!=i){float c=cost(i,j);if(c<b){b=c;k=j;}}nn[i]=k;nc[i]=b;};for(int i=0;i<n;i++)find(i);
 while((int)alive.size()>target){int bi=-1;float b=1e30f;for(int i:alive)if(nc[i]<b){b=nc[i];bi=i;}if(bi<0||b>1e28f)break;int i=bi,j=nn[i];float w=f[i].w+f[j].w,ti=f[i].w/w,tj=f[j].w/w;float sg=dot(f[i].n,f[j].n)<0?-1:1;{V3 dd=f[i].p-f[j].p;float D=std::sqrt(dot(dd,dd));f[i].R=max(f[i].R+D*tj,f[j].R+D*ti);}f[i].p=f[i].p*ti+f[j].p*tj;f[i].n=f[i].n*ti+f[j].n*(sg*tj);f[i].c=f[i].c*ti+f[j].c*tj;f[i].w=w;mem[i].insert(mem[i].end(),mem[j].begin(),mem[j].end());alive.erase(std::find(alive.begin(),alive.end(),j));find(i);for(int k:alive)if(k!=i){if(nn[k]==j||nn[k]==i)find(k);else{float c=cost(k,i);if(c<nc[k]){nc[k]=c;nn[k]=i;}}}}
 vector<S> o;for(int i:alive){vector<const S*> l;for(int k:mem[i])l.push_back(&in[k]);o.push_back(fuse(l.data(),l.size()));}return o;}
struct Chunk{V3 c;float r;V3 lo,ex;uint32_t obj,part,at[3],n[3];};
int main(int ac,char**av){double t0=now();bool vis=true;float cut=.02f;for(int i=4;i<ac;i++){if(!strcmp(av[i],"--novis"))vis=false;if(!strcmp(av[i],"--cut"))cut=atof(av[++i]);}
 {FILE*f=fopen(av[1],"rb");uint64_t n;uint32_t np;if(!f||fread(&n,8,1,f)!=1||fread(&np,4,1,f)!=1)return 1;parts.resize(np);for(auto&p:parts){char b[33]={};if(fread(b,32,1,f)!=1)return 1;p=b;}vector<G> g(n);vector<V3> a(n),b(n),sv(n),ef(n);if(fread(g.data(),sizeof(G),n,f)!=n||fread(a.data(),12,n,f)!=n||fread(b.data(),12,n,f)!=n||fread(sv.data(),12,n,f)!=n||fread(ef.data(),12,n,f)!=n)return 1;vector<float> oc(n);if(fread(oc.data(),4,n,f)!=n)return 1;fclose(f);
  for(size_t i=0;i<n;i++){auto&p=parts[g[i].part];if(p=="floor.gs"||p=="floorbase.gs"||p=="outside.gs"||p=="glass.gs")continue;S s;s.p=g[i].p;s.s=g[i].s;for(int k=0;k<4;k++)s.q[k]=g[i].q[k];s.a=a[i];s.b=b[i];s.tau=g[i].tau;s.rough=g[i].rough;s.mat=g[i].mat==SKIN?GLOSS:g[i].mat;float so=s.mat==WET||s.mat==DROP?1:sstep(0.f,.55f,oc[i]);s.spec=sat(g[i].spec*so);s.sv=sat(dot(sv[i],V3(.333f)));s.ph=g[i].ph;s.sway=g[i].sway;s.part=g[i].part;s.obj=g[i].obj;s.w=1;if(s.s.y>s.s.x){}sp.push_back(s);}}
 {FILE*f=fopen(av[2],"rb");uint32_t n;if(!f||fread(&n,4,1,f)!=1)return 1;obs.resize(n);if(fread(obs.data(),48,n,f)!=n)return 1;fclose(f);}
 size_t N0=sp.size();printf("読み込み %zu 個  %.1fs\n",N0,now()-t0);t0=now();
 auto P=[&](const S&s){return parts[s.part];};
 if(vis){vector<uint8_t> all(N0),bud(N0);for(size_t i=0;i<N0;i++){int t=obs[sp[i].obj].v[0];bool sh=sp[i].mat==SHAFT;all[i]=!sh;bud[i]=!sh&&!(t==O_HEAD||t==O_SMALL||t==O_LILY||t==O_SPIRE||t==O_ROSE||t==O_WIST);}
  vector<Cam> cs;Rng r(4);for(int k=0;k<56;k++){V3 e(mix(-1.25f,1.25f,(k*.618034f)-(int)(k*.618034f)),mix(.35f,2.5f,(k*.7548777f)-(int)(k*.7548777f)),mix(-6.6f,5.3f,(k+.5f)/56));for(int f=0;f<6;f++){V3 z=f==0?V3(1,0,0):f==1?V3(-1,0,0):f==2?V3(0,0,1):f==3?V3(0,0,-1):f==4?V3(0,1,0):V3(0,-1,0);V3 up=f<4?V3(0,1,0):V3(0,0,1);V3 x=nrm(cross(up,z));cs.push_back({e,{x,cross(z,x),z}});}}
  int T=omp_get_max_threads();vector<vector<float>> B(T,vector<float>(N0,0.f));
  #pragma omp parallel for schedule(dynamic,1)
  for(int k=0;k<(int)cs.size()*2;k++){int c=k/2;visView(cs[c],k&1?bud:all,B[omp_get_thread_num()],320);}
  size_t m=0;std::vector<size_t> pk(parts.size()),pa(parts.size());for(size_t i=0;i<N0;i++){float b=0;for(auto&x:B)b=max(b,x[i]);pa[sp[i].part]++;if(b>cut||sp[i].mat==SHAFT||sp[i].mat==DROP||P(sp[i])=="twig.gs"){pk[sp[i].part]++;sp[m++]=sp[i];}}sp.resize(m);printf("見えるガウス %zu / %zu  %.1fs\n",m,N0,now()-t0);for(size_t i=0;i<parts.size();i++)if(pa[i])printf("   %-14s %7zu → %7zu\n",parts[i].c_str(),pa[i],pk[i]);t0=now();}
 // 組分け：動く単位ごと（動かない物は部品ごと）に、空間を二分してかたまりへ
 std::map<uint64_t,vector<int>> grp;for(size_t i=0;i<sp.size();i++){auto&s=sp[i];uint64_t k=(uint64_t(s.obj)<<16)|(uint64_t(s.mat==SHAFT?200:s.mat==DROP?100:0)+s.part);grp[k].push_back(i);}
 vector<vector<int>> cl;std::function<void(vector<int>&,int)> split=[&](vector<int>&v,int cap){if((int)v.size()<=cap){cl.push_back(v);return;}V3 lo(1e9f),hi(-1e9f);for(int i:v)for(int a=0;a<3;a++){lo[a]=min(lo[a],sp[i].p[a]);hi[a]=max(hi[a],sp[i].p[a]);}V3 d=hi-lo;int a=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);size_t h=v.size()/2;std::nth_element(v.begin(),v.begin()+h,v.end(),[&](int x,int y){return sp[x].p[a]<sp[y].p[a];});vector<int> A(v.begin(),v.begin()+h),B(v.begin()+h,v.end());split(A,cap);split(B,cap);};
 for(auto&g:grp){bool iron=parts[sp[g.second[0]].part]=="iron.gs";split(g.second,iron?224:256);}
 int nc=cl.size();vector<vector<S>> L0(nc),L1(nc),L2(nc);
 #pragma omp parallel for schedule(dynamic,8)
 for(int c=0;c<nc;c++){for(int i:cl[c])L0[c].push_back(sp[i]);int n=L0[c].size();bool dr=sp[cl[c][0]].mat==DROP,sh=sp[cl[c][0]].mat==SHAFT;if(sh){L1[c]=L0[c];L2[c]=L0[c];continue;}if(dr){L1[c].clear();for(auto&s:L0[c])if(s.s.x>.0022f)L1[c].push_back(s);continue;}int a=max(1,(n+3)/4),b=max(1,(n+15)/16);if(parts[L0[c][0].part]=="iron.gs")b=max(1,(n+7)/8);if(obs[L0[c][0].obj].v[0]>=O_HEAD){a=max(a,min(n,6));b=max(b,min(n,3));}L1[c]=reduce(L0[c],a);L2[c]=reduce(L1[c],b);}
 size_t n0=0,n1=0,n2=0;for(int c=0;c<nc;c++){n0+=L0[c].size();n1+=L1[c].size();n2+=L2[c].size();}printf("かたまり %d  段ごとの個数 %zu / %zu / %zu  %.1fs\n",nc,n0,n1,n2,now()-t0);t0=now();
 // 書き出し
 uint32_t N=n0+n1+n2;enum{PX,PY,PZ,LXY,LZ,Q0,Q1,Q2,S0,S1,S2,TU,A0,A1,A2,MT,SP,RO,SW,PH,NS};vector<vector<uint8_t>> ch(NS,vector<uint8_t>(N));vector<uint8_t> cb;vector<Chunk> ct(nc);
 auto col23=[&](V3 c,Rng&r){float m=max(c.x,max(c.y,c.z));if(!(m>2e-4f))return 0u;int k=c.x>=c.y&&c.x>=c.z?0:c.y>=c.z?1:2;float u=c[(k+1)%3]/m,v=c[(k+2)%3]/m;auto q=[&](float x,int n){return (uint32_t)clampf(std::floor(x*n+r.f()),0,n);};uint32_t e=q((std::log2(m)+12.3f)/17.f,511);return e|uint32_t(k)<<9|q(std::sqrt(max(u,0.f)),63)<<11|q(std::sqrt(max(v,0.f)),63)<<17;};
 size_t at=0;for(int lv=0;lv<3;lv++)for(int c=0;c<nc;c++){auto&l=lv==0?L0[c]:lv==1?L1[c]:L2[c];auto&k=ct[c];if(lv==0){V3 lo(1e9f),hi(-1e9f);float rm=0;for(auto&s:l)for(int a=0;a<3;a++){lo[a]=min(lo[a],s.p[a]);hi[a]=max(hi[a],s.p[a]);}k.lo=lo;k.ex=V3(max(hi.x-lo.x,1e-6f),max(hi.y-lo.y,1e-6f),max(hi.z-lo.z,1e-6f));k.c=(lo+hi)*.5f;for(auto&s:l)rm=max(rm,len(s.p-k.c)+2*max(s.s.x,s.s.y));k.r=rm;k.obj=l[0].obj;k.part=l[0].part|(l[0].mat==SHAFT?256:0);}k.at[lv]=at;k.n[lv]=l.size();
  for(auto&s:l){size_t i=at++;Rng r(i*13+7);uint32_t v[3];for(int a=0;a<3;a++)v[a]=uint32_t(clampf((s.p[a]-k.lo[a])/k.ex[a],0,1)*4095+.5f);ch[PX][i]=v[0]>>4;ch[PY][i]=v[1]>>4;ch[PZ][i]=v[2]>>4;ch[LXY][i]=(v[0]&15)|(v[1]&15)<<4;ch[LZ][i]=v[2]&15;
   int m=0;for(int a=1;a<4;a++)if(std::fabs(s.q[a])>std::fabs(s.q[m]))m=a;float sg=s.q[m]<0?-1:1;uint32_t Q=m;int kk=0;for(int a=0;a<4;a++)if(a!=m){int w=int((s.q[a]*sg/0.70710678f*.5f+.5f)*127+.5f);Q|=uint32_t(std::clamp(w,0,127))<<(2+7*kk++);}
   for(int a=0;a<3;a++)ch[S0+a][i]=int(clampf((std::log(max(s.s[a],1e-6f))+11.5f)*255/13.f+.5f,0,255));ch[TU][i]=int(clampf((std::log(max(s.tau,1e-4f))+6)*255/9.2f+.5f,0,255));
   uint32_t A=col23(s.a,r);V3 d=s.b-s.a;bool two=max(std::fabs(d.x),max(std::fabs(d.y),std::fabs(d.z)))>.05f*max(s.a.x,max(s.a.y,s.a.z));if(two){Q|=1u<<23;uint32_t B=col23(s.b,r);for(int a=0;a<3;a++)cb.push_back(B>>(8*a));}for(int a=0;a<3;a++){ch[A0+a][i]=A>>(8*a);ch[Q0+a][i]=Q>>(8*a);}
   string pn=parts[s.part];bool thin=pn=="iron.gs";ch[MT][i]=(s.mat&7)|(thin?8:0)|int(sat(s.sv)*15+.5f)<<4;ch[SP][i]=int(sat(s.spec)*31+.5f)*8;ch[RO][i]=int(sat(s.rough)*31+.5f)*8;ch[SW][i]=s.sway;ch[PH][i]=int(sat(s.ph)*31+.5f)*8;}}
 {vector<uint8_t> z((N+1)/2);for(size_t i=0;i<N;i++)z[i/2]|=ch[LZ][i]<<(4*(i&1));ch[LZ]=z;}
 FILE*f=fopen(av[3],"wb");uint32_t hd[8]={0x33505347u,N,(uint32_t)nc,(uint32_t)(cb.size()/3),(uint32_t)obs.size(),0,0,0};fwrite(hd,32,1,f);static_assert(sizeof(Chunk)==72);fwrite(ct.data(),sizeof(Chunk),nc,f);fwrite(obs.data(),48,obs.size(),f);for(auto&c:ch)fwrite(c.data(),1,c.size(),f);fwrite(cb.data(),1,cb.size(),f);long z=ftell(f);fclose(f);printf("書き出し %s  %u 個  %.1f MB  %.1fs\n",av[3],N,z/1e6,now()-t0);}
