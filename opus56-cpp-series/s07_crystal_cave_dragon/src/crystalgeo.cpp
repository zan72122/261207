// crystalgeo.cpp — crystal polyhedra from face normals and distances, the way real habits are described
#include "world.h"
#include <map>
Mesh convexMesh(const std::vector<Plane>&pl,float bevel){
  struct FP{std::vector<vec3> v;std::vector<int> nb;std::vector<int> id;}; int n=pl.size();std::vector<FP> fp(n);std::vector<vec3> V;
  auto vid=[&](vec3 p){for(size_t i=0;i<V.size();i++)if(length2(V[i]-p)<1e-10f)return (int)i;V.push_back(p);return (int)V.size()-1;};
  for(int i=0;i<n;i++){Frame f(pl[i].n);vec3 o=pl[i].n*pl[i].d;std::vector<vec3> v={o-f.t*50.f-f.b*50.f,o+f.t*50.f-f.b*50.f,o+f.t*50.f+f.b*50.f,o-f.t*50.f+f.b*50.f};std::vector<int> nb(4,-1); // nb[k]: plane that made edge k -> k+1
    for(int j=0;j<n&&v.size();j++){if(j==i)continue;std::vector<vec3> w;std::vector<int> wb;int m=v.size();for(int k=0;k<m;k++){vec3 a=v[k],b=v[(k+1)%m];float da=dot(a,pl[j].n)-pl[j].d,db=dot(b,pl[j].n)-pl[j].d;
          if(da<=0){w.push_back(a);if(db>0){wb.push_back(nb[k]);w.push_back(mix(a,b,da/(da-db)));wb.push_back(j);}else wb.push_back(nb[k]);}else if(db<=0){w.push_back(mix(a,b,da/(da-db)));wb.push_back(nb[k]);}}
      v.swap(w);nb.swap(wb);}
    // drop degenerate edges
    std::vector<vec3> w;std::vector<int> wb;int m=v.size();for(int k=0;k<m;k++)if(length2(v[k]-v[(k+1)%m])>1e-10f){w.push_back(v[k]);wb.push_back(nb[k]);}
    if(w.size()>=3){fp[i].v=w;fp[i].nb=wb;}}
  Mesh M;std::map<std::pair<int,int>,uint32_t> at;/*(face,vertex)->inset vertex*/std::map<int,std::vector<std::pair<int,uint32_t>>> cap;
  for(int i=0;i<n;i++){auto&F=fp[i];int m=F.v.size();if(m<3)continue;F.id.resize(m);for(int k=0;k<m;k++)F.id[k]=vid(F.v[k]);
    vec3 c(0);for(auto&p:F.v)c+=p/float(m);float rin=1e9f;std::vector<vec3> in(m);for(int k=0;k<m;k++){vec3 e=normalize(F.v[(k+1)%m]-F.v[k]);in[k]=cross(pl[i].n,e);if(dot(in[k],c-F.v[k])<0)in[k]=-in[k];rin=std::min(rin,dot(in[k],c-F.v[k]));}
    float b=std::min(bevel,rin*.35f);std::vector<uint32_t> q;for(int k=0;k<m;k++){vec3 a=in[(k+m-1)%m],d=in[k];float g=dot(a,d);float s=b/std::max(.12f,1+g);vec3 p=F.v[k]+(a+d)*s;uint32_t id=M.P.size();M.P.push_back(p);M.N.push_back(pl[i].n);at[{i,F.id[k]}]=id;cap[F.id[k]].push_back({i,id});q.push_back(id);}
    for(int k=1;k+1<m;k++)M.F.push_back({q[0],q[k],q[k+1]});}
  auto tri=[&](uint32_t a,uint32_t b,uint32_t c){vec3 g=cross(M.P[b]-M.P[a],M.P[c]-M.P[a]);if(length2(g)<1e-18f)return;if(dot(g,M.N[a]+M.N[b]+M.N[c])<0)std::swap(b,c);M.F.push_back({a,b,c});};
  for(auto&f:M.F){vec3 g=cross(M.P[f[1]]-M.P[f[0]],M.P[f[2]]-M.P[f[0]]);if(dot(g,M.N[f[0]])<0)std::swap(f[1],f[2]);}
  for(int i=0;i<n;i++){auto&F=fp[i];int m=F.v.size();for(int k=0;k<m;k++){int j=F.nb[k];if(j<=i||j<0||fp[j].v.empty())continue;int A=F.id[k],B=F.id[(k+1)%m];auto q=[&](int f,int v)->int{auto it=at.find({f,v});return it==at.end()?-1:(int)it->second;};int a=q(i,A),b=q(i,B),c=q(j,B),d=q(j,A);if(a<0||b<0||c<0||d<0)continue;tri(a,b,c);tri(a,c,d);}}
  for(auto&[v,l]:cap){if(l.size()<3)continue;vec3 nn(0),c(0);for(auto&e:l){nn+=M.N[e.second];c+=M.P[e.second]/float(l.size());}Frame f(normalize(nn));std::sort(l.begin(),l.end(),[&](auto&a,auto&b){vec3 x=M.P[a.second]-c,y=M.P[b.second]-c;return std::atan2(dot(x,f.b),dot(x,f.t))<std::atan2(dot(y,f.b),dot(y,f.t));});for(size_t k=1;k+1<l.size();k++)tri(l[0].second,l[k].second,l[k+1].second);}
  return M;}
static std::vector<Plane> quartzPlanes(float L,float r,uint32_t seed){Rng q(seed);std::vector<Plane> P;float tw=q.f(0,1.f);const float A=51.8f*PI/180; // angle between a rhombohedral face normal and the c-axis
  for(int k=0;k<6;k++){float a=tw+k*PI/3;float tilt=q.f(.004f,.030f);P.push_back({normalize(vec3(std::cos(a),tilt,std::sin(a))),r*q.f(.80f,1.08f)});}
  int big=q.i(2);for(int k=0;k<6;k++){float a=tw+k*PI/3;bool R=(k&1)==big;vec3 n(std::cos(a)*std::sin(A),std::cos(A),std::sin(a)*std::sin(A));P.push_back({n,L*std::cos(A)+r*(R?q.f(-.05f,.16f):q.f(.10f,.42f))});}
  P.push_back({vec3(0,-1,0),r*1.2f});return P;}
Mesh quartzMesh(float L,float r,uint32_t seed,float bevel){return convexMesh(quartzPlanes(L,r,seed),bevel);}
// Cracks are real, very thin lenses of air: beyond the critical angle they turn into the silvery inner mirrors seen in natural points.
Mesh fractureMesh(float L,float r,uint32_t seed,int cracks,int specks){auto P=quartzPlanes(L,r,seed);Rng q(seed*7+5);Mesh M;auto room=[&](vec3 p){float d=1e9f;for(auto&k:P)d=std::min(d,k.d-dot(p,k.n));return d;};
  auto low=[&]{return L*mix(.02f,.62f,std::pow(q.f(),1.5f));}; // mostly in the lower half; tips stay clear
  for(int c=0,t=0;c<cracks&&t<cracks*30;t++){vec3 o(q.f(-.6f,.6f)*r,low(),q.f(-.6f,.6f)*r);if(room(o)<.12f*r)continue;float tilt=q.f(.45f,1.25f),az=q.f(0,6.28f);vec3 n(std::sin(tilt)*std::cos(az),std::cos(tilt),std::sin(tilt)*std::sin(az));Frame f(n);
    float R=r*mix(.22f,.85f,sqr(q.f())),sx=q.f(.55f,1.f),bow=q.f(-.35f,.35f),h=.0055f*r,sd=q.f(0,40);const int nr=9,na=40;auto pt=[&](int i,int j,float s){float u=i/float(nr),a=2*PI*j/na;vec2 d(std::cos(a),std::sin(a));float e=R*(1+.30f*noise(vec3(d.x*1.4f,d.y*1.4f,sd))+.10f*noise(vec3(d.x*5,d.y*5,sd+3)));vec2 w=d*(e*u);w.x*=sx;
        float z=bow*(w.x*w.x+w.y*w.y)/R+.035f*R*noise(vec3(w.x,w.y,0)*(5.f/R)+vec3(sd))+.010f*R*std::sin(28*u+3*noise(vec3(d.x*2,d.y*2,sd)));return o+f.t*w.x+f.b*w.y+f.n*(z+s*h*(1-u*u));}; // bowed, rippled like a conchoidal break
    bool ok=true;for(int j=0;j<na&&ok;j++)ok=room(pt(nr,j,0))>.015f*r&&room(pt(nr/2,j,0))>.015f*r;if(!ok)continue;c++;
    Mesh m;for(int s=0;s<2;s++)for(int i=0;i<nr;i++)for(int j=0;j<na;j++)m.P.push_back(pt(i,j,s?-1.f:1.f));int rim=m.P.size();for(int j=0;j<na;j++)m.P.push_back(pt(nr,j,0));
    for(int s=0;s<2;s++)for(int i=0;i<nr;i++)for(int j=0;j<na;j++){int k=(j+1)%na,b=s*nr*na;auto id=[&](int a,int jj){return a==nr?rim+jj:b+a*na+jj;};if(s)m.quad(id(i,j),id(i,k),id(i+1,k),id(i+1,j));else m.quad(id(i,j),id(i+1,j),id(i+1,k),id(i,k));}
    m.normals();M.append(m);}
  // healed cracks: sheets of tiny bubbles
  static const Mesh ball=[]{Mesh b;const int nu=8,nv=5;for(int i=0;i<=nv;i++)for(int j=0;j<nu;j++){float t=PI*i/nv,a=2*PI*j/nu;b.P.push_back({std::sin(t)*std::cos(a),std::cos(t),std::sin(t)*std::sin(a)});}for(int i=0;i<nv;i++)for(int j=0;j<nu;j++){int k=(j+1)%nu;b.quad(i*nu+j,i*nu+k,(i+1)*nu+k,(i+1)*nu+j);}b.N=b.P;return b;}();
  for(int s=0,left=specks;left>0&&s<40;s++){vec3 o(q.f(-.5f,.5f)*r,low(),q.f(-.5f,.5f)*r);Frame f(normalize(vec3(q.n(),.6f*q.n(),q.n())));int n=std::min(left,8+q.i(18));float R=r*q.f(.25f,.8f);for(int k=0;k<n;k++){float a=q.f(0,6.28f),u=std::sqrt(q.f())*R;float x=u*std::cos(a),y=u*std::sin(a);vec3 p=o+f.t*x+f.b*y+f.n*(.25f*(x*x-y*y)/R);float b=r*mix(.004f,.016f,std::pow(q.f(),3.f));if(room(p)<b*1.5f)continue;M.append(ball,xfT(p)*xfS(vec3(b)));left--;}}
  return M;}
Mesh seleniteMesh(float L,float r,uint32_t seed,float bevel){Rng q(seed);std::vector<Plane> P;auto add=[&](float a,float d){a*=PI/180;P.push_back({normalize(vec3(std::cos(a),q.f(-.006f,.006f),std::sin(a))),d});};
  // {010} pinacoid pair (wide faces) + {120} prism faces (angle 111 deg), ends cut by a steep slanted form
  float w=r*q.f(.50f,.66f);add(90,w);add(270,w*q.f(.95f,1.05f));for(float a:{34.f,146.f,214.f,326.f})add(a+q.f(-1,1),r*q.f(.86f,1.05f));
  float s=q.f(.8f,1.2f);P.push_back({normalize(vec3(.95f*s,.62f,.12f)),(L)*.62f/length(vec3(.95f*s,.62f,.12f))});P.push_back({normalize(vec3(-.75f,.80f,-.2f)),(L+.7f*r)*.80f/length(vec3(.75f,.80f,.2f))});P.push_back({vec3(0,-1,0),r});return convexMesh(P,bevel);}
