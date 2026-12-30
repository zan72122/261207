#pragma once
#include "common.h"
// 全色を OKLCH(L,C,H°) で定義し、線形sRGBへ変換して使う（src/color.js と同じ式）
inline V3 oklch(float L,float C,float H){float a=C*cosf(H*PI/180),b=C*sinf(H*PI/180);float l=L+.3963377774f*a+.2158037573f*b,m=L-.1055613458f*a-.0638541728f*b,s=L-.0894841775f*a-1.2914855480f*b;l=l*l*l;m=m*m*m;s=s*s*s;
 return vmax(V3(4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s),0);}
