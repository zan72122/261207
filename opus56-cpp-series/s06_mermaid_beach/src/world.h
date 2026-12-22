// world.h — shared build context: material ids, layout constants, field functions, builders
#pragma once
#include "geom.h"
struct World { Scene s;
  int mSand,mSea,mFoamBubble,mDrop,mPearl,mSilver,mGold,mCrystal,mGem,mShell,mWhorl,mStar,mSpark;
  int dSea,dDrop,dCrystal,dGem,dAir; };
// --- layout (metres). +x = camera right, +y = up, sea lies towards -z, camera sits on the wet sand at +z ---
extern const vec3 SUN_DIR;               // towards the sun
float sandH(float x,float z);            // bed height
float waterY(float x,float z);           // free surface (may lie below the sand = dry)
float waterDepth(float x,float z);       // >0 where water covers the sand
float foamAt(float x,float z,float pix); // 0..1 foam cover
float filmAt(float x,float z);           // 0..1 water film left on drained sand (mirror)
// --- tail/leg body (tail.cpp) ---
struct TailAxis { std::vector<vec3> C,T,U,V; std::vector<float> s; float len=0; int n=0; // dense samples: centre, tangent, side, up
  float nearest(vec3 p,int&i)const; };
const TailAxis& tailAxis(); float tailSDF(vec3 p); float tailParam(vec3 p); // param 0 = hip .. 1 = fluke root
Mesh scallop(int nu,int nv,int ribs); // unit scallop valve: hinge at the origin, fan towards +z, dome towards +y
void buildSky(World&w); void buildMaterials(World&w); void buildShore(World&w); void buildTail(World&w); void buildMagic(World&w); void buildPrincess(World&w); void buildProps(World&w);
