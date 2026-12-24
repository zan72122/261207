#pragma once
// Z1 高架橋区画の共通部: 線路座標・材質表・部材(梁/組立材/断面積層)・滑らか等値面・灯
#include "../../src/kit.h"
#include <map>
#include <functional>
namespace z1{
struct Mats{int stone,stoneD,stoneL,brick,iron,ironR,ironT,rust,rail,railTop,sleeper,wood,woodD,woodW,brass,copper,slate,teal,red,white,yellow,black,grass,soil,path,rock,rockD,root,leafy,glass,win,glow,glowOff,gred,ggreen,cloth1,cloth2,cloth3,rope,insul,puddle,wet,soot,oil,petal[4],stem,fur,furW,eye,rice,nori,egg,moss,ballast,book;};
struct Ctx{Scene&S;const World&W;Rng&R;const Spline&t;float s0;Mats m;float L; // a = 駅西端からの弧長（西が正）
  V3 P(float a)const{return t.at(clampf(s0+a,0,L));} V3 D(float a)const{return t.tan(clampf(s0+a,0,L));}
  V3 X(float a)const{V3 d=D(a);return norm(cross(V3(0,1,0),V3(d.x,0,d.z)));} // 進行方向(西=塔向き)の左
  V3 at(float a,float off,float up)const{return P(a)+X(a)*off+V3(0,up,0);}
  M34 fr(float a,float off=0,float up=0)const{V3 d=D(a);M34 m;m.c=norm(V3(d.x,0,d.z));m.b=V3(0,1,0);m.a=cross(m.b,m.c);m.t=P(a)+m.a*off+V3(0,up,0);return m;} // 水平枠: x=左 y=上 z=塔向き
  M34 span(float a0,float a1,float nominal)const{V3 p=P(a0),q=P(a1);V3 d=q-p;V3 h=norm(V3(d.x,0,d.z));M34 m;m.c=d/nominal;m.b=V3(0,1,0);m.a=cross(m.b,h);m.t=(p+q)*.5f;return m;} // 弦に沿う枠(原点=中央)
  std::vector<V3> path(float a0,float a1,float step,float off,float up)const{std::vector<V3> o;int n=std::max(1,(int)ceilf((a1-a0)/step));for(int i=0;i<=n;i++)o.push_back(at(lerp(a0,a1,i/(float)n),off,up));return o;}
  float lit(V3 p)const{float s=W.shadeT(p.x,p.z);return s>.15f?.4f+.6f*s:0.f;} // 陰った順に点く
  // 灯: 陰りの履歴に応じて点灯。消えていれば硝子球だけ
  void lamp(V3 p,float r,float I,V3 col=oklch(.84f,.13f,70),bool vol=false)const{float k=lit(p);if(k>0)lampAt(S,p,r,col,I*k,vol);else{static int g=-1;if(g<0){MB b(m.glowOff);b.ball({0,0,0},1);g=S.add(b.done());}S.put(g,T(p)*Sc(r));}}
};
inline Mats makeMats(Scene&S){Mats m;
  m.stone=S.mat("z1_stone",Mat(oklch(.66f,.040f,72),.86f,Pat::Block).b2(oklch(.52f,.038f,50)).we(.45f));
  m.stoneD=S.mat("z1_stone_dark",Mat(oklch(.50f,.030f,60),.88f,Pat::Block,1.25f).b2(oklch(.38f,.030f,285)).we(.6f));
  m.stoneL=S.mat("z1_stone_trim",Mat(oklch(.76f,.034f,78),.78f).we(.40f));
  m.brick=S.mat("z1_brick",Mat(oklch(.54f,.105f,40),.85f,Pat::Brick).b2(oklch(.41f,.085f,30)).we(.4f));
  m.iron=S.mat("z1_iron",Mat(oklch(.33f,.020f,250),.48f,Pat::Metal).me(.75f).we(.45f));
  m.ironR=S.mat("z1_iron_red",Mat(oklch(.47f,.125f,33),.50f,Pat::Metal).me(.35f).we(.40f));
  m.ironT=S.mat("z1_iron_teal",Mat(oklch(.50f,.070f,195),.48f,Pat::Metal).me(.35f).we(.38f));
  m.rust=S.mat("z1_rust",Mat(oklch(.43f,.085f,48),.85f,Pat::Noise,.12f).b2(oklch(.33f,.060f,38)));
  m.rail=S.mat("z1_rail_side",Mat(oklch(.40f,.060f,46),.70f,Pat::Noise,.10f).b2(oklch(.33f,.035f,40)).me(.3f));
  m.railTop=S.mat("z1_rail_top",Mat(oklch(.80f,.014f,250),.20f).me(.95f).we(.10f));
  m.sleeper=S.mat("z1_sleeper",Mat(oklch(.46f,.045f,58),.82f,Pat::Plank).b2(oklch(.32f,.035f,46)).we(.5f));
  m.wood=S.mat("z1_wood",Mat(oklch(.56f,.070f,62),.70f,Pat::Plank).b2(oklch(.42f,.060f,50)));
  m.woodD=S.mat("z1_wood_dark",Mat(oklch(.36f,.045f,50),.66f,Pat::Plank).b2(oklch(.27f,.035f,42)));
  m.woodW=S.mat("z1_wood_cream",Mat(oklch(.85f,.035f,85),.62f,Pat::Plank).b2(oklch(.77f,.040f,80)).we(.45f).bp(.35f));
  m.brass=S.mat("z1_brass",Mat(oklch(.74f,.110f,82),.30f,Pat::Metal).me(.95f).we(.1f));
  m.copper=S.mat("z1_verdigris",Mat(oklch(.62f,.075f,172),.60f,Pat::Noise,.6f).b2(oklch(.47f,.065f,165)).me(.2f));
  m.slate=S.mat("z1_slate",Mat(oklch(.42f,.035f,262),.55f,Pat::RoofTile).b2(oklch(.33f,.035f,280)));
  m.teal=S.mat("z1_tile_teal",Mat(oklch(.47f,.070f,200),.58f,Pat::RoofTile).b2(oklch(.37f,.055f,212)));
  m.red=S.mat("z1_paint_red",Mat(oklch(.55f,.180f,28),.42f).we(.30f)); m.white=S.mat("z1_paint_white",Mat(oklch(.91f,.016f,88),.45f).we(.30f));
  m.yellow=S.mat("z1_paint_yellow",Mat(oklch(.80f,.145f,85),.45f).we(.30f)); m.black=S.mat("z1_paint_black",Mat(oklch(.24f,.018f,270),.42f).we(.30f));
  m.grass=S.mat("z1_grass",Mat(oklch(.50f,.095f,130),.85f,Pat::Grass).b2(oklch(.60f,.100f,112)));
  m.soil=S.mat("z1_soil",Mat(oklch(.42f,.050f,58),.92f,Pat::Noise,.6f).b2(oklch(.33f,.040f,48)));
  m.path=S.mat("z1_path",Mat(oklch(.66f,.045f,75),.92f,Pat::Cobble,1.6f).b2(oklch(.54f,.045f,62)));
  m.rock=S.mat("z1_rock",Mat(oklch(.54f,.034f,62),.88f,Pat::Rock,2.6f).b2(oklch(.38f,.032f,285)).we(.55f));
  m.rockD=S.mat("z1_rock_small",Mat(oklch(.52f,.030f,65),.88f,Pat::Rock,.8f).b2(oklch(.37f,.032f,285)).we(.6f));
  m.root=S.mat("z1_root",Mat(oklch(.40f,.045f,55),.9f,Pat::Noise,.25f).b2(oklch(.29f,.035f,45)));
  m.leafy=S.mat("z1_vine",Mat(oklch(.48f,.100f,138),.6f,Pat::Foliage).b2(oklch(.58f,.115f,118)));
  m.glass=S.mat("z1_glass_dark",Mat(oklch(.42f,.040f,235),.08f).sp(.08f).we(.05f));
  m.win=S.mat("z1_win",Mat(oklch(.35f,.03f,250),.1f,Pat::Window).em(oklch(.84f,.13f,70)*2.9f).we(.86f));
  m.glow=S.mat("z1_glow",Mat(oklch(.92f,.07f,82),.4f).em(oklch(.86f,.13f,70)*7.f)); m.glowOff=S.mat("z1_glow_off",Mat(oklch(.80f,.030f,220),.10f).sp(.08f));
  m.gred=S.mat("z1_glow_red",Mat(oklch(.60f,.20f,27),.3f).em(oklch(.62f,.23f,27)*9.f)); m.ggreen=S.mat("z1_glow_green",Mat(oklch(.70f,.14f,165),.3f).em(oklch(.78f,.15f,168)*6.f));
  m.cloth1=S.mat("z1_cloth_cream",Mat(oklch(.90f,.030f,88),.85f,Pat::Fabric).tr(.25f)); m.cloth2=S.mat("z1_cloth_indigo",Mat(oklch(.45f,.090f,262),.85f,Pat::Fabric).tr(.15f)); m.cloth3=S.mat("z1_cloth_rose",Mat(oklch(.68f,.130f,18),.85f,Pat::Fabric).tr(.2f));
  m.rope=S.mat("z1_rope",Mat(oklch(.34f,.030f,62),.85f)); m.insul=S.mat("z1_insulator",Mat(oklch(.86f,.030f,215),.22f).sp(.08f));
  m.puddle=S.mat("z1_puddle",Mat(oklch(.34f,.030f,250),.05f).sp(.09f).we(0)); m.wet=S.mat("z1_wet_stone",Mat(oklch(.40f,.030f,262),.16f).sp(.08f).we(.25f));
  m.soot=S.mat("z1_soot",Mat(oklch(.26f,.018f,55),.95f).we(.5f)); m.oil=S.mat("z1_oil",Mat(oklch(.23f,.022f,300),.18f).sp(.08f).we(.2f));
  float hu[4]={18,345,78,295};float cc[4]={.17f,.12f,.15f,.12f};float ll[4]={.62f,.78f,.84f,.66f};for(int i=0;i<4;i++)m.petal[i]=S.mat("z1_petal"+std::to_string(i),Mat(oklch(ll[i],cc[i],hu[i]),.6f).tr(.2f).we(.1f));
  m.stem=S.mat("z1_blade",Mat(oklch(.55f,.105f,125),.65f,Pat::Foliage).b2(oklch(.66f,.105f,105)).tr(.25f));
  m.fur=S.mat("z1_cat_fur",Mat(oklch(.64f,.110f,62),.8f,Pat::Noise,.10f).b2(oklch(.50f,.095f,50)).sh(.4f)); m.furW=S.mat("z1_cat_white",Mat(oklch(.92f,.020f,85),.8f).sh(.4f).we(.1f)); m.eye=S.mat("z1_cat_eye",Mat(oklch(.30f,.05f,130),.1f).sp(.08f).we(0));
  m.rice=S.mat("z1_rice",Mat(oklch(.94f,.014f,95),.6f).we(.05f)); m.nori=S.mat("z1_nori",Mat(oklch(.28f,.035f,150),.6f)); m.egg=S.mat("z1_egg",Mat(oklch(.86f,.140f,92),.5f).we(.05f));
  m.moss=S.mat("z1_moss",Mat(oklch(.49f,.085f,130),.95f,Pat::Noise,.10f).b2(oklch(.40f,.070f,140)));
  m.ballast=S.mat("z1_flag",Mat(oklch(.58f,.030f,68),.9f,Pat::Cobble,2.4f).b2(oklch(.46f,.030f,290)).we(.5f)); m.book=S.mat("z1_board",Mat(oklch(.32f,.060f,250),.5f).we(.3f));
  return m;}
// ---- 部材 ----
inline M34 alongZ(V3 p,V3 q,V3 up=V3(0,1,0)){V3 d=norm(q-p);if(std::fabs(dot(d,up))>.98f)up=std::fabs(d.x)<.9f?V3(1,0,0):V3(0,0,1);M34 m;m.c=d;m.a=norm(cross(up,d));m.b=cross(d,m.a);m.t=p;return m;}
inline void beam(MB&b,V3 p,V3 q,float w,float h,float bev=0,V3 up=V3(0,1,0)){M34 o=b.X;b.xf(o*alongZ(p,q,up));float L=len(q-p);b.box({0,0,L/2},{w,h,L},bev);b.xf(o);}
// 組立材: 山形鋼4本＋綾材
inline void laced(MB&b,V3 p,V3 q,float w,float h,float leg,float pitch,V3 up=V3(0,1,0)){M34 o=b.X;b.xf(o*alongZ(p,q,up));float L=len(q-p),t=leg*.16f;for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){float x=i*w/2,y=j*h/2;b.box({x-i*t/2,y-j*leg/2,L/2},{t,leg,L});b.box({x-i*leg/2,y-j*t/2,L/2},{leg,t,L});}int n=std::max(1,(int)lrintf(L/pitch));float s=L/n,bw=leg*.42f;for(int k=0;k<n;k++){float z0=k*s,z1=(k+1)*s;int g=k&1?1:-1;for(int i=-1;i<=1;i+=2){V3 a(i*w/2,-g*h/2*.9f,z0),c(i*w/2,g*h/2*.9f,z1);M34 k0=b.X;b.xf(k0*alongZ(a,c,V3(1,0,0)));b.box({0,0,len(c-a)/2},{bw,t,len(c-a)});b.xf(k0);V3 a2(-g*w/2*.9f,i*h/2,z0),c2(g*w/2*.9f,i*h/2,z1);b.xf(k0*alongZ(a2,c2,V3(0,1,0)));b.box({0,0,len(c2-a2)/2},{bw,t,len(c2-a2)});b.xf(k0);}}b.xf(o);}
// 断面リングの積層（各輪は同じ点数）
inline void loft(MB&b,const std::vector<std::vector<V3>>&r,bool capTop=true,bool capBot=true,float uvs=1){int k=(int)r[0].size();std::vector<float> cu(k+1,0);for(int i=0;i<k;i++)cu[i+1]=cu[i]+len(r[0][(i+1)%k]-r[0][i]);float v=0;for(size_t j=0;j+1<r.size();j++){float dv=len(r[j+1][0]-r[j][0]);for(int i=0;i<k;i++){int n=(i+1)%k;V3 A=r[j][i],B=r[j][n],C=r[j+1][n],D=r[j+1][i];V3 nn=norm(cross(B-A+(C-D),D-A+(C-B)));uint32_t a=b.v(A,nn,{cu[i]*uvs,v*uvs}),c=b.v(B,nn,{cu[i+1]*uvs,v*uvs}),d=b.v(C,nn,{cu[i+1]*uvs,(v+dv)*uvs}),e=b.v(D,nn,{cu[i]*uvs,(v+dv)*uvs});b.quadI(a,c,d,e);}v+=dv;}if(capTop)b.poly(r.back());if(capBot){auto q=r[0];std::reverse(q.begin(),q.end());b.poly(q);}}
// 平面形(x,z; 上から見て反時計=+Y法線の向き)を高さ列で積む。scale(y)->(sx,sz)
inline std::vector<V3> ring(const std::vector<V2>&pl,float y,float sx,float sz){std::vector<V3> o;for(auto&p:pl)o.push_back({p.x*sx,y,p.y*sz});return o;}
inline std::vector<V2> rectPlan(float w,float d){return{{-w/2,d/2},{w/2,d/2},{w/2,-d/2},{-w/2,-d/2}};}
inline std::vector<V2> ngon(int n,float r,float ph=0){std::vector<V2> o;for(int i=0;i<n;i++){float a=-TAU*i/n+ph;o.push_back({r*cosf(a),r*sinf(a)});}return o;}
// 帯飾り: 平面形をプロファイル(張り出し,高さ)で回す
inline void band(MB&b,const std::vector<V2>&pl,const std::vector<V2>&prof,bool cap=true){std::vector<std::vector<V3>> r;for(auto&q:prof){std::vector<V3> o;for(auto&p:pl){V2 d=p;float l=std::max(len(d),1e-5f);(void)l;o.push_back({p.x+(p.x>0?1:-1)*q.x*(std::fabs(p.x)>1e-4f),q.y,p.y+(p.y>0?1:-1)*q.x*(std::fabs(p.y)>1e-4f)});}r.push_back(o);}loft(b,r,cap,cap);}
// 立面(z,y)の多角形を x方向に押し出す
inline M34 elev(float x0){M34 m;m.a=V3(0,0,-1);m.b=V3(0,1,0);m.c=V3(1,0,0);m.t=V3(x0,0,0);return m;}
// 頂点色: 位置から決める
inline void paint(Mesh&M,size_t i0,const std::function<V3(V3,V3)>&f){if(M.C.size()<M.P.size())M.C.resize(M.P.size(),V3(1));for(size_t i=i0;i<M.P.size();i++)M.C[i]=M.C[i]*f(M.P[i],M.N[i]);}
// 楔石: 前面(法線dir)を少し絞った六面体
inline void wedge(MB&b,V3 a,V3 c,V3 d,V3 e,V3 dir,float inset){V3 m=(a+c+d+e)*.25f;V3 P[4]={a,c,d,e},Q[4];for(int i=0;i<4;i++)Q[i]=lerp(P[i],m,inset)+dir;b.poly({Q[0],Q[1],Q[2],Q[3]});for(int i=0;i<4;i++){int n=(i+1)%4;b.poly({P[i],P[n],Q[n],Q[i]});}}
// ---- 滑らかな等値面（素朴なサーフェスネット）: 猫・鳥など有機形 ----
inline Mesh nets(const std::function<float(V3)>&f,V3 lo,V3 hi,float h,const std::function<int(V3)>&mat){int nx=(int)((hi.x-lo.x)/h)+2,ny=(int)((hi.y-lo.y)/h)+2,nz=(int)((hi.z-lo.z)/h)+2;std::vector<float> g((size_t)nx*ny*nz);auto id=[&](int x,int y,int z){return((size_t)z*ny+y)*nx+x;};parFor(nz,[&](int z){for(int y=0;y<ny;y++)for(int x=0;x<nx;x++)g[id(x,y,z)]=f(lo+V3(x,y,z)*h);});std::vector<int> vi(g.size(),-1);Mesh M;for(int z=0;z+1<nz;z++)for(int y=0;y+1<ny;y++)for(int x=0;x+1<nx;x++){V3 s(0,0,0);int n=0;for(int a=0;a<8;a++)for(int k=0;k<3;k++){if(a>>k&1)continue;int c=a|1<<k;auto G=[&](int q){return g[id(x+(q&1),y+(q>>1&1),z+(q>>2&1))];};float u=G(a),v=G(c);if((u<0)==(v<0))continue;float t=u/(u-v);V3 pa(a&1,a>>1&1,a>>2&1),pc(c&1,c>>1&1,c>>2&1);s+=lerp(pa,pc,t);n++;}if(!n)continue;V3 p=lo+(V3(x,y,z)+s/(float)n)*h;float e=h*.5f;V3 N=norm(V3(f(p+V3(e,0,0))-f(p-V3(e,0,0)),f(p+V3(0,e,0))-f(p-V3(0,e,0)),f(p+V3(0,0,e))-f(p-V3(0,0,e))));vi[id(x,y,z)]=(int)M.P.size();M.P.push_back(p);M.N.push_back(N);M.UV.push_back({p.x+p.z,p.y});}
  for(int z=1;z+1<nz;z++)for(int y=1;y+1<ny;y++)for(int x=1;x+1<nx;x++)for(int k=0;k<3;k++){int d[3]={0,0,0};d[k]=1;float u=g[id(x,y,z)],v=g[id(x+d[0],y+d[1],z+d[2])];if((u<0)==(v<0))continue;int a=(k+1)%3,b=(k+2)%3;int A[3]={0,0,0},B[3]={0,0,0};A[a]=1;B[b]=1;int q0=vi[id(x,y,z)],q1=vi[id(x-A[0],y-A[1],z-A[2])],q2=vi[id(x-A[0]-B[0],y-A[1]-B[1],z-A[2]-B[2])],q3=vi[id(x-B[0],y-B[1],z-B[2])];if(q0<0||q1<0||q2<0||q3<0)continue;if(u>=0)std::swap(q1,q3);uint16_t mm=(uint16_t)mat((M.P[q0]+M.P[q2])*.5f);M.T.push_back({(uint32_t)q0,(uint32_t)q1,(uint32_t)q2,mm,0});M.T.push_back({(uint32_t)q0,(uint32_t)q2,(uint32_t)q3,mm,0});}
  return M;}
inline float sdCap(V3 p,V3 a,V3 b,float r0,float r1){V3 d=b-a;float t=sat(dot(p-a,d)/std::max(len2(d),1e-9f));return len(p-a-d*t)-lerp(r0,r1,t);}
inline float sdEll(V3 p,V3 c,V3 r){V3 q=(p-c)/r;float k=len(q);return(k-1)*std::min(r.x,std::min(r.y,r.z));}
}
