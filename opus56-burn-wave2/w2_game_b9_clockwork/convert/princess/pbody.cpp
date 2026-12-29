// pbody.cpp — 頭と体の網（表情の差分・重みつき）、肌の色の焼き付け、まつげ
#include "pcommon.h"
#include <map>
extern std::vector<std::array<vec2,3>> gSkinUV;extern Mesh gSkinM;extern int gSkinMat;extern std::vector<vec3> gSkinQ;extern Curves gBrow;float lidReliefX(const Human&H,vec3 Q);const int*lidIdx(int up,int&n);
struct Morph{const char*name;vector<std::pair<const char*,float>> t;};
static const vector<Morph> MO={
 {"blink",{{"face/eyeBlinkLeft",1.f},{"face/eyeBlinkRight",1.f}}},
 {"smile",{{"face/mouthSmileLeft",.55f},{"face/mouthSmileRight",.55f},{"face/cheekSquintLeft",.55f},{"face/cheekSquintRight",.55f},{"face/mouthDimpleLeft",.15f},{"face/mouthDimpleRight",.15f}}},
 {"open",{{"face/jawOpen",.30f},{"face/mouthSmileLeft",.35f},{"face/mouthSmileRight",.35f},{"face/mouthUpperUpLeft",.25f},{"face/mouthUpperUpRight",.25f}}},
 {"brow",{{"face/browInnerUp",.7f},{"face/browOuterUpLeft",.7f},{"face/browOuterUpRight",.7f},{"face/eyeWideLeft",.55f},{"face/eyeWideRight",.55f}}},
 {"ldn",{{"face/eyeLookDownLeft",1.f},{"face/eyeLookDownRight",1.f}}},
 {"lup",{{"face/eyeLookUpLeft",1.f},{"face/eyeLookUpRight",1.f}}} };
vector<vector<vec3>> gMD; // 元の点での表情の差分（m）
static float topLineX(vec3 q){float ax=std::fabs(q.x);float front=3.62f+.34f*std::exp(-sqr((ax-.78f)/.42f))-.10f*gauss(ax,.16f);float side=3.42f,back=3.15f+.1f*ax;float f=smooth(-.05f,.55f,q.z-.15f);float s=smooth(1.05f,1.45f,ax);return mix(mix(back,front,f),side,s*.8f);}
OM gHead,gBody; vector<vec3> gBP;vector<Infl> gBI;vector<uint32_t> gBT; vector<vector<float>> gBW; // 細分 1 の全身（休止）：布や髪の重みを借りる元
static const float SPLIT=4.95f; // 頭と体の境（首の付け根近く、dm）。表情で動く所より下に置き、継ぎ目を割らない
void loadMorphs(){Human&H=princess().H;auto P0=H.P;for(auto&m:MO){H.P=P0;for(auto&t:m.t)H.target(t.first,t.second);vector<vec3> d(P0.size());for(size_t i=0;i<d.size();i++)d[i]=(H.P[i]-P0[i])*.1f;gMD.push_back(d);}H.P=P0;
  // まぶたは眼球の外側を通る
  }
vector<string> morphNames(){vector<string> r;for(auto&m:MO)r.push_back(m.name);return r;}
void buildBodyMeshes(){Human&H=princess().H;int nb=kB.size(),nm=MO.size();const int CW=3,CD=3+nb,CM=CD+nm*3; // 座標, 重み, 差分, 唇など
  PolyMesh pm;pm.P.resize(H.P.size());for(size_t i=0;i<H.P.size();i++)pm.P[i]=H.world.pt(H.P[i]);pm.V.assign(CM+1,vector<float>(H.P.size(),0));
  for(size_t i=0;i<H.P.size();i++){for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];float s=0;for(auto&e:H.wt[i])s+=e.second;if(s<=0)pm.V[CW+kb("head")][i]=1;else for(auto&e:H.wt[i])pm.V[CW+kOf[e.first]][i]+=e.second/s;for(int m=0;m<nm;m++)for(int c=0;c<3;c++)pm.V[CD+m*3+c][i]=gMD[m][i][c];}
  int body=H.gid["body"],ut=H.gid["helper-upper-teeth"],lt=H.gid["helper-lower-teeth"];FVar fv;
  for(auto&f:H.F)if(f.grp==body){pm.F.push_back(f.v);vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  {PolyMesh p1=pm;FVar f1=fv;p1=catmullClarkFV(p1,f1);gBP=p1.P;gBI.resize(p1.P.size());gBW.resize(p1.P.size());for(size_t i=0;i<p1.P.size();i++){vector<float> w(nb);for(int k=0;k<nb;k++)w[k]=p1.V[CW+k][i];gBI[i]=top4(w);gBW[i]=w;}for(auto&f:p1.F)for(size_t i=1;i+1<f.size();i++){gBT.push_back(f[0]);gBT.push_back(f[i]);gBT.push_back(f[i+1]);}
    /* 使われない補助の点を捨てる */vector<int> re(gBP.size(),-1);int n=0;for(auto&i:gBT){if(re[i]<0)re[i]=n++;}vector<vec3> P2(n);vector<Infl> I2(n);vector<vector<float>> W2(n);for(size_t i=0;i<re.size();i++)if(re[i]>=0){P2[re[i]]=gBP[i];I2[re[i]]=gBI[i];W2[re[i]]=gBW[i];}for(auto&i:gBT)i=re[i];gBP.swap(P2);gBI.swap(I2);gBW.swap(W2);}
  auto emit=[&](PolyMesh q,FVar uv,int lv,bool head,OM&o){for(int l=0;l<lv;l++)q=catmullClarkFV(q,uv);Mesh tm=triangulate(q);
    if(head)for(size_t i=0;i<q.P.size();i++){vec3 Q(q.V[0][i],q.V[1][i],q.V[2][i]);if(Q.y>5.4f&&Q.z>.5f){float d=lidReliefX(H,Q);if(d!=0)q.P[i]+=tm.N[i]*(d*.1f);}}
    vector<uint32_t> I;vector<int> own;for(size_t f=0;f<q.F.size();f++){auto&v=q.F[f];for(int k=1;k<3;k++){I.push_back(v[0]);I.push_back(v[k]);I.push_back(v[k+1]);}}
    vector<vec3> N;normalsOf(q.P,I,N,false);vector<vector<vec3>> dP(nm),dN(nm);
    if(head)for(int m=0;m<nm;m++){dP[m].resize(q.P.size());vector<vec3> p2=q.P;for(size_t i=0;i<p2.size();i++){dP[m][i]={q.V[CD+m*3][i],q.V[CD+m*3+1][i],q.V[CD+m*3+2][i]};p2[i]+=dP[m][i];
          if(m==0||m==4){Princess&P=princess();for(int e=0;e<2;e++){vec3 c=H.world.pt(xfInv(H.B[H.b("head")].G).pt(xfInv(H.world).pt(P.eyeC[e])));float R=P.eyeR+.00055f;if(length2(dP[m][i])>1e-10f&&length(q.P[i]-c)>P.eyeR*.98f){vec3 d=p2[i]-c;float l=length(d);if(l<R){p2[i]=c+d*(R/l);dP[m][i]=p2[i]-q.P[i];}}}}}
        vector<vec3> n2;normalsOf(p2,I,n2,false);dN[m].resize(n2.size());for(size_t i=0;i<n2.size();i++)dN[m][i]=n2[i]-N[i];}
    std::map<std::array<int,3>,int> id;auto add=[&](uint32_t v,vec2 u){std::array<int,3> k={(int)v,(int)std::lround(u.x*16384),(int)std::lround(u.y*16384)};auto it=id.find(k);if(it!=id.end())return it->second;int n=o.P.size();id[k]=n;o.P.push_back(q.P[v]);o.N.push_back(N[v]);o.UV.push_back(u);vector<float> w(nb);for(int b=0;b<nb;b++)w[b]=q.V[CW+b][v];o.B.push_back(top4(w));o.C.push_back(vec4(1,sampleMask(H.mLips,u),0,sampleMask(H.mMouth,u)));if(head)for(int m=0;m<nm;m++){o.dP[m].push_back(dP[m][v]);o.dN[m].push_back(dN[m][v]);}return n;};
    if(head){o.dP.resize(nm);o.dN.resize(nm);}
    for(size_t f=0;f<q.F.size();f++){int a[4];for(int k=0;k<4;k++)a[k]=add(q.F[f][k],uv.uv[f][k]);for(int k=1;k<3;k++){o.I.push_back(a[0]);o.I.push_back(a[k]);o.I.push_back(a[k+1]);}}};
  // 頭と体を元の四角形の段で分ける。境の法線をそろえるため、少し広く細分してから切る
  auto armW=[&](int v){float s=0;for(int k=0;k<nb;k++){const string&n=kB[k];if(n.rfind("upperarm",0)==0||n.rfind("lowerarm",0)==0||n.rfind("wrist",0)==0||n.rfind("finger",0)==0||n.rfind("shoulder",0)==0)s+=pm.V[CW+k][v];}return s;};
  auto part=[&](bool head,OM&o,int lv){PolyMesh q;q.P=pm.P;q.V=pm.V;FVar u;vector<char> in;for(size_t f=0;f<pm.F.size();f++){float y=0,x=0,aw=0;vec3 Q(0);for(auto v:pm.F[f]){vec3 p(pm.V[0][v],pm.V[1][v],pm.V[2][v]);Q+=p*.25f;aw+=armW(v)*.25f;}y=Q.y;x=std::fabs(Q.x);bool k;float m=.6f;if(head)k=y>SPLIT-m;else{bool leg=y<-3.6f;k=y<SPLIT+m&&(aw>.5f||leg||(x<2.f&&y>topLineX(Q)-.42f));}if(k){q.F.push_back(pm.F[f]);u.uv.push_back(fv.uv[f]);}}
    emit(q,u,lv,head,o);
    // 境で切る：三角形の重心で分けると段差が出るので、元の四角形の番号で分ける
    size_t per=(size_t)2<<(2*lv);vector<uint32_t> I;size_t nq=q.F.size();for(size_t f=0;f<nq;f++){float y=0;for(auto v:q.F[f])y+=pm.V[1][v]*.25f;bool keep=head?y>SPLIT:y<=SPLIT;if(!keep)continue;I.insert(I.end(),o.I.begin()+f*per*3,o.I.begin()+(f+1)*per*3);}o.I=I;compact(o);};
  gHead.name="head";gBody.name="body";part(true,gHead,2);part(false,gBody,2);
  // 歯：口を開けた笑顔のときだけ見える
  {std::map<int,int> id;for(auto&f:H.F)if(f.grp==ut||f.grp==lt){int a[4];for(int k=0;k<4;k++){int v=f.v[k];if(!id.count(v)){id[v]=gHead.P.size();gHead.P.push_back(pm.P[v]);gHead.N.push_back(vec3(0,0,1));gHead.UV.push_back(H.VT[f.t[k]]);Infl b;b.j[0]=kb("head");gHead.B.push_back(b);gHead.C.push_back(vec4(1,0,1,1));for(int m=0;m<nm;m++){gHead.dP[m].push_back(gMD[m][v]);gHead.dN[m].push_back(vec3(0));}}a[k]=id[v];}for(int k=1;k<3;k++){gHead.I.push_back(a[0]);gHead.I.push_back(a[k]);gHead.I.push_back(a[k+1]);}}}
  auto bb=[&](OM&o){vec2 lo(9,9),hi(-9,-9);for(auto&u:o.UV){lo.x=std::min(lo.x,u.x);lo.y=std::min(lo.y,u.y);hi.x=std::max(hi.x,u.x);hi.y=std::max(hi.y,u.y);}printf("%s verts %zu tris %zu uv %.3f %.3f .. %.3f %.3f\n",o.name.c_str(),o.nv(),o.I.size()/3,lo.x,lo.y,hi.x,hi.y);};bb(gHead);bb(gBody);}
// 肌の色：元作品の肌の式を、そのまま画布の各点で呼ぶ
void bakeSkin(const char*fn,int SW,int SH,vec2 u0,vec2 u1,bool head,World&W){Human&H=princess().H;vector<vec3> col((size_t)SW*SH,vec3(-1));vector<float> aux((size_t)SW*SH,0);auto&mat=W.S.mats[gSkinMat];auto&T=gSkinM;
  // 眉の毛を格子に入れておく
  std::map<std::array<int,3>,vector<std::pair<vec4,vec4>>> G;const float gc=.003f;if(head)for(auto i:gBrow.I){vec4 a=gBrow.P[i+1],b=gBrow.P[i+2];vec3 m=(a.xyz()+b.xyz())*.5f;G[{(int)std::floor(m.x/gc),(int)std::floor(m.y/gc),(int)std::floor(m.z/gc)}].push_back({a,b});}
  // 生え際の本物の毛も同じ格子に。肌に近い根元だけ
  std::map<std::array<int,3>,vector<std::pair<vec4,vec4>>> GH;if(head){extern Curves gHairX[5];extern vec3 gHeadShift;extern float scalpMask(vec3 Q);const VoxSDF&F=bodyField();Xf hi=xfInv(H.world*H.B[H.b("head")].G*xfT(-gHeadShift));size_t n=0;for(int c:{0,3,4}){auto&C=gHairX[c];for(auto i:C.I){vec4 a=C.P[i+1],b=C.P[i+2];vec3 m=(a.xyz()+b.xyz())*.5f;float sm=scalpMask(hi.pt(m));if(sm<-.35f||sm>.40f||F(m)>.0034f)continue;GH[{(int)std::floor(m.x/gc),(int)std::floor(m.y/gc),(int)std::floor(m.z/gc)}].push_back({a,b});n++;}}printf("hairline segs %zu\n",n);}
  pfor(T.F.size(),[&](size_t f){auto&u=gSkinUV[f];vec2 p[3];for(int k=0;k<3;k++){p[k]={(u[k].x-u0.x)/(u1.x-u0.x)*SW,(1-(u[k].y-u0.y)/(u1.y-u0.y))*SH};}float x0=std::min({p[0].x,p[1].x,p[2].x}),x1=std::max({p[0].x,p[1].x,p[2].x}),y0=std::min({p[0].y,p[1].y,p[2].y}),y1=std::max({p[0].y,p[1].y,p[2].y});if(x1<0||y1<0||x0>SW||y0>SH)return;auto&t=T.F[f];
    float qy=(gSkinQ[t[0]].y+gSkinQ[t[1]].y+gSkinQ[t[2]].y)/3;if(head?qy<SPLIT-.5f:qy>SPLIT+.5f)return;float d=(p[1].x-p[0].x)*(p[2].y-p[0].y)-(p[2].x-p[0].x)*(p[1].y-p[0].y);if(std::fabs(d)<1e-9f)return;
    for(int y=std::max(0,(int)y0-1);y<=std::min(SH-1,(int)y1+1);y++)for(int x=std::max(0,(int)x0-1);x<=std::min(SW-1,(int)x1+1);x++){float px=x+.5f,py=y+.5f;float b=((px-p[0].x)*(p[2].y-p[0].y)-(p[2].x-p[0].x)*(py-p[0].y))/d,c=((p[1].x-p[0].x)*(py-p[0].y)-(px-p[0].x)*(p[1].y-p[0].y))/d,a=1-b-c;float e=-.55f/std::max(1.f,std::max(x1-x0,y1-y0));bool in=a>=0&&b>=0&&c>=0;if(a<e||b<e||c<e)continue;size_t w=(size_t)y*SW+x;if(!in&&col[w].x>=0)continue;
      Hit h;h.prim=f;h.bary=vec3(a,b,c);h.pix=.00035f;h.p=T.P[t[0]]*a+T.P[t[1]]*b+T.P[t[2]]*c;h.po=h.p;h.ns=normalize(T.N[t[0]]*a+T.N[t[1]]*b+T.N[t[2]]*c);h.ng=h.no=h.ns;h.wo=h.ns;h.T=vec3(1,0,0);Surf s;s.n=h.ns;s.T=h.T;mat.eval(h,s);vec3 cl=s.base;vec2 uv(u[0].x*a+u[1].x*b+u[2].x*c,u[0].y*a+u[1].y*b+u[2].y*c);
      float mo=smooth(.35f,.7f,sampleMask(H.mMouth,uv));cl=mix(cl,oklch(.42f,.105f,20),mo);
      if(head){float cov=1,cv2=1;std::array<int,3> g={(int)std::floor(h.p.x/gc),(int)std::floor(h.p.y/gc),(int)std::floor(h.p.z/gc)};for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){auto it=G.find({g[0]+i,g[1]+j,g[2]+k});if(it==G.end())continue;for(auto&q:it->second){vec3 A=q.first.xyz(),B=q.second.xyz();vec3 ab=B-A,ap=h.p-A;float tt=sat(dot(ap,ab)/std::max(1e-12f,dot(ab,ab)));float D=length(ap-ab*tt);float r=std::max(mix(q.first.w,q.second.w,tt),.00003f);cov*=1-.72f*std::exp(-sqr(D/(r+.00013f)));cv2*=1-.10f*std::exp(-sqr(D/.00085f));}}cl=mix(cl,oklch(.40f,.060f,46),.50f*(1-cv2));cl=mix(cl,oklch(.300f,.046f,44),.95f*(1-cov));
        float ch=1;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){auto it=GH.find({g[0]+i,g[1]+j,g[2]+k});if(it==GH.end())continue;for(auto&q:it->second){vec3 A=q.first.xyz(),B=q.second.xyz();vec3 ab=B-A,ap=h.p-A;float tt=dot(ap,ab)/std::max(1e-12f,dot(ab,ab));if(tt<-.02f||tt>1.02f)continue;vec3 dv=ap-ab*sat(tt);dv=dv-h.ns*dot(dv,h.ns);float D=length(dv);ch*=1-.55f*std::exp(-sqr(D/.00016f));}}cl=mix(cl,oklch(.265f,.044f,45),.92f*(1-ch));}
      col[w]=cl;aux[w]=sat(1-s.rough)*.5f+.25f*sat(s.coat);}},64);
  // 縁を外へ広げる
  for(int it=0;it<12;it++){auto c2=col;auto a2=aux;pfor(SH,[&](size_t y){for(int x=0;x<SW;x++){size_t w=y*SW+x;if(col[w].x>=0)continue;vec3 s(0);float g=0;int n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=SW||Y>=SH)continue;size_t q=(size_t)Y*SW+X;if(col[q].x>=0){s+=col[q];g+=aux[q];n++;}}if(n){c2[w]=s/float(n);a2[w]=g/n;}}});col.swap(c2);aux.swap(a2);}
  vec3 av(0);size_t n=0;for(auto&c:col)if(c.x>=0){av+=c;n++;}av=av/float(n);FILE*f=fopen(fn,"wb");vector<uint8_t> o((size_t)SW*SH*4);for(size_t i=0;i<col.size();i++){vec3 c=col[i].x>=0?col[i]:av;for(int k=0;k<3;k++)o[i*4+k]=(uint8_t)std::lround(lin2srgb(c[k])*255);o[i*4+3]=(uint8_t)std::lround(sat(aux[i])*255);}fwrite(o.data(),1,o.size(),f);fclose(f);printf("baked %s %d filled %.2f\n",fn,SW,n/float(SW)/SH);}
// まつげ：まぶたの縁の曲線に植える。表情ごとに同じ乱数で作り直して差分にする
static void lashGeo(const vector<vec3>&Wp,float close,vector<vec3>&P,vector<vec3>&N,vector<vec2>&UV,vector<uint32_t>&I){Human&H=princess().H;Princess&Pr=princess();(void)H;int nu,nl;const int*LU=lidIdx(1,nu),*LL=lidIdx(0,nl);Rng r(41);
  for(int e=0;e<2;e++){int off=e?125:0;vector<vec3> up,lo;for(int i=0;i<nu;i++)up.push_back(Wp[LU[i]+off]);for(int i=0;i<nl;i++)lo.push_back(Wp[LL[i]+off]);vec3 C=H.world.pt(xfInv(H.B[H.b("head")].G).pt(xfInv(H.world).pt(Pr.eyeC[e])));vec3 upv(0,1,0),out(e?-1.f:1.f,0,0),fwd(0,0,1);
    auto blade=[&](vec3 p,vec3 d,float len,float w,vec3 bend,int seg,float tone){vec3 q=p;uint32_t b=P.size();for(int i=0;i<=seg;i++){float t=i/float(seg);vec3 sd=normalize(cross(d,normalize(fwd+upv*.35f)));float ww=w*std::pow(1-t*.96f,.75f);vec3 n=normalize(q-C);if(i<seg){P.push_back(q-sd*ww);P.push_back(q+sd*ww);N.push_back(n);N.push_back(n);UV.push_back({t,tone});UV.push_back({t,tone});}else{P.push_back(q);N.push_back(n);UV.push_back({1,tone});}q+=d*(len/seg);d=normalize(d+bend*(1.f/seg));}
      for(int i=0;i+1<seg;i++){uint32_t a=b+i*2;for(uint32_t k:{a,a+1,a+3,a,a+3,a+2})I.push_back(k);}uint32_t a=b+(seg-1)*2;for(uint32_t k:{a,a+1,a+2})I.push_back(k);};
    const int NL=46;for(int k=0;k<NL;k++){float t=(k+.5f+r.f(-.32f,.32f))/NL;t=mix(.06f,1.f,t);float g=(std::floor(t*17)+.5f)/17;vec3 p=catmull(up,t)+normalize(catmull(up,t)-C)*.00022f;float len=mix(.0030f,.0098f,smooth(.02f,.72f,t))*(1-.12f*smooth(.90f,1,t))*r.f(.80f,1.06f);float fan=mix(-.38f,1.02f,mix(t,g,.55f));vec3 d=normalize(fwd*.80f+upv*mix(.12f,-.62f,close)+out*fan+vec3(r.n(),r.n(),r.n())*.025f);blade(p,d,len,mix(.00014f,.00025f,smooth(0,.5f,t)),upv*mix(1.25f,.55f,close)+out*(.25f*(g-t)*17*.2f),4,r.f());}
    for(int k=0;k<20;k++){float t=mix(.16f,1.f,(k+r.f(.2f,.8f))/20.f);vec3 p=catmull(lo,t)+normalize(catmull(lo,t)-C)*.00015f;vec3 d=normalize(fwd*.8f-upv*.28f+out*mix(-.25f,.75f,t));blade(p,d,mix(.0016f,.0034f,t)*r.f(.7f,1.1f),.00009f,-upv*.35f,2,r.f());}
    // 目の縁の線：上まぶたに沿う細い帯
    {uint32_t b=P.size();const int M=26;for(int i=0;i<=M;i++){float t=mix(.03f,1.f,i/float(M));vec3 p=catmull(up,t),n=normalize(p-C);float w=mix(.00012f,.00052f,smooth(0,.7f,t))*(1-.6f*smooth(.95f,1.f,t));vec3 T=normalize(catmull(up,std::min(1.f,t+.02f))-catmull(up,std::max(0.f,t-.02f)));vec3 s=normalize(cross(T,n));if(s.y<0)s=-s;P.push_back(p+n*.00016f-s*w*.55f);P.push_back(p+n*.00020f+s*w*1.1f);N.push_back(n);N.push_back(n);UV.push_back({0,.5f});UV.push_back({0,.5f});}for(int i=0;i<M;i++){uint32_t a=b+i*2;for(uint32_t k:{a,a+1,a+3,a,a+3,a+2})I.push_back(k);}}}}
OM buildLashes(){Human&H=princess().H;OM o;o.name="lash";vector<vec3> W0(H.P.size());for(size_t i=0;i<H.P.size();i++)W0[i]=H.world.pt(H.P[i]);lashGeo(W0,0,o.P,o.N,o.UV,o.I);for(size_t m=0;m<gMD.size();m++){auto W1=W0;for(size_t i=0;i<W1.size();i++)W1[i]+=gMD[m][i];vector<vec3> p,n;vector<vec2> u;vector<uint32_t> I;float cl=m==0?1.f:m==4?.45f:m==5?-.15f:0.f;
    if(m==0||m==4){int nu;const int*LU=lidIdx(1,nu);for(int e=0;e<2;e++){vec3 c=H.world.pt(xfInv(H.B[H.b("head")].G).pt(xfInv(H.world).pt(princess().eyeC[e])));for(int i=0;i<nu;i++){vec3&q=W1[LU[i]+(e?125:0)];vec3 d=q-c;float R=princess().eyeR+.0006f;if(length(d)<R)q=c+d*(R/length(d));}}}
    lashGeo(W1,cl,p,n,u,I);vector<vec3> dp(p.size()),dn(p.size());for(size_t i=0;i<p.size();i++){dp[i]=p[i]-o.P[i];dn[i]=n[i]-o.N[i];}o.dP.push_back(dp);o.dN.push_back(dn);}
  Infl b;b.j[0]=kb("head");o.B.assign(o.nv(),b);return o;}
