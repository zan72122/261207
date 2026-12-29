// pcommon.h — 姫の書き出しに共通の道具：骨のまとめ、重み、基準姿勢の行き来、遮蔽、単純化、書き出し
#pragma once
#include "world.h"
#include "bsdf.h"
#include "hero/hworld.h"
#include "hero/human.h"
#include "hero/crown.h"
#include "hero/dressdata.h"
#include "hero/bodysdf.h"
#include "meshoptimizer.h"
#include <embree4/rtcore.h>
#include <set>
#include <fstream>
using std::string; using std::vector;
constexpr int NINF=4;
struct Infl{ int j[NINF]={0,0,0,0}; float w[NINF]={1,0,0,0}; };
// 出力の網。P,N,T は休止姿勢（m）。dP/dN は表情の差分
struct OM{ string name; vector<vec3> P,N,T; vector<vec2> UV,PR; vector<vec4> C; vector<Infl> B; vector<uint32_t> I; vector<vector<vec3>> dP,dN; int mat=0;
  size_t nv()const{return P.size();} };
extern vector<string> kB; extern vector<int> kPar; extern vector<vec3> kH,kT; extern vector<int> kOf; // まとめた骨：名前, 親, 頭と尾（休止, m）, 元の骨→まとめた骨
extern vector<Xf> kM,kMi; // 基準姿勢の行列（休止 → 基準, m）
int kb(const string&n);
void setupBones();
Infl top4(const vector<float>&w); // 密な重み → 4 本
inline Xf blendM(const Infl&b){Xf r;r.c0=r.c1=r.c2=r.t=vec3(0);for(int k=0;k<NINF;k++){if(b.w[k]<=0)continue;const Xf&m=kM[b.j[k]];r.c0+=m.c0*b.w[k];r.c1+=m.c1*b.w[k];r.c2+=m.c2*b.w[k];r.t+=m.t*b.w[k];}return r;}
inline void unpose(OM&m){for(size_t i=0;i<m.P.size();i++){Xf q=xfInv(blendM(m.B[i]));m.P[i]=q.pt(m.P[i]);if(m.N.size())m.N[i]=normalize(q.vec(m.N[i]));if(m.T.size())m.T[i]=normalize(q.vec(m.T[i]));}}
struct Occ{ RTCDevice dv;RTCScene sc; Occ(); void add(const Mesh&m); void add(const vector<vec3>&P,const vector<uint32_t>&I); void done(); float ao(vec3 p,vec3 n,int rays,float dist,uint32_t seed)const; bool hit(vec3 o,vec3 d,float tmax)const; float tnear(vec3 o,vec3 d,float tmax,int*prim=nullptr,float*u=nullptr,float*v=nullptr)const; };
void flipCaps(OM&m,float lim);
void simplify(OM&m,size_t targetTris,float err,float wN,float wUV,float wC,const vector<unsigned char>*lock=nullptr);
void compact(OM&m); void normalsOf(const vector<vec3>&P,const vector<uint32_t>&I,vector<vec3>&N,bool weld=true);
struct Writer{ FILE*f; string js; size_t off=0; bool first=true; Writer(const string&base); string base; void mesh(const OM&m); void raw(const string&name,const float*d,size_t n,int comp); void meta(const string&k,const string&v); void close(); };
extern Writer*gW;
string jv(vec3 v); string jf(float f);
