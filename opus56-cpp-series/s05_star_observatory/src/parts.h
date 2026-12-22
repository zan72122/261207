// parts.h — small modelling helpers shared by the set builders (angles: azimuth phi from -Z towards +X)
#pragma once
#include "world.h"
inline vec3 cyl(float phi,float r,float y){return {r*std::sin(phi),y,-r*std::cos(phi)};}
inline void setA(Mesh&m,vec3 ax,float seed){m.A.assign(m.P.size(),vec4(ax,seed));}
inline void put(Mesh&d,Mesh m,const Xf&x,vec3 ax,float seed){Mesh r;r.append(m,x);setA(r,normalize(ax),seed);d.append(r);}
inline void put(Mesh&d,const Mesh&m){if(d.A.size()!=d.P.size())d.A.resize(d.P.size());Mesh r=m;if(r.A.size()!=r.P.size())r.A.resize(r.P.size());d.append(r);}
// closed profile (r,y), counter-clockwise, swept along an arc of the round room; sharp profile corners come from doubled points
Mesh arcSweep(const std::vector<vec2>&prof,float phi0,float phi1,int n,float seed);
Mesh prism(const std::vector<vec2>&prof,const Xf&x,float len);           // straight extrusion of a profile along local Z, flat faces
Mesh flat(const Mesh&m);                                                  // split vertices: faceted shading
Mesh tube(const std::vector<vec3>&p,float r,int nu,int nv,bool closed=false);
Mesh latheOn(const std::vector<vec2>&prof,int n,vec3 base,vec3 up);       // lathe with +Y -> up
std::vector<vec2> sharp(const std::vector<vec2>&p,float b);               // bevel every corner of a lathe profile by b
Mesh reliefStar(float r,float h);                                         // faceted five-pointed star, lies in XY, raised along +Z
Mesh puffyStar(int n);                                                    // soft five-pointed star, unit radius
Mesh gearWheel(float r0,float r1,float th,int teeth,float tooth);         // disc with teeth, axis +Y
Xf onWall(vec3 p,vec3 n,float s,float spin);                              // +Z -> n
