#pragma once
#include "../src/render/render.h"
#include "game_path.h"
#include "simp.h"
#include <sys/stat.h>
#include <chrono>
#include <cstring>
#include "scache.h"
struct Game;void addGameThings(Game&G);
void buildCore(Scene&S,World&W,CloudField&C,bool noPrincess);
static std::chrono::steady_clock::time_point g_T0=std::chrono::steady_clock::now();
inline double el(){return std::chrono::duration<double>(std::chrono::steady_clock::now()-g_T0).count();}
struct Game{World W;Sky sky;CloudField C;Scene S;Spline L;std::vector<V3> rp;
  void build(const std::string&cache){build0(cache);thin();piers();addGameThings(*this);}
  void build0(const std::string&cache){g_threads=4;W.build(1,cache);sky.build(W.sunDir,1);C.build(W,sky,cache,true);fprintf(stderr,"[sky/cloud] %.1f\n",el());std::string sc=cache+"/scene.bin";if(loadScene(S,sc.c_str())){L=gameLoop(W);for(float s=0;s<L.length();s+=8)rp.push_back(L.at(s)+V3(0,3,0));fprintf(stderr,"[scene cache] %.1f loop %.0fm\n",el(),L.length());return;}S.mat("terrain",Mat(V3(.5f),.9f,Pat::Terrain));buildCore(S,W,C,false);
    for(int n=1;n<=9;n++)for(ZoneReg*z=ZoneReg::head;z;z=z->next)if(z->n==n){Rng R(1*1000003ull+n*7717);S.curZone=n;z->fn(S,W,R);}saveScene(S,sc.c_str());
    L=gameLoop(W);for(float s=0;s<L.length();s+=8)rp.push_back(L.at(s)+V3(0,3,0));fprintf(stderr,"[world] %.1f loop %.0fm\n",el(),L.length());}
  // 草の群れは株を減らして残りを少し大きく（見た目の密度は同じ）
  void thin(){std::vector<Inst> o;o.reserve(S.insts.size());for(size_t i=0;i<S.insts.size();i++){Inst in=S.insts[i];const std::string&n=S.st[in.sid].id;float k=1;if(n=="island_grass_fringe")k=.36f;else if(n.find("_rim_turf")!=std::string::npos)k=.5f;else if(n=="forest_slopes")k=.6f;if(k<1){if(h2f(hash2((uint32_t)i,4242))>k)continue;in.m=in.m*Sc(powf(1/k,.36f));}o.push_back(in);}S.insts.swap(o);}
  // 高架の橋脚は3種類あり、1つは16 m 短い（厚い雲に隠れる前提）。雲の切れ間の縁から下が見えるので、同じ形の長い柱に替える
  void piers(){int full=-1,cut=-1;for(size_t i=0;i<S.meshes.size();i++){const Box3&b=S.meshes[i]->bb;if(b.lo.y>-61||b.lo.y<-79||b.hi.y>0||b.size().x<10||b.size().x>11.5f||b.size().z>7.5f)continue;bool used=false;for(auto&in:S.insts)if(in.mesh==(int)i&&S.st[in.sid].id.rfind("viaduct_",0)==0){used=true;break;}if(!used)continue;fprintf(stderr,"[pier] mesh %zu y %.1f..%.1f x %.2f z %.2f tris %zu\n",i,b.lo.y,b.hi.y,b.size().x,b.size().z,S.meshes[i]->T.size());if(b.lo.y>-66)cut=(int)i;else if(full<0&&b.hi.y>-1)full=(int)i;}
    int n=0;if(full>=0&&cut>=0)for(auto&in:S.insts)if(in.mesh==cut){in.mesh=full;n++;}fprintf(stderr,"[pier] %d -> %d: %d\n",cut,full,n);}
  bool isTrain(int sid)const{const std::string&n=S.st[sid].id;return n.rfind("observation_",0)==0||n=="star_globe"||n=="locomotive"||n=="tender"||n=="headlight"||n=="cab_glow"||n=="tail_lamp"||n.rfind("coach_",0)==0;}
  bool dropped(int sid)const{const std::string&n=S.st[sid].id;return n.rfind("princess_",0)==0&&n!="princess_suitcase";}
  // 視点の筒から箱までの見込み距離
  float viewDist(const Box3&b)const{auto db=[&](V3 p){V3 q=vmax(vmax(b.lo-p,p-b.hi),V3(0));return len(q);};float d=1e9;for(auto&p:rp)d=std::min(d,db(p));float dr=std::max(9.f,.8f*d-6)*1.3f;float ds=1e9;for(float x=-13;x<=12;x+=2.5f)ds=std::min(ds,db({x,1.2f,-.5f}));return std::min(dr,std::max(3.5f,ds*.85f));}
};
// 区画ごとの許容（画素）と自然物の倍率
static const float ZK[10]={1.25f,2.4f,2.1f,1.6f,2.2f,2.2f,2.9f,2,2,2};static const float ZN[10]={6,3.6f,4.5f,3,3,3,3,4,4,4};
inline float nameK(const std::string&n){static const std::pair<const char*,float> t[]={{"island_grass_fringe",2.6f},{"island_ledge_garden",2.0f},{"trestle_",2.0f},{"viaduct_parapet",1.3f},{"harvest_fields",5.f},{"ledges_",2.0f},{"asagi_",2.0f},{"riverside_",1.3f},{"quarter_",1.3f},{"garden_plots",2.2f},{"forest_slopes",1.5f},{"lamps_",1.6f},{"hill_hamlets",1.0f},{"cloudfall",1.6f},{"skerries_",1.9f},{"sleepers_",1.9f}};if(n.find("_streets")!=std::string::npos)return 3.2f;for(auto&q:t)if(n.rfind(q.first,0)==0)return q.second;return 1;}
constexpr float PXA=.0009f,E0=.0008f;
