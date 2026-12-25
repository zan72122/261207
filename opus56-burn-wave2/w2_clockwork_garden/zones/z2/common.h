// common.h — Z2（西区画）で共有する小道具：角の立つ旋盤形状、面取り帯、SDF 板、機構の姿勢、油だまり、機械部品
#pragma once
#include "garden.h"
#include "rills.h"
#include <map>
namespace z2 {
using V2=std::vector<vec2>; using V3=std::vector<vec3>;
constexpr Lch IV{.885f,.026f,84}, IV2{.86f,.032f,78}, IV3{.90f,.022f,88};
extern std::vector<LRow> L;                                   // layout.txt
extern int SEED;
std::vector<LRow> rows(const std::string&k);                  // layout.txt の種類 k の行
inline Mesh tg(Mesh m,float reg,float w=.6f,float pol=0){m.A.assign(m.P.size(),vec4(pol,1,reg,w));return m;} // 歯車材質の部位番号（0歯 1リム 2腕 3板 4ハブ 5軸）
Mesh turn(const V2&p,int n,float crease=.80f);                // 旋盤形状（r,y）。角は立てたまま滑らかな所だけ補間
Mesh bar(const V2&ctrl,const std::function<float(float)>&w,float z0,float z1,float ch,int n=48); // xy 平面の曲線に沿う面取りした板腕
Mesh bar3(vec3 a,vec3 b,float hx,float hy,vec3 up,float bev=.01f); // a->b の角材
Mesh plate2(const std::function<float(vec2)>&f,vec2 lo,vec2 hi,float z0,float z1,float rnd,float vox); // 2D 距離関数を厚み方向に押し出した丸角の板
float sdSeg(vec2 p,vec2 a,vec2 b,float ra,float rb); float sdE2(vec2 p,vec2 c,vec2 r);
void put(World&W,Bin b,const Xf&x,vec4 ia=vec4());            // 1点物を局所座標のまま置く
void putAt(World&W,const Bin&b,vec3 o,vec4 ia=vec4());         // 世界座標で作った物を、原点 o の局所座標に直して置く（石畳の輪が o を中心に回る）
Xf shaftXf(World&W,int s,double off,double phase=0);          // 局所 +Y=軸、軸と一緒に回る姿勢
Xf face(vec3 p,vec3 z,vec3 up=vec3(0,1,0));                   // 局所 +z=z, +y=up
Mesh screw(float r,float h,float slot);                       // すりわりねじ（+Y 向き）
Bin puddle(World&W,vec3 c,float r,int seed,float sx=1,float sz=1); // 油だまり（薄い盛り上がり、実体）
Bin oilCan(World&W,float h,int seed,Lch c);                   // 長い注ぎ口の油差し
Bin oiler(World&W,float h);                                   // 軸受の滴下給油器（ガラスの胴）
Bin crate(World&W,int seed,float s); Bin barrelKeg(World&W,float r,float h); Bin basket(World&W,float r,int seed,int fill); Bin ropeCoil(World&W,float r,int turns); Bin ladder(World&W,float h,float w);
Bin spareGears(World&W,int seed,int n);                       // 積んだ予備歯車（装飾レリーフ）
Bin pulley(World&W,float r);                                  // 滑車（溝車＋枠）
Bin flowerPot(World&W,int seed,float r,int lod=1);
int findShaft(World&W,const std::string&name);
void cyl2(Bin&b,int mat,vec3 a,vec3 e,float r,int n=16,float reg=5);
void flowerBand(World&W,const Path&p,float w,int seed,int pal,int lod,float open=.9f,float dens=1); // 路線に沿う花の帯
void grassBand(World&W,float x0,float z0,float x1,float z1,float gap,int seed,const std::function<float(float,float)>&d,int lod=1);
bool blockedAdd(vec2 c,float r); void block(vec2 c,float r); bool blocked(vec2 c,float r); // 散布どうしの重なり防止
bool nearRoad(vec2 p,float r); void addRoad(const V3&p,float hw);
V3 drape(World&W,const V2&k,float up=0);
Bin safeTree(World&W,int seed,float h,TreeKind k,int lod,Lch leaf={.56f,.115f,130}); // makeTree は COLUMN の一部の種で未定義座標を出すので、検査して種をずらす
int oilFilm(World&W);                                         // 薄い油膜：uv.x=-1..1（幅方向）、A.x=濃さ 0..1。濃さ 0 と縁は透ける
void filmStrip(Mesh&m,const V3&c,const V3&side,const V3&n,const std::vector<float>&w,const std::vector<float>&den); // 中心線・幅方向・法線・半幅・濃さから、面に沿う膜
extern const V2 SOUTH_ROAD,SOUTH_LINK;                       // 迷路の南を通る村への道と、前庭の西の道（区画6）の端へつなぐ枝
struct Windfall{vec2 p;int kind;};                             // 果樹の位置と実の種類（痕跡用）
extern std::vector<Windfall> gFruitTrees;extern V2 gTread;extern vec3 gLift[2];extern int gLiftShaft;extern const Lch FRUIT[7];
void gardenTraces(World&W,int shaft,const std::vector<double>&piers); void slopeTraces(World&W); // traces.cpp
extern int gWestShaft;                                         // 西庭の主軸（果物リフトが西端から動力を取る）
void buildSpring(World&W); void buildNorthLine(World&W); void buildWestGarden(World&W); void buildSlopeGround(World&W); void buildSlope(World&W);
}
