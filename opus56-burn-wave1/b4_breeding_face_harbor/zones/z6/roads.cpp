// roads.cpp — road network: roads are only registered while the zone is laid out and built together at the end, so that junctions share one surface,
// banks, walls and fences open where another road joins, loose ends thin out to a footpath, and every plot can be tested against every road.
#include "z6.h"
namespace z6 {
struct End{int kind=0;/*0 loose,1 joins a road,2 joins a foreign lane*/float w=0;};
struct RoadDef{std::vector<vec3> p;float w,dirt;int seed;bool walls,banks;vec2 lo,hi;std::vector<float> y;std::array<End,2> e;};
static std::vector<RoadDef> net;static std::vector<vec4> joins; // joins: ends of lanes that belong to another zone (x,z,width)
void roadsReset();
void roadJoin(float x,float z,float w){joins.push_back(vec4(x,z,w,0));}
struct Later{int o;float x,z,yaw;vec4 ia;};static std::vector<Later> later;static bool built=false;void onRoadLater(int o,float x,float z,float yaw,vec4 ia){later.push_back({o,x,z,yaw,ia});}
static float segDist(vec2 a,vec2 b,vec2 q,float&t){vec2 d=b-a;t=sat(dot(q-a,d)/std::max(1e-6f,dot(d,d)));return length(a+d*t-q);}
struct Near{float d=1e9f;int road=-1,seg=0;float t=0;};
static Near nearest(float x,float z,int skip,float reach,int upto=1<<30){Near n;vec2 q(x,z);for(int r=0;r<(int)net.size()&&r<upto;r++){if(r==skip)continue;auto&R=net[r];if(x<R.lo.x-reach||x>R.hi.x+reach||z<R.lo.y-reach||z>R.hi.y+reach)continue;for(size_t i=0;i+1<R.p.size();i++){float t;float d=segDist({R.p[i].x,R.p[i].z},{R.p[i+1].x,R.p[i+1].z},q,t);if(d<n.d){n.d=d;n.road=r;n.seg=i;n.t=t;}}}return n;}
float roadGap(float x,float z,float*w){Near n=nearest(x,z,-1,40);if(n.road<0||n.d>40)return 1e9f;if(w)*w=net[n.road].w;return n.d-net[n.road].w*.5f;} // metres to the nearest road edge
// smallest distance between an oriented rectangle (half sizes hx,hz) and the edge of any road; negative = overlap
float roadClear(float x,float z,float yaw,float hx,float hz){float best=1e9f;float c=std::cos(yaw),s=std::sin(yaw);float R=std::sqrt(hx*hx+hz*hz)+14;for(auto&r:net){if(x<r.lo.x-R||x>r.hi.x+R||z<r.lo.y-R||z>r.hi.y+R)continue;for(size_t i=0;i+1<r.p.size();i++){int m=3;for(int k=0;k<m;k++){vec3 q=mix(r.p[i],r.p[i+1],k/float(m));float dx=q.x-x,dz=q.z-z;float u=dx*c-dz*s,v=dx*s+dz*c;float a=std::max(std::fabs(u)-hx,0.f),b=std::max(std::fabs(v)-hz,0.f);float d=std::sqrt(a*a+b*b);best=std::min(best,d-r.w*.5f);}}}return best;}
static int nthrough=0;void roadsSeal(){nthrough=net.size();}
float throughRoad(vec2 a,vec2&b,float reach){Near n=nearest(a.x,a.y,-1,reach,nthrough);if(n.road<0||n.d>reach)return 1e9f;vec3 c=mix(net[n.road].p[n.seg],net[n.road].p[n.seg+1],n.t);b={c.x,c.z};return n.d;}
void roadsReset(){nthrough=0;net.clear();joins.clear();later.clear();built=false;}
float roadY(const World&W,float x,float z){float g=gtop(W,x,z);if(!built)return g;Near n=nearest(x,z,-1,8);if(n.road<0||n.d>net[n.road].w*.5f+.5f)return g;auto&R=net[n.road];return std::max(g,mix(R.y[n.seg],R.y[n.seg+1],n.t)-.02f);}
void road(World&W,const std::vector<vec3>&p,float w,float dirt,int seed,bool walls,bool banks){if(p.size()<2)return;(void)W;RoadDef r{p,w,dirt,seed,walls,banks,{1e9f,1e9f},{-1e9f,-1e9f},{}};for(auto&q:p){r.lo.x=std::min(r.lo.x,q.x);r.lo.y=std::min(r.lo.y,q.z);r.hi.x=std::max(r.hi.x,q.x);r.hi.y=std::max(r.hi.y,q.z);}net.push_back(r);occ.path(p,w*.5f+2.2f);}
// pull ends that stop just short of another road onto it; snap to the lanes of the other zones. Called before the houses are placed
void roadsTie(World&W){for(size_t i=0;i<net.size();i++)for(int e=0;e<2;e++){auto&R=net[i];End E=R.e[e];if(E.kind)continue;vec3 q=e?R.p.back():R.p.front();auto add=[&](vec3 a){vec3 o=e?R.p.back():R.p.front();occ.path({o,a},R.w*.5f+2.2f);if(e)R.p.push_back(a);else R.p.insert(R.p.begin(),a);R.lo.x=std::min(R.lo.x,a.x);R.lo.y=std::min(R.lo.y,a.z);R.hi.x=std::max(R.hi.x,a.x);R.hi.y=std::max(R.hi.y,a.z);};
    for(auto&j:joins)if(length(vec2(j.x-q.x,j.y-q.z))<9){E.kind=2;E.w=j.z;vec3 t(j.x,gtop(W,j.x,j.y),j.y);if(length(vec2(t.x-q.x,t.z-q.z))>.4f)add(t);}
    if(!E.kind){Near n=nearest(q.x,q.z,i,20);if(n.road>=0&&n.d<R.w*.5f+net[n.road].w*.5f+8.5f){E.kind=1;vec3 c=mix(net[n.road].p[n.seg],net[n.road].p[n.seg+1],n.t);int m=n.d/2.5f;for(int k=1;k<=m;k++)add(mix(q,c,k/float(m)));}}
    R.e[e]=E;}}
void buildRoads(World&W){int st=W.K.stone({.46f,.02f,70},.7f,.32f,.45f);size_t tied=0,loose=0;
  roadsTie(W);std::vector<std::array<End,2>> ends;for(auto&R:net){ends.push_back(R.e);for(auto&e:R.e)(e.kind?tied:loose)++;}
  // 2. bed heights: cut and fill per station, then anchored to the earlier road wherever two beds touch
  for(size_t i=0;i<net.size();i++){auto&R=net[i];int n=R.p.size();float hw=R.w*.5f;R.lo={1e9f,1e9f};R.hi={-1e9f,-1e9f};for(auto&q:R.p){R.lo.x=std::min(R.lo.x,q.x);R.lo.y=std::min(R.lo.y,q.z);R.hi.x=std::max(R.hi.x,q.x);R.hi.y=std::max(R.hi.y,q.z);}R.y.resize(n);for(int k=0;k<n;k++){vec3 t=R.p[std::min(n-1,k+1)]-R.p[std::max(0,k-1)];t.y=0;t=normalize(t);vec3 r=normalize(cross(t,vec3(0,1,0)));float ym=-1e9f;for(int j=-3;j<=3;j++){vec3 q=R.p[k]+r*(hw*j/3.f);ym=std::max(ym,gtop(W,q.x,q.z));}R.y[k]=std::max(std::min(ym,R.p[k].y+1.6f)+.06f,R.p[k].y+.05f);}for(int it=0;it<2;it++){auto y=R.y;for(int k=1;k+1<n;k++)y[k]=std::max(R.y[k]-.05f,(R.y[k-1]+R.y[k]*2+R.y[k+1])*.25f);R.y=y;}
    for(int e=0;e<2;e++)if(ends[i][e].kind==2){float l=0;for(int q=0;q<n;q++){int k=e?n-1-q:q;if(q)l+=length(R.p[k]-R.p[e?k+1:k-1]);if(l>18)break;float h2=mix(ends[i][e].w,R.w,smooth(2,24,l))*.5f,u=-1e9f;for(int a=-2;a<=2;a++)for(int b=-2;b<=2;b++){float X=R.p[k].x+a*h2*.5f,Z=R.p[k].z+b*h2*.5f;u=std::max(u,gtop(W,X,Z));}R.y[k]=mix(u+.05f,R.y[k],smooth(0,18,l));}}}
  std::vector<std::vector<float>> an(net.size());for(size_t i=0;i<net.size();i++){auto&R=net[i];int n=R.p.size();std::vector<float> tg(n,-1e9f);for(int k=0;k<n;k++){Near q=nearest(R.p[k].x,R.p[k].z,i,12,(int)i);if(q.road>=0&&q.d<(R.w+net[q.road].w)*.5f+.6f){auto&Q=net[q.road];tg[k]=mix(Q.y[q.seg],Q.y[q.seg+1],q.t)-.025f-.13f*(1-smooth(Q.w*.5f-1.1f,Q.w*.5f-.1f,q.d));/* dives under the through road inside its bed */}}
    std::vector<float> y=R.y;for(int k=0;k<n;k++){float bd=1e9f,by=0,l=0;for(int d=0;d<9;d++){for(int s:{-1,1}){int m=k+s*d;if(m>=0&&m<n&&tg[m]>-1e8f&&d*3.f<bd){bd=d*3.f;by=tg[m];}}}(void)l;if(bd<1e8f)y[k]=mix(by,R.y[k],smooth(0,22,bd));}R.y=y;}
  // 3. bodies
  for(size_t i=0;i<net.size();i++){auto&R=net[i];auto&p=R.p;int n=p.size();if(n<2)continue;Bin b;Mesh m,wl;std::vector<uint8_t> cutw;const int K=9;float L=0;std::vector<float> S(n,0);for(int k=1;k<n;k++)S[k]=L+=length(p[k]-p[k-1]);
    for(int k=0;k<n;k++){float fd=1,wd=R.w,bank=1,fe=1;for(int e=0;e<2;e++){float l=e?L-S[k]:S[k];auto&E=ends[i][e];if(E.kind==0){float F=std::min(26.f,L*.42f);fd=std::min(fd,smooth(.5f,F,l));wd=std::min(wd,mix(R.w*.36f,R.w,smooth(0,F*1.1f,l)));}else if(E.kind==2){wd=std::min(wd,mix(E.w,R.w,smooth(2,24,l)));bank=std::min(bank,smooth(1,12,l));fe=std::min(fe,smooth(0,15,l));}}
      float hw=wd*.5f;float prof[K]={-hw-1.1f,-hw-.45f,-hw,-hw*.45f,0,hw*.45f,hw,hw+.45f,hw+1.1f};vec3 t=p[std::min(n-1,k+1)]-p[std::max(0,k-1)];t.y=0;t=normalize(t);vec3 r=normalize(cross(t,vec3(0,1,0)));float yc=mix(p[k].y-.30f,R.y[k],fd);
      auto inside=[&](vec3 q){Near a=nearest(q.x,q.z,i,8);return a.road>=0&&a.d<net[a.road].w*.5f+.75f;};
      for(int j=0;j<K;j++){vec3 q=p[k]+r*prof[j];float g=gtop(W,q.x,q.z);float y=yc;float nn=noise(vec3(q.x*.4f,R.seed,q.z*.4f));bool c=(j<2||j>K-3)&&inside(q);if(c)y=yc-(j==0||j==K-1?.30f:.05f);else if(j==0||j==K-1)y=(g>yc-.6f?g-.3f:yc-.5f)-.5f*(1-fd);else if(j==1||j==K-2)y=mix(g-.22f,std::max(yc,g)+(R.banks?.42f+.28f*nn:.08f)*bank,fd);else if(j==3||j==5)y=yc-.05f;if(fe<1&&!c&&(j<2||j>K-3))y=mix(g-.12f,y,fe);m.P.push_back({q.x,y,q.z});m.A.push_back(vec4((j>1&&j<K-2)?R.dirt*(.75f+.5f*nn)*mix(.35f,1.f,fd):0,0,0,0));}
      for(int sd=0;sd<2;sd++){vec3 q=p[k]+r*(sd?hw+.55f:-hw-.55f);float g=gtop(W,q.x,q.z);float drop=(yc-g)*(fd>.9f&&fe>.55f);bool c=inside(q)||inside(q+r*(sd?1.2f:-1.2f));wl.P.push_back({q.x,yc+.10f,q.z});wl.P.push_back({q.x+(sd?1:-1)*r.x*.25f*std::max(0.f,drop),g-1.0f,q.z+(sd?1:-1)*r.z*.25f*std::max(0.f,drop)});wl.UV.push_back({drop,0});wl.UV.push_back({0,0});cutw.push_back(c);}}
    for(int k=0;k+1<n;k++)for(int j=0;j+1<K;j++)m.quad(k*K+j,k*K+j+1,(k+1)*K+j+1,(k+1)*K+j);m.normals();if(m.N[(n/2)*K+K/2].y<0){for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();}b.add(W.K.snowTrod(),m);
    if(R.walls){Mesh z;auto face=[&](uint32_t a,uint32_t b2,uint32_t c){vec3 A=wl.P[a],B=wl.P[b2],C=wl.P[c];vec3 nn=normalize(cross(B-A,C-A));uint32_t o=z.P.size();for(vec3 q:{A,B,C}){z.P.push_back(q);z.N.push_back(nn);}z.F.push_back({o,o+1,o+2});};for(int k=0;k+1<n;k++)for(int sd=0;sd<2;sd++){if(cutw[k*2+sd]||cutw[(k+1)*2+sd])continue;uint32_t a=k*4+sd*2,c=(k+1)*4+sd*2;if(wl.UV[a].x>.7f||wl.UV[c].x>.7f){if(sd){face(a,a+1,c+1);face(a,c+1,c);}else{face(a,c,c+1);face(a,c+1,a+1);}}}if(z.F.size())b.add(st,z);}
    W.addStatic(b);}
  built=true;for(auto&q:later)W.place(q.o,xfT({q.x,roadY(W,q.x,q.z)+.02f,q.z})*xfR({0,1,0},q.yaw),q.ia);
  printf("  roads %zu: ends joined %zu, tapered %zu\n",net.size(),tied,loose);}
}
