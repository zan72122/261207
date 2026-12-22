// shoe.h — parametric glass pump: last (foot form) -> blown shell -> cut heel, wheel-cut ornament, vamp flower
#pragma once
#include "geom.h"
struct Cubic { // natural cubic spline (C2, so highlights glide over the glass without kinks), linear outside the keys
  std::vector<double> x,y,m; Cubic(){} Cubic(std::vector<std::pair<double,double>> k); double operator()(double t)const; double d(double t)const; };
enum class Cut { SMOOTH, DIAMOND, FLUTE, SWIRL };
struct ShoeStyle { double heel=.075; double toePow=2.25; double toeLen=.226; double wall=.0032; Cut cut=Cut::DIAMOND; int facets=8; double heelK=1; double heart=.004; bool flower=true; };
struct Shoe {
  ShoeStyle st; Cubic B,W,H,C,M,Top,Shift; std::vector<std::array<double,3>> heelProf; explicit Shoe(const ShoeStyle&s=ShoeStyle());
  // local frame: heel back at x=0, toe towards +x, ground y=0, z>0 = little-toe side of a LEFT shoe
  double G(double x,double y,double z)const; double last(double x,double y,double z)const; // signed distance to the foot form (<0 = room for the foot)
  double topCut(double x,double y,double z)const; double sdf(double x,double y,double z)const; float sdf(vec3 p)const{return (float)sdf((double)p.x,(double)p.y,(double)p.z);} float last(vec3 p)const{return (float)last((double)p.x,(double)p.y,(double)p.z);}
  vec3 vampPoint(double x,double z,vec3&n)const; Mesh mesh(float h)const; };
Mesh brilliant(float r); // round brilliant cut, girdle radius r, table towards +y, girdle at y=0
