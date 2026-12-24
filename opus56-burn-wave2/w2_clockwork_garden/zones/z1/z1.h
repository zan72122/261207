// z1.h — 区画1（広場と台地）の共通道具：頂点色の石・モザイク材質、面取り敷石、石積み、水路までの距離、布置表
#pragma once
#include "garden.h"
#include "rills.h"
#include <cstdarg>
namespace z1{
constexpr float D2R=PI/180;
constexpr float YG=GARDEN_Y;                    // 庭の高さ
inline vec3 pol(float r,float a,float y=0){return {r*std::cos(a),y,-r*std::sin(a)};}      // a: 東=0 北=90°（歯車と同じ向き）
inline vec3 nor(float r,float ph,float y=0){return pol(r,PI/2-ph,y);}                      // ph: 北=0 東が正
inline float angOf(vec3 p){return std::atan2(-p.z,p.x);}
inline float wrapA(float a){while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;}
struct Ctx{ World&W; std::vector<LRow> lay; int seed=1;
  int stone,tess,grout,pit,gold,soft; // 材質
  const Reach*rl=nullptr; float hw=.2f; vec3 rillEnd; float frontA=0; // 環状水路
  const LRow*row(const char*k,int n=0)const{for(auto&l:lay)if(l.k==k&&n--==0)return &l;return nullptr;}
  std::vector<LRow> rows(const char*k)const{std::vector<LRow> o;for(auto&l:lay)if(l.k==k)o.push_back(l);return o;}
  float val(const char*k,int i,float d)const{auto r=row(k);return r&&(int)r->v.size()>i?r->v[i]:d;}
  float chan(float x,float z)const; // 水路の中心線までの距離
};
void makeMaterials(Ctx&C);
// ---- 頂点色：A=(L,C,H,濡れ) UV=(磨かれ 0..1 / 壁は -1, 個体番号)
inline vec4 tone(Rng&r,Lch c,float j=.035f,float wet=0){return vec4(clampf(c.L+r.f(-j,j),.2f,.945f),std::max(.012f,c.C*r.f(.75f,1.3f)),c.H+r.f(-7,7),wet);}
inline Mesh tint(Mesh m,vec4 A,vec2 uv){m.A.assign(m.P.size(),A);m.UV.assign(m.P.size(),uv);return m;}
const Lch IV{.885f,.026f,84},RO{.795f,.048f,34},BL{.775f,.034f,215},HO{.825f,.052f,76},SA{.80f,.030f,130},MA{.905f,.020f,86},LI{.80f,.035f,300};
void slab(Mesh&m,std::vector<vec2> poly,float y,float depth,float ch,vec4 A,vec2 uv,vec2 tilt=vec2(),const vec2*kern=nullptr); // 平面形(x,z)の面取り敷石
std::vector<vec2> wedge(float r0,float r1,float a0,float a1,float gap);          // 環の一片
void pillow(Mesh&m,const vec2 q[4],float y,float h,float in,vec4 A);             // モザイクの一粒：上面と斜めの縁
void ashlar(Mesh&st,Mesh&mortar,const Path&p,float side,float y0,const std::function<float(float)>&y1,float course,float len,Lch c,Rng&r,float mossy=0,const std::function<bool(float,float)>&skip=nullptr); // 実形状の石積み（side=+1 進行方向の右が表）
Mesh relief(int z,double m,double b,int body,int lod,int arms=0); // 飾り用の歯車（動かない）
Bin flowerUrn(Ctx&C,int seed,float r,float h,int lod);
void pier(Ctx&C,Bin&b,vec3 p,float yaw,float h,float w,bool gear);
int petalObj(Ctx&C,Lch c,int k);
// ---- 区画
void floorA1(Ctx&C); void celestial(Ctx&C); void terraceA2(Ctx&C); void sleevesA3(Ctx&C); void forecourtA4(Ctx&C); void ground(Ctx&C); void teaSet(Ctx&C,vec3 o,float yaw); void carriage(Ctx&C,vec3 o,float yaw); void traces(Ctx&C);
}
