// sky.cpp — analytic pastel sky and the far cumulus (a real scattering volume tens of metres across)
#include "world.h"
void buildSky(World&w){Scene&s=w.s;
  s.env=[](vec3 d){float y=d.y;static const vec3 zen=lightcol(.092f,250,1.45f),mid=lightcol(.066f,230,2.10f),hor=lightcol(.040f,38,2.55f),low=lightcol(.030f,300,1.30f);vec3 c=mix(hor,mid,smooth(-.02f,.30f,y));c=mix(c,zen,smooth(.25f,.95f,y));c=mix(low,c,smooth(-.25f,.0f,y));
    float cs=dot(d,SUN_DIR);static const vec3 glow=lightcol(.06f,62,1.f);c+=glow*(1.6f*std::pow(std::max(0.f,cs),8.f)+.5f*std::max(0.f,cs));return c;};
  s.haze=0;}
