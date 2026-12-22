#include "unicorn.h"
#include "clay.h"
std::string OUT="build/raw";
int main(int c,char**v){float h=c>1?atof(v[1]):.009f;Timer T;initUni();bool hd=c>2&&v[2][0]=='h';Mesh m=hd?surfaceNets(uniFig,{-.95f,.80f,-.25f},{-.05f,1.70f,.42f},h,3):surfaceNets(uniFig,{-1.12f,-.03f,-.45f},{1.12f,1.72f,.58f},h,3);printf("%zu %.1fs\n",m.p.size(),T.s());
 for(float s:{1.f,-1.f}){V3 e=fromHead(hp(EYE.x,EYE.y,EYE.z*s));Mesh b;int nu=32,nv=16;for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){float a=i*2*PI/nu,t=j*PI/nv;V3 n(sinf(t)*cosf(a),cosf(t),sinf(t)*sinf(a));b.p.push_back(e+n*ER);b.n.push_back(n);}for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){uint32_t a=j*(nu+1)+i;for(uint32_t v:{a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1})b.i.push_back(v);}append(m,b);}
 std::vector<Cam> C;if(c>2&&v[2][0]=='t')C={{{0,.75f,5.2f},{.6f,.25f,.2f},12},{{-1.2f,1.1f,3.6f},{.55f,.2f,.3f},12},{{1.6f,1.5f,3.2f},{.6f,.2f,.2f},14},{{2.6f,1.3f,3.2f},{.1f,.6f,.05f},24}};else if(hd)C={{{-.75f,1.15f,2.6f},{-.52f,1.18f,0},17},{{-1.8f,1.25f,1.7f},{-.60f,1.16f,.05f},14},{{-1.6f,1.2f,2.0f},{-.58f,1.18f,.05f},15},{{-2.4f,1.35f,.75f},{-.62f,1.15f,.02f},12}};else C={{{0,.75f,5.2f},{0,.70f,0},22},{{-2.6f,1.2f,3.6f},{-.05f,.65f,.05f},24},{{.35f,1.15f,4.3f},{-.1f,.72f,0},24},{{2.6f,1.3f,3.2f},{.1f,.6f,.05f},24}};
 clay(m,C,hd?800:900,hd?760:700,2,"build/clay.ppm");printf("%.1fs\n",T.s());}
