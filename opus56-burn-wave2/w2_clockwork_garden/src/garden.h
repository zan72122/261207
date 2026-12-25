// garden.h — shared generators of the clockwork garden: plants, flower beds, architectural parts, and kinematic props (cam flowers, scoop wheels, pumps, clocks)
#pragma once
#include "amp.h"
#include "water.h"
#include "trunk.h"
// ---- plants (local origin on the ground, +y up). lod: 0 < 25 m, 1 < 80 m, 2 < 250 m, 3 beyond
enum TreeKind{ROUND,COLUMN,BLOSSOM,WILLOW,UMBRELLA};
Bin makeTree(World&W,int seed,float h,TreeKind k,int lod,Lch leaf={.56f,.115f,130}); // branching skeleton + real leaf blades (lod 0-2), clustered shell (lod 3)
Bin makeTopiary(World&W,int seed,int shape/*0 ball on stem 1 cone 2 spiral 3 stacked balls 4 cube 5 gear-shaped disc on stem*/,float h,int lod);
Bin makeBush(World&W,int seed,float r,float h,int lod,Lch leaf={.52f,.11f,132},Lch flower={0,0,0}/*L=0: none*/);
void hedge(World&W,Bin&out,const Path&p,float h,float w,int lod=1,int seed=1);        // clipped hedge following a path (world space, y taken from the path)
enum FlowerKind{TULIP,DAISY,ROSE,DELPHINIUM,POPPY,LAVENDER,LILY};
Bin makeFlower(World&W,int seed,FlowerKind k,Lch c,float h,float open/*0 bud .. 1 fully open*/,int lod);
int flowerPatch(World&W,FlowerKind k,Lch c,float r,float open,int seed,int lod);       // prototype: a disc of flowers (radius r) for instancing; cached
void plantBed(World&W,int gear,int seed,int lod,double wetSeconds,int palette=-1);     // fill the soil of a flower-bed gear with rings of flowers that turn with the gear; opened according to the time since the water arrived
int grassPatch(World&W,float r,float h,int seed,int lod);                              // prototype: a disc of blades
struct Pal{Lch c[4];}; Pal palette(int i);                                             // six harmonised flower palettes
void petalSurf(Mesh&m,vec3 base,vec3 axis,vec3 dir,float L,float w,float open,float cup,float curl,int nu,int nv,float tipw=.25f); // appends one curved petal (call m.normals() afterwards)
// ---- architecture (local origin at the base centre, +y up, front = +z)
Bin balustrade(World&W,const Path&p,Lch col={.88f,.024f,84},float h=.95f,int lod=0);   // world space, y from the path
Bin column(World&W,float r,float h,Lch col,int lod);
Bin archway(World&W,float span,float rise,float pierH,float depth,float topY,Lch col,int lod); // wall with one round arch and a pier on each side, centred on x=0. total width = span + 2*max(.22, .085*span); topY = height of the flat top; piers go .5 below y=0
Bin dome(World&W,float r,float h,int mat,int ribs,int lod); Bin spire(World&W,float r,float h,int mat,int sides,int lod); Bin finial(World&W,float h,int lod); // ball + crescent gear + spike, gilded
Bin urn(World&W,float r,float h,Lch col,int lod); Bin bench(World&W,float w,int lod);
Bin gearLamp(World&W,float h,int lod);                                                 // lantern post with a pierced gear head
void parapet(Bin&b,int mat,float w,float d,float y,float h,float merlon,int lod);       // battlements round a w x d rectangle
// ---- kinematic props: they read their pose from the solved shaft angles
struct FlowerPose{double shaftAngle,lift,open;};                                       // open 0..1
FlowerPose camFlower(World&W,const std::string&id,int camShaft,double off,double phase,vec3 base,float h,Lch c,int lod,bool watered=true); // a mechanical flower: plate cam on camShaft at `off`, roller follower and push rod up the stem (base = foot of the stem, straight above the cam), umbrella links open the petals
void scoopWheel(World&W,const std::string&id,int shaft,double off,float R,float width,int buckets,Lch wood,float waterY,int lod); // wheel with solved bucket fill (fills below waterY, spills past the top)
struct ClockPose{double hour,minute;}; ClockPose clockFace(World&W,const std::string&id,vec3 c,vec3 n,float R,int minuteShaft,int hourShaft,int lod); // dial + hands turned by two solved shafts (they stood at 10:00 before the start)
void waterCurtain(World&W,Bin&b,vec3 a,vec3 e,float yEnd,int n,float r0,int seed,int sd=5); // overspill threads and beads falling from the edge a-e down to yEnd
std::vector<int> goingTrain(World&W,int inShaft,double off,double m,int seed,std::vector<std::pair<int,int>> stages,const std::string&id,int look=0); // compound train: stage i = pinion on the last shaft, wheel on a new parallel shaft; layered along the axis. returns the new shafts
std::vector<std::pair<int,int>> solveRatio(double ratio,int stages,int zmin,int zmax); // exact tooth counts with product z1/z2 = ratio (empty if impossible)
void bearing(World&W,int shaft,double off,float groundY,Lch stone,int lod);            // pillow block on a small stone pier that reaches the ground
void bearings(World&W,int shaft,double off0,double off1,double spacing,Lch stone,int lod);
int gearCounter(World&W);                                                              // number of gears so far
