// unwrap.cpp — 図版の自動分割（法線の近い隣どうしをまとめて平面へ投影）と棚詰め。頂点は増やさず、UV は三角形の隅ごとに持つ
#include "pilot.h"
#include <unordered_map>
#include <deque>
#include <numeric>
struct K3{int x,y,z;bool operator==(const K3&o)const{return x==o.x&&y==o.y&&z==o.z;}};struct K3H{size_t operator()(const K3&k)const{return hash32(k.x*73856093u^k.y*19349663u^k.z*83492791u);}};
std::vector<uint32_t> weldVerts(const Mesh&m){std::unordered_map<K3,uint32_t,K3H> h;std::vector<uint32_t> w(m.P.size());for(size_t i=0;i<m.P.size();i++){K3 k{(int)std::lround(m.P[i].x*2e4f),(int)std::lround(m.P[i].y*2e4f),(int)std::lround(m.P[i].z*2e4f)};w[i]=h.emplace(k,(uint32_t)i).first->second;}return w;}
void unwrap(Pilot&K,int res){
  for(auto&t:K.T){t.res=res;t.charts.clear();}std::vector<std::vector<Chart>> per(K.P.size());
  pfor(K.P.size(),[&](size_t pi){auto&p=K.P[pi];auto&m0=p.geo->mesh;struct{std::vector<vec3> P,N;const std::vector<std::array<uint32_t,3>>&F;} m{m0.P,m0.N,m0.F};for(auto&q:m.P)q=mulv(q,p.S);for(auto&q:m.N)q=normalize(divv(q,p.S));int nf=m.F.size();auto w=weldVerts(m0);std::vector<vec3> fn(nf),fc(nf);std::vector<float> fa(nf);
    for(int i=0;i<nf;i++){auto&f=m.F[i];vec3 k=cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]);fa[i]=length(k)*.5f;/* 向きは陰影法線に合わせる */vec3 ns=m.N[f[0]]+m.N[f[1]]+m.N[f[2]];fn[i]=fa[i]>1e-12f?normalize(k):normalize(ns);if(dot(fn[i],ns)<0)fn[i]=-fn[i];fc[i]=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;}
    std::unordered_map<uint64_t,std::vector<int>> ed;for(int i=0;i<nf;i++)for(int k=0;k<3;k++){uint32_t a=w[m.F[i][k]],b=w[m.F[i][(k+1)%3]];if(a==b)continue;if(a>b)std::swap(a,b);ed[(uint64_t)a<<32|b].push_back(i);}
    std::vector<std::vector<int>> adj(nf);for(auto&e:ed)for(int a:e.second)for(int b:e.second)if(a!=b)adj[a].push_back(b);
    float R=0;for(auto&q:m.P)R=std::max(R,length(vec2(q.x,q.z)));int sec=p.sectorR>0?std::max(1,(int)std::ceil(2*PI*R/p.sectorR)):0;float half=sec?PI/sec:0;
    auto secOf=[&](int i){return sec?(int)std::floor((std::atan2(-fc[i].z,fc[i].x)+PI+half*.5f)/(2*PI)*sec)%sec:0;};
    std::vector<int> ch(nf,-1),ord(nf);std::iota(ord.begin(),ord.end(),0);std::stable_sort(ord.begin(),ord.end(),[&](int a,int b){return fa[a]>fa[b];});float maxR=p.sectorR>0?1e9f:1.1f;const float cosT=.70f;
    for(int s:ord){if(ch[s]>=0)continue;Chart c;c.piece=pi;int id=per[pi].size();vec3 sn=fn[s];int sk=secOf(s);std::deque<int> q{s};ch[s]=id;while(q.size()){int i=q.front();q.pop_front();c.tri.push_back(i);for(int j:adj[i]){if(ch[j]>=0||secOf(j)!=sk)continue;if(fa[j]>1e-12f&&dot(fn[j],sn)<cosT)continue;if(length(fc[j]-fc[s])>maxR)continue;ch[j]=id;q.push_back(j);}}per[pi].push_back(std::move(c));}
    for(auto&c:per[pi]){vec3 n(0),g(0);float A=0;for(int i:c.tri){n+=fn[i]*(fa[i]+1e-9f);g+=fc[i]*fa[i];A+=fa[i];}n=normalize(n);for(int i:c.tri)if(dot(n,fn[i])<.2f){n=fn[c.tri[0]];break;}c.n=n;Frame f(n);
      auto setAx=[&](vec3 u){c.u=normalize(u-n*dot(u,n));c.v=cross(c.u,n);c.lo=vec2(INF,INF);c.hi=vec2(-INF,-INF);for(int i:c.tri)for(int k=0;k<3;k++){vec3 q=m.P[m.F[i][k]];float a=dot(q,c.u),b=dot(q,c.v);c.lo.x=std::min(c.lo.x,a);c.lo.y=std::min(c.lo.y,b);c.hi.x=std::max(c.hi.x,a);c.hi.y=std::max(c.hi.y,b);}};
      float best=INF;vec3 bu=f.t;int na=c.tri.size()>4000?12:24;for(int a=0;a<na;a++){float th=PI*.5f*a/na;setAx(f.t*std::cos(th)+f.b*std::sin(th));float ar=(c.hi.x-c.lo.x)*(c.hi.y-c.lo.y);if(ar<best){best=ar;bu=c.u;}}setAx(bu);if(c.hi.y-c.lo.y>c.hi.x-c.lo.x)setAx(c.v);
      // 見えにくい裏側は粗く（正面は +z、上は +y）。香箱の裏板は 163 m2 あるため
      if(p.set==3){float y0=INF,y1=-INF;for(int i:c.tri)for(int k=0;k<3;k++){float y=m.P[m.F[i][k]].y;y0=std::min(y0,y);y1=std::max(y1,y);}if(y1-y0>10&&std::fabs(n.y)<.5f){c.strip=true;setAx(vec3(0,1,0));/* 帯の窓は機構にいちばん近い所を真ん中に置く */float cy=dot(vec3(-8,0,-30)-p.X.t,p.Xc[1])*(1);c.lo.x=cy*(c.u.y>0?1:-1)-K.stripPeriod*.5f;}}
      vec3 nw=normalize(toW(p,n));float k=1;vec3 cw=p.X.t+toW(p,A>0?g/A:fc[c.tri[0]]);if(p.set==0){if(nw.z<-.5f)k=.34f;/*裏板の外周は横からも見える*/if(p.name=="spring.barrel"&&std::fabs(nw.z)<.5f&&cw.z<-28.2f)k=.5f;if(p.name=="spring.barrel"&&nw.z>.5f&&cw.z<-28.4f)k=.3f;/*ばねに隠れる内側*/}
      if(p.name=="spring.ratchet"&&nw.z<-.5f)k=.3f;if(p.name=="spring.arbor")k=cw.z>-27.4f?1.2f:.3f;c.dens=p.dens*k;}
  });
  for(size_t i=0;i<K.P.size();i++){auto&p=K.P[i];p.uv.assign(p.geo->mesh.F.size(),{});p.tu.assign(p.geo->mesh.F.size(),vec3(1,0,0));for(auto&c:per[i])K.T[p.set].charts.push_back(std::move(c));}
  for(auto&t:K.T){const int G=3;auto pack=[&](float tx){for(auto&c:t.charts){float s=c.dens/tx;if(c.strip){c.w=res;c.h=std::max(1,(int)std::ceil((c.hi.y-c.lo.y)*s))+2*G+1;continue;}c.w=std::max(1,(int)std::ceil((c.hi.x-c.lo.x)*s))+2*G+1;c.h=std::max(1,(int)std::ceil((c.hi.y-c.lo.y)*s))+2*G+1;if(c.w>res)return false;}std::vector<int> o(t.charts.size());std::iota(o.begin(),o.end(),0);std::stable_sort(o.begin(),o.end(),[&](int a,int b){return t.charts[a].h>t.charts[b].h;});
      // 棚詰め：各棚の残り幅に高さの合う図版を先頭から入れる
      struct Sh{int y,h,x;};std::vector<Sh> sh;int y=0;for(int i:o){auto&c=t.charts[i];Sh*b=nullptr;for(auto&s:sh)if(s.x+c.w<=res&&c.h<=s.h&&(!b||s.h<b->h))b=&s;if(!b){if(y+c.h>res)return false;sh.push_back({y,c.h,0});y+=c.h;b=&sh.back();}c.x=b->x;c.y=b->y;b->x+=c.w;}return true;};
    float a=1e-5f,b=1;for(int i=0;i<34;i++){float q=std::sqrt(a*b);(pack(q)?b:a)=q;}pack(b);t.texel=b;double used=0;for(auto&c:t.charts)used+=(double)c.w*c.h;
    for(auto&c:t.charts){auto&p=K.P[c.piece];auto&m=p.geo->mesh;float s=c.dens/t.texel,su=c.strip?res/K.stripPeriod:s;float ox=c.strip?0:c.x+G+.5f;c.tx=vec2(1/su,1/s);for(uint32_t i:c.tri){auto&f=m.F[i];for(int k=0;k<3;k++){vec3 q=mulv(m.P[f[k]],p.S);p.uv[i][k]=vec2((ox+(dot(q,c.u)-c.lo.x)*su)/res,(c.y+G+.5f+(dot(q,c.v)-c.lo.y)*s)/res);}vec3 kx=cross(mulv(m.P[f[1]]-m.P[f[0]],p.S),mulv(m.P[f[2]]-m.P[f[0]],p.S));vec3 nn=length2(kx)>1e-20f?normalize(kx):c.n;float d=dot(nn,c.n);p.tu[i]=std::fabs(d)>.05f?normalize(c.u-c.n*(dot(nn,c.u)/d)):c.u;}}
    printf("set %-9s charts %zu  texel %.2f mm (density 1)  atlas used %.0f%%\n",t.name.c_str(),t.charts.size(),t.texel*1000,100*used/((double)res*res));}
  if(getenv("AREA"))for(size_t i=0;i<K.P.size();i++){double a=0,pad=0;int n=0;auto&t=K.T[K.P[i].set];for(auto&c:t.charts)if(c.piece==(int)i){a+=(double)(c.hi.x-c.lo.x)*(c.hi.y-c.lo.y)*sqr(c.dens);pad+=(double)c.w*c.h;n++;}printf("  %-28s set%d charts %5d  area*dens2 %8.1f  atlas %.1f%%\n",K.P[i].name.c_str(),K.P[i].set,n,a,100*pad/((double)res*res));}
  // 画素 -> 三角形
  for(auto&t:K.T){size_t N=(size_t)res*res;t.owner.assign(N,-1);t.tri.assign(N,0);t.bc.assign(N,vec2());
    pfor(t.charts.size(),[&](size_t ci){auto&c=t.charts[ci];auto&p=K.P[c.piece];std::vector<float> best((size_t)c.w*c.h,3.2f);
      for(uint32_t i:c.tri){vec2 a=p.uv[i][0]*(float)res,b=p.uv[i][1]*(float)res,d=p.uv[i][2]*(float)res;vec2 e1=b-a,e2=d-a;float det=e1.x*e2.y-e1.y*e2.x;float x0=std::min(a.x,std::min(b.x,d.x))-3.5f,x1=std::max(a.x,std::max(b.x,d.x))+3.5f,y0=std::min(a.y,std::min(b.y,d.y))-3.5f,y1=std::max(a.y,std::max(b.y,d.y))+3.5f;int ix0=std::max(c.x,(int)std::floor(x0)),ix1=std::min(c.x+c.w-1,(int)x1),iy0=std::max(c.y,(int)std::floor(y0)),iy1=std::min(c.y+c.h-1,(int)y1);if(std::fabs(det)<1e-9f)continue;
        auto sd=[&](vec2 q,vec2 u,vec2 v){vec2 pa=q-u,ba=v-u;float l=dot(ba,ba);float h=l>0?sat(dot(pa,ba)/l):0;return length(pa-ba*h);};
        for(int y=iy0;y<=iy1;y++)for(int x=ix0;x<=ix1;x++){vec2 q(x+.5f,y+.5f);vec2 r=q-a;float u=(r.x*e2.y-r.y*e2.x)/det,v=(e1.x*r.y-e1.y*r.x)/det;float D=0;if(u<0||v<0||u+v>1)D=std::min(sd(q,a,b),std::min(sd(q,b,d),sd(q,d,a)));float&B=best[(size_t)(y-c.y)*c.w+x-c.x];if(D<B){B=D;size_t k=(size_t)y*res+x;t.owner[k]=ci;t.tri[k]=i;t.bc[k]=vec2(u,v);}}}});}}
