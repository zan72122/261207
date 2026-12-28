// layers.cpp — ウェザリング6層の生成規則。色はすべて OKLCH で宣言する。長さはメートル、sc は部品の細かさ（大歯車=1）
//  (a) 角の摩耗  (b) 凹みの汚れ  (c) 上向き面の埃  (d) roughness のムラ  (e) 色ムラ  (f) 緑青・赤錆・垂れ筋
#include "pilot.h"
static inline float sm(float a,float b,float x){return smooth(a,b,x);}
struct SC{float d,id;};
// 向きをそろえた引っかき傷：格子ごとに1本の線分。戻り値 0..1
static float scratch(vec2 p,float cell,float len,float wid,float ang,float spread,int seed,float dens,float px){float b=0;p=p*(1/cell);int X=std::floor(p.x),Y=std::floor(p.y);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hashc(hashc((uint32_t)(X+i)*73856093u,(uint32_t)(Y+j)*19349663u),seed);if(u2f(hash32(h+7))>dens)continue;vec2 c(X+i+.5f+(u2f(h)-.5f),Y+j+.5f+(u2f(hash32(h+1))-.5f));float a=ang+(u2f(hash32(h+2))-.5f)*2*spread;vec2 d(std::cos(a),std::sin(a)),q=p-c;float bow=(u2f(hash32(h+5))-.5f)*.5f;float t=dot(q,d),L=len/cell*(.35f+.65f*u2f(hash32(h+3)));float n=-q.x*d.y+q.y*d.x+bow*t*t;float w=std::max(wid,px*.7f)/cell;float s=sat(1-std::fabs(n)/w)*sm(L*.5f,L*.35f,std::fabs(t));b=std::max(b,s*(.35f+.65f*u2f(hash32(h+4)))*std::min(1.f,wid/(px*.7f)));}return b;}
static vec3 hueShift(vec3 c,float dL,float dC,float dH){vec3 l=lin2oklab(c);float C=std::sqrt(l.y*l.y+l.z*l.z),H=std::atan2(l.z,l.y)*180/PI;return oklch(clampf(l.x+dL,.12f,.95f),std::max(.012f,C+dC),H+dH);}
void composeTexel(const TexIn&t,TexOut&o,unsigned Lm){
  const Piece&p=*t.pc;const float sc=p.sc;const Cls c=p.cls;const vec4 A=t.A,ia=p.ia;const int reg=(int)(A.z+.5f);const vec3 sd((p.group*17+p.set*5)*3.17f,p.cls*7.31f,(p.inst&255)*1.73f);const vec3 q=t.po/sc+sd;
  const float n0=fbm(q*.42f,3),n1=fbm(q*1.7f+vec3(3,8,1),4),n2=fbm(q*7.3f+vec3(9,2,5),4),n3=fbm(q*31.f,3),n4=noise(q*110.f)*.6f+noise(q*230.f)*.4f;
  const bool copperish=c==BRASS||c==COPPER||c==BRONZE||c==GILT,steelish=c==BLUED||c==STEEL,coated=c==PAINTED||c==ENAMEL;
  const float r=std::sqrt(t.po.x*t.po.x+t.po.z*t.po.z);const bool face=std::fabs(t.no.y)>.75f&&p.inst>=0; // 旋盤で挽いた面
  const bool shaft=p.set==3;const float damp=sm(.15f,-.55f,dot(t.nw,normalize(vec3(.66f,.50f,.60f))));/* 日の当たらない側は湿り、酸化が進む */
  // 面の上の2次元座標（傷・筋用）
  vec3 an=vabs(t.no);vec2 s2=an.y>an.x&&an.y>an.z?vec2(t.po.x,t.po.z):an.x>an.z?vec2(t.po.z,t.po.y):vec2(t.po.x,t.po.y);
  const float aoS=t.aoS,aoL=t.aoL;const float crease=1-sm(0,.040f*sc,t.cave);const float open=sm(.20f,.62f,aoL);
  static const vec3 met[8]={oklch(.81f,.124f,76),oklch(.55f,.062f,256),oklch(.755f,.100f,44),oklch(.56f,.070f,190),oklch(.68f,.082f,72),oklch(.885f,.036f,84),oklch(.85f,.115f,86),oklch(.78f,.020f,240)};
  static const vec3 fresh[8]={oklch(.915f,.095f,90),oklch(.80f,.018f,245),oklch(.87f,.082f,52),oklch(.70f,.020f,240),oklch(.84f,.075f,80),oklch(.42f,.030f,48),oklch(.80f,.095f,62),oklch(.86f,.014f,235)};
  vec3 base=met[c];float rough,metal=coated?0.f:1.f,h=0,crust=0;for(float&m:o.m)m=0;
  rough=c==BLUED?(reg==5?.36f:.30f):c==STEEL?.20f:c==PAINTED?.40f:c==ENAMEL?.20f:c==GILT?.24f:.33f;
  if(c==BRASS)base=base*mix(vec3(1.f),oklch(.815f,.142f,60)/oklch(.81f,.124f,76),sm(.5f,.95f,std::fabs(t.nw.y))); // B9 と同じ：水平面は赤みの合金
  // 加工の跡（どの材質でも After の地。鋳肌と旋盤目）
  const bool cast=(reg==2||reg==3)&&!coated;if(cast){h+=.00075f*sc*(.6f*fbm(q*22.f,3)+.5f*n3);rough+=.07f;}
  h+=.0026f*sc*fbm(q*1.15f+vec3(4,4,1),2)+.0008f*sc*n2*(coated?.5f:1.f);/* 大きなうねり：磨きの波。映り込みがまっすぐでなくなる */if(face&&!coated){float g=noise(vec3(r/sc*21.f,sd.x,1.f))*.6f+noise(vec3(r/sc*47.f,sd.x,4.f))*.4f;h+=.00030f*sc*g*(.6f+.8f*sat(n1));}
  // ---- (e) 色ムラ：合金のムラ・薄い曇り。1枚ごと・歯ごとにも少し変える
  float tarn=0;if(Lm&L_HUE){float tooth=0;if(reg==0&&p.inst>=0){float a=std::atan2(t.po.z,t.po.x);int k=(int)std::floor(a/(2*PI)*64.f);tooth=u2f(hashc(k+64,p.inst))-.5f;}
    tarn=sat(.40f+1.05f*n0+.50f*n1+.30f*(1-aoL)+.20f*n2);if(face&&r>.05f){/* 回る面の曇りは回転方向へ流れる */float ct=t.po.x/r,st=t.po.z/r;float ringy=fbm(vec3(ct*1.6f+sd.x,st*1.6f,r/sc*2.6f),3)+.5f*noise(vec3(ct*3.1f,st*3.1f+sd.y,r/sc*9.f))+.30f*noise(vec3(ct*2.3f,st*2.3f+sd.x,r/sc*31.f));tarn=sat(mix(tarn,.42f+.95f*ringy+.35f*n0,.62f));}if(shaft){float b=fbm(vec3(t.po.y*.55f+sd.x,t.po.x*.6f,t.po.z*.6f),4)+.45f*noise(vec3(t.po.y*7.f,t.po.x*1.1f,t.po.z*1.1f));tarn=sat(.52f+1.05f*b);}if(c==GILT)tarn*=.55f;if(steelish&&!shaft)tarn*=.7f;
    if(copperish){vec3 brown=c==COPPER?oklch(.56f,.082f,38):oklch(.60f,.088f,66),olive=c==COPPER?oklch(.60f,.060f,58):oklch(.66f,.078f,92),plum=c==COPPER?oklch(.52f,.070f,20):oklch(.58f,.074f,44);vec3 film=mix(brown,sm(-.2f,.5f,n1)>.5f?olive:plum,.55f*std::fabs(n1)*1.4f);base=mix(base,film,tarn*(c==GILT?.50f:.76f));base=hueShift(base,.030f*n2+.040f*tooth,.010f*n1,5.f*n1+3.f*n3);}
    else if(c==BLUED){/* 焼き色の酸化膜：厚みのむらで藍〜灰青。紫や緑までは振らない */base=hueShift(base,.040f*n1+.030f*n2+.035f*tooth,.012f*n0,9.f*n0+5.f*n1);base=mix(base,oklch(.47f,.030f,268),tarn*.40f);if(shaft)base=mix(base,oklch(.50f,.034f,64),sat(tarn-.55f)*.60f);/* 軸は薄い油焼けと水気で茶ばむ */base=mix(base,oklch(.60f,.026f,240),sm(.15f,.75f,n1+.6f*n2-.2f*n0)*.30f);}
    else if(c==STEEL)base=mix(base,oklch(.62f,.028f,75),tarn*.45f);
    else if(c==PAINTED){float sun=sm(.1f,.9f,t.nw.y)*sm(.2f,.7f,t.up);base=hueShift(base,.05f*sun+.035f*n1+.018f*n2,-.018f*sun+.010f*n0,4.f*n1-5.f*sun);}
    else base=hueShift(base,.018f*n1-.03f*sat(n0),.012f*sat(n0+.2f),5.f*n1);
    o.m[4]=tarn;}
  // ---- (d) roughness のムラ：曇り・拭き跡・細かい擦り傷・手の跡
  float scr=0;if(Lm&L_ROUGH){float cloud=.11f*n1+.07f*n2+.05f*n3;rough+=cloud+(coated?0:.15f*tarn)+(shaft?.14f*tarn+.10f*noise(vec3(t.po.y*3.1f,t.po.x*2.f,t.po.z*2.f)):0);
    // 布で拭いた弧（歯車の面では回転方向、他は面の長手）
    float px=t.texel;vec2 pol(std::atan2(t.po.z,t.po.x)*std::max(r,.02f),r);vec2 w2=face?pol:s2;float wipe=noise(vec3(w2.x/sc*.9f,w2.y/sc*13.f,sd.y))+.6f*noise(vec3(w2.x/sc*1.9f,w2.y/sc*34.f,sd.y+3));rough+=(coated?.03f:.055f)*wipe*sm(-.4f,.3f,n0);
    scr=std::max(scratch(w2,.16f*sc,.34f*sc,.0022f*sc,0,.22f,11,.75f,px),scratch(w2,.085f*sc,.15f*sc,.0015f*sc,.5f,1.4f,23,.55f,px)*.8f);scr=std::max(scr,scratch(s2,.045f*sc,.07f*sc,.0011f*sc,1.1f,1.57f,37,.45f,px)*.55f);scr*=sm(-.55f,.35f,n1+.5f*n0);
    h-=.00030f*sc*scr;if(!coated)base=mix(base,fresh[c],scr*.34f);rough=mix(rough,coated?rough+.14f:.24f,scr*.6f);
    if(c==GILT||reg==4||c==STEEL||(c==BRASS&&p.sc<.6f)){/* 手の跡：掌で曇った楕円のまとまりと、指の並び */vec3 w=q*2.1f+vec3(.35f*n2);Vor v=worley(w,.9f);float s=sm(.46f,.30f,v.f1)*(v.id.x>.45f?1.f:0.f);vec3 f=(w-v.c);float ridge=.5f+.5f*std::sin((f.x*std::cos(v.id.y*6)+f.y*std::sin(v.id.y*6)+.25f*n2)*70.f);rough+=s*(.10f+.10f*ridge)*(.6f+.8f*sat(.5f+n3));}
    o.m[3]=sat(.5f+(cloud+.12f*tarn)*2.2f+.5f*scr);}
  // 噛み合い面の磨き（B9 が解いた荷重から。地の一部として両方に残す）
  float wear=std::fabs(A.x)*(A.x>0?ia.z:ia.w)*A.y;float pol=p.inst>=0&&reg==0?sm(.10f,.75f,wear+.10f*n2):0;
  if(pol>0&&(Lm&L_EDGE)){float band=pol*(.72f+.28f*sm(-.3f,.2f,n2+.5f*n3));base=mix(base,fresh[c],band*.92f);metal=mix(metal,1.f,band);rough=mix(rough,.17f+.05f*n3,band);}
  // ---- (a) 角の摩耗
  float e=0,chip=0,ring=0;if(Lm&L_EDGE){float expo=sm(.22f,.60f,aoL)*(.55f+.45f*sm(.35f,.8f,aoS));float w=.0155f*sc*(.35f+1.35f*sat(.5f+.85f*n1)+.55f*sat(n2+.2f));float d=t.edge+.0075f*sc*n3+.006f*sc*n2;e=(1-sm(w*.30f,w,d))*sm(-.75f,.05f,n0+.7f*n1+.35f);float kc=sm(9.f,34.f,t.curv*sc)*sm(-.5f,.4f,n1+.3f*n2);e=std::max(e,kc*.75f)*expo;
    if(coated){/* 塗膜・ほうろうは欠ける：境のはっきりした島 *//* 角の全周を縁取らない：大きなむらで、欠ける区間と塗膜の残る区間に分ける */float amt=c==PAINTED?1.25f:.42f;float f=(1-t.edge/(.034f*sc*amt))+.95f*n1+.55f*n2+.30f*n3+(c==PAINTED?.95f*n0-.72f:-.62f);chip=sm(.10f,.15f,f)*expo;ring=sm(-.09f,.09f,f)*expo*(1-chip);if(c==PAINTED){float sp=n2+.55f*n3+.30f*n0;float spot=sm(.64f,.67f,sp)*open;ring=std::max(ring,sm(.56f,.64f,sp)*open*(1-spot));chip=std::max(chip,spot);}
      vec3 prim=c==PAINTED?oklch(.71f,.040f,78):oklch(.70f,.030f,70);base=mix(base,prim,ring*.85f);rough=mix(rough,.62f,ring);vec3 iron=mix(oklch(.52f,.020f,255),oklch(.72f,.016f,245),sat(.5f+n3+.6f*n2));base=mix(base,iron,chip);metal=mix(metal,.85f,chip);rough=mix(rough,.33f+.1f*n3,chip);h-=.0011f*sc*chip+.0005f*sc*ring;e*=.0f;}
    else{float core=sm(.45f,.95f,e+.18f*n3);vec3 sub=c==GILT?oklch(.66f,.105f,46):mix(base,fresh[c],.55f);/* 境は中間色を通る：曇り -> 地金 -> 光る角 */base=mix(base,sub,sm(0,.5f,e)*.8f);base=mix(base,c==GILT?oklch(.72f,.100f,52):fresh[c],core*.92f);rough=mix(rough,.21f+.07f*n3+.05f*scr,sm(.1f,.8f,e));/* 打ち傷 */float ding=sm(.40f,.62f,noise(q*vec3(13.f)+vec3(5))+.35f*n3)*(1-sm(0,.030f*sc,t.edge));h-=.0022f*sc*ding*expo;rough+=.05f*ding;}
    o.m[0]=coated?std::max(chip,ring*.5f):std::max(e,pol*.6f);}
  // ---- 油（B9 のハブ・歯元の油膜を引き継ぐ。濃淡だけテクスチャに移した）
  float oil=0;{float ol=ia.x;if(p.inst>=0&&!coated){if(reg==4)oil=ol*sat(.45f+.6f*n1)*(aoS<.98f?1.f:.7f);else if(reg==0&&pol<.5f)oil=ol*sat(1.05f-6*(A.w-.88f))*sat(.5f+.7f*n2)*.6f;else if(reg<=3&&A.w<.45f)oil=ol*.45f*sm(.45f,.10f,A.w);}}
  // ---- (b) 凹みと継ぎ目の汚れ
  float g=0,halo=0;if(Lm&L_CAVITY){float occ=(1-aoS)*1.05f+.55f*crease+.30f*(1-aoL);if(p.inst>=0&&reg==0&&!coated)occ+=.58f*sm(.965f,.86f,A.w)*(1-pol);/* 歯の谷 */float f=occ+.26f*n1+.17f*n2+.10f*n3+.12f*n0;g=sm(.50f,.98f,f);halo=sm(.26f,.72f,f);g*=1-.85f*pol;halo*=1-.6f*pol;/* 凹みの底は暗い青紫、外へ向かって油焼けの茶 */vec3 deep=oklch(.215f,.034f,298),mid=oklch(.335f,.050f,52);base=mix(base,base*oklch(.70f,.055f,56)*1.10f,halo*.75f);base=mix(base,mix(mid,deep,sm(.35f,.95f,g)),g*.90f);metal*=1-.92f*g;rough=mix(rough,mix(.62f,.30f,sat(oil*1.3f)),g*.9f);rough+=.07f*halo*(1-g);h+=.0006f*sc*g*(.5f+n3);crust=std::max(crust,.8f*g*(1-sat(oil)));o.m[1]=std::max(g,halo*.35f);}
  if(oil>.01f){float k=sat(oil);crust*=1-.8f*k;base=mix(base,base*oklch(.50f,.055f,60)*1.35f,k*.75f);rough=mix(rough,.12f,k*.72f);}
  // ---- (f) 酸化：真鍮・赤銅は緑青、鋼は赤錆、塗装の欠けからは錆のにじみ。局所だけ
  if(Lm&L_OXIDE){vec3 gt=t.g-t.no*dot(t.g,t.no);float slope=length(gt);vec2 st(0,0);if(slope>.05f){vec3 dn=gt/slope,sd2=cross(t.no,dn);st=vec2(dot(t.po,sd2),dot(t.po,dn));}float streak=slope>.25f?sat(.45f+.60f*noise(vec3(st.x/sc*17.f,st.y/sc*1.3f,sd.x))+.35f*noise(vec3(st.x/sc*46.f,st.y/sc*2.1f,sd.x+9))):.4f;
    float wet=sat(.45f*crease+.9f*(1-aoS)+.35f*sm(.2f,.8f,t.up)*sm(.3f,.9f,t.nw.y));
    if(copperish&&c!=GILT){float amt=.20f+1.1f*ia.y+.42f*damp;float seam=sm(.19f*sc,.01f*sc,t.cave);float f=wet*.62f+.34f*seam*(.35f+.65f*damp)+.46f*n0+.34f*n1+.26f*n2+.16f*n3+.22f*(streak-.5f);float v=sm(.80f-.30f*amt,1.12f-.30f*amt,f)*(1-pol)*(1-.8f*sm(0,.5f,e))*(1-.7f*sat(oil*1.4f));float rim=sm(.66f-.30f*amt,.84f-.30f*amt,f)*(1-v)*(1-pol);base=mix(base,oklch(.36f,.052f,42),rim*.42f);vec3 vd=mix(oklch(.50f,.068f,186),oklch(.735f,.076f,170),sat(.45f+.9f*n3+.5f*n2));base=mix(base,vd,v*.88f);metal*=1-.95f*v;rough=mix(rough,.86f,v);h+=.0009f*sc*v*(.6f+.8f*n3);crust=std::max(crust,v);o.m[5]=v;
      // ねじの下の垂れ筋（鋼の錆と油の薄い茶）
      float d=sat(1.25f*t.drip*(.25f+.9f*streak)*sm(.15f,.45f,streak+t.drip*.4f));base=mix(base,mix(oklch(.42f,.085f,46),oklch(.50f,.050f,160),sat(t.dripS)*.5f),d*.80f);rough=mix(rough,.58f,d*.7f);metal*=1-.45f*d;o.m[5]=std::max(o.m[5],d*.7f);}
    if(steelish){float sp=n3+.7f*n4;float f=.62f*wet+(shaft?.09f+.14f*damp+.26f*(1-aoL):.10f*damp)+.42f*n0+.38f*n1+.30f*n2+.34f*sp+.30f*sm(0,.6f,e)*sat(.3f+n1)+.16f*(streak-.5f);float k=sm(.66f,.92f,f)*(1-pol)*(1-.75f*sat(oil*1.3f));float st0=sm(.44f,.74f,f)*(1-k)*(1-pol);vec3 rs=mix(oklch(.36f,.080f,38),oklch(.560f,.106f,53),sat(.45f+.8f*n4+.5f*n2));base=mix(base,oklch(.40f,.062f,44),st0*.45f);rough+=.12f*st0;base=mix(base,rs,k*.93f);metal*=1-.96f*k;rough=mix(rough,.84f+.06f*n4,k);h+=.0010f*sc*k*(n3+.6f*n4)-.0005f*sc*k;crust=std::max(crust,sat(k+.3f*st0));o.m[5]=k;}
    if(coated){/* 欠けの中の赤錆と、下へのにじみ */float age=noise(q*.9f+vec3(31,2,8))+.5f*n1;/* 古い欠けは赤錆、新しい欠けは鉄の地が光る */float k=chip*sm(-.30f,.30f,n2+.7f*n3+1.5f*age-.02f);vec3 rs=mix(oklch(.31f,.064f,36),oklch(.50f,.104f,48),sat(.5f+.9f*n4+.4f*n3));base=mix(base,rs,k*.9f);metal*=1-.95f*k;rough=mix(rough,.86f,k);h+=.0007f*sc*k*n4;crust=std::max(crust,k);float bleed=t.drip*(.3f+.9f*streak);if(c==PAINTED&&slope>.35f){/* 欠けの下へ流れた錆：斜面を上へたどり、欠けがあれば筋を引く */vec3 dn=gt/slope;for(int e=1;e<=7;e++){vec3 q2=(t.po-dn*(e*e*.0042f*sc))/sc+sd;float sp=fbm(q2*7.3f+vec3(9,2,5),2)+.30f*n0;bleed=std::max(bleed,sm(.52f,.68f,sp)*(1-e/8.f)*sat(1.5f*streak-.05f));}bleed*=open;}bleed=std::max(bleed,sm(.10f,.8f,wet+.35f*n1-.25f)*streak*(c==PAINTED?.55f:.32f)*sm(.3f,.8f,1-std::fabs(t.nw.y)));base=mix(base,oklch(.47f,.088f,50),bleed*(1-k)*(1-.6f*chip)*(c==PAINTED?.50f:.36f));rough=mix(rough,.6f,bleed*.4f);o.m[5]=std::max(k,bleed*.6f);
      if(c==ENAMEL){/* ボルトの下の錆だれ：細い芯と淡い広がりの2段 */float dr=t.drip*(1-chip);float core=dr*sm(.42f,.78f,streak+.25f*dr);base=mix(base,oklch(.70f,.085f,62),sat(dr*1.15f)*.50f);base=mix(base,oklch(.45f,.098f,46),core*.72f);rough=mix(rough,.58f,sat(dr)*.7f);o.m[5]=std::max(o.m[5],sat(dr*.9f));Vor v=worley(q*3.1f+vec3(.25f*n2),1);float cr=sm(.030f,.0f,v.f2-v.f1)*sm(-.3f,.3f,n1);base=mix(base,oklch(.52f,.045f,60),cr*.42f);h-=.00025f*sc*cr;}}}
  // 水垢：乾いた水たまりの縁に残る淡い線（(f) の一部。局所だけ）
  if((Lm&L_OXIDE)&&!(c==GILT)){float w=.62f*noise(q*1.35f+vec3(3,8,1))+.38f*noise(q*.55f+vec3(6,1,4))+.05f*noise(q*4.7f)+.10f,b0=.36f;auto rl=[](float d,float a,float b){return d>0?std::exp(-d/a):std::exp(-sqr(d/b));};/* 乾いた輪は外側がくっきり、内側へぼける */float line=.8f*rl(w-b0,.050f,.007f)+.5f*rl(w-b0-.15f,.035f,.006f);line*=sm(-.35f,.35f,n2+.4f*n3)*(.30f+.70f*sm(.15f,.6f,std::fabs(t.nw.y)));float in=sm(b0-.01f,b0+.03f,w);float k=sat(line)*(.5f+.5f*sat(.5f+n2))*(1-pol)*(1-o.m[1])*(1-crust*.7f);base=mix(base,mix(oklch(.74f,.030f,95),base*1.12f,.35f),k*(coated?.26f:.36f));metal*=1-.30f*k;rough=mix(rough,.62f,k*.7f);rough+=.05f*in;h+=.00025f*sc*k;o.m[5]=std::max(o.m[5],k*.5f);}
  // ---- (c) 上向き面の埃：空が見える所に薄くかぶり、隅と遮られた所に厚く寄る。角・噛み合い面・触る所では落ちる
  if(Lm&L_DUST){float up=sm(.18f,.90f,t.nw.y)*sm(.05f,.36f,t.up);float mv=p.group==0?1.f:.85f;if(reg==5&&p.group)mv=shaft?.55f:.40f;float nook=1-sm(0,.075f*sc,t.cave),shel=sm(.10f,.55f,1-aoL);float wipe=face?noise(vec3(std::atan2(t.po.z,t.po.x)*1.7f,r/sc*7.f,sd.z)):noise(vec3(s2.x/sc*.8f,s2.y/sc*5.f,sd.z));
    float f=up*(.22f+.66f*nook+.38f*shel+.10f*n0+.13f*n1+.10f*n2+.10f*n3+.13f*wipe)*mv;f*=(1-.9f*pol)*(1-.80f*sm(.016f*sc,.002f*sc,t.edge))*(1-.6f*sat(oil));float veil=.09f*sm(-.35f,.6f,t.nw.y+.3f*n1)*sm(.1f,.5f,t.up)*mv;
    float k=sat(.92f*(1-std::exp(-1.05f*sqr(std::max(0.f,f))*2.4f))+veil);vec3 du=mix(oklch(.655f,.034f,74),oklch(.765f,.030f,90),sat(.45f+.5f*n2+.5f*n3+.3f*(1-nook)));base=mix(base,du,k);metal*=1-sm(0,.75f,k);rough=mix(rough,.92f,sat(k*1.5f));h+=.0006f*sc*sm(.25f,.95f,k)*(.7f+.4f*n3);crust=std::max(crust,.34f*sm(.08f,.70f,k));/* 埃は粉：下の面の凹凸を隠すだけで、岩のようには盛り上げない */o.m[2]=k;}
  // 仕上げ：純白・純黒・無彩色にしない（OKLCH で L と C を枠に収める）
  {vec3 l=lin2oklab(vmax(base,vec3(1e-5f)));float C=std::sqrt(l.y*l.y+l.z*l.z),H=C>1e-5f?std::atan2(l.z,l.y)*180/PI:285.f;base=oklch(clampf(l.x,.17f,.945f),std::max(C,.014f),H);}
  o.base=base;o.rough=clampf(rough,.10f,.96f);o.metal=sat(metal);o.h=h;o.crust=crust;}
extern "C" void compose_texel(const TexIn&t,TexOut&o,unsigned l){composeTexel(t,o,l);}
