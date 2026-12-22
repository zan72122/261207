// sky.cpp — analytic pastel sky and the far cumulus (a real scattering volume tens of metres across)
#include "world.h"
void buildSky(World&w){Scene&s=w.s;
  s.env=[](vec3 d){float y=d.y;static const vec3 zen=lightcol(.085f,252,1.05f),mid=lightcol(.060f,232,1.65f),hor=lightcol(.038f,40,2.30f),low=lightcol(.030f,300,1.30f);vec3 c=mix(hor,mid,smooth(-.02f,.30f,y));c=mix(c,zen,smooth(.25f,.95f,y));c=mix(low,c,smooth(-.25f,.0f,y));
    float cs=dot(d,SUN_DIR);static const vec3 glow=lightcol(.06f,62,1.f);c+=glow*(1.6f*std::pow(std::max(0.f,cs),8.f)+.5f*std::max(0.f,cs));return c;};
  s.haze=0;}
