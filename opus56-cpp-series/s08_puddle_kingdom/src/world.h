// world.h — shared build context: stage layout, material ids, builders.   metres; +x right, +y up, +z to the full-shot camera; water surface y=0
#pragma once
#include "geom.h"
struct World { Scene s;
  int mWater=-1,mStone=-1,mPaint=-1,mGlass=-1,mPane=-1,mGlow=-1,mGold=-1,mSilver=-1,mPearl=-1,mCrystal=-1,mGem=-1,mLeaf=-1,mPetal=-1,mStamen=-1,mGrass=-1,mGround=-1,mKStone=-1,mKRoof=-1,mRock=-1,mKPaint=-1,mBead=-1;
  int dWater=-1,dCrystal=-1,dGem=-1,dGlass=-1,dDrop=-1; };
const vec3 STEP(.455f,0,.425f);     // where the princess' toes enter the puddle
const vec3 KING(-.98f,0,2.02f);     // centre of the little kingdom
const vec3 SUNDIR=normalize(vec3(-.47f,.385f,-.80f)); // low sun after the shower, behind the scene on the left
constexpr float CURB_Y=.105f;
float puddleField(float x,float z);  // >0 inside the puddle (approx. metres from the shore)
float curbSD(float x,float z);       // <0 on the pavement
float terrain(float x,float z);      // cobble tops / pavement top
float bedHeight(float x,float z);    // street bed under the setts, continued beneath the kerb
float floorHeight(float x,float z);  // what cloth rests on
struct Wave{float h;float ph;float r;float env;}; Wave stepWave(float x,float z); float waterH(float x,float z);
void buildSky(Scene&s); vec3 skyColor(const Scene&s,vec3 d);
void buildMaterials(World&w); void buildStreet(World&w); void buildWater(World&w); void buildKingdom(World&w); void buildFlora(World&w); void buildPrincess(World&w,int parts);
struct FlowerKit{ std::vector<std::pair<int,float>> kinds[5]; int hydr[3]={-1,-1,-1}; int bigLeaf=-1; int leafBoat=-1,petal1=-1; }; FlowerKit& flowerKit(World&w);
// little modelling helpers used by street and kingdom: everything goes to one mesh with a paint class per vertex
Mesh boxN(vec3 c,vec3 h,float bevel,int n=1); Mesh solidLathe(std::vector<vec2> prof,int n); // prof from bottom to top, outward normals
struct Kit{ Mesh m; Xf x; Rng r{77}; void add(Mesh q,float cls,const Xf&l=Xf(),float a=-1){float rnd=a>=0?a:r.f();q.A.assign(q.P.size(),vec4(cls,rnd,0,0));if(q.N.size()!=q.P.size())q.normals();m.append(q,x*l);} void box(float cls,vec3 c,vec3 h,float b=.004f,int n=1,const Xf&l=Xf()){add(boxN(c,h,b,n),cls,l);} };
