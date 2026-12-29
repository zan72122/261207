#!/usr/bin/env python3
"""写し取った元作品の木（引数 1）の姫のコードに、実時間版の書き出しに要る最小の変更を加える。
- 左右対称の基準姿勢（腕を少し開き、頭はまっすぐ）
- ドレスの丈をくるぶしまで、引き裾なし（bellR・丈・裾まわりだけを変え、作り方は元のまま）
- 髪の毛束の番号、肌の細かい網と画布座標を外から読めるようにする
"""
import sys, re, pathlib
T = pathlib.Path(sys.argv[1]) / 'src/hero'
def sub(fn, pairs):
    p = T / fn; s = p.read_text()
    for a, b in pairs:
        if b in s: continue
        n = s.count(a)
        assert n == 1, (fn, n, a[:80])
        s = s.replace(a, b)
    p.write_text(s)
sub('princess.cpp', [
  ('H.world=xfT(PRINCESS_POS)*xfR({0,1,0},-10*PI/180)*xfS(.1f);', 'H.world=xfS(.1f);'),
  ('H.world=H.world*xfT({0,-ymin+.45f,0});', 'H.world=H.world*xfT({0,-ymin+.10f,0});'),
  ('  // pose: tall and calm', '  if(getenv("BIND")){H.rot("spine02",{1,0,0},1.5f);auto bi=[&](const std::string&s,float g){H.solve();vec3 S=H.jpos("upperarm01"+s);armIK(H,s,S+vec3(g*2.35f,-4.55f,.45f),normalize(vec3(g*.35f,-.1f,-1.f)),normalize(vec3(g*.30f,-1.f,.18f)),normalize(vec3(-g*1.f,-.30f,-.10f)));};bi(".L",1);bi(".R",-1);H.skin();for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}p->eyeC[e]=H.toWorld((lo+hi)*.5f,"head");p->eyeR=(hi.x-lo.x)*.05f;p->eyeAxis[e]=vec3(0,0,1);}return *p;}\n  // pose: tall and calm'),
  ('  float cut=H.jc("joint-pelvis").y-.3f;', '  float cut=-1e9f;'),
  ('static void buildSkin(HeroWorld&w){', 'std::vector<std::array<vec2,3>> gSkinUV;Mesh gSkinM;int gSkinMat;std::vector<vec3> gSkinQ;Curves gBrow;HandRest handRestX(Human&H,const std::string&s){return handRest(H,s);}\nfloat lidReliefX(const Human&H,vec3 Q){return lidRelief(H,Q);}\nconst int*lidIdx(int up,int&n){n=up?12:9;return up?LID_UP:LID_LO;}\nstatic void buildSkin(HeroWorld&w){'),
  ('m.quad(q[0],q[1],q[2],q[3]);}\n  sd->Q.swap(Q);', 'm.quad(q[0],q[1],q[2],q[3]);{auto&u=fv.uv[&f-&pm.F[0]];gSkinUV.push_back({u[0],u[1],u[2]});gSkinUV.push_back({u[0],u[2],u[3]});}}\n  gSkinQ=Q;sd->Q.swap(Q);'),
  ('int mat;buildSkinMat(w,sd,mat);w.s.add(m,mat);}', 'int mat;buildSkinMat(w,sd,mat);gSkinMat=mat;gSkinM=m;}'),
  ('w.s.add(br,w.s.mat(b));}', 'gBrow=br;}'),
])
sub('dress.cpp', [
  ('float mn=.0028f;if(d<mn)p+=m.N[i]*(mn-d);m.P[i]=p;},512);}', 'float mn=.0028f;if(d<mn)p+=m.N[i]*(mn-d);m.P[i]=p;},512);}\n    /* 実時間版：芯の入った胴着らしく、張った布にする。くぼみに沿わせず、山から山へまっすぐ渡す */\n    {Mesh bs;bs.P=B0;bs.F=m.F;for(int it=0;it<420;it++){auto P=bs.P;pfor(P.size(),[&](size_t i){if(nb[i].empty())return;vec3 s(0);for(auto n:nb[i])s+=P[n];bs.P[i]=mix(P[i],s/float(nb[i].size()),.62f);},512);}bs.normals();auto N0=bs.N;auto B1=B0;B0=bs.P;/* 胸の頂の近くだけ、なめらかにした体を型にする。ほかは元の体から離す */ Mesh og;og.P=B1;og.F=m.F;og.normals();vec3 ap[2]={vec3(0,0,-9),vec3(0,0,-9)};for(size_t i=0;i<Q.size();i++)if(std::fabs(Q[i].x)>.3f&&topLine(Q[i])>Q[i].y&&Q[i].y>botLine(Q[i])+.8f){vec3&a=ap[Q[i].x>0];if(Q[i].z>a.z)a=Q[i];}printf("apex %.3f %.3f %.3f | %.3f %.3f %.3f\\n",ap[0].x,ap[0].y,ap[0].z,ap[1].x,ap[1].y,ap[1].z);for(int it=0;it<760;it++){auto P=m.P;pfor(P.size(),[&](size_t i){float w=smooth(.25f,1.1f,Q[i].y-botLine(Q[i]))*smooth(1.6f,.5f,Q[i].y-topLine(Q[i]));if(nb[i].empty()||w<=0)return;vec3 s(0);for(auto n:nb[i])s+=P[n];s=s/float(nb[i].size());vec3 p=mix(P[i],s,.8f*w);float d=dot(p-B0[i],N0[i]);float k=(1-smooth(.75f,1.45f,length(Q[i]-ap[Q[i].x>0])))*smooth(.02f,.50f,topLine(Q[i])-Q[i].y);float t0=mix(-.012f,it<420?.0085f:.0015f,k);if(d<t0)p+=N0[i]*((t0-d)*(it<420?1.f:1-k));float d1=dot(p-B1[i],og.N[i]);if(d1<.0040f)p+=og.N[i]*((.0040f-d1)*(1-k));m.P[i]=p;},512);}/* 頂のまわりは網目の細かさに左右されない平均で、張った布の丸みだけを残す */{std::vector<float> kw(Q.size(),0),ar(Q.size(),0);std::vector<int> near;for(auto&f:T.pm.F){float A=length(cross(m.P[f[2]]-m.P[f[0]],m.P[f[3]]-m.P[f[1]]))*.5f;for(int k=0;k<4;k++)ar[f[k]]+=A*.25f;}for(size_t i=0;i<Q.size();i++){float r=length(Q[i]-ap[Q[i].x>0]);if(r<3.0f&&Q[i].y<topLine(Q[i])+.6f)near.push_back(i);kw[i]=(1-smooth(.70f,1.50f,r))*smooth(.02f,.50f,topLine(Q[i])-Q[i].y);}for(int it=0;it<5;it++){auto P=m.P;pfor(near.size(),[&](size_t a){int i=near[a];if(kw[i]<=0)return;vec3 s(0);float W=0;for(int j:near){float d=length2(P[j]-P[i]);if(d>.0036f)continue;float g=std::exp(-d/(2*sqr(.022f)))*ar[j];s+=P[j]*g;W+=g;}if(W>0)m.P[i]=mix(P[i],s/W,kw[i]);},16);}m.normals();{auto sn=m.N;for(int i:near){if(kw[i]<=0)continue;vec3 s(0);for(int j:near)if(length2(m.P[j]-m.P[i])<sqr(.018f))s+=m.N[j]*ar[j];sn[i]=normalize(s);}for(int i:near)m.P[i]+=sn[i]*(.0035f*kw[i]);}}}'),
  ('static float bellR(float t){return .112f+.118f*(1-std::exp(-t*7.f))+.365f*std::pow(std::max(0.f,t),1.02f);}',
   'static float bellR(float t){return .112f+.112f*(1-std::exp(-t*7.f))+envF("BELL",.215f)*std::pow(std::max(0.f,t),1.05f);}'),
  ('cached("skirt8",[&]{Cloth c=simSkirt(waist,.0f,8.4f,2.2f,1.095f,1.54f,3,.10f);', 'cached("skirtW3",[&]{Cloth c=simSkirt(waist,.0f,5.5f,2.2f,envF("LF",.97f),envF("LB",.985f),3,.10f);'),
  ('cached("tulle8",[&]{Cloth c=simSkirt(waist,.022f,9.8f,2.5f,1.115f,1.65f,11,.05f);', 'cached("tulleW3",[&]{Cloth c=simSkirt(waist,.022f,6.4f,2.5f,envF("LF",.97f)+.012f,envF("LB",.985f)+.012f,11,.05f);'),
])
sub('hair.cpp', [
  ('int NS=int(gDetail<.8f?34000:105000);float rad=gDetail<.8f?.000085f:.000052f;', 'int NS=105000;float rad=.000052f;/* 実時間版：毛の画を焼くため、いつも本番の本数 */'),
  ('int want=gDetail<.8f?1500:5200;', 'int want=5200;'),
  ('"hair20"', '"hair20f"'),
  ('if(!overFace(pts,c.front))C.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),tone);', 'if(!overFace(pts,c.front))C.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),bi*2+sat(tone)*.99f);'),
  ('if(!overFace(pts))o.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),sat(.6f*g.tone+.25f*sc.w+.15f*r.f()));', 'if(!overFace(pts))o.strand(pts,[&](float t){return rad*(1-.75f*smooth(.72f,1,t));},r.f(),(&g-&gs[0])*2+.99f*sat(.6f*g.tone+.25f*sc.w+.15f*r.f()));'),
  ('  tuckUnderSleeves({&main,&fl});', '  tuckUnderSleeves({&main,&fl});gHairX[0]=main;gHairX[1]=br;gHairX[2]=fl;gHairX[3]=ws;gHairX[4]=cap;return;'),
  ('void buildHair(HeroWorld&w){', 'Curves gHairX[5];\nvoid buildHair(HeroWorld&w){'),
])
