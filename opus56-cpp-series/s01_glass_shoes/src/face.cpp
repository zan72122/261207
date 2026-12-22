// face.cpp — skin shading, eyes, lashes, brows
#include "world.h"
#include "pose.h"
#include "bsdf.h"
#define hairSig hairSigmaFromColor
struct SkinData{std::vector<std::array<uint32_t,3>> F;std::vector<vec3> Q;std::vector<vec4> M;};
static const int LID_UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LID_LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
// position relative to the lid margins in rest space (dm). up: distance above the upper lash line, lo: distance below the lower one, t: 0 inner .. 1 outer corner
struct LidC{float t=0,up=1,lo=1;bool ok=false;}; static LidC lidCoord(const Human&H,vec3 Q){LidC r;int e=Q.x>0?0:1;float ax=std::fabs(Q.x);const int off=e?125:0;vec3 a=H.P[LID_UP[0]+off],b=H.P[LID_UP[11]+off];float x0=std::fabs(a.x),x1=std::fabs(b.x);if(std::fabs(Q.y-a.y)>.35f||ax<x0-.08f||ax>x1+.14f||Q.z<b.z-.10f)return r;
  auto curve=[&](const int*L,int n){float y=H.P[L[0]+off].y;for(int i=0;i<n-1;i++){vec3 p=H.P[L[i]+off],q=H.P[L[i+1]+off];float u=std::fabs(p.x),v=std::fabs(q.x);if(ax>=std::min(u,v)&&ax<=std::max(u,v)){y=mix(p.y,q.y,sat((ax-u)/(v-u+(v==u?1e-6f:0))));break;}if(ax>v)y=q.y;}return y;};
  r.t=(ax-x0)/(x1-x0);r.up=Q.y-curve(LID_UP,12);r.lo=curve(LID_LO,9)-Q.y;r.ok=true;return r;}
static float creaseH(float t){return .017f+.030f*std::pow(std::max(0.f,std::sin(PI*sat(t*.80f+.14f))),.8f);} // height of the supratarsal fold above the lash line
static float creaseM(float t){return smooth(-.02f,.22f,t)*smooth(1.26f,.98f,t);}
float scalpMask(vec3 Q);
static void buildSkinMat(World&w,std::shared_ptr<SkinData> sd,int&mat){
  Human&H=princess().H;auto V=[&](int i){return H.P[i];};
  vec3 lipC=(V(1)*0);{int n=0;vec3 s(0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){s+=H.P[f.v[k]];n++;}lipC=s/float(std::max(1,n));}
  vec3 eL=H.jc("joint-l-eye"),eR=H.jc("joint-r-eye");float noseZ=-1e9f;vec3 noseT;for(auto i:H.joint["body"]){vec3 p=H.P[i];if(p.y>lipC.y+.12f&&p.y<eL.y&&std::fabs(p.x)<.1f&&p.z>noseZ){noseZ=p.z;noseT=p;}}
  printf("landmarks lip %.3f %.3f %.3f nose %.3f %.3f %.3f eye %.3f %.3f %.3f\n",lipC.x,lipC.y,lipC.z,noseT.x,noseT.y,noseT.z,eL.x,eL.y,eL.z);
  // knuckles / finger joints: warmer, creased skin on the back of the hand
  struct Kn{vec3 c,a,dn;float r;int k;};auto kn=std::make_shared<std::vector<Kn>>();for(const char*sd2:{".L",".R"}){HandRest hr=handRest(H,sd2);for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd2)];vec3 a=normalize(b.t-b.h);kn->push_back({b.h,a,-hr.pn,k==1?.10f:.062f,k});if(k==3)kn->push_back({b.t-a*.03f,a,-hr.pn,.075f,4});}}
  Material m;m.name="skin";m.sssGroup=0;m.eval=[=](const Hit&h,Surf&s){auto&f=sd->F[h.prim];float crease=0,knr=0,wet=0;vec3 Q=sd->Q[f[0]]*h.bary.x+sd->Q[f[1]]*h.bary.y+sd->Q[f[2]]*h.bary.z;vec4 a=sd->M[f[0]],b=sd->M[f[1]],c=sd->M[f[2]];float lips=a.x*h.bary.x+b.x*h.bary.y+c.x*h.bary.z,nail=a.y*h.bary.x+b.y*h.bary.y+c.y*h.bary.z,lid=a.z*h.bary.x+b.z*h.bary.y+c.z*h.bary.z,ear=a.w*h.bary.x+b.w*h.bary.y+c.w*h.bary.z;
    vec3 mm=Q*100.f;float ax=std::fabs(Q.x);
    lips=smooth(.22f,.74f,lips+.08f*noise(mm*1.7f));
    // --- albedo painting (all OKLCH)
    float mot=fbm(Q*7.f,4),fine=fbm(mm*.55f,3);
    vec3 lab(.832f+.014f*mot+.010f*fine,.050f+.007f*mot,54.f-6*mot);
    auto G=[&](vec3 c,vec3 r){vec3 d=(Q-c)/r;return std::exp(-.5f*dot(d,d));};
    float cheek=0;for(int sg=-1;sg<=1;sg+=2)cheek+=G({sg*.46f,noseT.y+.02f,eL.z+.02f},{.24f,.19f,.34f});
    float nose=G(noseT,{.10f,.09f,.12f}),chin=G({0,lipC.y-.40f,lipC.z},{.16f,.12f,.2f});float eyeRing=0;for(int sg=-1;sg<=1;sg+=2)eyeRing+=G({sg*std::fabs(eL.x),eL.y+.02f,eL.z+.12f},{.21f,.13f,.25f});
    float red=clampf(cheek*.78f+nose*.26f+chin*.26f+ear*.55f+lid*.25f,0,1);
    lab.x-=.048f*red;lab.y+=.044f*red;lab.z-=24*red;
    if(ax>3.2f&&Q.y<5.5f)for(auto&K:*kn){vec3 d=Q-K.c;float l2=dot(d,d);if(l2>sqr(K.r*3.2f))continue;float g=std::exp(-l2/sqr(K.r*(K.k==4?1.f:1.15f)));if(K.k==4)knr=std::max(knr,g*.75f);else{float dors=smooth(-.2f,.5f,dot(normalize(d),K.dn));knr=std::max(knr,g*(.35f+.65f*dors));if(K.k!=1){float u=dot(d,K.a);crease+=g*dors*(.5f+.5f*std::cos((u+.006f*noise(Q*40.f))*2*PI/.0165f));}}}
    lab.x-=.035f*knr;lab.y+=.026f*knr;lab.z-=14*knr;
    float und=0;for(int sg=-1;sg<=1;sg+=2)und+=G({sg*std::fabs(eL.x),eL.y-.17f,eL.z+.1f},{.15f,.055f,.3f});lab.x-=.018f*und;lab.z-=8*und;lab.y+=.004f*und;
    // eye shadow: soft rose-mauve on the lids, darker at the lash line
    float sh=0;for(int sg=-1;sg<=1;sg+=2)sh+=G({sg*(std::fabs(eL.x)+.03f),eL.y+.115f,eL.z+.15f},{.17f,.055f,.3f});lab.x-=.022f*sh;lab.y+=.004f*sh;lab.z-=10*sh;
    // light freckles
    {float zone=sat(cheek*1.25f+nose*1.1f+.25f*G({0,eL.y+.05f,eL.z+.3f},{.35f,.22f,.4f}));if(zone>.02f){auto fk=[&](float cell,float prob,float r0,float r1,int sd3){float u=75*std::atan2(Q.x,Q.z-.25f)/cell,v=Q.y*100/cell;int i=(int)std::floor(u),j=(int)std::floor(v);float m=0;for(int di=-1;di<=1;di++)for(int dj=-1;dj<=1;dj++){vec3 id=hash3(i+di,j+dj,sd3);if(id.x>prob)continue;vec3 o=hash3(i+di+71,j+dj+13,sd3+5);float du=(i+di+.2f+.6f*o.x-u)*cell,dv=(j+dj+.2f+.6f*o.y-v)*cell,r=mix(r0,r1,id.y*id.y),d=std::sqrt(du*du+dv*dv)+.14f*noise(mm*2.6f);m=std::max(m,(1-smooth(r*.45f,r,d))*mix(.30f,1.f,id.z));}return m;};
       float fr=std::max(fk(4.0f,.58f,.40f,1.05f,1),.75f*fk(2.2f,.50f,.22f,.52f,2))*zone;lab.x-=.045f*fr;lab.y+=.014f*fr;lab.z+=6*fr;}
     for(int sg=-1;sg<=1;sg+=2){float al=G({sg*.165f,noseT.y-.01f,noseT.z-.24f},{.035f,.075f,.06f});lab.x-=.05f*al;lab.y+=.03f*al;lab.z-=10*al;}} // alar crease
    if(h.pix<.0005f){float k=1-smooth(.00018f,.0005f,h.pix);Vor v=worley(mm*1.55f);float po=(1-smooth(.05f,.36f,v.f1))*sat(.35f+nose+.8f*sat(cheek)+.4f*chin);lab.x-=.040f*po*k;lab.y+=.012f*po*k;float ln=noise(mm*vec3(1.9f,2.6f,2.1f));lab.x+=.012f*ln*k;}
    LidC lc=lidCoord(H,Q);if(lc.ok){float d=lc.up-creaseH(lc.t),m=creaseM(lc.t);float fold=m*std::exp(-sqr(d/.0050f));lab.x-=.21f*fold;lab.y+=.012f*fold;lab.z-=6*fold;
      float plate=m*smooth(.004f,-.006f,d)*smooth(-.004f,.006f,lc.up);lab.x-=.020f*plate;lab.y+=.004f*plate;lab.z-=10*plate;
      float te=smooth(-.03f,.10f,lc.t)*smooth(1.10f,1.0f,lc.t);float ln=te*smooth(.0105f,.0035f,std::fabs(lc.up-.0015f))*(.55f+.45f*smooth(.2f,.8f,lc.t));lab.x=mix(lab.x,.36f,.80f*ln);lab.y=mix(lab.y,.040f,.7f*ln);/* roots of the lashes read as a soft line */
      float wl=te*smooth(.010f,.002f,std::fabs(lc.lo+.003f));lab.x-=.05f*wl;lab.y+=.040f*wl;lab.z-=22*wl;wet=std::max(wet,wl);}
    vec3 col=oklch(lab.x,lab.y,lab.z);
    vec3 lipc=oklch(.655f+.03f*fine,.118f,11.f);{float seam=std::exp(-sqr((Q.y-lipC.y-.004f)/.022f));lipc=mix(lipc,oklch(.46f,.10f,18),.45f*seam);};col=mix(col,lipc,lips*.82f);
    nail=smooth(.35f,.65f,nail);vec3 nc=oklch(.775f,.090f,12.f);col=mix(col,nc,nail);
    {float sm=smooth(-.02f,.14f,scalpMask(Q));col=mix(col,oklch(.42f,.060f,52),.70f*sm);}
    s.base=col;s.sss=true;s.sssW=mix(.60f,.80f,lips);s.sssMfp=mix(vec3(1.55f,.62f,.34f),vec3(1.2f,.4f,.3f),lips)*.001f;
    // --- specular: oilier T-zone, moist lips, lacquered nails
    float tz=sat(nose+G({0,eL.y+.45f,eL.z+.3f},{.25f,.25f,.4f}));s.ior=1.44f;s.spec=1.35f;s.rough=.40f-.07f*tz-.05f*eyeRing-.05f*cheek+.08f*fine;s.coat=.38f+.30f*tz+.12f*sat(cheek);s.coatRough=.290f+.06f*fine;s.coatIor=1.4f;
    if(lips>0){s.rough=mix(s.rough,.30f,lips);s.coat=mix(s.coat,1.f,lips);s.coatRough=mix(s.coatRough,.12f,lips);}if(wet>0){s.coat=mix(s.coat,1.f,wet);s.coatRough=mix(s.coatRough,.08f,wet);}if(nail>0){s.coat=mix(s.coat,1.f,nail);s.coatRough=mix(s.coatRough,.07f,nail);}
    // --- micro relief in rest space: pores, fine lines, lip creases
    if(h.pix<.0006f){float e=std::max(.00006f,h.pix*.6f);float kf=1-smooth(.0002f,.0006f,h.pix);float pore=.000040f*sat(.30f+tz+.8f*cheek);float eM=e*1000.f;Frame fr(h.ns);// map world tangent to rest space approx: use identity (pose rotation only affects pattern orientation)
      auto H1=[&](vec3 q){float r=0;Vor v=worley(q*1.55f);r-=pore*(.25f+.9f*v.id.x*v.id.x)*(1-smooth(.0f,.40f,v.f1));/* shallow, uneven pores: deep equal ones read as stubble */Vor v2=worley(q*vec3(2.6f,2.2f,2.4f)+vec3(9));r+=.000014f*(v2.f2-v2.f1);r+=.000030f*fbm(q*.8f,3);if(lips>.02f){float cr=std::sin(q.x*7.5f+2.2f*noise(q*vec3(.8f,.35f,.8f)));r+=lips*(.000055f*cr*(.5f+.5f*noise(q*vec3(1.3f,.4f,1)))+.00002f*fbm(q*3.f,2));}return (r-.00009f*crease)*(1-nail)+.00016f*nail;};
      float h0=H1(mm),hu=H1(mm+fr.t*eM),hv=H1(mm+fr.b*eM);s.n=normalize(h.ns-(fr.t*((hu-h0)/e)+fr.b*((hv-h0)/e))*kf);}
  };mat=w.s.mat(m);}
static float lidRelief(const Human&H,vec3 Q){ // double eyelid: sharp fold, lid plate below, soft hood above (rest space, dm; + = outward)
  LidC c=lidCoord(H,Q);if(!c.ok)return 0;float d=c.up-creaseH(c.t),m=creaseM(c.t);
  return m*(-.0075f*std::exp(-sqr(d/.0090f))+.0085f*smooth(-.003f,.017f,d)*std::exp(-sqr(std::max(d,0.f)/.060f))+.0030f*std::exp(-sqr((d+.020f)/.013f)));}
static void buildSkin(World&w){Princess&P=princess();Human&H=P.H;
  PolyMesh pm;FVar fv;pm.P=H.W;pm.V.assign(3,std::vector<float>(H.P.size()));for(size_t i=0;i<H.P.size();i++)for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];int body=H.gid["body"];
  float cut=H.jc("joint-pelvis").y-.3f,kneeY=H.jc("joint-l-knee").y-.6f;/* the shod leg is kept from below the knee */for(auto&f:H.F)if(f.grp==body){float y=0,x=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();x+=std::fabs(H.P[v].x)/f.v.size();}if(y<cut&&x<2.1f&&!(y<kneeY&&H.P[f.v[0]].x>0))continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  int lv=gDetail<.8f?2:3;for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  {Mesh tm=triangulate(pm);std::vector<float> dz(pm.P.size(),0);pfor(pm.P.size(),[&](size_t i){vec3 Q(pm.V[0][i],pm.V[1][i],pm.V[2][i]);if(Q.y>5.8f&&Q.z>.5f)dz[i]=lidRelief(H,Q);});for(size_t i=0;i<pm.P.size();i++)if(dz[i]!=0)pm.P[i]+=tm.N[i]*(dz[i]*.1f);}
  auto sd=std::make_shared<SkinData>();sd->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)sd->Q[i]=vec3(pm.V[0][i],pm.V[1][i],pm.V[2][i]);sd->M.assign(pm.P.size(),vec4());
  for(size_t f=0;f<pm.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=fv.uv[f][k];vec4&m=sd->M[pm.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
  // compact unused verts
  Mesh m;std::vector<int> re(pm.P.size(),-1);std::vector<vec3> Q;std::vector<vec4> M;for(auto&f:pm.F){std::array<uint32_t,4> q;for(int k=0;k<4;k++){int&r=re[f[k]];if(r<0){r=m.P.size();m.P.push_back(pm.P[f[k]]);Q.push_back(sd->Q[f[k]]);M.push_back(sd->M[f[k]]);}q[k]=r;}m.quad(q[0],q[1],q[2],q[3]);}
  sd->Q.swap(Q);sd->M.swap(M);sd->F=m.F;m.normals();printf("skin %zu tris\n",m.F.size());int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}
static void buildEyes(World&w){Princess&P=princess();Scene&S=w.s;float R=P.eyeR;const float ri=.0060f/.0120f*R; // iris radius
  Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
  float zl=std::sqrt(R*R-ri*ri);
  Material sc;sc.name="sclera";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
    if(p.z>zl-.0036f&&r<ri*1.004f&&h.uv.y>.5f){ // iris: radial fibres, collarette, limbal ring
      float t=r/ri,wa=a+.05f*noise(vec3(std::cos(a)*5,std::sin(a)*5,t*3));vec2 cs(std::cos(wa),std::sin(wa));float fib=fbm(vec3(cs.x*7,cs.y*7,t*1.3f),4),fine=noise(vec3(cs.x*26,cs.y*26,t*3.f)),fine2=noise(vec3(cs.x*58+9,cs.y*58,t*5.f)),cry=worley(vec3(cs.x*7,cs.y*7,t*4.5f)).f1;
      float pup=.36f,tc=t+.07f*fib+.05f*fine;float col=smooth(pup+.05f,pup+.30f,tc);
      vec3 inner=oklch(.57f+.12f*fine,.078f,76),mid=oklch(.565f+.15f*fib+.11f*fine+.06f*fine2,.030f,190+30*fib),outer=oklch(.30f+.05f*fine,.030f,222);vec3 c=mix(inner,mid,col);c=c*(1-.34f*smooth(.34f,.10f,cry)*smooth(pup,.6f,t));c=c*(1+.40f*sat(fine2)*(1-smooth(.75f,1.f,t)));c=mix(c,outer,.92f*smooth(.70f,1.0f,tc));c=vmax(c,vec3(.004f));c=mix(oklch(.12f,.02f,285),c,smooth(pup-.014f,pup+.022f,t+.012f*fib));
      s.base=c;s.rough=.6f;s.spec=.3f;return;}
    float ang=std::atan2(r,p.z);float v=std::fabs(noise(vec3(p.x*620,p.y*620,p.z*220)+vec3(3*fbm(p*300.f,2))));float vein=(1-smooth(.0f,.05f,v))*smooth(.62f,1.35f,ang);vec3 c=mix(oklch(.90f,.010f,75),oklch(.84f,.030f,35),smooth(.85f,1.40f,ang)*.5f);c=mix(c,oklch(.66f,.10f,25),vein*.30f);c=mix(oklch(.62f,.03f,240),c,smooth(ri*1.0f,ri*1.09f,r));s.base=c;s.rough=.35f;s.spec=.6f;s.coat=1;s.coatRough=.035f;s.coatIor=1.38f;s.n=bump(h.ns,p,.0002f,[](vec3 q){return .000018f*fbm(q*420.f,2);});};int msc=S.mat(sc);
  Material co;co.name="cornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.glint=getenv("GL")?atof(getenv("GL")):6.f;co.eval=[](const Hit&h,Surf&s){s.rough=0;};int mco=S.mat(co);
  // eyeball: sclera sphere, sunk iris bowl. local +z = gaze
  auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
  std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;float r=ri*(1-t);float z=zl-.0016f*smooth(0,.12f,t)-.0009f*smooth(.1f,.66f,t);p1.push_back({std::max(1e-6f,r),z});t1.push_back(1);}Mesh ball=prof(p1,t1);
  // cornea cap: sphere bulge meeting the limbus, plus back closing disc just inside
  std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.05f,zc=std::sqrt(R*R-rc*rc)-.00012f,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=40;i++){float r=rc*(1-i/40.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
  // tear meniscus is approximated by the coat; caruncle by a small pink bead at the inner corner
  int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});
  for(int e=0;e<2;e++){vec3 z=P.eyeAxis[e],x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);S.inst(ob,xfBasis(x,y,z,P.eyeC[e]));}
}
static void buildLashes(World&w){Princess&P=princess();Human&H=P.H;Rng r(41);Curves c;
  for(int e=0;e<2;e++){int off=e?125:0;std::vector<vec3> up,lo;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})up.push_back(H.W[i+off]);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})lo.push_back(H.W[i+off]);
    vec3 C=P.eyeC[e],fw=P.eyeAxis[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 upv=normalize(hd.vec({0,1,0})),out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1}));(void)fw;
    (void)fw;auto lash=[&](vec3 p,float len,float el0,float el1,float fan,vec3 jit,float rad){std::vector<vec3> st;vec3 q=p;const int M=10;for(int i=0;i<=M;i++){st.push_back(q);float u=(i+.5f)/M,el=mix(el0,el1,std::pow(u,.85f));vec3 d=normalize(fwd*std::cos(el)+upv*std::sin(el)+out*fan*(1-.25f*u)+jit*u);q+=d*(len/M);}c.strand(st,[=](float x){return rad*std::pow(std::max(0.f,1-x*.97f),.55f);},r.f());};
    // upper: about fifty tufts of 2-4 lashes whose tips lean together; long towards the outer third, curling up
    const int NC=52;for(int k=0;k<NC;k++){float tc=(k+r.f(.2f,.8f))/NC;if(tc<.05f)continue;int m=2+r.i(3);float len=mix(.0052f,.0112f,smooth(.05f,.72f,tc))*(1-.18f*smooth(.88f,1,tc))*r.f(.84f,1.10f);float fan=mix(-.42f,.92f,std::pow(tc,.9f))+r.n()*.05f,e1=r.f(.92f,1.18f);vec3 jc=vec3(r.n(),r.n(),r.n())*.05f;
      for(int j=0;j<m;j++){float dt=(j-(m-1)*.5f)*r.f(.0050f,.0085f);vec3 p=catmull(up,sat(tc+dt));p+=normalize(C-p)*.0002f+upv*r.f(-.0002f,.0006f);float pull=-dt*30.f*.18f;lash(p,len*r.f(.80f,1.04f),-.22f+r.f(-.07f,.07f),e1+r.f(-.10f,.10f),fan+pull,jc+vec3(r.n(),r.n(),r.n())*.025f,.000082f);}}
    // lower: sparse, fine, in small pairs, arcing down and out
    for(int k=0;k<26;k++){float tc=mix(.20f,.97f,(k+r.f(.1f,.9f))/26.f);int m=1+r.i(tc>.42f?3:1);float len=mix(.0016f,.0054f,smooth(.15f,.8f,tc))*r.f(.75f,1.1f);for(int j=0;j<m;j++){float dt=(j-(m-1)*.5f)*.008f;vec3 p=catmull(lo,sat(tc+dt))-upv*.0004f+fwd*.0003f;lash(p,len*r.f(.8f,1.05f),-.45f+r.f(-.1f,.1f),-.95f+r.f(-.15f,.25f),mix(-.30f,.75f,tc)-dt*5.f,vec3(r.n(),r.n(),r.n())*.06f,.000048f);}}
    // tear meniscus: a hair-thin wet bead where the lower lid meets the globe
    {std::vector<vec3> tp;for(int i=0;i<24;i++){float t=mix(.05f,.97f,i/23.f);vec3 p=catmull(lo,t);vec3 d=normalize(C-p);p=C-d*(P.eyeR+.00012f)-upv*.00005f;tp.push_back(p);}static World*wt=nullptr;static int mt=-1;if(wt!=&w){wt=&w;Material m;m.name="tear";m.eval=[](const Hit&,Surf&s){s.base=oklch(.80f,.040f,30);s.rough=.3f;s.coat=1;s.coatRough=.03f;s.coatIor=1.36f;};mt=w.s.mat(m);}w.s.add(sweep(tp,[](float t,float th){float r=.00022f*std::sin(PI*mix(.06f,.94f,t));return vec2(r*std::cos(th),r*std::sin(th));},120,10),mt);}}
  // caruncle + tear meniscus
  for(int e=0;e<2;e++){int off=e?125:0;vec3 C=P.eyeC[e];Xf hd=H.world*H.B[H.b("head")].G;vec3 out=normalize(hd.vec({e?-1.f:1.f,0,0})),fwd=normalize(hd.vec({0,0,1})),upv=normalize(hd.vec({0,1,0}));
    vec3 ci=(H.W[LID_UP[0]+off]+H.W[LID_LO[0]+off])*.5f;Mesh b=lathe({{1e-5f,-1},{.5f,-.87f},{.87f,-.5f},{1,0},{.87f,.5f},{.5f,.87f},{1e-5f,1}},28);for(auto&q:b.P){vec3 k=q;q=out*(k.y*.0026f)+upv*(k.x*.0028f)+fwd*(k.z*.0015f);float n=noise(k*2.3f)*.00022f;q+=normalize(q)*n;q+=ci+out*.0016f-fwd*.0030f+upv*.0010f;}b.normals();
    static int mc=-1;static World*ww=nullptr;if(ww!=&w){ww=&w;Material m;m.name="caruncle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.76f+.03f*noise(h.po*900.f),.056f,24);s.rough=.35f;s.coat=1;s.coatRough=.05f;s.coatIor=1.38f;s.spec=.6f;};mc=w.s.mat(m);}w.s.add(b,mc);
(void)C;}
  // eyebrows: hairs planted on the skin along an arch, growing out and up, fading at both ends
  static Curves br;br=Curves();Mesh face;{int body=H.gid["body"];face.P=H.W;for(auto&f:H.F)if(f.grp==body){float y=0,z=0;for(auto v:f.v){y+=H.P[v].y/4;z+=H.P[v].z/4;}if(y>H.jc("joint-l-eye").y-.2f&&z>.3f)for(size_t i=1;i+1<f.v.size();i++)face.F.push_back({f.v[0],f.v[i],f.v[i+1]});}face.normals();}
  auto project=[&](vec3 Q,vec3&p,vec3&n){ // ray cast in rest space along -z to the morphed mesh, then map through skinning barycentrically
    float best=-1e9f;for(auto&f:face.F){vec3 a=H.P[f[0]],b=H.P[f[1]],c=H.P[f[2]];float d=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);if(std::fabs(d)<1e-12f)continue;float u=((Q.x-a.x)*(c.y-a.y)-(c.x-a.x)*(Q.y-a.y))/d,v=((b.x-a.x)*(Q.y-a.y)-(Q.x-a.x)*(b.y-a.y))/d;if(u<-.001f||v<-.001f||u+v>1.001f)continue;float z=a.z*(1-u-v)+b.z*u+c.z*v;if(z>best){best=z;p=H.W[f[0]]*(1-u-v)+H.W[f[1]]*u+H.W[f[2]]*v;n=normalize(face.N[f[0]]*(1-u-v)+face.N[f[1]]*u+face.N[f[2]]*v);}}return best>-1e8f;};
  vec3 eL=H.jc("joint-l-eye");Xf hd=H.world*H.B[H.b("head")].G;
  auto browY=[](float t){return .200f+.054f*std::sin(PI*.5f*sat(t/.66f))*1.f-.090f*sqr(std::max(0.f,t-.60f)/.42f);}; // rises to a soft peak above the outer iris, then falls
  for(int sg=-1;sg<=1;sg+=2)for(int k=0;k<1500;k++){float t=r.f()*.95f;float w=r.f(-1,1);if(r.f()>smooth(-.05f,.24f,t)*.92f+.08f||r.f()<.45f*smooth(.70f,1.f,t))continue;if(r.f()<.45f*std::fabs(w)*std::fabs(w))continue;float th=mix(.046f,.009f,smooth(.32f,1.f,t))*smooth(-.16f,.14f,t);float ax=std::fabs(eL.x),x=ax+mix(-.165f,.268f,t);vec3 Q(sg*x,eL.y+browY(t)+w*th,0);vec3 p,n;if(!project(Q,p,n))continue;
      vec3 X=normalize(hd.vec({(float)sg,0,0})),Y=normalize(hd.vec({0,1,0}));float slope=(browY(std::min(1.f,t+.04f))-browY(t))/(.04f*.433f);float up=mix(1.7f,slope,smooth(.02f,.42f,t))-.50f*w*smooth(.15f,.5f,t);vec3 d=normalize(X+Y*up+vec3(r.n(),r.n(),r.n())*.10f);d=normalize(d-n*dot(d,n)+n*.20f);float len=mix(.0046f,.0066f,smooth(0,.35f,t))*(1-.62f*smooth(.60f,.95f,t))*r.f(.65f,1.12f);std::vector<vec3> st;vec3 q=p-n*.0003f;for(int i=0;i<6;i++){st.push_back(q);q+=d*(len/5);d=normalize(d-n*.075f+Y*(slope-up)*.05f);}br.strand(st,[&](float x){return .000040f*(1-x*.9f);},r.f());}
  {Material b;b.name="brow";b.kind=MK::HAIR;b.eval=[](const Hit&h,Surf&s){s.base=oklch(.45f,.05f,55);s.hairSigma=hairSig(oklch(.29f,.026f,62));s.hairBm=.35f;s.hairBn=.35f;};w.s.add(br,w.s.mat(b));}
  Material m;m.name="lash";m.kind=MK::HAIR;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.24f,.03f,45);s.hairSigma=hairSig(oklch(.05f,.012f,40));s.hairBm=.45f;s.hairBn=.4f;};w.s.add(c,w.s.mat(m));}
void buildDress(World&w);void buildHair(World&w);void buildOrnaments(World&w);
void buildPrincess(World&w,int){princess();buildSkin(w);buildEyes(w);buildLashes(w);buildDress(w);buildOrnaments(w);buildHair(w);}
