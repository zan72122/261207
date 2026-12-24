#include "z1.h"
namespace z1{void ground(Ctx&C){Terrain&T=C.W.T;for(int j=0;j<T.n;j++){float z=T.z0+j*T.d;if(z<-13||z>12)continue;for(int i=0;i<T.n;i++){float x=T.x0+i*T.d;if(std::fabs(x)>25)continue;float r=std::hypot(x,z);float&h=T.g[(size_t)j*T.n+i];if(z>-3.5f){if(r<7.2f)h=-.6f;else h=-.035f;}else h=YG-.1f;}}}}
