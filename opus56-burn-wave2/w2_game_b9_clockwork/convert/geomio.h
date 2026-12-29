// geomio.h — 変換の各段が受け渡す形の一覧（部品 = 構造物×動く軸×材質の組）
#pragma once
#include "world.h"
#include <cstdio>
enum Kind:int32_t{SOLID=0/*光を絵に焼く*/,FOLIAGE=1/*光を頂点に焼く葉*/,MOVER=2/*実時間の陰影で動く*/,FAR_=3/*全周画を貼る遠景*/,WATER_=4,WINDOW=5,MFOL=6/*動く葉・花*/};
enum Cls:int32_t{C_MATTE=0,C_STONE=1,C_METAL=2,C_WOOD=3,C_GROUND=4,C_ROOF=5,C_CLOTH=6,C_LEAF=7,C_PETAL=8,C_HULL=9,C_WATER=10,C_FOAM=11,C_FALL=12,C_WIN=13,C_GLOW=14,C_GEAR=15,C_GLASS=16,C_TREE=17,C_LAWN=18,C_SKIP=19};
struct OV{vec3 p,n,col;float rough=.6f,metal=0;vec2 uv;float sway=0;vec3 rad;float ao=1;vec2 at;/*atlas px*/};
struct Piece{int32_t kind=0,sem=-1,shaft=-1,cls=0,page=0;float d=0,e=0;std::vector<OV> V;std::vector<uint32_t> I;std::vector<std::array<vec3,2>> S;/* 札ごとに 6 点：光を測る葉の位置と向き */};
inline void saveGeom(const std::string&fn,const std::vector<Piece>&P){FILE*f=fopen(fn.c_str(),"wb");int32_t n=P.size();fwrite(&n,4,1,f);for(auto&p:P){int32_t h[8]={p.kind,p.sem,p.shaft,p.cls,p.page,(int32_t)p.V.size(),(int32_t)p.I.size(),(int32_t)p.S.size()};fwrite(h,4,8,f);fwrite(&p.d,4,1,f);fwrite(&p.e,4,1,f);fwrite(p.V.data(),sizeof(OV),p.V.size(),f);fwrite(p.I.data(),4,p.I.size(),f);fwrite(p.S.data(),24,p.S.size(),f);}fclose(f);}
inline bool loadGeom(const std::string&fn,std::vector<Piece>&P){FILE*f=fopen(fn.c_str(),"rb");if(!f)return false;int32_t n=0;if(fread(&n,4,1,f)!=1)return false;P.resize(n);for(auto&p:P){int32_t h[8];if(fread(h,4,8,f)!=8)return false;p.kind=h[0];p.sem=h[1];p.shaft=h[2];p.cls=h[3];p.page=h[4];p.V.resize(h[5]);p.I.resize(h[6]);p.S.resize(h[7]);if(fread(&p.d,4,1,f)!=1||fread(&p.e,4,1,f)!=1)return false;if(p.V.size()&&fread(p.V.data(),sizeof(OV),p.V.size(),f)!=p.V.size())return false;if(p.I.size()&&fread(p.I.data(),4,p.I.size(),f)!=p.I.size())return false;if(p.S.size()&&fread(p.S.data(),24,p.S.size(),f)!=p.S.size())return false;}fclose(f);return true;}
// 地面から立ち上がる植え込みの一株ごとの記録（GPU で並べる）
struct VegInst{int32_t type;/*0..6 花の種類, 7 草むら, 8 牧草*/int32_t shaft,sem;vec3 c0,c1,c2,t;vec4 ia;Lch col;float R;int32_t seed;};
