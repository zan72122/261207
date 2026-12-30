// 姫の書き出し（歩ける版）：原版 B5 の人物（CC0 素体＋育種済みの顔）を、腕を下ろした基本姿勢で書き出す。
// 163本の骨の重みは 20 本へまとめ、肌・髪・まつ毛・眉・ティアラ・目の位置と、骨の付け根を npy / json で出す。
#include "face.h"
#include "hair.h"
#include "costume.h"
#include "bsdf.h"
#include <fstream>
#include <unistd.h>
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));return xfBasis(x,y,cross(x,y),vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
static std::string OUT;
static void npy(const std::string&n,const void*d,const char*ty,size_t sz,std::vector<size_t> sh){std::ofstream f(OUT+"/"+n+".npy",std::ios::binary);std::string s="(";size_t c=1;for(auto x:sh){s+=std::to_string(x)+",";c*=x;}s+=")";std::string h="{'descr': '"+std::string(ty)+"', 'fortran_order': False, 'shape': "+s+", }";while((10+h.size()+1)%64)h+=' ';h+='\n';f.write("\x93NUMPY\x01\x00",8);uint16_t l=h.size();f.write((char*)&l,2);f.write(h.data(),h.size());f.write((const char*)d,c*sz);}
static void v3(const std::string&n,const std::vector<vec3>&v){std::vector<float> o;o.reserve(v.size()*3);for(auto&p:v){o.push_back(p.x);o.push_back(p.y);o.push_back(p.z);}npy(n,o.data(),"<f4",4,{v.size(),3});}
static float E(const char*n,float d){const char*s=getenv(n);return s?atof(s):d;}
static const char*KEEP[20]={"pelvis","spine1","chest","upperchest","neck","head","clavicle.L","shoulder.L","elbow.L","wrist.L","clavicle.R","shoulder.R","elbow.R","wrist.R","hip.L","knee.L","ankle.L","hip.R","knee.R","ankle.R"};
static const int PAR[20]={-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18};
static const char*SRC[20]={"root","spine04","spine03","spine01","neck01","head","clavicle.L","upperarm01.L","lowerarm01.L","wrist.L","clavicle.R","upperarm01.R","lowerarm01.R","wrist.R","upperleg01.L","lowerleg01.L","foot.L","upperleg01.R","lowerleg01.R","foot.R"};
// 元の骨 → まとめ先（重みを2本へ分ける骨もある）
static std::vector<std::pair<int,float>> fold(Human&H,int b){std::string n=H.B[b].name;int side=n.size()>2&&n.substr(n.size()-2)==".R"?1:0;std::string s=n.size()>2&&n[n.size()-2]=='.'?n.substr(0,n.size()-2):n;int A=side?10:6,L=side?17:14;
  static const std::map<std::string,std::vector<std::pair<int,float>>> M={{"root",{{0,1}}},{"spine05",{{0,.75f},{1,.25f}}},{"spine04",{{1,1}}},{"spine03",{{1,.25f},{2,.75f}}},{"spine02",{{2,.6f},{3,.4f}}},{"spine01",{{3,1}}},{"breast",{{3,.7f},{2,.3f}}},{"neck01",{{4,.8f},{3,.2f}}},{"neck02",{{4,1}}},{"neck03",{{4,.55f},{5,.45f}}},{"head",{{5,1}}}};
  auto it=M.find(s);if(it!=M.end())return it->second;if(s=="pelvis")return{{0,1}};if(s=="clavicle"||s=="shoulder01")return{{A,1}};if(s.rfind("upperarm",0)==0)return{{A+1,1}};if(s=="lowerarm01")return{{A+2,1}};if(s=="lowerarm02")return{{A+2,.72f},{A+3,.28f}};if(s=="wrist"||s.rfind("finger",0)==0||s.rfind("metacarpal",0)==0)return{{A+3,1}};if(s.rfind("upperleg",0)==0)return{{L,1}};if(s.rfind("lowerleg",0)==0)return{{L+1,1}};if(s=="foot"||s.rfind("toe",0)==0)return{{L+2,1}};
  int p=H.B[b].parent;return p<0?std::vector<std::pair<int,float>>{{0,1}}:fold(H,p);}
static void poseRest(Princess&P){Human&H=P.H;H.rig();H.world=xfS(.1f);H.rot("neck01",{1,0,0},2);{int h=H.b("head");H.loc[h]=xfS(E("HS",1.15f));}
  for(const char*s:{".L",".R"}){float k=s[1]=='L'?1:-1;H.rot(std::string("clavicle")+s,{0,0,1},-k*4);}
  for(const char*s:{".L",".R"}){HandRest h=handRest(H,s);vec3 ax=normalize(cross(h.fd,h.pn));for(int f=2;f<=5;f++)for(int k=1;k<=3;k++){float a=11*(k==1?.7f:1.f)*(1+.22f*(f-2));H.rot("finger"+std::to_string(f)+"-"+std::to_string(k)+s,ax,-a);}H.rot(std::string("finger1-2")+s,ax,-8);H.rot(std::string("finger1-3")+s,ax,-10);}
  H.solve();float ymin=1e9f;H.skin();for(auto i:H.joint["body"])ymin=std::min(ymin,H.W[i].y);H.world=xfT({0,-ymin,0})*xfS(.1f);H.solve();
  auto J=[&](const std::string&n){return H.world.pt(H.jpos(n));};Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  for(int q=0;q<2;q++){std::string s=q?".R":".L";float g=q?-1:1;vec3 S=J("upperarm01"+s),W=S+vec3(g*E("AX",.085f),-E("AY",.470f),E("AZ",.055f));vec3 fd=normalize(vec3(g*.06f,-1,.10f)),pn=normalize(vec3(-g*1.f,-.05f,-.18f));pn=normalize(pn-fd*dot(pn,fd));armIK(H,s,wi.pt(W),wd({g*.35f,-.1f,-1.f}),wd(fd),wd(pn));}
  H.skin();placeEyes(P,vec3(0));vec3 mid=(P.eyeC[0]+P.eyeC[1])*.5f;placeEyes(P,mid+vec3(0,0,6.f));}
int main(int c,char**v){OUT=v[1];gData="data";gCache="cache";gDetail=E("DETAIL",.6f);if(system(("mkdir -p cache "+OUT).c_str())){}
  FaceGenome g=loadGenome("params/face_final.txt");auto*P=new Princess;P->H=baseHuman();applyFace(P->H,g);setPrincess(P);poseRest(*P);Human&H=P->H;Scene S;HW w(S);heroMaterials(w);
  gHairCfg.wind={.0f,0,-.05f};gHairCfg.key="rest";
  std::ofstream man(OUT+"/manifest.json");man<<"{\"parts\":[";bool first=true;
  auto dump=[&](const std::string&name,Geo&G){Material&M=S.mats[G.mat];if(G.type==0){auto&m=G.mesh;v3(name+"_P",m.P);npy(name+"_F",m.F.data(),"<u4",4,{m.F.size(),3});if(m.N.size())v3(name+"_N",m.N);
      std::vector<vec3> col(m.P.size(),vec3(.5f));std::vector<vec4> prm(m.P.size());std::vector<uint32_t> pf(m.P.size(),0),pk(m.P.size(),0);for(size_t f=0;f<m.F.size();f++)for(int k=0;k<3;k++){pf[m.F[f][k]]=f;pk[m.F[f][k]]=k;}
      if(M.kind!=MK::DIELECTRIC)pfor(m.P.size(),[&](size_t i){Hit h;h.prim=pf[i];h.p=h.po=m.P[i];h.ng=h.ns=h.no=m.N.size()?m.N[i]:vec3(0,0,1);h.wo=h.ns;h.bary=vec3(pk[i]==0,pk[i]==1,pk[i]==2);h.pix=.0009f;Surf s;M.eval(h,s);col[i]=s.base;prm[i]=vec4(s.rough,s.coat,s.sssW,s.coatRough);});
      v3(name+"_C",col);npy(name+"_R",prm.data(),"<f4",4,{prm.size(),4});}
    else if(G.type==1){auto&C=G.cur;std::vector<float> pts,cc;std::vector<uint32_t> off={0};size_t i=0;while(i<C.I.size()){size_t j=i;while(j+1<C.I.size()&&C.I[j+1]==C.I[j]+1)j++;for(uint32_t q=C.I[i]+1;q<=C.I[j]+2;q++){auto&p=C.P[q];pts.insert(pts.end(),{p.x,p.y,p.z,p.w});}Hit h;h.A=C.A[i];h.uv=vec2(.6f,0);h.curve=true;Surf s;if(M.eval)M.eval(h,s);cc.insert(cc.end(),{s.base.x,s.base.y,s.base.z,C.A[i].w});off.push_back(pts.size()/4);i=j+1;}npy(name+"_P",pts.data(),"<f4",4,{pts.size()/4,4});npy(name+"_O",off.data(),"<u4",4,{off.size()});npy(name+"_C",cc.data(),"<f4",4,{cc.size()/4,4});}
    else npy(name+"_P",G.sph.P.data(),"<f4",4,{G.sph.P.size(),4});
    man<<(first?"":",")<<"{\"name\":\""<<name<<"\",\"type\":"<<G.type<<",\"mat\":\""<<M.name<<"\"}";first=false;};
  size_t a=0;auto flush=[&](const std::string&p){for(size_t i=a;i<S.geos.size();i++)dump(p+std::to_string(i-a),*S.geos[i]);a=S.geos.size();};
  buildSkin(w,2.0f);flush("skin");buildLashes(w);flush("lash");buildHair(w);flush("hair");size_t i0=S.insts.size();buildTiara(w,.0150f,true);flush("tiara");{Mesh ge;for(size_t i=i0;i<S.insts.size();i++)for(auto&q:S.objs[S.insts[i].obj].g)ge.append(q->mesh,S.insts[i].x);if(ge.P.size()){Geo G;G.mesh=ge;G.mat=w.mCrystal;dump("gems0",G);}}
  {PolyMesh pm;pm.P=H.W;pm.V.assign(24,std::vector<float>(H.P.size()));std::vector<std::vector<std::pair<int,float>>> fo(H.B.size());for(size_t i=0;i<H.B.size();i++)fo[i]=fold(H,i);
   for(size_t i=0;i<H.P.size();i++){for(int q=0;q<3;q++)pm.V[20+q][i]=H.P[i][q];float ww=0;for(auto&e:H.wt[i]){ww+=e.second;for(auto&t:fo[e.first])pm.V[t.first][i]+=t.second*e.second;}if(ww>0)for(int b=0;b<20;b++)pm.V[b][i]/=ww;else pm.V[5][i]=1;}
   int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body)pm.F.push_back(f.v);for(int l=0;l<2;l++)pm=catmullClark(pm);std::vector<uint32_t> F;for(auto&f:pm.F)for(int q=0;q<4;q++)F.push_back(f[q]);v3("body_P",pm.P);npy("body_F",F.data(),"<u4",4,{F.size()/4,4});std::vector<float> W(pm.P.size()*20);for(size_t i=0;i<pm.P.size();i++)for(int b=0;b<20;b++)W[i*20+b]=pm.V[b][i];npy("body_W",W.data(),"<f4",4,{pm.P.size(),20});}
  man<<"],\"eyes\":[";for(int e=0;e<2;e++)man<<(e?",":"")<<"{\"c\":["<<P->eyeC[e].x<<","<<P->eyeC[e].y<<","<<P->eyeC[e].z<<"],\"a\":["<<P->eyeAxis[e].x<<","<<P->eyeAxis[e].y<<","<<P->eyeAxis[e].z<<"]}";man<<"],\"eyeR\":"<<P->eyeR<<",\"iris\":"<<gFace.iris<<",\"bones\":[";
  for(int i=0;i<20;i++){vec3 p=H.world.pt(H.jpos(SRC[i]));man<<(i?",":"")<<"{\"n\":\""<<KEEP[i]<<"\",\"p\":"<<PAR[i]<<",\"h\":["<<p.x<<","<<p.y<<","<<p.z<<"]}";}
  man<<"],\"J\":{";bool f2=true;for(const char*n:{"head","neck01","spine01","spine02","spine03","spine04","spine05","upperarm01.L","upperarm01.R","lowerarm01.L","lowerarm01.R","wrist.L","wrist.R","upperleg01.L","upperleg01.R","lowerleg01.L","lowerleg01.R","foot.L","foot.R","finger3-1.L","finger3-1.R","finger3-3.L","finger3-3.R"}){vec3 p=H.world.pt(H.jpos(n));man<<(f2?"":",")<<"\""<<n<<"\":["<<p.x<<","<<p.y<<","<<p.z<<"]";f2=false;}
  man<<"}}";man.close();printf("export done\n");fflush(stdout);_exit(0);}
