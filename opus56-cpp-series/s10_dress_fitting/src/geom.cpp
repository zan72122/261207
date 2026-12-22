#include "geom.h"
#include <unordered_map>
#include <mutex>
std::string gCache="cache",gData="data"; float gDetail=1;
Mesh meshSDF(const SDF&f,vec3 lo,vec3 hi,float h,float lip,bool project){
  const int B=16;int nx=std::ceil((hi.x-lo.x)/h/B),ny=std::ceil((hi.y-lo.y)/h/B),nz=std::ceil((hi.z-lo.z)/h/B);float bs=B*h,hd=bs*.8661f+h*2;
  struct Blk{std::vector<vec3> v;std::vector<int> idx;std::vector<std::array<int,4>> e;int off=0;}; // idx: cell->vert
  std::vector<std::unique_ptr<Blk>> blk((size_t)nx*ny*nz);auto bid=[&](int x,int y,int z){return (size_t)z*ny*nx+(size_t)y*nx+x;};
  pfor(blk.size(),[&](size_t bi){int bx=bi%nx,by=(bi/nx)%ny,bz=bi/nx/ny;vec3 o=lo+vec3(bx*bs,by*bs,bz*bs);if(std::fabs(f(o+vec3(bs*.5f)))>hd*lip)return;
    const int N=B+1;std::vector<float> s(N*N*N);bool a=false,b=false;for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){float v=f(o+vec3(i*h,j*h,k*h));if(v==0)v=1e-9f;s[(k*N+j)*N+i]=v;(v<0?a:b)=true;}if(!a||!b)return;
    auto q=std::make_unique<Blk>();q->idx.assign(B*B*B,-1);auto S=[&](int i,int j,int k){return s[(k*N+j)*N+i];};
    for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float c[8];int m=0;for(int t=0;t<8;t++){c[t]=S(i+(t&1),j+((t>>1)&1),k+(t>>2));if(c[t]<0)m|=1<<t;}if(m==0||m==255)continue;vec3 p(0);int n=0;static const int E[12][2]={{0,1},{2,3},{4,5},{6,7},{0,2},{1,3},{4,6},{5,7},{0,4},{1,5},{2,6},{3,7}};
      for(auto&e:E){float x=c[e[0]],y=c[e[1]];if((x<0)==(y<0))continue;float t=x/(x-y);vec3 A(e[0]&1,(e[0]>>1)&1,e[0]>>2),C(e[1]&1,(e[1]>>1)&1,e[1]>>2);p+=mix(A,C,t);n++;}p=p/float(n);q->idx[(k*B+j)*B+i]=q->v.size();q->v.push_back(o+(vec3(i,j,k)+p)*h);}
    for(int k=0;k<B;k++)for(int j=0;j<B;j++)for(int i=0;i<B;i++){float s0=S(i,j,k);for(int ax=0;ax<3;ax++){float s1=S(i+(ax==0),j+(ax==1),k+(ax==2));if((s0<0)!=(s1<0))q->e.push_back({i+bx*B,j+by*B,k+bz*B,ax|(s0<0?4:0)});}}
    blk[bi]=std::move(q);});
  Mesh m;for(auto&b:blk)if(b){b->off=m.P.size();m.P.insert(m.P.end(),b->v.begin(),b->v.end());}
  auto cell=[&](int x,int y,int z)->int{if(x<0||y<0||z<0)return -1;int bx=x/B,by=y/B,bz=z/B;if(bx>=nx||by>=ny||bz>=nz)return -1;auto&b=blk[bid(bx,by,bz)];if(!b)return -1;int i=b->idx[((z%B)*B+(y%B))*B+(x%B)];return i<0?-1:i+b->off;};
  for(auto&b:blk)if(b)for(auto&e:b->e){int x=e[0],y=e[1],z=e[2],ax=e[3]&3;bool neg=e[3]&4;int c[4];if(ax==0){c[0]=cell(x,y-1,z-1);c[1]=cell(x,y,z-1);c[2]=cell(x,y,z);c[3]=cell(x,y-1,z);}else if(ax==1){c[0]=cell(x-1,y,z-1);c[1]=cell(x-1,y,z);c[2]=cell(x,y,z);c[3]=cell(x,y,z-1);}else{c[0]=cell(x-1,y-1,z);c[1]=cell(x,y-1,z);c[2]=cell(x,y,z);c[3]=cell(x-1,y,z);}
      if(c[0]<0||c[1]<0||c[2]<0||c[3]<0)continue;if(neg)m.quad(c[0],c[1],c[2],c[3]);else m.quad(c[3],c[2],c[1],c[0]);}
  m.N.resize(m.P.size());float e=h*.5f;pfor(m.P.size(),[&](size_t i){vec3 p=m.P[i];auto G=[&](vec3 p){return vec3(f(p+vec3(e,0,0))-f(p-vec3(e,0,0)),f(p+vec3(0,e,0))-f(p-vec3(0,e,0)),f(p+vec3(0,0,e))-f(p-vec3(0,0,e)))/(2*e);};vec3 g=G(p);if(project){float d=f(p),l=std::max(.3f,length(g));vec3 st=normalize(g)*(d/l);float sl=length(st);if(sl>h*.7f)st=st*(h*.7f/sl);p-=st;m.P[i]=p;g=G(p);}m.N[i]=normalize(g);},256);
  return m;}
PolyMesh catmullClark(const PolyMesh&m){PolyMesh r;size_t nv=m.P.size(),nf=m.F.size(),nc=m.V.size();std::unordered_map<uint64_t,uint32_t> em;em.reserve(nf*4);struct E{uint32_t a,b;int f0=-1,f1=-1;};std::vector<E> es;auto key=[](uint32_t a,uint32_t b){if(a>b)std::swap(a,b);return ((uint64_t)a<<32)|b;};
  std::vector<std::vector<uint32_t>> fe(nf);for(size_t f=0;f<nf;f++){auto&F=m.F[f];for(size_t k=0;k<F.size();k++){uint32_t a=F[k],b=F[(k+1)%F.size()];auto it=em.find(key(a,b));uint32_t id;if(it==em.end()){id=es.size();em[key(a,b)]=id;E e;e.a=a;e.b=b;e.f0=f;es.push_back(e);}else{id=it->second;es[id].f1=f;}fe[f].push_back(id);}}
  size_t ne=es.size();std::vector<vec3> fp(nf);r.P.resize(nv+ne+nf);r.V.assign(nc,std::vector<float>(nv+ne+nf));
  for(size_t f=0;f<nf;f++){vec3 s(0);for(auto v:m.F[f])s+=m.P[v];fp[f]=s/float(m.F[f].size());r.P[nv+ne+f]=fp[f];for(size_t c=0;c<nc;c++){float q=0;for(auto v:m.F[f])q+=m.V[c][v];r.V[c][nv+ne+f]=q/m.F[f].size();}}
  std::vector<vec3> fs(nv),es2(nv),bs(nv);std::vector<int> n(nv),nb(nv);
  for(size_t e=0;e<ne;e++){auto&x=es[e];vec3 md=(m.P[x.a]+m.P[x.b])*.5f;r.P[nv+e]=x.f1>=0?(m.P[x.a]+m.P[x.b]+fp[x.f0]+fp[x.f1])*.25f:md;for(size_t c=0;c<nc;c++)r.V[c][nv+e]=.5f*(m.V[c][x.a]+m.V[c][x.b]);for(auto v:{x.a,x.b}){es2[v]+=md;n[v]++;if(x.f1<0){bs[v]+=md;nb[v]++;}}}
  std::vector<int> nfv(nv);for(size_t f=0;f<nf;f++)for(auto v:m.F[f]){fs[v]+=fp[f];nfv[v]++;}
  for(size_t v=0;v<nv;v++){if(n[v]==0){r.P[v]=m.P[v];}else if(nb[v]>0)r.P[v]=(bs[v]/float(nb[v]))*.5f+m.P[v]*.5f;else{float k=n[v];r.P[v]=(fs[v]/float(nfv[v])+es2[v]/k*2+m.P[v]*(k-3))/k;}for(size_t c=0;c<nc;c++)r.V[c][v]=m.V[c][v];}
  r.F.reserve(nf*4);for(size_t f=0;f<nf;f++){size_t k=m.F[f].size();for(size_t i=0;i<k;i++)r.F.push_back({m.F[f][i],(uint32_t)(nv+fe[f][i]),(uint32_t)(nv+ne+f),(uint32_t)(nv+fe[f][(i+k-1)%k])});}
  return r;}
Mesh triangulate(const PolyMesh&m){Mesh r;r.P=m.P;for(auto&f:m.F)for(size_t i=1;i+1<f.size();i++)r.F.push_back({f[0],f[i],f[i+1]});r.normals();return r;}
vec3 catmull(const std::vector<vec3>&p,float t){int n=p.size();if(n==1)return p[0];float x=clampf(t,0,1)*(n-1);int i=std::min(n-2,(int)x);float u=x-i;vec3 p1=p[i],p2=p[i+1],p0=i>0?p[i-1]:p1*2-p2,p3=i+2<n?p[i+2]:p2*2-p1;return ((p1*2)+(p2-p0)*u+(p0*2-p1*5+p2*4-p3)*(u*u)+(p1*3-p0-p2*3+p3)*(u*u*u))*.5f;}
float interp(const std::vector<float>&v,float t){int n=v.size();if(n==1)return v[0];float x=sat(t)*(n-1);int i=std::min(n-2,(int)x);float u=x-i;float p1=v[i],p2=v[i+1],p0=i>0?v[i-1]:2*p1-p2,p3=i+2<n?v[i+2]:2*p2-p1;return .5f*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u);}
Mesh sweep(const std::vector<vec3>&path,const std::function<vec2(float,float)>&prof,int nu,int nv,bool closed,vec3 up,bool caps){Mesh m;int n=nu;std::vector<vec3> C(n),T(n),X(n);for(int i=0;i<n;i++){float t=closed?i/float(n):i/float(n-1);C[i]=catmull(path,t);T[i]=normalize(catmull(path,std::min(1.f,t+.5f/n))-catmull(path,std::max(0.f,t-.5f/n)));}
  X[0]=cross(up,T[0]);if(length2(X[0])<1e-6f)X[0]=cross(vec3(1,0,0),T[0]);X[0]=normalize(X[0]);for(int i=1;i<n;i++){vec3 x=X[i-1]-T[i]*dot(X[i-1],T[i]);X[i]=normalize(x);}
  if(closed){vec3 x=X[n-1]-T[0]*dot(X[n-1],T[0]);x=normalize(x);float a=std::atan2(dot(cross(x,X[0]),T[0]),dot(x,X[0]));for(int i=0;i<n;i++)X[i]=xfR(T[i],a*i/n).vec(X[i]);}
  for(int i=0;i<n;i++){vec3 Y=cross(T[i],X[i]);float t=closed?i/float(n):i/float(n-1);for(int j=0;j<nv;j++){vec2 q=prof(t,2*PI*j/nv);m.P.push_back(C[i]+X[i]*q.x+Y*q.y);m.UV.push_back({t,j/float(nv)});}}
  int R=closed?n:n-1;for(int i=0;i<R;i++)for(int j=0;j<nv;j++){int i1=(i+1)%n,j1=(j+1)%nv;m.quad(i*nv+j,i*nv+j1,i1*nv+j1,i1*nv+j);}
  if(!closed&&caps)for(int e=0;e<2;e++){int i=e?n-1:0;uint32_t c=m.P.size();m.P.push_back(C[i]);m.UV.push_back({e?1.f:0.f,0});for(int j=0;j<nv;j++){uint32_t a=i*nv+j,b=i*nv+(j+1)%nv;if(e)m.F.push_back({c,a,b});else m.F.push_back({c,b,a});}}
  m.normals();return m;}
Mesh lathe(const std::vector<vec2>&pr,int n){Mesh m;int k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].y,-pr[i].x*std::sin(a)});m.UV.push_back({j/float(n),i/float(k-1)});}
  for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;}
Mesh gridMesh(int nu,int nv,const std::function<vec3(float,float)>&f,bool wrap){Mesh m;int U=wrap?nu:nu+1;m.P.resize((size_t)U*(nv+1));m.UV.resize(m.P.size());pfor(nv+1,[&](size_t j){for(int i=0;i<U;i++){float u=i/float(nu),v=j/float(nv);m.P[j*U+i]=f(u,v);m.UV[j*U+i]={u,v};}});for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){int i1=wrap?(i+1)%nu:i+1;m.quad(j*U+i,j*U+i1,(j+1)*U+i1,(j+1)*U+i);}m.normals();return m;}
Mesh boxMesh(vec3 c,vec3 h,float b){Mesh m;int n=4;auto face=[&](vec3 a,vec3 u,vec3 v){uint32_t o=m.P.size();std::vector<float> s={-1};for(int i=1;i<=n;i++)s.push_back(-2-i);/*bevel samples*/std::vector<std::pair<float,float>> co;/*pos,bevel ang*/
    std::vector<float> ang;for(int i=0;i<=n;i++)ang.push_back(PI/4*(1-i/float(n)));int K=2*(n+1);for(int j=0;j<K;j++)for(int i=0;i<K;i++){auto g=[&](int k)->float{bool l=k<=n;return l?-ang[k]:ang[K-1-k];};float au=g(i),av=g(j);vec3 d=normalize(a+u*std::tan(au)+v*std::tan(av));float su=i<=n?-1:1,sv=j<=n?-1:1;vec3 hh=h-vec3(b);vec3 cc=(a*std::fabs(dot(a,hh)))+u*(su*std::fabs(dot(u,hh)))+v*(sv*std::fabs(dot(v,hh)));m.P.push_back(c+cc+d*b);m.N.push_back(d);}
    for(int j=0;j+1<K;j++)for(int i=0;i+1<K;i++)m.quad(o+j*K+i,o+j*K+i+1,o+(j+1)*K+i+1,o+(j+1)*K+i);};
  face({0,0,1},{1,0,0},{0,1,0});face({0,0,-1},{-1,0,0},{0,1,0});face({1,0,0},{0,0,-1},{0,1,0});face({-1,0,0},{0,0,1},{0,1,0});face({0,1,0},{1,0,0},{0,0,-1});face({0,-1,0},{1,0,0},{0,0,1});return m;}
template<class T> static void wv(FILE*f,const std::vector<T>&v){uint64_t n=v.size();fwrite(&n,8,1,f);if(n)fwrite(v.data(),sizeof(T),n,f);} template<class T> static bool rv(FILE*f,std::vector<T>&v){uint64_t n;if(fread(&n,8,1,f)!=1)return false;v.reserve(n+2);v.resize(n);return n==0||fread(v.data(),sizeof(T),n,f)==n;}
static std::string cn(const std::string&k){char b[64];snprintf(b,64,"_d%.2f.bin",gDetail);return gCache+"/"+k+b;}
bool loadCache(const std::string&k,Mesh&m){FILE*f=fopen(cn(k).c_str(),"rb");if(!f)return false;bool o=rv(f,m.P)&&rv(f,m.N)&&rv(f,m.UV)&&rv(f,m.A)&&rv(f,m.F);fclose(f);return o;}
void saveCache(const std::string&k,const Mesh&m){FILE*f=fopen(cn(k).c_str(),"wb");if(!f)return;wv(f,m.P);wv(f,m.N);wv(f,m.UV);wv(f,m.A);wv(f,m.F);fclose(f);}
bool loadCache(const std::string&k,Curves&m){FILE*f=fopen(cn(k).c_str(),"rb");if(!f)return false;bool o=rv(f,m.P)&&rv(f,m.I)&&rv(f,m.A);fclose(f);return o;}
void saveCache(const std::string&k,const Curves&m){FILE*f=fopen(cn(k).c_str(),"wb");if(!f)return;wv(f,m.P);wv(f,m.I);wv(f,m.A);fclose(f);}
Mesh cached(const std::string&k,const std::function<Mesh()>&f){Mesh m;if(loadCache(k,m))return m;printf("build %s...",k.c_str());fflush(stdout);m=f();printf(" %zu verts %zu tris\n",m.P.size(),m.F.size());saveCache(k,m);return m;}
Curves cachedC(const std::string&k,const std::function<Curves()>&f){Curves m;if(loadCache(k,m))return m;printf("build %s...",k.c_str());fflush(stdout);m=f();printf(" %zu cps %zu segs\n",m.P.size(),m.I.size());saveCache(k,m);return m;}
PolyMesh catmullClarkFV(const PolyMesh&m,FVar&fv){PolyMesh r=catmullClark(m);FVar o;o.uv.reserve(r.F.size());for(size_t f=0;f<m.F.size();f++){size_t k=m.F[f].size();vec2 c;for(auto&u:fv.uv[f])c=c+u*(1.f/k);for(size_t i=0;i<k;i++){vec2 a=fv.uv[f][i],b=fv.uv[f][(i+1)%k],p=fv.uv[f][(i+k-1)%k];o.uv.push_back({a,(a+b)*.5f,c,(a+p)*.5f});}}fv=std::move(o);return r;}

uint32_t srcHash(const std::string&fn){static std::map<std::string,uint32_t> memo;auto it=memo.find(fn);if(it!=memo.end())return it->second;uint32_t h=7;if(FILE*f=fopen(fn.c_str(),"rb")){int c;while((c=fgetc(f))!=EOF)h=hashc(h,c);fclose(f);}return memo[fn]=h;} // look-dev caches are keyed by the generating source file
