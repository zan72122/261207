// ------------------------------------------------------------ 7 世界の合成
const int O_HALL=1,O_CHAN=2,O_UNI=4,O_SWAN=8,O_HEAD=16,O_HAIR=32,O_BODY=64,O_FLORA=128,O_COL=256;
int gMask; bool gSkinOnly;       // 今の光線が触れうる物だけを評価する
float gO,gI,gCloud,gAb=1.,kAb=1.,kFr=0.,gStep=1e3,gHand=1e3,gInk=0.;               // 不透明体と、氷・水（誘電体）の距離。氷と水は smooth-min で一つの体になる
void oMin(float d,int id,vec3 q,float m){ if(d<gO){ gO=d; gId=id; gQ=q; gM=m; } }
void iMin(float d,float cl,float wet){ if(d<gI){ gI=d; gCloud=cl; gWet=wet; gAb=kAb; gFrost=kFr; } }
void map(vec3 p){
  gO=1e3; gI=1e3; gId=0; gM=0.; gCloud=0.; gWet=0.; gFrost=0.; gAb=1.; kAb=1.; kFr=0.; gStep=1e3; gHand=1e3; gInk=0.; gQ=vec3(0);
  // ---- プリンセス
  if((gMask&(O_HEAD|O_HAIR|O_BODY))!=0||gSkinOnly){
    vec3 b=toBody(p); vec3 q=toHead(b); float hb=length(q-vec3(0,.005,-.055)); 
    float bb=length(b-vec3(0,-.75,-.1))-.95;
    if(gSkinOnly||(gMask&(O_BODY|O_HEAD))!=0){
      if(min(bb,hb-.17)<.10){
        float sk=1e3; float dH=hb>.19?hb-.165:skinHead(q); float lid=gLid;
        float c=length(b-vec3(0,-.29,-.08))-.21; if(c<.03) c=bust(b); sk=smin(dH,c,.022);
        float ra=min(seg(b,RS,RE).x,seg(b,RE,RW+vec3(-.07,.06,.03)).x)-.10; if(ra<.03){ vec2 r=armR(b); gNail=r.y; ra=r.x; gHand=ra; } else gNail=1.; float la=min(seg(b,LS,LE).x,seg(b,LE,LW+vec3(-.01,-.08,.05)).x)-.11; if(la<.03){ vec2 l=armL(b); gNail=min(gNail,l.y); la=l.x; }
        sk=smin(sk,min(ra,la),.028); oMin(sk*.85,SKIN,q,lid);
        if(!gSkinOnly){ if(gNail<gO+.0004){ oMin(min(gNail,gO),NAIL,q,0.); }
          if(hb<.19){ vec3 e=vec3(abs(q.x),q.yz)-EC; if(length(e)<.045){ oMin(eyeball(q),EYE,q,0.); oMin(lashes(q)*.75,LASH,q,0.); } oMin(brows(q,sk)*.7,LASH,q,1.); crown(q,gO); }
          dress(b,gO); }
      } else oMin(max(min(bb,hb-.17),.05),SKIN,q,0.);
    }
    if((gMask&O_HAIR)!=0&&!gSkinOnly){
      float lb=max(length((b-vec3(.02,-.29,-.09))*vec3(1,.62,1))-.235,0.); float h2=min(hb-.17,lb);
      if(h2<.05){ gH.d=1e3; gH.t=vec3(0,1,0); gH.m=0.; if(hb<.20){ hairHead(q); gH.t=fromHeadV(gH.t); } else gH.d=hb-.165; float hd=gH.d; if(lb<.03) hairLong(b); else gH.d=min(gH.d,lb);
        if(gH.d<gO){ gO=gH.d; gId=HAIR; gT=fromBodyV(gH.t); gM=gH.m; gQ=q; } }
      else oMin(h2,HAIR,q,0.); }
    if(gSkinOnly) return;
  }
  float shore=1e3,fI=1e3;
  if((gMask&O_HALL)!=0){
    int id; float m; float h=hallSnow(p,id,m); oMin(h*.80,id,p,m);
    float fs=floorSnow(p); shore=gShore; oMin(fs,SNOW,p,2.);
    float ax=abs(p.x); oMin(XW+.20-ax,PANEL,p,p.x<0.?1.:2.); oMin(p.z-ZB+.14,PANEL,p,3.); oMin(ZF-p.z,PANEL,p,4.);
  }
  if((gMask&O_FLORA)!=0&&shore<2.){ Fl f=flora(p,shore); if(f.dO<gO){ gO=f.dO; gId=f.id; gQ=f.q; gM=f.m; } fI=f.dI; }
  if((gMask&O_COL)!=0){ kAb=.85; float c=columns(p); kFr=gJoint; iMin(c,.35+gCore,.55); if(c<0.) gStep=.035; kFr=0.; iMin(icicles(p),.2,.9); }
  if((gMask&O_CHAN)!=0){ float fl,gd; float c=chandelier(p,fl,gd); kAb=.28; iMin(c,.15,.85); oMin(fl,FLAME,p,0.); oMin(gd,GOLD,p,0.); }
  if((gMask&O_SWAN)!=0){ kAb=.55; vec3 u=toSwan(p); float b=length(u-vec3(.05,.35,0))-.62; if(b<.08){ float s=swan(u); gMelt=.2; kFr=.05+1.15*gQuill; if(s<gI) gInk=smoothstep(.0125,.0075,length(vec3(u.xy,abs(u.z))-vec3(.478,.738,.030))); iMin(s,2.0,.62); kFr=0.; } else iMin(b,1.,0.);
    vec3 k=p-WO; float pl=box(k-vec3(0,-.29,0),vec3(.27,.25,.22))-.02; if(pl<.1) pl+=.010*vn(k*vec3(9.,3.,9.)); pl=smin(pl,box(k-vec3(0,-.56,0),vec3(.33,.05,.28))-.015,.03); if(pl<gI){ float a=gI; kFr=.5*smoothstep(.02,-.02,k.y+.52+.03*vn(k*20.))+.25*smoothstep(-.06,-.02,k.y); iMin(smin(a,pl,.05),.6,.4); } else gI=smin(gI,pl,.05); }
  if((gMask&O_UNI)!=0){ kAb=.85; kFr=0.; vec3 u=toUni(p); float b=min(length((u-vec3(-.05,.62,.05))*vec3(.82,.86,1.25))-1.22,box(u-vec3(-.05,-.32,.15),vec3(1.32,.44,.80))); 
    if(b<.10){ gMelt=meltField(u); float d=unicorn(u)*.85; float fr=gFrost,hn=gHorn*step(1.40,u.y),ink=gLash*smoothstep(.012,.002,abs(gHd-d/.85/US));
      if(gHand<.08) d=smax(d,(.0030-gHand)*.85,.016);   // 触れた手の形に、氷のほうが溶けて窪む
      float pd=pedestal(u); vec2 z=sminM(d,pd,mix(.05,.15,gMelt)); float cl=mix(mix(9.,mix(5.,.7,gPed),z.y),1.0,gMelt*.92);
      { float dry=smoothstep(.62,.12,gMelt); kFr=mix(mix(1.25,1.6,fr),mix(.95,.06,gPed),z.y)*dry*(1.-hn); } kAb=mix(mix(.85,1.7,gPed*z.y),7.,hn); cl=mix(cl,.6,hn); if(z.x<gI) gInk=ink; iMin(z.x,cl,mix(.25,1.,gMelt)); kFr=0.; iMin(drops(p),.05,1.); }
    else iMin(b*.8,1.,0.); }
  if((gMask&O_FLORA)!=0&&shore<1.5){ float w=water(p,shore); vec2 z=sminM(gI,w,.055); if(z.x<gI-1e-6){ gCloud=mix(gCloud,.15,z.y); gWet=mix(gWet,1.,z.y); gAb=mix(gAb,.42,z.y); gFrost*=1.-z.y; } gI=z.x; }
  if(fI<1.){ vec2 z=sminM(gI,fI,.012); if(z.y>.5){ gCloud=2.; gWet=.5; gAb=.5; gFrost=.38; } gI=z.x; }   // 水から立ち上がる氷の花
}
