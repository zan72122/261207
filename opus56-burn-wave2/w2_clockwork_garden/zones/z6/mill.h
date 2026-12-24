// mill.h — a flight of scoop wheels on one line shaft: the same generator builds the western stairs and the eastern one
#pragma once
#include "z6.h"
namespace z6{
struct WheelSpec{string name;float R,w;int nb,zw,side;Lch wood;int look;};
struct Station{string name;float a,b,wl,yp;double m;int zp;float lost,len0,len1;vector<WheelSpec> wh;float dry=.2f;float pinB=.45f;vector<Wheel> built;vec2 pc;float hx=0,hz=0,top=0;int shaft=-1;};
struct Flight{ string id;vec2 O;vec2 A,Bv;Lch stone;vector<Station> st; vec2 P(float a,float b)const{return O+A*a+Bv*b;} vec3 P3(float a,float b,float y)const{vec2 p=P(a,b);return {p.x,y,p.y};} vec3 A3()const{return {A.x,0,A.y};} float yaw()const{return yawTo(A);} };
void readFlight(Flight&F,const string&key);       // "key.station" / "key.wheel" rows of layout.txt
void flightTerrain(Flight&F);                       // pads and pools (before scattering)
void flightMech(Flight&F,int shaft,double off,vector<vec3> first); // line shaft, clutches, wheels, piers. first: extra corner points between the source and station 0
struct Hub{int v1,v2;vec3 q;double off2;float floorY;}; Hub gearHub(const string&id,const string&pto,double offQ,vec2 toLine,float floorY,Lch st,const vector<string>&avoid,float roofH,bool dome); // PTO -> 1:2 bevel -> 1:2 spur in an open columned pavilion
void troughTo(const Flight&F,Station&s,int wi,vector<vec3> via,float width,const string&name,bool fallEnd,float seg=5.f); // channel from the top of wheel wi over `via`
}
