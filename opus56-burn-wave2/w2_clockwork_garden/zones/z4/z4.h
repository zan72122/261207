// z4.h — 区画 Z4（歯車の橋・運河・上流の村・橋の前後）の共通部品
#pragma once
#include "garden.h"
namespace z4 {
// 配色（OKLCH）：象牙の石・桃/ミント/藤/空の屋根
constexpr Lch IV{.88f,.026f,82},IV2{.83f,.030f,78},PL{.77f,.032f,74},TR{.91f,.022f,86},WARM{.86f,.034f,66};
constexpr Lch MINT{.74f,.068f,168},PEACH{.76f,.080f,42},LAV{.70f,.070f,302},SKY{.74f,.062f,232},ROSE_{.74f,.080f,12},STRAW{.80f,.085f,86};
constexpr float ROAD_Y=20.f,RI=7.95f,RO=8.75f,WN0=.82f,WN1=1.52f,DECKN=2.95f; // 橋：路面高、アーチ環の内外半径、前後の壁の位置（法線方向）、床版の半幅
struct Frame3{vec3 A,D,N;float L;Xf X;vec3 w(float s,float y,float n)const{return X.pt({s,y,n});}float sOf(vec3 p)const{return dot(vec3(p.x,0,p.z)-A,D);}float nOf(vec3 p)const{return dot(vec3(p.x,0,p.z)-A,N);}};
const Frame3&bf();                                  // 橋の局所座標：x=s（西→東）, y=上, z=n（カメラ側）
std::vector<LRow>&lay(); int seedOf(int k);         // layout.txt と固定種
// ---- 面の道具
void Q4(Mesh&m,vec3 a,vec3 b,vec3 c,vec3 d,vec3 hint); // 平らな四角。hint の向きを表にする
Mesh wall2(const std::vector<vec2>&lo,const std::vector<vec2>&hi,float z0,float z1);  // 下端・上端の折れ線（同じ x 列）に挟まれた壁
Mesh ringBlocks(float ri,float ro,float a0,float a1,int n,float z0,float z1,float gap,float relief,float key); // 迫石の環
Mesh helix(const std::vector<vec2>&prof,float ph0,float ph1,float y0,float y1,int n,bool closed=true); // (r,y) 断面を回しながら上げる
Mesh bar(vec3 a,vec3 b,float w,float t,vec3 up,float bev=.0f);  // 角棒
void seep(Bin&b,int dk,int lt,const std::vector<vec4>&face,float x,float w,float L,int seed); // 段をまたいで伝う染み
Mesh drip(vec3 top,vec3 n,float len,float w,int seed);           // 壁を垂れる薄い膜（油・緑青・水垢）
Mesh ribbon(const std::vector<vec3>&p,const std::vector<vec3>&n,float w,int seed);  // 面に沿う細い筋（先細り）
void weep(Bin&b,int dark,int light,vec3 top,vec3 n,float len,float w,int seed);     // 平らな壁の水垢：長さの違う細い筋の束。縁がぼけて見える
Mesh scallop(float R,float depth,int ribs,int nu=0); // 縁が波打つ貝形の受け皿。原点=縁の高さの中心
Mesh tagA(Mesh m,vec4 a);                                        // 頂点属性を一様に（gear 材質用）
inline Mesh gm(Mesh m,float reg=2){return tagA(std::move(m),vec4(0,1,reg,.5f));}
// ---- 小物の試作品（props.cpp）
int horse(World&W,int v); int sheep(World&W,int v); int duck(World&W,int v); int coach(World&W,int v); int cart(World&W,int v);
int punt(World&W,int v); int rowboat(World&W,int v); int person(World&W,int v); int key(World&W); int flag(World&W,Lch c,Lch c2,float len,int v); int barrelTub(World&W,int v); int crate(World&W,int v);
int bollard(World&W); int reeds(World&W,int v); int lily(World&W,int v); int laundry(World&W,int v); int fishrod(World&W); int hay(World&W,int v); int stile(World&W); int cabbage(World&W,int v); int beanpole(World&W); int bell(World&W); int milestone(World&W); int basket(World&W,int v); int beehive(World&W,int v); int swan(World&W);
constexpr int ANY=100,SEAT=200;void folk(World&W,int v,const Xf&X,vec4 ia=vec4()); void checkFolk(); // 人を置く：v=型の番号, ANY+番号=立ち姿のどれか, SEAT=座る姿。隣どうしで似た上着が並ばないように型を選ぶ
void steamer(World&W,const std::string&id,vec3 p,float yaw,int axle);
Bin houseBin(World&W,int seed,int lod);  // この区画の家（色と形を散らす）
int houseObj(World&W,int k,int lod); vec2 houseSize(int k); float doorX(int k); /* 正面での玄関の x */ constexpr int NHOUSE=16;
int tree(World&W,int k,int lod);         // 木の試作品 0..15
void treeAt(World&W,int k,float x,float z,float sc,Rng&r); // 主カメラからの距離で lod を選ぶ
int lodAt(vec3 p); // 0..3
struct CF{vec3 p,t,r;float lv;}; CF cf(float along); // 運河の座標：p=水面の中心, t=下流, r=右岸（南へ流れる所では西）
vec3 bankP(World&W,float along,float d,float up=0); float yawOf(vec3 f); // 岸の地面の点（d>0=右岸）、前方 f の向き
constexpr float LDX=-7.8f; // 運河沿いの伝動軸の位置
inline int fp(World&W,FlowerKind k,Lch c,int seed,vec3 p){float d=length(p-W.eye);int l=d<60?1:d<135?2:3;return flowerPatch(W,k,c,.55f,1,d<60?seed%2:0,l);} // 花の群れ：遠い物は種を1つに絞って共有
// ---- 区画
void prepCanal(World&W);
void prepTerrain(World&W); void buildBridge(World&W); void buildCanalZone(World&W); void buildUpstream(World&W); void buildFields(World&W);
extern int gCanalLine; // 運河沿いの伝動軸の最初の番号
extern std::vector<int> gCanalShafts;
struct Box2{vec2 c;float yaw,a,b;};                 // 向き付きの箱（a=局所x の半幅, b=局所z の半幅）
bool boxHit(const Box2&p,const Box2&q,float gap); Box2 protoBox(World&W,int obj,const Xf&X);   // 分離軸で調べる重なり
Xf ride(World&W,float x,float z,vec3 dir,float*res=nullptr); // 荷車と馬を坂に乗せる：車輪2点と蹄4点の地面に平面を合わせる。res=残る隙間の最大
bool onLane(float x,float z,float d); void clump(World&W,float x,float z,int n,float sc,Rng&r,const std::function<bool(float,float)>&ok); // 道の上か／低木の群れ
int shrub(World&W,int k); int tuft(World&W,int k);
void dumpMap(World&W);
void prepPasture(World&W); void buildPasture(World&W); int fieldAt(float x,float z); // 牧草地の囲い（0=外）
bool blocked(float x,float z,float r); void block(float x,float z,float r); // 物の占有円
}
