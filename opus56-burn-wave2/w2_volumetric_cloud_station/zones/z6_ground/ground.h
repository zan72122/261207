#pragma once
// Z6 地上の台帳: 地形の均し面・見える地上マップ・占有ラスタ・最小費用路・等高線
#include "../../src/kit.h"
#include <map>
#include <queue>
#include <set>
#include <unordered_map>
namespace z6{
enum Occ:uint8_t{WATER=1,ROAD=2,BLDG=4,KEEP=8,RAIL=16,GREEN=32,SPAN=64};
inline V2 perp(V2 t){return{-t.y,t.x};} inline V2 nrm2(V2 a){float l=len(a);return l>1e-9f?a*(1/l):V2(1,0);} inline float dot2(V2 a,V2 b){return a.x*b.x+a.y*b.y;}
inline V3 v3(V2 p,float y=0){return{p.x,y,p.y};} inline V2 v2(V3 p){return{p.x,p.z};}
inline float yaw(V2 f){return atan2f(f.x,f.y);} // +Z を向き f へ
inline std::vector<V2> smoothP(std::vector<V2> p,int it){for(int k=0;k<it;k++){auto q=p;for(size_t i=1;i+1<p.size();i++)q[i]=p[i]*.5f+(p[i-1]+p[i+1])*.25f;p=q;}return p;}
inline std::vector<V2> resamp(const std::vector<V2>&p,float step){std::vector<V2> o;if(p.size()<2)return p;float L=0;for(size_t i=1;i<p.size();i++)L+=len(p[i]-p[i-1]);int n=std::max(1,(int)lrintf(L/step));float st=L/n,acc=0,nx=0;for(size_t i=1;i<p.size();i++){float l=len(p[i]-p[i-1]);while(nx<=acc+l+1e-4f&&(int)o.size()<n){float u=l>0?(nx-acc)/l:0;o.push_back(p[i-1]*(1-u)+p[i]*u);nx+=st;}acc+=l;}o.push_back(p.back());return o;}
struct Comp{std::vector<int> c;V2 ctr;float w=0,hill=0;bool fromA=false;};
struct Gnd{
  const World&W;static constexpr float c=7,oc=2,vc=28;int nx,nz;float x0,z0;std::vector<float> h,g,gs;int on,om;std::vector<uint8_t> o;int vn,vm;std::vector<float> va,vb,vo,vd,hc,sl;std::vector<V2> dk;int dn,dm;static constexpr float dc=22;std::vector<Comp> comps;
  Gnd(const World&w,float X0,float Z0,float X1,float Z1):W(w){const HField&F=w.near;int a=(int)floorf((X0-F.x0)/c),b=(int)floorf((Z0-F.z0)/c);x0=F.x0+a*c;z0=F.z0+b*c;nx=(int)((X1-x0)/c)+1;nz=(int)((Z1-z0)/c)+1;h.resize((size_t)nx*nz);for(int k=0;k<nz;k++)for(int i=0;i<nx;i++)h[(size_t)k*nx+i]=w.terrainH(x0+i*c,z0+k*c);g=h;blur(g,2);for(size_t i=0;i<g.size();i++)g[i]=std::max(g[i],h[i]+.25f);
    on=(int)(nx*c/oc);om=(int)(nz*c/oc);o.assign((size_t)on*om,0);vn=(int)(nx*c/vc);vm=(int)(nz*c/vc);dn=(int)(nx*c/dc)+1;dm=(int)(nz*c/dc)+1;dk.assign((size_t)dn*dm,V2(1e9f,0));coarse();visibility();}
  void blur(std::vector<float>&f,int it){std::vector<float> t(f.size());for(int q=0;q<it;q++){for(int k=0;k<nz;k++)for(int i=0;i<nx;i++){float s=0;for(int d=-2;d<=2;d++)s+=f[(size_t)k*nx+std::min(std::max(i+d,0),nx-1)];t[(size_t)k*nx+i]=s/5;}for(int k=0;k<nz;k++)for(int i=0;i<nx;i++){float s=0;for(int d=-2;d<=2;d++)s+=t[(size_t)std::min(std::max(k+d,0),nz-1)*nx+i];f[(size_t)k*nx+i]=s/5;}}}
  float bil(const std::vector<float>&f,float x,float z)const{float fx=clampf((x-x0)/c,0,nx-1.001f),fz=clampf((z-z0)/c,0,nz-1.001f);int X=(int)fx,Z=(int)fz;float u=fx-X,v=fz-Z;const float*p=&f[(size_t)Z*nx+X];return(p[0]*(1-u)+p[1]*u)*(1-v)+(p[nx]*(1-u)+p[nx+1]*u)*v;}
  float gy(float x,float z)const{return bil(g,x,z);} float gy(V2 p)const{return bil(g,p.x,p.y);} float ty(V2 p)const{return bil(h,p.x,p.y);} V3 P(V2 p,float up=0)const{return{p.x,gy(p)+up,p.y};}
  V2 grad(V2 p,float e=9)const{return{(bil(gs,p.x+e,p.y)-bil(gs,p.x-e,p.y))/(2*e),(bil(gs,p.x,p.y+e)-bil(gs,p.x,p.y-e))/(2*e)};}
  bool in(V2 p,float m=30)const{return p.x>x0+m&&p.y>z0+m&&p.x<x0+nx*c-m&&p.y<z0+nz*c-m;}
  void coarse(){gs=g;blur(gs,2);hc.assign((size_t)vn*vm,0);sl=hc;for(int k=0;k<vm;k++)for(int i=0;i<vn;i++){V2 p=vp(k*vn+i);hc[k*vn+i]=bil(gs,p.x,p.y);sl[k*vn+i]=len(grad(p,14));}}
  V2 vp(int i)const{return{x0+(i%vn+.5f)*vc,z0+(i/vn+.5f)*vc};} int vi(V2 p)const{int a=(int)((p.x-x0)/vc),b=(int)((p.y-z0)/vc);a=std::min(std::max(a,0),vn-1);b=std::min(std::max(b,0),vm-1);return b*vn+a;} float vis(V2 p)const{return vd[vi(p)];}
  float slope(V2 p)const{return sl[vi(p)];} bool seenA(V2 p)const{int i=vi(p);return va[i]>0||(i+vn<vn*vm&&i>=vn&&(va[i+1]>0||va[i-1]>0||va[i+vn]>0||va[i-vn]>0));}
  // ---- 雲の切れ間を通る視線の判定（主画角・俯瞰・高空） ----
  V2 deck(float x,float z){int a=(int)((x-x0)/dc),b=(int)((z-z0)/dc);if(a<0||b<0||a>=dn||b>=dm)return{-90,100};V2&d=dk[(size_t)b*dn+a];if(d.x>1e8f){float X=x0+(a+.5f)*dc,Z=z0+(b+.5f)*dc;d={W.deckTop(X,Z),W.deckThick(X,Z)};}return d;}
  bool clear(V3 e,V3 p){V3 d=p-e;float in=0,k=8*len(d)/std::fabs(d.y);for(float y=-20;y>-330;y-=8){float t=(y-e.y)/d.y;if(t<0||t>1)continue;V3 q=e+d*t;V2 D=deck(q.x,q.z);if(D.y>0&&y<D.x&&y>D.x-D.y)in+=k;if(in>16)return false;}for(float t=.35f;t<.985f;t+=.03f){V3 q=e+d*t;if(W.terrainH(q.x,q.z)>q.y+4)return false;}return true;}
  void visibility(){size_t N=(size_t)vn*vm;va.assign(N,0);vb=vo=vd=va;V3 A(4,9.2f,20.5f),B(120,520,250),Bt(-95,-60,-120),Cc(-300,2600,-300);V3 f=norm(Bt-B),r=norm(cross(f,V3(0,1,0))),u=cross(r,f);float tx=tanf(radians(33)),ty=tx*9/16;
    for(size_t i=0;i<N;i++){V2 q=vp((int)i);float y=hc[i];if(y>-290)continue;V3 p(q.x,y+4,q.y);if(len(q-V2(W.tower.x,W.tower.z))<205)continue;
      const bool core=q.x>-2800&&q.x<2300&&q.y>-3100&&q.y<1400; /*街を置く範囲。その外は田園の増幅器が受け持つ*/
      if(core){V3 d=p-A;float az=atan2f(d.x,-d.z)*180/PI,el=asinf(d.y/len(d))*180/PI;V3 k=A+d*((0-A.y)/d.y);bool plat=k.x>-15.5f&&k.x<15.5f&&k.z>-4&&k.z<3.5f; /*ホームの陰は見えない*/if(az>-63&&az<13&&el>-32&&!plat&&clear(A,p))va[i]=1;}
      if(core){V3 d=p-B;float z=dot(d,f);if(z>0&&std::fabs(dot(d,r))<z*tx&&std::fabs(dot(d,u))<z*ty&&clear(B,p))vb[i]=1;}
      if(clear(Cc,p))vo[i]=1;}
    for(int k=0;k<vm;k++)for(int i=0;i<vn;i++){float m=0;for(int b=-6;b<=6;b++)for(int a=-6;a<=6;a++){int X=i+a,Z=k+b;if(X<0||Z<0||X>=vn||Z>=vm)continue;size_t j=(size_t)Z*vn+X;float v=std::max(std::max(va[j],vb[j]),.55f*vo[j]);if(v<=0)continue;m=std::max(m,v*sat(1.35f-sqrtf(a*a+b*b)*vc/135));}vd[(size_t)k*vn+i]=std::min(m,1.f);}
    std::vector<int> id(N,-1);for(size_t s=0;s<N;s++){if(id[s]>=0||va[s]+vb[s]<=0)continue;Comp C;std::vector<int> st{(int)s};id[s]=(int)comps.size();float na=0;while(!st.empty()){int q=st.back();st.pop_back();C.c.push_back(q);int X=q%vn,Z=q/vn;for(int b=-2;b<=2;b++)for(int a=-2;a<=2;a++){int A2=X+a,B2=Z+b;if(A2<0||B2<0||A2>=vn||B2>=vm)continue;int j=B2*vn+A2;if(id[j]<0&&(va[j]+vb[j]>0)&&(va[j]>0)==(va[s]>0)){id[j]=(int)comps.size();st.push_back(j);}}}
      V2 m(0,0);for(int q:C.c){m=m+vp(q);na+=va[q];if(sl[q]>.16f)C.hill+=1;}C.w=(float)C.c.size();C.ctr=m*(1/C.w);C.hill/=C.w;C.fromA=na>.5f*C.w;comps.push_back(C);}
    std::sort(comps.begin(),comps.end(),[](const Comp&a,const Comp&b){return a.w>b.w;});}
  // ---- 占有ラスタ(2m) ----
  uint8_t occ(V2 p)const{int a=(int)((p.x-x0)/oc),b=(int)((p.y-z0)/oc);if(a<0||b<0||a>=on||b>=om)return 255;return o[(size_t)b*on+a];}
  void mark(V2 p,uint8_t bit){int a=(int)((p.x-x0)/oc),b=(int)((p.y-z0)/oc);if(a<0||b<0||a>=on||b>=om)return;o[(size_t)b*on+a]|=bit;}
  void markDisc(V2 p,float r,uint8_t bit){for(float b=-r;b<=r;b+=1.4f)for(float a=-r;a<=r;a+=1.4f)if(a*a+b*b<=r*r)mark(p+V2(a,b),bit);}
  template<class F> void rect(V2 p,V2 f,float w,float d,F fn)const{V2 r=perp(f);int nw=std::max(1,(int)ceilf(w/1.7f)),nd=std::max(1,(int)ceilf(d/1.7f));for(int b=0;b<=nd;b++)for(int a=0;a<=nw;a++)fn(p+r*((a/(float)nw-.5f)*w)+f*((b/(float)nd-.5f)*d));}
  void markRect(V2 p,V2 f,float w,float d,uint8_t bit){rect(p,f,w,d,[&](V2 q){mark(q,bit);});} // f=正面方向, w=幅, d=奥行
  bool free(V2 p,V2 f,float w,float d,uint8_t mask=WATER|ROAD|BLDG|KEEP|RAIL|SPAN)const{bool ok=true;rect(p,f,w,d,[&](V2 q){if(occ(q)&mask)ok=false;});return ok;}
  // ---- 最小費用路（28m格子） ----
  std::vector<V2> path(V2 a,V2 b,const std::function<float(int)>&nc,float kS,int smoothIt=5,const std::function<bool(int)>&goal=nullptr)const{size_t N=(size_t)vn*vm;std::vector<float> D(N,1e30f);std::vector<int> pr(N,-1);typedef std::pair<float,int> Q;std::priority_queue<Q,std::vector<Q>,std::greater<Q>> q;int s=vi(a),e=goal?-1:vi(b);D[s]=0;q.push({0,s});while(!q.empty()){auto[d,i]=q.top();q.pop();if(d>D[i])continue;if(i==e||(goal&&goal(i))){e=i;break;}int X=i%vn,Z=i/vn;static const int of[16][2]={{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1},{2,1},{2,-1},{-2,1},{-2,-1},{1,2},{1,-2},{-1,2},{-1,-2}};for(auto&k:of){int x=X+k[0],z=Z+k[1];if(x<1||z<1||x>=vn-1||z>=vm-1)continue;int j=z*vn+x;float l=vc*sqrtf(k[0]*k[0]+k[1]*k[1]);float w=l*(.5f*(nc(i)+nc(j))+kS*sqr((hc[j]-hc[i])/l));if(D[i]+w<D[j]){D[j]=D[i]+w;pr[j]=i;q.push({D[j],j});}}}
    std::vector<V2> r;if(e<0||(e!=s&&pr[e]<0))return{a,b};for(int i=e;i>=0;i=pr[i])r.push_back(vp(i));std::reverse(r.begin(),r.end());r.front()=a;if(!goal)r.back()=b;return smoothP(resamp(r,18),smoothIt);}
  // ---- 等高線（7m格子, gs 面） ----
  std::vector<std::vector<V2>> contours(float L,const std::function<bool(V2)>&mask,int smoothIt=3)const{std::unordered_map<int64_t,V2> pt;std::unordered_map<int64_t,std::vector<int64_t>> ad;auto E=[&](int i,int k,int d){return((int64_t)(k*(int64_t)nx+i))*2+d;};auto val=[&](int i,int k){return gs[(size_t)k*nx+i]-L;};
    for(int k=0;k+1<nz;k++)for(int i=0;i+1<nx;i++){float a=val(i,k),b=val(i+1,k),d=val(i,k+1),e=val(i+1,k+1);int m=(a>0)|(b>0)<<1|(d>0)<<2|(e>0)<<3;if(m==0||m==15)continue;V2 o0(x0+i*c,z0+k*c);if(!mask(o0+V2(3.5f,3.5f)))continue;std::vector<int64_t> es;auto cr=[&](float p,float q,int64_t id,V2 A,V2 B){if((p>0)!=(q>0)){float t=p/(p-q);pt[id]=A*(1-t)+B*t;es.push_back(id);}};cr(a,b,E(i,k,0),o0,o0+V2(c,0));cr(a,d,E(i,k,1),o0,o0+V2(0,c));cr(b,e,E(i+1,k,1),o0+V2(c,0),o0+V2(c,c));cr(d,e,E(i,k+1,0),o0+V2(0,c),o0+V2(c,c));for(size_t q=0;q+1<es.size();q+=2){ad[es[q]].push_back(es[q+1]);ad[es[q+1]].push_back(es[q]);}}
    std::vector<std::vector<V2>> out;std::set<int64_t> used;std::vector<int64_t> keys;for(auto&kv:ad)keys.push_back(kv.first);std::sort(keys.begin(),keys.end());auto walk=[&](int64_t s){std::vector<V2> l;int64_t cur=s;while(true){used.insert(cur);l.push_back(pt[cur]);int64_t nx2=-1;for(auto j:ad[cur])if(!used.count(j)){nx2=j;break;}if(nx2<0)break;cur=nx2;}if(l.size()>3)out.push_back(smoothP(l,smoothIt));};
    for(auto k:keys)if(!used.count(k)&&ad[k].size()==1)walk(k);for(auto k:keys)if(!used.count(k))walk(k);return out;}
};
// 格子メッシュ: nu×nv 点。法線は差分、UV は実寸の累積
inline void grid(MB&b,int nu,int nv,const std::function<V3(int,int)>&f,V3 hint=V3(0,1,0),V2 uv0=V2(0,0)){if(nu<2||nv<2)return;std::vector<V3> P((size_t)nu*nv);for(int i=0;i<nu;i++)for(int j=0;j<nv;j++)P[(size_t)i*nv+j]=f(i,j);auto at=[&](int i,int j){return P[(size_t)std::min(std::max(i,0),nu-1)*nv+std::min(std::max(j,0),nv-1)];};std::vector<uint32_t> id((size_t)nu*nv);std::vector<float> U(nv,0);for(int i=0;i<nu;i++){float V=0;for(int j=0;j<nv;j++){V3 n=cross(at(i+1,j)-at(i-1,j),at(i,j+1)-at(i,j-1));if(dot(n,hint)<0)n=-n;if(i)U[j]+=len(at(i,j)-at(i-1,j));if(j)V+=len(at(i,j)-at(i,j-1));id[(size_t)i*nv+j]=b.v(at(i,j),norm(n),{uv0.x+U[nv/2],uv0.y+V});}}for(int i=0;i+1<nu;i++)for(int j=0;j+1<nv;j++)b.quadI(id[(size_t)i*nv+j],id[(size_t)(i+1)*nv+j],id[(size_t)(i+1)*nv+j+1],id[(size_t)i*nv+j+1]);}
} // namespace z6
