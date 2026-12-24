#pragma once
#include "vmath.h"
// 色はすべて OKLCH(L,C,H度) で定義し、線形 sRGB へ変換して使う
inline V3 oklab2lin(V3 c){float l=c.x+.3963377774f*c.y+.2158037573f*c.z,m=c.x-.1055613458f*c.y-.0638541728f*c.z,s=c.x-.0894841775f*c.y-1.2914855480f*c.z;l=l*l*l;m=m*m*m;s=s*s*s;return{4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s};}
inline V3 lin2oklab(V3 c){float l=cbrtf(.4122214708f*c.x+.5363325363f*c.y+.0514459929f*c.z),m=cbrtf(.2119034982f*c.x+.6806995451f*c.y+.1073969566f*c.z),s=cbrtf(.0883024619f*c.x+.2817188376f*c.y+.6299787005f*c.z);return{.2104542553f*l+.7936177850f*m-.0040720468f*s,1.9779984951f*l-2.4285922050f*m+.4505937099f*s,.0259040371f*l+.7827717662f*m-.8086757660f*s};}
inline V3 oklch(float L,float C,float H){float h=H*PI/180;V3 r=oklab2lin({L,C*cosf(h),C*sinf(h)});return vmax(r,V3(0.0004f));}
struct Lch{float L,C,H;}; inline V3 oklch(Lch c){return oklch(c.L,c.C,c.H);} 
inline float srgbEnc(float x){return x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;}
