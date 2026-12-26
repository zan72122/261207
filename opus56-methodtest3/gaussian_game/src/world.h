// ゲームの場面の約束ごと：花壇の区画、雫の落ちる所、物の台帳（semantics.json の元）
#pragma once
#include "gs.h"
// ---- 動く単位（オブジェクト番号）。0 は動かない物 ----
enum OType{O_STATIC=0,O_BED=1,O_SOIL=2,O_HEAD=3,O_SPIRE=4,O_LILY=5,O_ROSE=6,O_WIST=7,O_SMALL=8,O_VINE=9,O_FLY=10,O_PETAL=11,O_LEAFTIP=12};
const int NBED=10; // 0..4 = 左(-x) 手前→奥、5..9 = 右(+x) 手前→奥
const float BEDZ[2][6]={{6.2f,3.10f,1.35f,-.25f,-2.0f,-8.8f},{6.2f,2.10f,.50f,-1.30f,-3.3f,-8.8f}};
inline int bedOf(float x,float z){int s=x>0;for(int i=0;i<5;i++)if(z>BEDZ[s][i+1]||i==4)return s*5+i;return s*5+4;}
// 雫の落ちる所：つるの先（x, 高さ, z）と、つるを吊る骨組みの位置
struct Drip{V3 tip,top;int kind;}; // kind 0=屋根のリブから下がるつる 1=アーチの藤の先
const Drip DRIPS[]={ {{-.46f,2.10f,.62f},{-.60f,4.70f,.36f},0}, {{.62f,2.16f,1.78f},{.55f,4.71f,1.92f},0}, {{-.60f,2.08f,3.22f},{-.62f,4.70f,3.48f},0},
 {{.52f,2.12f,-1.42f},{.62f,4.70f,-1.20f},0}, {{-.56f,2.18f,-2.62f},{-.50f,4.72f,-2.76f},0}, {{.46f,2.10f,-4.12f},{.55f,4.71f,-4.32f},0}, {{-.42f,2.16f,-5.62f},{-.45f,4.72f,-5.88f},0},
 {{-.74f,2.14f,-.34f},{-.74f,2.62f,-.36f},1}, {{.76f,2.18f,-.44f},{.76f,2.62f,-.42f},1} };
const int NDRIP=sizeof(DRIPS)/sizeof(Drip);
// ---- 物の台帳 ----
struct Item{string id,type;V3 pos,lo,hi;bool movable;string interact,collision;};
struct Items{vector<Item> v;std::unordered_map<string,int> cnt;
 int next(const string&t){return cnt[t]++;}
 Item&add(const string&type,V3 pos,V3 lo,V3 hi,bool mov=false,const string&in="none",const string&col="none"){char b[80];snprintf(b,80,"%s_%03d",type.c_str(),next(type));v.push_back({b,type,pos,lo,hi,mov,in,col});return v.back();}
 // o の [a,末尾) を一つの物として登録（外形はガウスの 2σ から測る）
 Item&of(const string&type,const Set&o,size_t a,bool mov=false,const string&in="none",const string&col="none"){V3 lo(1e9f),hi(-1e9f);for(size_t i=a;i<o.g.size();i++){auto&g=o.g[i];M3 R=getR(g);for(int k=0;k<3;k++){float e=2*std::sqrt(sq(R.x[k]*g.s.x)+sq(R.y[k]*g.s.y)+sq(R.z[k]*g.s.z));lo[k]=min(lo[k],g.p[k]-e);hi[k]=max(hi[k],g.p[k]+e);}}if(a>=o.g.size())lo=hi=V3(0);return add(type,(lo+hi)*.5f,lo,hi,mov,in,col);}
 void save(const string&fn){FILE*f=fopen(fn.c_str(),"wb");for(auto&i:v)fprintf(f,"{\"id\":\"%s\",\"type\":\"%s\",\"position\":[%.3f,%.3f,%.3f],\"bounds\":[[%.3f,%.3f,%.3f],[%.3f,%.3f,%.3f]],\"movable\":%s,\"interact\":\"%s\",\"collision\":\"%s\"}\n",i.id.c_str(),i.type.c_str(),i.pos.x,i.pos.y,i.pos.z,i.lo.x,i.lo.y,i.lo.z,i.hi.x,i.hi.y,i.hi.z,i.movable?"true":"false",i.interact.c_str(),i.collision.c_str());fclose(f);printf("%-26s %9zu 件\n",fn.c_str(),v.size());}};
// ---- 動く単位の表 ----
struct Obj{int type,bed;V3 piv,ax;float r;float a=0,b=0,c=0;int item=-1;};
