#pragma once
// 浮島の増幅器: 逆円錐の和＋地層の棚＋縦溝の密度関数 → 疎な評価の等値面(surface nets)。上面は関数 top(x,z) と一致する
#include "../../src/kit.h"
#include <array>
#include <cstring>
namespace z2{
// 節理: 細胞ごとに傾いた平らな面(割れた岩の面と段差)
inline float facet(V3 p){int X=(int)floorf(p.x-.5f),Y=(int)floorf(p.y-.5f),Z=(int)floorf(p.z-.5f);float b=9;uint32_t id=0;V3 c;for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++){uint32_t h=hash3(X+i,Y+j,Z+k);V3 q(X+i+.5f+.62f*(h2f(h)-.5f),Y+j+.5f+.62f*(h2f(hash32(h))-.5f),Z+k+.5f+.62f*(h2f(hash32(h+7))-.5f));float d=len2(q-p);if(d<b){b=d;id=h;c=q;}}V3 n(h2f(hash32(id+3))-.5f,h2f(hash32(id+4))-.5f,h2f(hash32(id+5))-.5f);return dot(p-c,n)*1.5f+(h2f(hash32(id+6))-.5f)*.62f;}
struct Cone{V2 c;float r,D;float bx=0,bz=0;};
struct Isle{
  std::vector<Cone> k; V3 o; float strata=2.6f, ledge=.55f, flute=1.f, blend=3.5f; float cell=.42f;
  std::function<float(float,float)> top=[](float,float){return 0.f;};
  std::function<float(V3)> slab;            // 追加の土台(負=内側)。岸壁の裏込めなど
  std::function<float(V3)> calm;            // 0=岩の凹凸を消す(壁ぎわ) 1=そのまま
  std::function<float(V3,float)> carve;     // 最後の加工
  int mGrass=0,mRock=0,mPath=0; std::function<bool(float,float)> path; // 上面の材質
  float slopeGrass=.72f;
  float body(V3 p)const{ // 水平方向の距離(m)。負=内側
    float y=p.y;V3 w(p.x+1.1f*gnoise3(p*.13f+o),y,p.z+1.1f*gnoise3(p*.13f+o+V3(31,7,3)));float d=1e9f;
    for(auto&c:k){float t=-y/c.D;float tt=sat(t);float cx=c.c.x+c.bx*tt*tt,cz=c.c.y+c.bz*tt*tt;float r;if(t<=0)r=c.r*(1+.004f*y);else if(t<1)r=c.r*(powf(1-t,.82f)*(1+.35f*t*(1-t)));else r=-(t-1)*c.D*.8f;float e=sqrtf(sqr(w.x-cx)+sqr(w.z-cz))-r;d=d>1e8f?e:smin(d,e,blend);}
    return d;}
  float d(V3 p)const{ float b=body(p);float h=top(p.x,p.z);float a=0;if(b<6.5f&&b>-6.5f){ // 表面の近くだけ細部を足す
      float s=p.y/strata+.55f*gnoise3(V3(p.x*.06f,p.y*.02f,p.z*.06f)+o);float f=fract(s);float hd=h2f(hash3((int)floorf(s),(int)(o.x*7),11));float led=ledge*(1.9f*hd-.55f)*std::min(smooth(0,.10f,f),smooth(1,.84f,f));
      float fl=fbm3(V3(p.x*.24f,p.y*.055f,p.z*.24f)+o,3)*2.1f*flute;float fk=.5f+.5f*flute;float md=fbm3(p*.42f+o,2)*.8f+facet(V3(p.x*.27f,p.y*.40f,p.z*.27f)+o)*1.55f*fk+facet(V3(p.x*.72f,p.y*.95f,p.z*.72f)-o)*.52f;
      a=led+fl+md;a*=smooth(1.5f,-3.f,p.y-h)*.75f+.25f;if(calm)a*=calm(p);}
    b-=a; if(slab)b=smin(b,slab(p),1.6f);
    float g=smax(b*.85f,p.y-h,.7f); if(carve)g=carve(p,g); return g;}
};
// 等値面: 粗い格子で遠い区画を飛ばす
inline Mesh surfNets(const Isle&I,Box3 b){ const float c=I.cell;const int B=6;int nb[3];for(int a=0;a<3;a++)nb[a]=(int)ceilf((b.hi[a]-b.lo[a])/(c*B));int n[3]={nb[0]*B+1,nb[1]*B+1,nb[2]*B+1};
  std::vector<float> f((size_t)n[0]*n[1]*n[2],1.f);auto id=[&](int x,int y,int z){return((size_t)z*n[1]+y)*n[0]+x;};auto P=[&](int x,int y,int z){return b.lo+V3(x*c,y*c,z*c);};
  parFor(nb[2],[&](int bz){for(int by=0;by<nb[1];by++)for(int bx=0;bx<nb[0];bx++){V3 m=P(bx*B+B/2,by*B+B/2,bz*B+B/2);float v=I.d(m);float R=c*B*.87f*1.75f+1.2f;bool skip=std::fabs(v)>R;for(int z=bz*B;z<=bz*B+B;z++){if(z==bz*B+B&&bz!=nb[2]-1)continue;for(int y=by*B;y<=by*B+B;y++){if(y==by*B+B&&by!=nb[1]-1)continue;for(int x=bx*B;x<=bx*B+B;x++){if(x==bx*B+B&&bx!=nb[0]-1)continue;f[id(x,y,z)]=skip?v:I.d(P(x,y,z));}}}}});
  std::vector<int> vi(f.size(),-1);Mesh M;auto ed=[&](V3 a,V3 q,float fa,float fb){return lerp(a,q,fa/(fa-fb));};
  static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};
  for(int z=0;z+1<n[2];z++)for(int y=0;y+1<n[1];y++)for(int x=0;x+1<n[0];x++){float v[8];int s=0;for(int i=0;i<8;i++){v[i]=f[id(x+(i&1),y+((i>>1)&1),z+(i>>2))];s|=(v[i]<0)<<i;}if(s==0||s==255)continue;V3 q(0,0,0);int k=0;for(auto&e:E)if((v[e[0]]<0)!=(v[e[1]]<0)){auto cp=[&](int i){return P(x+(i&1),y+((i>>1)&1),z+(i>>2));};q+=ed(cp(e[0]),cp(e[1]),v[e[0]],v[e[1]]);k++;}vi[id(x,y,z)]=(int)M.P.size();M.P.push_back(q/(float)k);}
  auto quad=[&](int a,int bb,int cc,int dd,bool fl){if(a<0||bb<0||cc<0||dd<0)return;if(fl)std::swap(bb,dd);M.T.push_back({(uint32_t)a,(uint32_t)bb,(uint32_t)cc,0,0});M.T.push_back({(uint32_t)a,(uint32_t)cc,(uint32_t)dd,0,0});};
  for(int z=1;z+1<n[2];z++)for(int y=1;y+1<n[1];y++)for(int x=1;x+1<n[0];x++){float a=f[id(x,y,z)];bool ia=a<0;if(ia!=(f[id(x+1,y,z)]<0))quad(vi[id(x,y-1,z-1)],vi[id(x,y,z-1)],vi[id(x,y,z)],vi[id(x,y-1,z)],!ia);if(ia!=(f[id(x,y+1,z)]<0))quad(vi[id(x-1,y,z-1)],vi[id(x-1,y,z)],vi[id(x,y,z)],vi[id(x,y,z-1)],!ia);if(ia!=(f[id(x,y,z+1)]<0))quad(vi[id(x-1,y-1,z)],vi[id(x,y-1,z)],vi[id(x,y,z)],vi[id(x-1,y,z)],!ia);}
  { // 千切れた小片を捨てる
    std::vector<int> u(M.P.size());for(size_t i=0;i<u.size();i++)u[i]=(int)i;std::function<int(int)> fd=[&](int a){while(u[a]!=a){u[a]=u[u[a]];a=u[a];}return a;};for(auto&t:M.T){int a=fd(t.a),b2=fd(t.b),c2=fd(t.c);u[b2]=a;u[fd(c2)]=fd(a);}std::map<int,int> cnt;for(auto&t:M.T)cnt[fd(t.a)]++;int mx=0;for(auto&q:cnt)mx=std::max(mx,q.second);std::vector<Tri> keep;for(auto&t:M.T)if(cnt[fd(t.a)]*12>mx)keep.push_back(t);M.T.swap(keep);std::vector<int> re(M.P.size(),-1);std::vector<V3> np;for(auto&t:M.T)for(uint32_t*q:{&t.a,&t.b,&t.c}){if(re[*q]<0){re[*q]=(int)np.size();np.push_back(M.P[*q]);}*q=re[*q];}M.P.swap(np);}
  size_t nv=M.P.size();M.N.assign(nv,V3(0,0,0));for(auto&t:M.T){V3 g=cross(M.P[t.b]-M.P[t.a],M.P[t.c]-M.P[t.a]);M.N[t.a]+=g;M.N[t.b]+=g;M.N[t.c]+=g;}for(auto&q:M.N)q=norm(q);
  M.UV.resize(nv);M.C.resize(nv);for(size_t i=0;i<nv;i++){V3 p=M.P[i];M.UV[i]={p.x,p.z};float h=I.top(p.x,p.z);V3 t(1);if(p.y<h-.8f){float s=p.y/I.strata+.55f*gnoise3(V3(p.x*.06f,p.y*.02f,p.z*.06f)+I.o);float u=h2f(hash3((int)floorf(s),(int)(I.o.x*7),23));float w=h2f(hash3((int)floorf(s),(int)(I.o.x*7),29));t=V3(.74f+.44f*u,.74f+.42f*u-.05f*w,.74f+.40f*u-.14f*w);float stain=fbm3(V3(p.x*.5f,p.y*.05f,p.z*.5f)+I.o,3);t*=1-.35f*sat(stain*1.8f);t*=1-.18f*smooth(0,40,-p.y);} M.C[i]=t;}
  for(auto&t:M.T){V3 p=(M.P[t.a]+M.P[t.b]+M.P[t.c])/3.f;V3 g=norm(cross(M.P[t.b]-M.P[t.a],M.P[t.c]-M.P[t.a]));float h=I.top(p.x,p.z);bool up=g.y>I.slopeGrass+.12f*gnoise3(p*.8f+I.o)&&p.y>h-1.1f-.5f*gnoise3(p*.5f);t.mat=(uint16_t)(up?(I.path&&I.path(p.x,p.z)?I.mPath:I.mGrass):(I.mPath&&p.y>h-(1.15f+.9f*gnoise3(V3(p.x*.7f,0,p.z*.7f)+I.o))?I.mPath:I.mRock)); /*草の下に土の帯を挟み、草と岩の境を1本線にしない*/if(t.mat==I.mPath&&up){} }
  return M;}
inline Box3 isleBox(const Isle&I,float up){Box3 b;for(auto&c:I.k){b.add({c.c.x-c.r-5,-c.D-3,c.c.y-c.r-5});b.add({c.c.x+c.r+5,up,c.c.y+c.r+5});}return b;}
inline float segD(V2 p,V2 a,V2 b){V2 d=b-a,q=p-a;float t=sat((q.x*d.x+q.y*d.y)/std::max(d.x*d.x+d.y*d.y,1e-9f));return len(q-d*t);}
inline float lineD(V2 p,const std::vector<V2>&l){float d=1e9;for(size_t i=0;i+1<l.size();i++)d=std::min(d,segD(p,l[i],l[i+1]));return d;}
inline bool inPoly(V2 p,const std::vector<V2>&q){bool in=false;for(size_t i=0,j=q.size()-1;i<q.size();j=i++)if((q[i].y>p.y)!=(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)in=!in;return in;}
inline float polyD(V2 p,const std::vector<V2>&q){float d=1e9;for(size_t i=0;i<q.size();i++)d=std::min(d,segD(p,q[i],q[(i+1)%q.size()]));return inPoly(p,q)?-d:d;}
}
