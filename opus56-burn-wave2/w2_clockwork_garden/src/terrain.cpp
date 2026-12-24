// terrain.cpp — the shared ground: plaza bastion, garden basin, amphitheatre with terraces, canal valley, lake, eroded mountains.
#include <unistd.h>
// amplifier: fractal uplift -> hydraulic droplet erosion + thermal creep on a 16 km grid, blended into a 1 m near grid; painted masks for paths and beds.
#include "world.h"
#include "amp.h"
#include <mutex>
static float ss(float a,float b,float x){return smooth(a,b,x);}
struct CanalLine{std::vector<vec2> p;std::vector<float> s;CanalLine(){std::vector<vec3> k;for(auto&q:CANAL_PTS)k.push_back({q[0],0,q[1]});const int N=700;for(int i=0;i<=N;i++){vec3 c=catmull(k,i/float(N));p.push_back({c.x,c.z});}s.assign(p.size(),0);for(size_t i=1;i<p.size();i++)s[i]=s[i-1]+length(p[i]-p[i-1]);}};
static const CanalLine&CL(){static CanalLine c;return c;}
float Terrain::canal(float x,float z,float*al){auto&c=CL();float bd=1e18f;size_t bi=0;for(size_t i=0;i<c.p.size();i+=8){float d=sqr(c.p[i].x-x)+sqr(c.p[i].y-z);if(d<bd){bd=d;bi=i;}}size_t a=bi>10?bi-10:0,b=std::min(c.p.size()-1,bi+10);bd=1e18f;float sa=0;for(size_t i=a;i<b;i++){vec2 u=c.p[i+1]-c.p[i],q=vec2(x,z)-c.p[i];float t=sat(dot(q,u)/std::max(1e-9f,dot(u,u)));vec2 e=q-u*t;float d=dot(e,e);if(d<bd){bd=d;sa=mix(c.s[i],c.s[i+1],t);}}if(al)*al=sa;return std::sqrt(bd);}
float Terrain::canalLevel(float s){if(s>=FALL_END)return CANAL_Y;float st=FALL_END/FALLS;int i=std::max(0,(int)(s/st));return mix(CANAL_TOP,CANAL_Y,i/float(FALLS));}
static float plateau(float x,float z){return std::min(length(vec2(x,z))-(PLAZA_R+.45f),-(z+4.f));} // <0 on the terrace level
static float nearH(float x,float z){
  float u=x/1.22f,v=z+45;float r=std::sqrt(u*u+v*v);float north=ss(-.55f,.45f,-v/std::max(1.f,r));
  float rise=0;if(r>54){float q=r-54;rise=.13f*q+.0016f*std::min(q,150.f)*std::min(q,150.f)*.55f;rise=std::min(rise,58+.03f*q);}rise*=mix(.16f,1.f,north);
  float n1=noise(vec3(x*.013f,2,z*.013f)),n2=noise(vec3(x*.045f,5,z*.045f));rise+=ss(60,140,r)*(3.6f*n1+1.1f*n2);rise=std::max(0.f,rise);
  // garden terraces on the slopes: soft benches
  {float m=ss(70,95,r)*ss(330,270,r)*(.25f+.75f*north);float st=4.6f,f=rise/st+.35f*noise(vec3(x*.010f,6,z*.010f)),i=std::floor(f),q=f-i;rise=mix(rise,(i+ss(.52f,1.f,q)-.35f*noise(vec3(x*.010f,6,z*.010f)))*st,.68f*m);}
  float h=GARDEN_Y+rise;
  auto knoll=[&](float cx,float cz,float y,float rad){float d=length(vec2(x-cx,z-cz))+3.f*n2;h=mix(h,y,ss(rad*2.3f,rad,d));};
  for(auto&t:TOWERS)knoll(t[0],t[1],t[2],14*t[3]);knoll(PALACE_X,PALACE_Z,PALACE_Y,46);
  {float d=std::sqrt(sqr((x-LAKE_X)/LAKE_RX)+sqr((z-LAKE_Z)/LAKE_RZ))+.05f*n2+.06f*n1;h=mix(h,std::min(h,LAKE_Y+1.2f+7*std::max(0.f,d-1)),ss(2.1f,1.25f,d));if(d<1.02f)h=std::min(h,LAKE_Y+.5f-6*(1.02f-d));}
  {/* the valley the gear bridge spans */vec2 a(BR_AX,BR_AZ),b(BR_BX,BR_BZ),u=b-a;float L=length(u);u=u*(1/L);vec2 q=vec2(x,z)-a;float t=dot(q,u),e=std::fabs(q.x*u.y-q.y*u.x);float dd=std::sqrt(sqr(std::max(0.f,e-9))+sqr(std::max(0.f,std::max(-t,t-L)-1)));float cap=1.4f+.5f*n2+.42f*dd;h=std::min(h,mix(cap,h,ss(20,46,dd)));}
  float al,d=Terrain::canal(x,z,&al);if(d<70){float L=Terrain::canalLevel(al);/* the towpath follows the falls as a ramp */float st=FALL_END/FALLS;float ramp=al<FALL_END?mix(CANAL_TOP,CANAL_Y,sat((al/st-.5f)/FALLS)):CANAL_Y;float bank=ramp+.9f;float bl=5+1.7f*std::fabs(h-bank);h=mix(bank,h,ss(7.0f,7.0f+bl,d));if(d<CANAL_W*.5f+.35f)h=std::min(h,L-1.35f);else if(d<CANAL_W*.5f+1.2f)h=std::min(h,std::max(L,ramp)+.55f);}
  float s=plateau(x,z);float south=0;if(z>18)south=.035f*(z-18)+1.4f*n1*ss(20,60,z);if(s<0)h=-.30f*ss(-3.f,-1.f,-length(vec2(x,z))+PLAZA_R)+south+(length(vec2(x,z))>PLAZA_R+1.5f?.10f*n2:-.05f);else{float w=std::fabs(x)<27?.9f:mix(.9f,18.f,ss(27,46,std::fabs(x)));h=mix(-.25f,h,ss(0,w,s));}
  return h;}
static float mountains(float x,float z){float dx=x,dz=z+100;float r=std::sqrt(dx*dx+dz*dz);float a=std::atan2(dz,dx)*180/PI;float gate=ss(80,30,std::fabs(a-50));/* open country towards the sun */
  float up=ss(800,5200,r);float w1=noise(vec3(x*.00033f+3,1.5f,z*.00033f)),w2=noise(vec3(x*.00033f,9.5f,z*.00033f+7));vec3 q(x*.00046f+w1*.55f,.3f,z*.00046f+w2*.55f);float rg=0,amp=.55f,f=1,pr=1;for(int o=0;o<8;o++){float n=1-std::fabs(noise(q*f+vec3(o*13.1f,o*3.f,o*7.7f)));n*=n;rg+=n*amp*pr;pr=sat(n*1.4f);f*=2.08f;amp*=.5f;}
  float h=up*(120+1000*std::pow(sat(rg-.12f),1.35f));h*=1-.85f*gate;h+=52+ss(400,1500,r)*(70*fbm(vec3(x*.0017f,4,z*.0017f),4)+25);return h;}
void erodeHydraulic(std::vector<float>&g,int n,int drops,uint32_t seed){ // droplet erosion (inertia / capacity / deposition) with a 3-cell brush
  Rng r(seed);const int R=2;struct B{int dx,dz;float w;};std::vector<B> br;float ws=0;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){float w=std::max(0.f,R+.6f-std::sqrt(float(i*i+j*j)));if(w>0){br.push_back({i,j,w});ws+=w;}}for(auto&b:br)b.w/=ws;
  auto H=[&](float x,float z,vec2&gr){int i=x,j=z;float u=x-i,v=z-j;float a=g[j*n+i],b=g[j*n+i+1],c=g[(j+1)*n+i],d=g[(j+1)*n+i+1];gr={(b-a)*(1-v)+(d-c)*v,(c-a)*(1-u)+(d-b)*u};return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;};
  for(int k=0;k<drops;k++){float x=r.f(4,n-6),z=r.f(4,n-6);float dx=0,dz=0,sp=1,wa=1,sed=0;vec2 gr;float h=H(x,z,gr);
    for(int t=0;t<72;t++){int i=x,j=z;float u=x-i,v=z-j;dx=dx*.06f-gr.x*.94f;dz=dz*.06f-gr.y*.94f;float l=std::sqrt(dx*dx+dz*dz);if(l<1e-6f)break;dx/=l;dz/=l;x+=dx;z+=dz;if(x<4||z<4||x>n-6||z>n-6)break;vec2 g2;float h2=H(x,z,g2),dh=h2-h;
      float cap=std::max(-dh,.08f)*sp*wa*3.2f;if(sed>cap||dh>0){float dep=dh>0?std::min(dh,sed):(sed-cap)*.28f;sed-=dep;g[j*n+i]+=dep*(1-u)*(1-v);g[j*n+i+1]+=dep*u*(1-v);g[(j+1)*n+i]+=dep*(1-u)*v;g[(j+1)*n+i+1]+=dep*u*v;}
      else{float er=std::min((cap-sed)*.30f,-dh);for(auto&b:br)g[(j+b.dz)*n+i+b.dx]-=er*b.w;sed+=er;}
      sp=std::sqrt(std::max(.01f,sp*sp-dh*.35f));wa*=.985f;h=h2;gr=g2;}}}
void erodeThermal(std::vector<float>&g,int n,float cell,float talusDeg,int it){float T=std::tan(talusDeg*PI/180)*cell;std::vector<float> d(g.size());for(int k=0;k<it;k++){std::fill(d.begin(),d.end(),0.f);for(int j=1;j<n-1;j++)for(int i=1;i<n-1;i++){float h=g[j*n+i];const int o[4]={-1,1,-n,n};float mx=0;int b=-1;for(int q=0;q<4;q++){float e=h-g[j*n+i+o[q]];if(e>mx){mx=e;b=q;}}if(b>=0&&mx>T){float m=(mx-T)*.25f;d[j*n+i]-=m;d[j*n+i+o[b]]+=m;}}for(size_t i=0;i<g.size();i++)g[i]+=d[i];}}
static float bil(const std::vector<float>&g,int n,float x0,float z0,float d,float x,float z){float u=clampf((x-x0)/d,0,n-1.001f),v=clampf((z-z0)/d,0,n-1.001f);int i=u,j=v;float a=u-i,b=v-j;return mix(mix(g[j*n+i],g[j*n+i+1],a),mix(g[(j+1)*n+i],g[(j+1)*n+i+1],a),b);}
void Terrain::build(){N=1400;D=11.3f;X0=-N*D*.5f;Z0=-N*D*.5f-900;n=1200;d=1;x0=-600;z0=-820;
  pd=.5f;pn=1400;px0=-350;pz0=-600;P.assign((size_t)pn*pn,{0,0,0,0});for(int j=0;j<pn;j++)for(int i=0;i<pn;i++){float x=px0+i*pd,z=pz0+j*pd;float u=x/1.22f,v=z+45;float r=std::sqrt(u*u+v*v);P[(size_t)j*pn+i][3]=(uint8_t)(255*ss(62,54,r+3*noise(vec3(x*.1f,1,z*.1f))));}
  std::string fn=gCache+"/terrain_g5.bin";if(FILE*f=fopen(fn.c_str(),"rb")){G.resize((size_t)N*N);g.resize((size_t)n*n);bool ok=fread(G.data(),4,G.size(),f)==G.size()&&fread(g.data(),4,g.size(),f)==g.size();fclose(f);if(ok)return;}
  G.assign((size_t)N*N,0);pfor(N,[&](size_t j){for(int i=0;i<N;i++)G[j*N+i]=mountains(X0+i*D,Z0+j*D);});erodeHydraulic(G,N,1100000,7);erodeThermal(G,N,D,46,10);
  g.assign((size_t)n*n,0);pfor(n,[&](size_t j){for(int i=0;i<n;i++){float x=x0+i*d,z=z0+j*d;float r=length(vec2(x-20,z+150));float w=ss(330,470,r);float a=w<1?nearH(x,z):0;float far=bil(G,N,X0,Z0,D,x,z)+2.f*fbm(vec3(x*.03f,2,z*.03f),4);g[j*n+i]=mix(a,far,w);}});
  std::string tmp=fn+std::to_string((long)getpid());if(FILE*f=fopen(tmp.c_str(),"wb")){fwrite(G.data(),4,G.size(),f);fwrite(g.data(),4,g.size(),f);fclose(f);rename(tmp.c_str(),fn.c_str());}}
float Terrain::h(float x,float z)const{float ex=std::min(x-x0,x0+(n-1)*d-x),ez=std::min(z-z0,z0+(n-1)*d-z);float e=std::min(ex,ez);if(e>0){float a=bil(g,n,x0,z0,d,x,z);if(e>60)return a;return mix(bil(G,N,X0,Z0,D,x,z),a,e/60);}return bil(G,N,X0,Z0,D,x,z);}
vec3 Terrain::nrm(float x,float z,float e)const{return normalize(vec3(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)));}
vec4 Terrain::mask(float x,float z)const{float u=(x-px0)/pd,v=(z-pz0)/pd;if(u<0||v<0||u>=pn-1.001f||v>=pn-1.001f)return vec4();int i=u,j=v;float a=u-i,b=v-j;const auto&p=P[(size_t)j*pn+i];const auto&q=P[(size_t)j*pn+i+1];const auto&r=P[(size_t)(j+1)*pn+i];const auto&s=P[(size_t)(j+1)*pn+i+1];auto L=[&](int k){return (mix(mix((float)p[k],(float)q[k],a),mix((float)r[k],(float)s[k],a),b))/255.f;};return {L(0),L(1),L(2),L(3)};}
void Terrain::pad(vec2 c,vec2 hf,float rot,float y,float bl){float cs=std::cos(rot),sn=std::sin(rot);float R=length(hf)+bl+2;int i0=std::max(0,(int)((c.x-R-x0)/d)),i1=std::min(n-1,(int)((c.x+R-x0)/d)+1),j0=std::max(0,(int)((c.y-R-z0)/d)),j1=std::min(n-1,(int)((c.y+R-z0)/d)+1);for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float dx=x0+i*d-c.x,dz=z0+j*d-c.y;float a=std::fabs(dx*cs+dz*sn)-hf.x,b=std::fabs(-dx*sn+dz*cs)-hf.y;float q=std::max(a,b);if(a>0&&b>0)q=std::sqrt(a*a+b*b);float w=1-ss(.8f,.8f+bl,q);if(w>0)g[(size_t)j*n+i]=mix(g[(size_t)j*n+i],y,w);}}
static float segDist(vec2 p,vec2 a,vec2 b,float&t){vec2 u=b-a,q=p-a;t=sat(dot(q,u)/std::max(1e-9f,dot(u,u)));vec2 e=q-u*t;return length(e);}
void Terrain::trench(const std::vector<vec3>&pt,float hw,float,float bl){for(size_t k=0;k+1<pt.size();k++){vec3 a=pt[k],b=pt[k+1];float R=hw+bl+1.5f;int i0=std::max(0,(int)((std::min(a.x,b.x)-R-x0)/d)),i1=std::min(n-1,(int)((std::max(a.x,b.x)+R-x0)/d)+1),j0=std::max(0,(int)((std::min(a.z,b.z)-R-z0)/d)),j1=std::min(n-1,(int)((std::max(a.z,b.z)+R-z0)/d)+1);for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float t;float q=segDist({x0+i*d,z0+j*d},{a.x,a.z},{b.x,b.z},t);float y=mix(a.y,b.y,t);float w=1-ss(hw,hw+bl,q);float&h=g[(size_t)j*n+i];if(w>0)h=std::min(h,mix(h,y,w));}}}
void Terrain::paint(const std::vector<vec3>&pt,float hw,int ch,float am,float so){for(size_t k=0;k+1<pt.size();k++){vec3 a=pt[k],b=pt[k+1];float R=hw+so+1;int i0=std::max(0,(int)((std::min(a.x,b.x)-R-px0)/pd)),i1=std::min(pn-1,(int)((std::max(a.x,b.x)+R-px0)/pd)+1),j0=std::max(0,(int)((std::min(a.z,b.z)-R-pz0)/pd)),j1=std::min(pn-1,(int)((std::max(a.z,b.z)+R-pz0)/pd)+1);for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float t;float q=segDist({px0+i*pd,pz0+j*pd},{a.x,a.z},{b.x,b.z},t);float w=am*(1-ss(hw-so*.5f,hw+so*.5f,q));auto&p=P[(size_t)j*pn+i];if(w>0){p[ch]=std::max<int>(p[ch],(int)(255*sat(w)));if(ch<2)p[3]=std::min<int>(p[3],(int)(255*(1-sat(w))));}}}}
void Terrain::paintDisc(vec2 c,float r,int ch,float am,float so){paint({{c.x,0,c.y},{c.x+.01f,0,c.y}},r,ch,am,so);}

void buildTerrainMeshes(World&W){auto&T=W.T;int mt=W.K.terrain();
  auto grid=[&](float ax,float az,float bx,float bz,float c,std::function<bool(float,float)> skip,float sink){Mesh m;int nx=std::ceil((bx-ax)/c),nz=std::ceil((bz-az)/c);std::vector<uint8_t> use((size_t)nx*nz,1);std::vector<int> id((size_t)(nx+1)*(nz+1),-1);
    std::vector<float> hh((size_t)(nx+1)*(nz+1));pfor(nz+1,[&](size_t j){for(int i=0;i<=nx;i++)hh[j*(nx+1)+i]=T.h(ax+i*c,az+j*c);});
    if(skip)for(int j=0;j<nz;j++)for(int i=0;i<nx;i++)if(skip(ax+(i+.5f)*c,az+(j+.5f)*c))use[(size_t)j*nx+i]=0;
    auto v=[&](int i,int j){int&q=id[(size_t)j*(nx+1)+i];if(q<0){q=m.P.size();m.P.push_back({ax+i*c,hh[(size_t)j*(nx+1)+i]-sink,az+j*c});m.N.push_back(T.nrm(ax+i*c,az+j*c,c));}return q;};
    for(int j=0;j<nz;j++)for(int i=0;i<nx;i++)if(use[(size_t)j*nx+i]){uint32_t a=v(i,j),b=v(i+1,j),e=v(i+1,j+1),f=v(i,j+1);if(std::fabs(m.P[a].y-m.P[e].y)<std::fabs(m.P[b].y-m.P[f].y)){m.F.push_back({a,f,e});m.F.push_back({a,e,b});}else{m.F.push_back({a,f,b});m.F.push_back({b,f,e});}}
    return m;};
  float ax=-320,az=-470,bx=320,bz=70;W.S.add(grid(ax,az,bx,bz,1,[](float x,float z){return x*x+z*z<sqr(PLAZA_R-1.2f);},0),mt);
  float cx=-596,cz=-816,dx=596,dz=376;W.S.add(grid(cx,cz,dx,dz,4,[=](float x,float z){return x>ax+5&&x<bx-5&&z>az+5&&z<bz-5;},.35f),mt);
  float X1=T.X0+(T.N-1)*T.D,Z1=T.Z0+(T.N-1)*T.D;W.S.add(grid(T.X0,T.Z0,X1,Z1,T.D,[=](float x,float z){return x>cx+14&&x<dx-14&&z>cz+14&&z<dz-14;},1.2f),mt);}
