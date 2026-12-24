// export.cpp — Wave 1 B4 の人物コード（CC0 素体＋育種済みの顔）を借り、歩く姿勢を付けて npy で書き出す。描画は Cycles、布は Taichi。
#include "face.h"
#include "hair.h"
#include "costume.h"
#include "bsdf.h"
#include <fstream>
#include <unistd.h>
static Xf frameMap(vec3 x0,vec3 y0,vec3 x1,vec3 y1){auto mk=[](vec3 x,vec3 y){x=normalize(x);y=normalize(y-x*dot(x,y));vec3 z=cross(x,y);return xfBasis(x,y,z,vec3(0));};return mk(x1,y1)*xfInv(mk(x0,y0));}
struct HandRest{vec3 fd,pn;};
static HandRest handRest(Human&H,const std::string&s){auto J=[&](const char*n){return H.B[H.b(std::string(n)+s)].h;};auto Tt=[&](const char*n){return H.B[H.b(std::string(n)+s)].t;};HandRest r;vec3 w=J("wrist");r.fd=normalize((J("finger3-1")+J("finger4-1"))*.5f-w);vec3 n=normalize(cross(J("finger2-1")-w,J("finger5-1")-w));vec3 d1=normalize(J("finger3-2")-J("finger3-1")),d2=normalize(Tt("finger3-3")-J("finger3-3"));if(dot(d2-d1,n)<0)n=-n;r.pn=normalize(n-r.fd*dot(n,r.fd));return r;}
static void armIK(Human&H,const std::string&s,vec3 wristT,vec3 pole,vec3 fd,vec3 pn){ // all body space
  H.solve();auto&U=H.B[H.b("upperarm01"+s)];vec3 S=U.G.pt(U.h),E0=H.B[H.b("lowerarm01"+s)].h,W0=H.B[H.b("wrist"+s)].h,S0=U.h;float l1=length(E0-S0),l2=length(W0-E0);vec3 d=wristT-S;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float ca=clampf((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);vec3 pp=normalize(pole-d*dot(pole,d));vec3 E=S+d*(l1*ca)+pp*(l1*std::sqrt(1-ca*ca));vec3 W=S+d*L;
  vec3 back(0,0,-1);Xf R1=frameMap(E0-S0,back,E-S,pp),R2=frameMap(W0-E0,back,W-E,pp);H.rotG("upperarm01"+s,R1);H.rotG("upperarm02"+s,R1);H.rotG("lowerarm01"+s,R2);
  HandRest h=handRest(H,s);Xf RH=frameMap(h.fd,h.pn,fd,pn);vec3 ax=normalize(W-E);vec3 a=R2.vec(h.pn),b=RH.vec(h.pn);a=normalize(a-ax*dot(a,ax));b=normalize(b-ax*dot(b,ax));float ang=std::atan2(dot(cross(a,b),ax),dot(a,b));H.rotG("lowerarm01"+s,xfR(ax,ang*.25f)*R2);H.rotG("lowerarm02"+s,xfR(ax,ang*.65f)*R2);H.rotG("wrist"+s,RH);}
static std::string OUT;
static void npy(const std::string&n,const void*d,const char*ty,size_t sz,std::vector<size_t> sh){std::ofstream f(OUT+"/"+n+".npy",std::ios::binary);std::string s="(";size_t c=1;for(auto x:sh){s+=std::to_string(x)+",";c*=x;}s+=")";std::string h="{'descr': '"+std::string(ty)+"', 'fortran_order': False, 'shape': "+s+", }";while((10+h.size()+1)%64)h+=' ';h+='\n';f.write("\x93NUMPY\x01\x00",8);uint16_t l=h.size();f.write((char*)&l,2);f.write(h.data(),h.size());f.write((const char*)d,c*sz);}
static void v3(const std::string&n,const std::vector<vec3>&v){std::vector<float> o;o.reserve(v.size()*3);for(auto&p:v){o.push_back(p.x);o.push_back(p.y);o.push_back(p.z);}npy(n,o.data(),"<f4",4,{v.size(),3});}
static float E(const char*n,float d){const char*s=getenv(n);return s?atof(s):d;}
// 歩く姿勢: 右足を前へ、体は軽くひねり、左手は裾を持ち、右手は後ろへ流したヴェールの端に添える
static void poseDesert(Princess&P){Human&H=P.H;H.rig();H.world=xfS(.1f);
  H.rot("spine05",{0,1,0},E("PY",4));H.rot("spine04",{1,0,0},1.5f);H.rot("spine03",{0,1,0},-3);H.rot("spine02",{1,0,0},-2.f);H.rot("spine01",{0,1,0},-3);H.rot("neck01",{1,0,0},2);H.rot("neck02",{0,1,0},E("NY",5));H.rot("neck03",{0,1,0},E("NY",5));H.rot("head",{0,1,0},E("HY",7));H.rot("head",{0,0,1},E("HR",-3.f));H.rot("head",{1,0,0},E("HP",1.f));
  {int h=H.b("head");H.loc[h]=H.loc[h]*xfS(E("HS",1.15f));}
  H.rot("upperleg01.R",{1,0,0},-22);H.rot("lowerleg01.R",{1,0,0},10);H.rot("foot.R",{1,0,0},2);H.rot("upperleg01.L",{1,0,0},13);H.rot("lowerleg01.L",{1,0,0},24);H.rot("foot.L",{1,0,0},16);
  for(const char*s:{".L",".R"}){float k=s[1]=='L'?1:-1;H.rot(std::string("clavicle")+s,{0,0,1},-k*4);}
  // 指: 付け根から先へ少しずつ曲げ、小指ほど深く
  for(const char*s:{".L",".R"}){HandRest h=handRest(H,s);vec3 ax=normalize(cross(h.fd,h.pn));for(int f=2;f<=5;f++)for(int k=1;k<=3;k++){float a=(s[1]=='L'?E("CL",16):E("CR",9))*(k==1?.7f:1.f)*(1+.22f*(f-2));H.rot("finger"+std::to_string(f)+"-"+std::to_string(k)+s,ax,E("CS",-1)*a);}
    H.rot(std::string("finger1-2")+s,ax,E("CS",-1)*10);H.rot(std::string("finger1-3")+s,ax,E("CS",-1)*12);}
  H.solve();float ymin=1e9f;H.skin();for(auto i:H.joint["body"])ymin=std::min(ymin,H.W[i].y);H.world=xfT({0,-ymin+.012f,0})*xfS(.1f);H.solve();
  auto J=[&](const std::string&n){return H.world.pt(H.jpos(n));};Xf wi=xfInv(H.world);auto wd=[&](vec3 d){return normalize(wi.vec(d));};
  vec3 sL=J("upperarm01.L"),sR=J("upperarm01.R");
  vec3 wL=sL+vec3(E("LX",.13f),E("LY",-.44f),E("LZ",.17f)),wR=sR+vec3(E("RX",-.20f),E("RY",-.42f),E("RZ",-.10f));
  {vec3 fd=normalize(vec3(E("LFX",.10f),E("LFY",-.72f),E("LFZ",.62f))),pn=normalize(vec3(E("LPX",-1.f),E("LPY",-.15f),E("LPZ",.05f)));pn=normalize(pn-fd*dot(pn,fd));armIK(H,".L",wi.pt(wL),wd({.55f,-.25f,-.75f}),wd(fd),wd(pn));}
  {vec3 fd=normalize(vec3(E("RFX",-.42f),E("RFY",-.80f),E("RFZ",.10f))),pn=normalize(vec3(E("RPX",.75f),E("RPY",-.45f),E("RPZ",-.25f)));pn=normalize(pn-fd*dot(pn,fd));armIK(H,".R",wi.pt(wR),wd({-.45f,-.10f,-.85f}),wd(fd),wd(pn));}
  H.skin();
  vec3 fw=normalize((H.world*H.B[H.b("head")].G).vec({0,0,1})),up=normalize((H.world*H.B[H.b("head")].G).vec({0,1,0})),rt=normalize(cross(up,fw));vec3 g=normalize(fw+rt*E("GX",.05f)+up*E("GY",.01f));placeEyes(P,vec3(0));vec3 mid=(P.eyeC[0]+P.eyeC[1])*.5f;placeEyes(P,mid+g*3.2f);
  printf("pose eyes %.3f %.3f %.3f fwd %.2f %.2f %.2f wrist L %.2f %.2f %.2f R %.2f %.2f %.2f\n",mid.x,mid.y,mid.z,fw.x,fw.y,fw.z,J("wrist.L").x,J("wrist.L").y,J("wrist.L").z,J("wrist.R").x,J("wrist.R").y,J("wrist.R").z);}
int main(int c,char**v){OUT=v[1];gData="data";gCache="cache";gDetail=E("DETAIL",1.f);bool hair=E("HAIR",1)>0;if(system(("mkdir -p cache "+OUT).c_str())){}
  FaceGenome g=loadGenome("params/face_final.txt");auto*P=new Princess;P->H=baseHuman();applyFace(P->H,g);setPrincess(P);poseDesert(*P);Human&H=P->H;Scene S;HW w(S);heroMaterials(w);
  gHairCfg.wind={E("WX",.10f),E("WY",.06f),E("WZ",-.62f)};gHairCfg.key="sand_"+std::to_string((int)(E("WX",.1f)*100))+"_"+std::to_string((int)(E("WZ",-.62f)*100))+"_"+std::to_string((int)(E("HY",7)*10+E("NY",5)*1000));
  std::ofstream man(OUT+"/manifest.json");man<<"{\"parts\":[";bool first=true;
  auto dump=[&](const std::string&name,Geo&G){Material&M=S.mats[G.mat];if(G.type==0){auto&m=G.mesh;v3(name+"_P",m.P);npy(name+"_F",m.F.data(),"<u4",4,{m.F.size(),3});
      std::vector<vec3> col(m.P.size(),vec3(.5f));std::vector<vec4> prm(m.P.size());std::vector<uint32_t> pf(m.P.size(),0),pk(m.P.size(),0);for(size_t f=0;f<m.F.size();f++)for(int k=0;k<3;k++){pf[m.F[f][k]]=f;pk[m.F[f][k]]=k;}
      if(M.kind!=MK::DIELECTRIC)pfor(m.P.size(),[&](size_t i){Hit h;h.prim=pf[i];h.p=h.po=m.P[i];h.ng=h.ns=h.no=m.N.size()?m.N[i]:vec3(0,0,1);h.wo=h.ns;h.bary=vec3(pk[i]==0,pk[i]==1,pk[i]==2);h.pix=.00030f;Surf s;M.eval(h,s);col[i]=s.base;prm[i]=vec4(s.rough,s.coat,s.sssW,s.coatRough);});
      v3(name+"_C",col);npy(name+"_R",prm.data(),"<f4",4,{prm.size(),4});}
    else if(G.type==1){auto&C=G.cur;std::vector<float> pts,cc;std::vector<uint32_t> off={0};size_t i=0;while(i<C.I.size()){size_t j=i;while(j+1<C.I.size()&&C.I[j+1]==C.I[j]+1)j++;for(uint32_t q=C.I[i]+1;q<=C.I[j]+2;q++){auto&p=C.P[q];pts.insert(pts.end(),{p.x,p.y,p.z,p.w});}Hit h;h.A=C.A[i];h.uv=vec2(.6f,0);h.curve=true;Surf s;if(M.eval)M.eval(h,s);cc.insert(cc.end(),{s.base.x,s.base.y,s.base.z,C.A[i].w});off.push_back(pts.size()/4);i=j+1;}npy(name+"_P",pts.data(),"<f4",4,{pts.size()/4,4});npy(name+"_O",off.data(),"<u4",4,{off.size()});npy(name+"_C",cc.data(),"<f4",4,{cc.size()/4,4});}
    else npy(name+"_P",G.sph.P.data(),"<f4",4,{G.sph.P.size(),4});
    man<<(first?"":",")<<"{\"name\":\""<<name<<"\",\"type\":"<<G.type<<",\"mat\":\""<<M.name<<"\"}";first=false;};
  size_t a=0;auto flush=[&](const std::string&p){for(size_t i=a;i<S.geos.size();i++)dump(p+std::to_string(i-a),*S.geos[i]);a=S.geos.size();};
  buildSkin(w,2.0f);flush("skin");buildLashes(w);flush("lash");
  if(hair){buildHair(w);flush("hair");size_t i0=S.insts.size();buildTiara(w,.0150f,true);flush("tiara");int k=0;Mesh ge;for(size_t i=i0;i<S.insts.size();i++)for(auto&q:S.objs[S.insts[i].obj].g)ge.append(q->mesh,S.insts[i].x);if(ge.P.size()){Geo G;G.mesh=ge;G.mat=w.mCrystal;dump("gems0",G);}(void)k;}
  // 布の衝突と胴着のための全身（四角面、細分2回）
  {PolyMesh pm;pm.P=H.W;pm.V.assign(4,std::vector<float>(H.P.size()));std::vector<char> arm(H.B.size(),0);for(size_t i=0;i<H.B.size();i++){int k=i;while(k>=0){if(H.B[k].name.rfind("upperarm01",0)==0){arm[i]=1;break;}k=H.B[k].parent;}}
   for(size_t i=0;i<H.P.size();i++){for(int q=0;q<3;q++)pm.V[q][i]=H.P[i][q];float x=0,ww=0;for(auto&e:H.wt[i]){ww+=e.second;if(arm[e.first])x+=e.second;}pm.V[3][i]=ww>0?x/ww:0;}
   int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body)pm.F.push_back(f.v);for(int l=0;l<2;l++)pm=catmullClark(pm);std::vector<uint32_t> F;for(auto&f:pm.F)for(int q=0;q<4;q++)F.push_back(f[q]);v3("body_P",pm.P);npy("body_F",F.data(),"<u4",4,{F.size()/4,4});std::vector<vec3> Q(pm.P.size());for(size_t i=0;i<Q.size();i++)Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);v3("body_Q",Q);npy("body_A",pm.V[3].data(),"<f4",4,{pm.P.size()});}
  man<<"],\"eyes\":[";for(int e=0;e<2;e++)man<<(e?",":"")<<"{\"c\":["<<P->eyeC[e].x<<","<<P->eyeC[e].y<<","<<P->eyeC[e].z<<"],\"a\":["<<P->eyeAxis[e].x<<","<<P->eyeAxis[e].y<<","<<P->eyeAxis[e].z<<"]}";man<<"],\"eyeR\":"<<P->eyeR<<",\"iris\":"<<gFace.iris;
  auto J=[&](const std::string&n){vec3 p=H.world.pt(H.jpos(n));man<<",\""<<n<<"\":["<<p.x<<","<<p.y<<","<<p.z<<"]";};for(const char*n:{"head","neck01","spine01","spine02","spine03","spine04","spine05","upperarm01.L","upperarm01.R","lowerarm01.L","lowerarm01.R","wrist.L","wrist.R","upperleg01.L","upperleg01.R","lowerleg01.L","lowerleg01.R","foot.L","foot.R","finger3-1.L","finger3-1.R","finger3-3.L","finger3-3.R","finger1-3.L","finger1-3.R"})J(n);
  Xf X=H.world*H.B[H.b("head")].G;man<<",\"headX\":["<<X.c0.x<<","<<X.c0.y<<","<<X.c0.z<<","<<X.c1.x<<","<<X.c1.y<<","<<X.c1.z<<","<<X.c2.x<<","<<X.c2.y<<","<<X.c2.z<<","<<X.t.x<<","<<X.t.y<<","<<X.t.z<<"]}";man.close();printf("export done\n");fflush(stdout);_exit(0);}
