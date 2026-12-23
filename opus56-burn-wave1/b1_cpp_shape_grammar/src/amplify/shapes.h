// shapes.h — modelling helpers shared by assets and by the inline sweep / extrude / lathe operations
#pragma once
#include "terrain.h"
void crease(Mesh&m,float deg=35); // recompute normals, splitting vertices along sharp edges
using Poly=std::vector<vec2>;
Poly profile(const std::string&name,float w,float h); // named moulding sections, counter-clockwise, centred on x, base at y=0 (round/cord centred)
Mesh sweepPoly(const Path&p,const std::function<Poly(float)>&prof,float step,bool caps=true,float twist=0,bool rmf=false); // section may change along the path (t 0..1) but keeps its point count
Mesh extrudePoly(const Poly&p,float h,float bevel=0,float y0=0); // footprint in XZ (x,z), rises along +Y
Mesh extrudeZ(const Poly&p,float d,float bevel=0); // outline in XY, thickness d centred on z=0
Mesh latheRib(const std::vector<vec2>&prof,int n,int ribs=0,float amp=0,float twist=0,bool scallop=false);
Mesh tubeAlong(const std::vector<vec3>&p,const std::function<float(float)>&r,int nv,int per=4); // smooth round tube
Mesh box(float w,float h,float d,float bevel=.01f,vec3 c=vec3(0)); // centred on x,z; base at c.y
Mesh sphereMesh(vec3 c,float r,int n=24); Mesh ellipsoid(vec3 c,vec3 r,int n=24);
std::vector<std::array<uint32_t,3>> earclip(const Poly&p);
Poly archCurve(float w,float h,const std::string&style,int n); // open curve from left foot over the top to right foot; style: round pointed ogee trefoil shell keel
Mesh archWall(float W,float H,float w,float h,float d,const std::string&style,float y0=0); // wall panel W x H (base y=0) with one arched opening (foot at y0); thickness d
Mesh archBand(float w,float h,float t,float d,const std::string&style,float y0=0,const std::string&prof="square"); // moulded archivolt around the same opening
