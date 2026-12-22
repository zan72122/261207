// ------------------------------------------------------------ 4 氷の彫刻
// ユニコーンの置き場所: 原点=台座の上面、+x=頭の向き
const vec3 UO=vec3(-1.05,.44,-1.50); const float US=.78, UY=.314;
vec3 toUni(vec3 p){ p-=UO; float c=cos(UY),s=sin(UY); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/US; }
vec3 fromUni(vec3 u){ u*=US; float c=cos(UY),s=sin(UY); return UO+vec3(c*u.x-s*u.z,u.y,s*u.x+c*u.z); }
float gMelt;   // 0=彫りたての氷 1=溶けて水になりかけ
float gFrost;  // 彫り跡の白い霜
float gHorn;   // 角だけは霜のない澄んだ青い氷
float gHd=1e3,gLash;   // 閉じたまぶたの線に入る青
// 溶け具合: 触れた鼻先から、喉→胸→前脚→台座の右手前へ伝う道すじへの近さ
float meltField(vec3 u){
  float d=seg(u,vec3(.99,1.20,.02),vec3(.80,.98,.04)).x-.07; d=min(d,seg(u,vec3(.80,.98,.04),vec3(.56,.55,.12)).x-.06); d=min(d,seg(u,vec3(.56,.55,.12),vec3(.70,.05,.28)).x-.13);
  d=min(d,seg(u,vec3(.70,.05,.28),vec3(.75,-.6,.45)).x-.24); d=min(d,seg(u,vec3(-1.05,.2,.30),vec3(-.95,-.3,.55)).x-.16);
  return smoothstep(.20,-.04,d+.05*vn(u*5.)); }
float uniHead(vec3 h,out float fr){                       // 頭部: a=額から鼻先 b=顔の表側 z=左右
  fr=0.; gLash=0.; vec3 m=vec3(h.xy,abs(h.z));
  float d=ell(h-vec3(.085,-.005,0),vec3(.145,.108,.092));
  d=smin(d,ell(m-vec3(.150,-.082,.030),vec3(.128,.112,.052)),.05);
  d=smin(d,rcone(h*vec3(1,1,1.12),vec3(.14,.022,0),vec3(.47,-.006,0),.072,.047),.05);
  d=smin(d,ell(m-vec3(.500,-.022,.014),vec3(.076,.058,.044)),.045);
  d=smin(d,rcone(h,vec3(.24,-.082,0),vec3(.455,-.066,0),.046,.026),.050);                    // 下あごの線
  d=smin(d,ell(h-vec3(.468,-.078,0),vec3(.052,.030,.034)),.022);
  d=smin(d,rcone(m,vec3(.17,.055,.055),vec3(.36,.012,.040),.022,.012),.03);              // 頬から鼻への稜線
  d+=.010*exp(-pow((h.y+.056+.10*(h.x-.50))/.0045,2.))*smoothstep(.405,.440,h.x);         // 口
  d=smax(d,-ell((m-vec3(.540,.006,.043)),vec3(.020,.012,.014)),.010);                    // 鼻孔
  d-=.004*exp(-dot2((m-vec3(.525,.018,.046))/vec3(.03,.012,.02)));
  gLash=max(.8*exp(-pow((h.y+.056+.10*(h.x-.50))/.0060,2.))*smoothstep(.405,.440,h.x),smoothstep(1.25,.85,length((m-vec3(.540,.006,.043))/vec3(.020,.012,.020))));   // 口と鼻孔の奥は青く沈む
  vec3 e=m-vec3(.150,.024,.078); e.xy=e.xy*rot2(-.10);
  // 触れられて安らいだ、閉じた目: まぶたのふくらみ、三日月形の線、下へ流れるまつ毛
  d=smax(d,-ell(e-vec3(.002,.020,.016),vec3(.040,.012,.018)),.022); d=smin(d,ell(e-vec3(0,-.002,-.004),vec3(.034,.026,.026)),.014);
  { float yl=-.0125+11.*e.x*e.x-.10*e.x, v=e.y-yl, on=smoothstep(.037,.028,abs(e.x))*step(0.,e.z+.02); d+=on*.0075*exp(-pow(v/.0030,2.)); gLash=max(gLash,on*exp(-pow(v/.0044,2.))); d-=on*.0022*exp(-pow((v-.0055)/.0035,2.)); 
    float P=.0086,sx=e.x+v*(e.x*9.),t=(fract(sx/P+.5)-.5)*P; float ln=.0150; float lw=mix(.0021,.0008,sat(-v/ln)); float c=smoothstep(lw*1.6,lw*.4,abs(t))*smoothstep(-ln,-ln+.004,v)*smoothstep(.0005,-.0012,v); d-=on*c*.0030; gLash=max(gLash,on*c); }
  // 耳: 先のとがった葉を凹ませる
  vec3 r=m-vec3(-.015,.090,.052); r.xy=r.xy*rot2(.30); r.yz=r.yz*rot2(-.22); float t=sat(r.y/.150); float w=.036*pow(sin(PI*pow(t,.65)*.97+.05),.75); float ea=length(vec3(r.x,min(r.y,0.)+max(r.y-.150,0.),r.z*1.25))-w; ea=smax(ea,-(length(vec3(r.x-.022,max(r.y-.12,0.),r.z*1.1-.006))-w*.88),.008); d=smin(d,ea*.7,.018);
  return d; }
float tailG(vec3 o,vec3 T,float sg,vec3 D){ vec3 S=normalize(cross(T,vec3(.25,.0,1.))),N=cross(S,T); float an=atan(dot(o,S),dot(o,N))+.5*sin(sg*3.4+.6); return (.011*sin(an*7.+1.3*sin(sg*5.))+.005*sin(an*17.+2.*sin(sg*4.)))*smoothstep(0.,.25,sg)*(1.-smoothstep(.0,.65,dot(normalize(o+1e-5),normalize(D)))); }   // 尾の毛の流れ（曲がりの内側では彫りを消す）
float unicorn(vec3 u){                                    // 台座の上の模型座標
  float me=gMelt; vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.25,.355,0),vec3(.62,.315,.285)); d=smin(d,ell(u-vec3(.30,.440,0),vec3(.30,.350,.245)),.16); d=smin(d,ell(u-vec3(-.78,.375,0),vec3(.36,.350,.300)),.16);
  d=smin(d,ell(u-vec3(.10,.700,0),vec3(.26,.085,.085)),.14);
  d=smin(d,ell(m-vec3(.34,.42,.150),vec3(.17,.23,.105)),.09);                             // 肩
  // 首: 側面が薄く、たてがみ側が弓なり
  { vec3 q=u*vec3(1,1,1.55); vec2 z=bez(q,vec3(.30,.60,0),vec3(.42,1.08,0),vec3(.735,1.325,0)); d=smin(d,(z.x-mix(.250,.125,smoothstep(0.,.95,z.y)))/1.30,.10); }
  // 脚: 手前の前脚は前へ投げ出し、他は折りたたむ
  float L=rcone(u,vec3(.40,.30,.17),vec3(.60,.27,.235),.105,.066); L=smin(L,rcone(u,vec3(.60,.27,.235),vec3(.86,.215,.225),.062,.044),.03); L=smin(L,ell(u-vec3(.865,.215,.225),vec3(.052,.046,.043)),.02);
  L=smin(L,rcone(u,vec3(.87,.205,.225),vec3(1.075,.060,.215),.036,.029),.02); L=smin(L,length(u-vec3(1.085,.058,.215))-.036,.02); { vec3 k=u-vec3(1.09,.050,.215); k.xy=k.xy*rot2(-.22); float hf=smax(length(vec2(k.y*1.05,k.z))-mix(.030,.042,sat(k.x/.070)),abs(k.x+.55*k.y-.036)-.040,.030); L=smin(L,hf,.016); L+=.0025*exp(-pow((k.x-.002)/.006,2.)); }
  float F=rcone(u,vec3(.38,.26,-.17),vec3(.70,.10,-.20),.095,.055); F=smin(F,rcone(u,vec3(.70,.10,-.20),vec3(.40,.055,-.14),.046,.034),.02);
  float H=ell(u-vec3(-.72,.30,.250),vec3(.250,.250,.105)); H=smin(H,rcone(u,vec3(-.52,.24,.31),vec3(-.90,.090,.36),.092,.052),.06); H=smin(H,rcone(u,vec3(-.90,.085,.365),vec3(-.56,.050,.420),.048,.033),.03); H=smin(H,rcone(u,vec3(-.54,.048,.425),vec3(-.45,.036,.43),.034,.040),.02);
  d=smin(d,L,.05); d=smin(d,F,.05); d=smin(d,H,.05);
  { float zs=smoothstep(.08,.20,m.z); d+=zs*(.020*exp(-dot2((m-vec3(-.47,.42,.27))/vec3(.075,.16,.10)))+.016*exp(-dot2((m-vec3(.16,.40,.25))/vec3(.040,.17,.09)))-.010*exp(-dot2((m-vec3(.30,.56,.20))/vec3(.10,.09,.08)))+.0010*sin(m.x*46.+m.y*9.)*exp(-dot2((m-vec3(-.12,.38,.28))/vec3(.20,.13,.12)))); }   // 脇腹のくぼみ・肘の後ろ・肩・あばら
  gFrost=0.; gHd=1e3; gLash=0.;
  // 頭
  vec3 P=vec3(.735,1.335,0); vec2 ax=vec2(.743,-.669); vec3 w=u-P; vec3 h=vec3(dot(w.xy,ax),dot(w.xy,vec2(.669,.743)),u.z);
  float bh=length(h-vec3(.25,0,0))-.36; if(bh<.10){ float fr; float hd=uniHead(h,fr); gHd=hd; d=smin(d,hd,.045); }
  // 角: 螺旋の溝
  { vec3 c=h-vec3(.075,.085,0); vec3 A=normalize(vec3(-.12,1.,0)); float s=dot(c,A); vec3 o=c-A*s; float an=atan(o.z,dot(o,vec3(A.y,-A.x,0))); float R=mix(.0290,.0035,sat(s/.50)); 
    float hr=length(o)-R-.0035*abs(sin(an*1.+s*78.))*sat(R*60.); hr=max(hr*.75,max(-s-.02,s-.50)); gHorn=smoothstep(.010,.0,hr-d)*smoothstep(.012,.105,s); d=smin(d,hr,.010); }
  // たてがみ: うねる房を重ね、溶けるほど溝が浅くなる
  if(seg(u,vec3(-.02,.62,0),vec3(.66,1.32,0)).x-.34<d+.06){ float M=1e3; float gr=0.; for(int i=0;i<10;i++){ float f=float(i)/9.; float hs=h11(float(i)*3.7+1.); vec3 C=mix(mix(vec3(.02,.80,.0),vec3(.27,1.24,.0),f),vec3(.70,1.43,0.),f*f); 
        float side=(i%4==3)?-1.:1.; float ln=mix(.60,.36,f)*(.85+.3*hs); vec3 B=C+vec3(-.05-.05*hs,.045,.105*side); vec3 E=C+vec3(-.13+.09*(hs-.5),-ln,(.185+.03*hs)*side);
        if(seg(u,C,E).x-.17>min(M,d+.06)) continue; vec2 z=bez(u,C,B+vec3(.0,-.12,.06*side),E); vec3 on=mix(mix(C,B+vec3(.0,-.12,.06*side),z.y),mix(B+vec3(.0,-.12,.06*side),E,z.y),z.y); float r=.060*(1.-.80*z.y*z.y)*(.35+.65*smoothstep(-.1,.25,z.y)); vec3 o=u-on; vec3 T=bezT(z.y,C,B+vec3(.0,-.12,.06*side),E),Sd=normalize(cross(T,vec3(.2,.1,side))); o-=Sd*.020*sin(z.y*8.+hs*6.)*smoothstep(.1,.5,z.y); float la=dot(o,Sd); 
        float l=length(vec2(la*.82,length(o-Sd*la)*1.15))-r; float wv=la*mix(150.,240.,z.y)+hs*6.; l-=.0060*(1.-.85*me)*sin(wv)*smoothstep(.0,.2,z.y)*(1.-.5*z.y); if(l<M){ M=l; gr=cos(wv); } } 
      float k=mix(.018,.055,me); d=smin(d,M*.75,k); gFrost=max(gFrost,smoothstep(.02,.0,M-d)*smoothstep(.2,-.7,gr)*(1.-me)); }
  // 前髪
  { vec2 z=bez(h,vec3(-.03,.125,.0),vec3(.09,.150,.035),vec3(.185,.080,.062)); float l=z.x-.026*(1.-.8*z.y); l-=.003*sin(dot(h,vec3(20.,60.,120.))); d=smin(d,l*.8,.014); }
  // 尾: 背から台座の縁を越えて流れ落ち、先は水になる
  if(ell(u-vec3(-1.18,.06,.38),vec3(.36,.72,.44))<d+.10){ vec3 A=vec3(-1.08,.50,.02),B=vec3(-1.42,.62,.20),C=vec3(-1.22,.10,.46),D=vec3(-1.10,-.18,.62),E=vec3(-1.0,-.52,.60); vec2 z=bez(u,A,B,C),y=bez(u,C,2.*C-mix(B,C,.55)-vec3(0.,0.,-.0),E); 
    float l=z.x-mix(.050,.105,smoothstep(0.,.8,z.y)); float l2=y.x-mix(.105,.045,y.y); vec3 K=2.*C-mix(B,C,.55); float g=mix(tailG(u-mix(mix(A,B,z.y),mix(B,C,z.y),z.y),bezT(z.y,A,B,C),z.y,A-2.*B+C),tailG(u-mix(mix(C,K,y.y),mix(K,E,y.y),y.y),bezT(y.y,C,K,E),1.+y.y,C-2.*K+E),smoothstep(.05,-.05,l2-l))*(1.-.7*me); d=smin(d,(smin(l,l2,.03)-g)*.75,mix(.04,.09,me)); }
  return d*US; }
// 台座: 原画と同じ三層。上=雪氷の岩肌が溶けて糖衣のように垂れる／中=青く澄んだ氷塊／下=薄い敷板
// 溶けた側では垂れた筋が床まで届き、水たまりと smooth-min で一続きになる
float drip(vec3 q,float s,float P,float seed,float me,float lim){          // q.x=縁に沿う座標 q.y=高さ(縁=0) q.z=縁からの出
  float i=floor(s/P),d=1e3; for(int k=0;k<2;k++){ float j=i+(fract(s/P)>.5?float(k):-float(k)); float h=h11(j*1.7+seed),h2=h11(j*3.3+seed+9.); float L=mix(.035+.26*h*h,.50,smoothstep(.45,.80,me+.35*(h2-.5))); float sc=(j+.5+.5*(h2-.5))*P; if(abs(sc)>lim) continue; float x=s-sc; float t=sat(-q.y/L); float r=mix(.026,.0125,smoothstep(0.,.45,t))+.006*exp(-pow((t-.96)/.06,2.)); r*=.75+.5*h2; d=min(d,length(vec3(x+.006*sin(q.y*30.+h*9.),q.y+t*L,q.z-.004*sin(q.y*21.+h2*6.)))-r); } return d; }
float gPed; // 0=上の雪氷 1=澄んだ氷
float pedestal(vec3 u){ vec3 c=u-vec3(-.14,0,.02); float me=gMelt; vec2 e=vec2(1.04,.47);
  float fs=(u.x+.8*u.z)*9.5+1.7*vn(u*vec3(2.3,1.2,2.3)+7.)+2.2*u.y,fl=abs(sin(fs)); fl=sqrt(fl*fl+.02)*.75+.25*abs(sin(fs*2.3+1.)); vec3 q=c-vec3(0,-.10,0); float top=box(q,vec3(e.x-.07,.055,e.y-.07))-.075; if(top<.12) top+=(.045*vn(vec3(u.x*2.7,u.y*1.5,u.z*2.7+4.))+.046*(.62-fl)*smoothstep(.10,-.08,c.y)+.007*vn(vec3(u.x*.8+u.z*.6,u.y*.3,u.z*.8-u.x*.6)*17.))*(1.-.45*me);
  vec2 k=abs(c.xz)-e; float edge=max(k.x,k.y); 
  if(edge>-.15&&edge<.32&&u.y<.25){ float dz=drip(vec3(0,u.y+.115,k.y+.012),c.x,.088,c.z>0.?3.:41.,me,e.x-.045),dx=drip(vec3(0,u.y+.115,k.x+.012),c.z,.083,c.x>0.?17.:71.,me,e.y-.045); top=smin(top,min(dz,dx)+.4*smoothstep(.18,.32,edge)+.4*smoothstep(.10,.25,u.y),.040); }
  vec3 b=c-vec3(0,-.33,0); float blk=box(b,vec3(e.x-.055,.175,e.y-.055))-.006; if(blk<.05) blk+=.0035*vn(vec3(u.x*6.,u.y*2.,u.z*6.))+.0012*vn(vec3(u.x*30.,u.y*5.,u.z*30.)); float slab=box(c-vec3(-.03,-.525,.0),vec3(1.12,.042,.62))-.006;
  float lo=min(blk,slab); float bl=ell(u-vec3(.74,-.70,.42),vec3(.50,.205,.36)); bl+=.012*vn(u*vec3(7.,2.,7.)); lo=smin(lo,bl,mix(.03,.14,me)); vec2 z=sminM(top,lo,.022); gPed=z.y; return z.x*US*.86; }
// 落ちる水滴: 触れた鼻先の真下に並ぶ、表面張力で丸くなった粒
float drops(vec3 p){ vec3 q=p-vec3(-.274,0,-1.248); if(q.y>1.17||length(q.xz)>.12) return max(length(q.xz)-.03,q.y-1.15); float P=.165,y=q.y+.035,i=floor(y/P); float h=h11(i+2.); vec3 c=vec3(q.x-.004*(h-.5),y-(i+.5)*P,q.z); c.y*=mix(.75,.95,h); float r=.0060+.0035*h; float d=length(c)-r; if(i>5.) d=min(d,rcone(q,vec3(0,1.175,0),vec3(0,1.128,0),.012,.0052)); return min(max(d,-.5),.06); }

// 白鳥: 台の上に浮かぶ姿。+x=向き
const vec3 WO=vec3(1.32,.58,-1.75); const float WS=.98;
vec3 toSwan(vec3 p){ p-=WO; float a=2.70; float c=cos(a),s=sin(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/WS; }
float gQuill;   // 羽根の境目と軸に残る白い彫り跡
float swan(vec3 u){ gQuill=0.; vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.02,.120,0),vec3(.330,.140,.175)); d=smin(d,ell(u-vec3(.20,.150,0),vec3(.150,.135,.125)),.08);
  { vec3 q=u-vec3(-.34,.21,0); q.xy=q.xy*rot2(.50); float t=length(vec3(q.x,q.y*2.6,q.z*1.0))-.135; d=smin(d,t*.55,.06); }   // 尾羽
  vec2 a=bez(u,vec3(.25,.19,0),vec3(.50,.30,0),vec3(.385,.50,0)),b=bez(u,vec3(.385,.50,0),vec3(.270,.70,0),vec3(.420,.735,0));
  d=smin(d,a.x-mix(.082,.044,smoothstep(0.,.9,a.y)),.05); d=smin(d,b.x-mix(.044,.038,b.y),.012);
  d=smin(d,ell(u-vec3(.452,.728,0),vec3(.066,.041,.037)),.02); { vec3 q=u-vec3(.500,.716,0); q.xy=q.xy*rot2(.36); float s=sat(q.x/.095); float bk=length(vec3(q.x-.095*s,q.y*1.25,q.z*.95))-mix(.024,.012,s); d=smin(d,bk*.8,.008); }
  d=smin(d,length(m-vec3(.478,.738,.030))-.0085,.004); d=smin(d,length(u-vec3(.502,.744,0))-.013,.012);
  // 翼: 肩を要にした扇。羽根の中心角ごとに長さを変え、反りと重なりを高さの場で彫る（3段）
  float W=1e3; { vec3 q=m-vec3(.150,.150,.112); vec3 nn=normalize(vec3(.10,-.34,1.)); vec3 ex=normalize(vec3(-1.,0.,.10)),ey=cross(nn,ex); ex=cross(ey,nn); vec2 g=vec2(dot(q,ex),dot(q,ey)); if(ey.y<0.) g.y=-g.y; float hh=dot(q,nn); float r=length(g); 
    if(r<.82&&abs(hh)<.34){ hh-=.30*r-.50*r*r; float th=atan(g.y,g.x)+1.25*r-.05;                                   // 0=後ろ π/2=上。先ほど後ろへ反る
      for(int j=0;j<3;j++){ float fj=float(j),N=8.,t0=.38+.10*fj,t1=2.25; float a=(th-t0)/(t1-t0)*N,i0=clamp(floor(a),0.,N-1.); for(int k=0;k<2;k++){ float i=i0; if(k==1){ i+=a-i0-.5>0.?1.:-1.; if(i<0.||i>N-1.) continue; } float f=a-i-.5; float u=(i+.5)/N; float L=mix(.50,.70,sin(PI*min(u*1.05+.15,1.)))*mix(1.,.55,u*u)*(fj<.5?1.:(fj<1.5?.66:.40));
        float w2=2.*abs(f); float tip=L*(1.-.13*pow(min(abs(w2-.15*sign(f)),1.6),2.4)); float e=max((r-tip)*.85,(w2-1.10)*r*(t1-t0)/N*.45); float sh=hh-.010*fj-.0150*(1.-min(w2*w2,1.1))*smoothstep(.10,.30,r)-.010*clamp(f,-.6,.6)*smoothstep(.10,.30,r)+.0060*exp(-pow(f/.08,2.))*smoothstep(.12,.25,r); 
        float wd=length(vec2(max(e+.004,0.),max(abs(sh)-mix(.013,.006,r/L),0.)))-.0045; if(wd<W) gQuill=(1.10*smoothstep(.50,.98,w2)+.8*smoothstep(.12,.02,abs(f))+.5*smoothstep(-.05,-.005,r-tip))*smoothstep(.10,.24,r); W=smin(W,wd,.005); } }
      W=smin(W,ell(m-vec3(.120,.165,.118),vec3(.120,.085,.050))*.9,.050); } else W=max(r-.72,.03); }
  gQuill*=smoothstep(.02,.004,W*.62-d); d=smin(d,W*.62,.022); return d*WS; }
