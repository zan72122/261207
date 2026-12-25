// mills.h — windmills, clock towers, boats
#pragma once
#include "z6.h"
namespace z6{
Xf shaftX(int shaft,double off,double phase=0);
struct MillSpec{string id;vec3 c;float H=9,r0=3.4f,r1=2.2f;vec2 face{0,1};float sailR=6;int nb=6;int look=0,lod=1;int shaft=-1;double shOff=0;/* vertical driving shaft: offset at the level c.y */float ang=.3f;};
void windmill(const MillSpec&s); void giantMill(MillSpec s); vec2 levelSite(vec2 c,float R,float reach); int sailObj(float R,int n,int col,int lod);
void stillClock(Bin&b,const Xf&X,float R,float hour,float minute); void clockTower(const string&id,vec3 c,float H,float w,vec2 face,int look,int lod);
Mesh hullMesh(float L,float w,float h,float sheer,int nu,int nv,float inset); int boatObj(const string&kind/*r0..r5 rowing, s0..s5 sail*/); int swanObj();
}
