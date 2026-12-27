// w2_princess.cpp — builds the princess of B1 and writes her, in her own space (feet at the origin), as princess.raw: every mesh with the colour of its material in every corner, every hair as a line, every pearl as centre and radius (W2_PRINCESS=folder)
#include "world.h"
#include "princess/princess.h"
#include <functional>
#include "w2_ov.h"
void w2emb(const char*);
void w2princess(Scene&S,const char*dirc){std::string dir=dirc;w2emb((dir+"/emb.ppm").c_str());if(getenv("W2_EMBONLY"))return;size_t g0=S.geos.size(),i0=S.insts.size();addPrincess(S);Xf X=princessPlace(),Y=xfInv(X);printf("[%.1fs] princess built\n",nowS());fflush(stdout);
  struct Ob{size_t g;std::vector<vec3> P,N;vec4 a;};std::map<size_t,Ob> ob;for(size_t i=i0;i<S.insts.size();i++){auto&I=S.insts[i];for(auto&g:S.objs[I.obj].g){if(g->type)continue;Mesh m;m.append(g->mesh,I.x);auto q=std::make_shared<Geo>(*g);q->mesh=m;ob[S.geos.size()]={0,g->mesh.P,g->mesh.N,I.a};S.geos.push_back(q);}}
  FILE*f=fopen((dir+"/princess.raw").c_str(),"wb");uint32_t n=S.geos.size()-g0;fwrite(&n,4,1,f);
  for(size_t i=g0;i<S.geos.size();i++){auto&g=*S.geos[i];char name[64]={0};strncpy(name,S.mats[g.mat].name.c_str(),63);auto op=ob.find(i);bool in=op!=ob.end();
    if(g.type==0){auto&m=g.mesh;if(m.N.size()!=m.P.size())m.normals();size_t nv=m.P.size();std::vector<vec3> C(nv),E(nv),P(nv),N(nv);std::vector<vec2> RM(nv),UV(nv,vec2(0,0));std::vector<uint32_t> vf(nv,0);for(size_t t=0;t<m.F.size();t++)for(int k=0;k<3;k++)vf[m.F[t][k]]=t*3+k;bool glass=S.mats[g.mat].kind==MK::DIELECTRIC||!S.mats[g.mat].eval;
      pfor(nv,[&](size_t v){Hit h;h.p=h.po=m.P[v];h.no=h.ns=h.ng=m.N[v];h.wo=normalize(vec3(.1f,1.3f,6.f)-h.p);h.prim=vf[v]/3;{int k=vf[v]%3;h.bary=vec3(k==0,k==1,k==2);}if(in){h.po=op->second.P[v];h.no=op->second.N[v];h.ia=op->second.a;}if(m.UV.size())h.uv=UV[v]=m.UV[v];if(m.A.size())h.A=m.A[v];h.mat=g.mat;h.geom=i;h.pix=.0010f;h.t=1;Surf s;s.n=h.ns;s.T=vec3(1,0,0);if(!glass)S.mats[g.mat].eval(h,s);C[v]=s.base;E[v]=s.emit;RM[v]={s.rough,s.metal};P[v]=Y.pt(m.P[v]);N[v]=normalize(Y.vec(m.N[v]));},256);
      uint32_t h[5]={0,(uint32_t)nv,(uint32_t)m.F.size(),1u,in?1u:0u};fwrite(name,1,64,f);fwrite(h,4,5,f);fwrite(P.data(),12,nv,f);fwrite(N.data(),12,nv,f);fwrite(UV.data(),8,nv,f);fwrite(C.data(),12,nv,f);fwrite(E.data(),12,nv,f);fwrite(RM.data(),8,nv,f);fwrite(m.F.data(),12,m.F.size(),f);}
    else{auto&P0=g.type==1?g.cur.P:g.sph.P;std::vector<vec4> P(P0.size());for(size_t k=0;k<P.size();k++)P[k]=vec4(Y.pt(P0[k].xyz()),P0[k].w);uint32_t h[5]={(uint32_t)g.type,(uint32_t)P.size(),g.type==1?(uint32_t)g.cur.I.size():0u,0,0};fwrite(name,1,64,f);fwrite(h,4,5,f);fwrite(P.data(),16,P.size(),f);if(g.type==1){fwrite(g.cur.I.data(),4,g.cur.I.size(),f);fwrite(g.cur.A.data(),16,g.cur.A.size(),f);}}}
  fclose(f);vec3 p=Y.pt(palmPearl()),e=Y.pt(princessEyes());printf("palm pearl %.4f %.4f %.4f eyes %.4f %.4f %.4f\n[%.1fs] princess.raw written, %u pieces\n",p.x,p.y,p.z,e.x,e.y,e.z,nowS(),n);fflush(stdout);}
