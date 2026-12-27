#pragma once
// w2_dusk.h — the one light of the game: evening under the sea. Used by the reference renderer, by the baking of the light and (as the same numbers) by the shaders of the game.
//   (1) the low sun that comes down through the water from one side, (2) the blue of the water, brighter above, (3) windows and lamps that stand in the picture. Nothing else shines.
static inline float w2ev(const char*n,float d){const char*v=getenv(n);return v?(float)atof(v):d;}
static inline vec3 duskSunDir(){return normalize(vec3(-.50f,.82f,.28f));}
static inline vec3 duskSunE(){static const vec3 e=lightcol(w2ev("DSC",.038f),w2ev("DSH",70.f),w2ev("DSI",3.0f));return e;}
static inline vec3 duskEnv(vec3 d){static const float k=w2ev("DEN",1.f);static const vec3 top=lightcol(.072f,226,.80f)*k,hor=lightcol(.082f,244,.32f)*k,low=lightcol(.060f,262,.10f)*k,win=lightcol(.075f,58,1.2f)*k;float y=d.y;vec3 c=y>0?mix(hor,top,std::pow(sat(y),.75f)):mix(hor,low,smooth(0,.35f,-y));return c+win*std::pow(sat(dot(d,duskSunDir())),16.f)*smooth(.05f,.3f,y);}
// the water between: what it takes from the light on each metre, and the blue it puts in its place
static inline vec3 duskSig(){return vec3(.0125f,.0066f,.0052f)*w2ev("DWS",1.f);}
static inline vec3 duskGlow(vec3 d){return mix(duskEnv(normalize(vec3(d.x,.0f,d.z))),duskEnv(normalize(vec3(d.x,std::max(d.y,.0f),d.z))),.7f);}
