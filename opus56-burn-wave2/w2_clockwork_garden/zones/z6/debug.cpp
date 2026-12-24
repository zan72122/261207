// debug.cpp — Z6DBG=1 prints every shaft (position, ends, speed, start)
#include "z6.h"
namespace z6{void dumpShafts(){for(auto&s:gW->M.S){vec3 a=(s.p+s.A*s.lo).f(),b=(s.p+s.A*s.hi).f();printf("sh %-36s (%.2f %.2f %.2f)-(%.2f %.2f %.2f) r %.2f rpm %.3f t0 %.0f\n",s.name.c_str(),a.x,a.y,a.z,b.x,b.y,b.z,s.r,s.w*60/(2*MPI),s.t0);}}}
