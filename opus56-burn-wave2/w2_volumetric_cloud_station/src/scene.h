#pragma once
// 場面構造: 材質・メッシュ・インスタンス・灯・構造物(意味)の登録簿。
#include "core/vmath.h"
#include "core/color.h"
#include "core/noise.h"
#include <map>
#include <memory>
// 模様は「実寸メートルの UV」または局所座標で評価される手続き材質（テクスチャ画像は使わない）
enum class Pat:uint8_t{Plain,Brick,Block,Plank,RoofTile,Terrain,Rock,Noise,Fabric,Panel,Window,Grass,Foliage,Marble,Skin,Hair,Eye,Metal,Cobble,Stripe,Field,Silk,Lace,Clock};
struct Mat{ std::string name; V3 base{.5f,.5f,.5f}; V3 base2{.3f,.3f,.3f}; float rough=.6f,metal=0,spec=.04f,trans=0,sheen=0,sss=0; V3 emit{0,0,0}; Pat pat=Pat::Plain; float scale=1; float bump=.5f; float wear=.35f; bool twoSided=true;
  Mat()=default; Mat(V3 b,float r=.6f,Pat p=Pat::Plain,float sc=1):base(b),base2(b*.55f),rough(r),pat(p),scale(sc){}
  Mat& b2(V3 c){base2=c;return*this;} Mat& me(float m){metal=m;return*this;} Mat& em(V3 e){emit=e;return*this;} Mat& sh(float s){sheen=s;return*this;} Mat& tr(float t){trans=t;return*this;} Mat& bp(float b){bump=b;return*this;} Mat& we(float w){wear=w;return*this;} Mat& sp(float s){spec=s;return*this;}};
struct Tri{uint32_t a,b,c;uint16_t mat;uint16_t flags;};
struct Curves{std::vector<V3> p;std::vector<float> r;std::vector<uint32_t> idx;std::vector<uint16_t> mat;std::vector<float> rnd;}; // 3次Bスプライン
struct Mesh{ std::vector<V3> P,N; std::vector<V2> UV; std::vector<V3> C; /*頂点色(乗算, 空なら1)*/ std::vector<Tri> T; Curves cv; std::vector<V3> sc; std::vector<float> sr; std::vector<uint16_t> sm; Box3 bb;
  bool empty()const{return T.empty()&&cv.idx.empty()&&sc.empty();} void bounds(){bb=Box3();for(auto&p:P)bb.add(p);for(auto&p:cv.p)bb.add(p);for(size_t i=0;i<sc.size();i++){bb.add(sc[i]-V3(sr[i]));bb.add(sc[i]+V3(sr[i]));}}
};
struct Inst{int mesh;M34 m;int sid;uint32_t seed;bool noShadow=false;};
struct Light{V3 p,col; /*col=放射強度 W/sr 相当(線形)*/ V3 dir{0,-1,0}; float cosO=-1,cosI=-1; /*円錐*/ float rad=.05f; float range=0; int sid=-1; bool volumetric=false; float volK=1; /*霧の中の光の柱だけの誇張係数*/ };
struct Structure{ std::string id,type,role; /*role: main/mid/small/trace/story/core*/ int zone=0; Box3 bb; std::string movable; /*JSON断片*/ std::string interact; std::string note; bool cyl=false; };
struct Spray{V3 a,b;float r0,r1,k;}; // 滝の水煙: 軸 a→b、半径 r0→r1、消散係数 k（体積として描く）
struct Scene{ std::vector<Spray> sprays; void spray(V3 a,V3 b,float r0,float r1,float k){sprays.push_back({a,b,r0,r1,k});}
  std::vector<Mat> mats; std::map<std::string,int> matByName; std::vector<std::unique_ptr<Mesh>> meshes; std::vector<Inst> insts; std::vector<Light> lights; std::vector<Structure> st; std::map<std::string,int> stByName; int cur=-1,curZone=0;
  int mat(const std::string&n,Mat m){auto it=matByName.find(n);if(it!=matByName.end())return it->second;m.name=n;mats.push_back(m);return matByName[n]=(int)mats.size()-1;}
  int mat(const std::string&n)const{auto it=matByName.find(n);if(it==matByName.end()){fprintf(stderr,"no mat %s\n",n.c_str());abort();}return it->second;}
  // 構造物の開始: 以後 put/light したものはこの構造物に属する。idは一意（重複時は _2.. を付ける）
  int begin(std::string id,const std::string&type,const std::string&role="mid"){std::string b=id;int k=2;while(stByName.count(id))id=b+"_"+std::to_string(k++);Structure s;s.id=id;s.type=type;s.role=role;s.zone=curZone;st.push_back(s);cur=(int)st.size()-1;stByName[id]=cur;return cur;}
  Structure& S(){return st[cur];}
  // 可動部: kind="hinge"/"slide"/"spin"、軸(または移動方向)、量(度 または m)
  void movable(const std::string&kind,V3 axis,V3 pivot,float amount);
  // 触れる点と反応名 open/light/ring/splash 等
  void interact(V3 p,const std::string&reaction);
  int add(Mesh&&m){m.bounds();meshes.push_back(std::make_unique<Mesh>(std::move(m)));return(int)meshes.size()-1;}
  void put(int mesh,const M34&m=M34(),uint32_t seed=0){if(meshes[mesh]->bb.lo.x>meshes[mesh]->bb.hi.x)return;if(cur<0){fprintf(stderr,"put before begin\n");abort();}Inst i{mesh,m,cur,seed?seed:hash2(mesh,(uint32_t)insts.size())};insts.push_back(i);st[cur].bb.add(meshes[mesh]->bb.xf(m));}
  int addput(Mesh&&m,const M34&x=M34()){int k=add(std::move(m));put(k,x);return k;}
  // 灯: 強度 I(カンデラ相当の相対値), 円錐は度で指定(0なら全方向)
  void light(V3 p,V3 col,float I,float rad=.05f,V3 dir=V3(0,-1,0),float outerDeg=0,float innerDeg=0,bool vol=false){Light l;l.p=p;l.col=col*(I/std::max(lum(col),1e-4f));l.rad=rad;l.dir=norm(dir);if(outerDeg>0){l.cosO=cosf(radians(outerDeg));l.cosI=cosf(radians(innerDeg));}l.sid=cur;l.volumetric=vol;l.range=sqrtf(I/0.0025f);lights.push_back(l);if(cur>=0)st[cur].bb.add(p);}
  size_t triCount(bool inst)const{size_t n=0;if(inst){for(auto&i:insts)n+=meshes[i.mesh]->T.size();}else for(auto&m:meshes)n+=m->T.size();return n;}
  void writeSemantics(const std::string&path)const;
};
