// ------------------------------------------------------------ 4 氷の彫刻
// ユニコーンの置き場所: 原点=台座の上面、+x=頭の向き
const vec3 UO=vec3(-1.05,.44,-1.50); const float US=.78, UY=.314;
vec3 toUni(vec3 p){ p-=UO; float c=cos(UY),s=sin(UY); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/US; }
vec3 fromUni(vec3 u){ u*=US; float c=cos(UY),s=sin(UY); return UO+vec3(c*u.x-s*u.z,u.y,s*u.x+c*u.z); }
float gMelt;   // 0=彫りたての氷 1=溶けて水になりかけ
float gFrost;  // 彫り跡の白い霜
// 溶け具合: 触れた鼻先から、喉→胸→前脚→台座の右手前へ伝う道すじへの近さ
float meltField(vec3 u){
  float d=seg(u,vec3(.99,1.20,.02),vec3(.80,.98,.04)).x-.07; d=min(d,seg(u,vec3(.80,.98,.04),vec3(.56,.55,.12)).x-.06); d=min(d,seg(u,vec3(.56,.55,.12),vec3(.70,.05,.28)).x-.13);
  d=min(d,seg(u,vec3(.70,.05,.28),vec3(.75,-.6,.45)).x-.24); d=min(d,seg(u,vec3(-1.05,.2,.30),vec3(-.95,-.3,.55)).x-.16);
  return smoothstep(.20,-.04,d+.05*vn(u*5.)); }
float uniHead(vec3 h,out float fr){                       // 頭部: a=額から鼻先 b=顔の表側 z=左右
  fr=0.; vec3 m=vec3(h.xy,abs(h.z));
  float d=ell(h-vec3(.085,-.005,0),vec3(.145,.108,.092));
  d=smin(d,ell(m-vec3(.150,-.082,.030),vec3(.128,.112,.052)),.05);
  d=smin(d,rcone(h*vec3(1,1,1.12),vec3(.14,.022,0),vec3(.47,-.006,0),.072,.047),.05);
  d=smin(d,ell(m-vec3(.500,-.022,.014),vec3(.076,.058,.044)),.045);
  d=smin(d,ell(h-vec3(.468,-.078,0),vec3(.052,.030,.034)),.022);
  d=smin(d,rcone(m,vec3(.17,.055,.055),vec3(.36,.012,.040),.022,.012),.03);              // 頬から鼻への稜線
  d+=.010*exp(-pow((h.y+.056+.10*(h.x-.50))/.0045,2.))*smoothstep(.405,.440,h.x);         // 口
  d=smax(d,-ell((m-vec3(.540,.006,.043)),vec3(.020,.012,.014)),.010);                    // 鼻孔
  d-=.004*exp(-dot2((m-vec3(.525,.018,.046))/vec3(.03,.012,.02)));
  vec3 e=m-vec3(.150,.024,.078); e.xy=e.xy*rot2(-.25);
  d=smax(d,-ell(e-vec3(0,0,.012),vec3(.034,.024,.022)),.014);                            // 眼窩
  d=smin(d,length(e)-.0235,.004);                                                        // 眼
  d=smin(d,ell(e-vec3(-.002,.018,.006),vec3(.036,.0085,.022)),.010);                     // 上まぶた
  d=smin(d,ell(e-vec3(0,-.021,.003),vec3(.030,.007,.018)),.010);
  // 耳: 先のとがった葉を凹ませる
  vec3 r=m-vec3(-.015,.090,.052); r.xy=r.xy*rot2(.30); r.yz=r.yz*rot2(-.22); float t=sat(r.y/.150); float w=.036*pow(sin(PI*pow(t,.65)*.97+.05),.75); float ea=length(vec3(r.x,min(r.y,0.)+max(r.y-.150,0.),r.z*1.25))-w; ea=smax(ea,-(length(vec3(r.x-.022,max(r.y-.12,0.),r.z*1.1-.006))-w*.88),.008); d=smin(d,ea*.7,.018);
  return d; }
float unicorn(vec3 u){                                    // 台座の上の模型座標
  float me=gMelt; vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.25,.355,0),vec3(.62,.315,.285)); d=smin(d,ell(u-vec3(.30,.440,0),vec3(.30,.350,.245)),.16); d=smin(d,ell(u-vec3(-.78,.375,0),vec3(.36,.350,.300)),.16);
  d=smin(d,ell(u-vec3(.10,.700,0),vec3(.26,.085,.085)),.14);
  d=smin(d,ell(m-vec3(.34,.42,.150),vec3(.17,.23,.105)),.09);                             // 肩
  // 首: 側面が薄く、たてがみ側が弓なり
  { vec3 q=u*vec3(1,1,1.55); vec2 z=bez(q,vec3(.30,.60,0),vec3(.42,1.08,0),vec3(.735,1.325,0)); d=smin(d,(z.x-mix(.250,.125,smoothstep(0.,.95,z.y)))/1.30,.10); }
  // 脚: 手前の前脚は前へ投げ出し、他は折りたたむ
  float L=rcone(u,vec3(.40,.30,.17),vec3(.60,.27,.235),.105,.066); L=smin(L,rcone(u,vec3(.60,.27,.235),vec3(.86,.215,.225),.062,.044),.03); L=smin(L,ell(u-vec3(.865,.215,.225),vec3(.052,.046,.043)),.02);
  L=smin(L,rcone(u,vec3(.87,.205,.225),vec3(1.075,.060,.215),.036,.029),.02); L=smin(L,length(u-vec3(1.085,.058,.215))-.036,.02); L=smin(L,rcone(u,vec3(1.09,.052,.215),vec3(1.165,.034,.215),.032,.040),.02);
  float F=rcone(u,vec3(.38,.26,-.17),vec3(.70,.10,-.20),.095,.055); F=smin(F,rcone(u,vec3(.70,.10,-.20),vec3(.40,.055,-.14),.046,.034),.02);
  float H=ell(u-vec3(-.72,.30,.250),vec3(.250,.250,.105)); H=smin(H,rcone(u,vec3(-.52,.24,.31),vec3(-.90,.090,.36),.092,.052),.06); H=smin(H,rcone(u,vec3(-.90,.085,.365),vec3(-.56,.050,.420),.048,.033),.03); H=smin(H,rcone(u,vec3(-.54,.048,.425),vec3(-.45,.036,.43),.034,.040),.02);
  d=smin(d,L,.05); d=smin(d,F,.05); d=smin(d,H,.05);
  d-=.006*sin(u.x*9.+2.)*smoothstep(.5,.2,u.y)*0.;
  gFrost=0.;
  // 頭
  vec3 P=vec3(.735,1.335,0); vec2 ax=vec2(.743,-.669); vec3 w=u-P; vec3 h=vec3(dot(w.xy,ax),dot(w.xy,vec2(.669,.743)),u.z);
  float bh=length(h-vec3(.25,0,0))-.36; if(bh<.10){ float fr; float hd=uniHead(h,fr); d=smin(d,hd,.045); }
  // 角: 螺旋の溝
  { vec3 c=h-vec3(.075,.085,0); vec3 A=normalize(vec3(.30,1.,0)); float s=dot(c,A); vec3 o=c-A*s; float an=atan(o.z,dot(o,vec3(A.y,-A.x,0))); float R=mix(.0290,.0035,sat(s/.46)); 
    float hr=length(o)-R-.0035*abs(sin(an*1.+s*78.))*sat(R*60.); hr=max(hr*.75,max(-s-.02,s-.46)); d=smin(d,hr,.010); }
  // たてがみ: うねる房を重ね、溶けるほど溝が浅くなる
  if(u.x>-.15&&u.y>.45){ float M=1e3; float gr=0.; for(int i=0;i<10;i++){ float f=float(i)/9.; float hs=h11(float(i)*3.7+1.); vec3 C=mix(mix(vec3(.02,.80,.0),vec3(.27,1.24,.0),f),vec3(.70,1.43,0.),f*f); 
        float side=(i%4==3)?-1.:1.; float ln=mix(.44,.34,f)*(.85+.3*hs); vec3 B=C+vec3(-.05-.05*hs,.045,.105*side); vec3 E=C+vec3(-.10-.10*f*0.+.06*(hs-.5)-.04,-ln,(.165+.03*hs)*side);
        vec2 z=bez(u,C,B+vec3(.0,-.12,.06*side),E); vec3 on=mix(mix(C,B+vec3(.0,-.12,.06*side),z.y),mix(B+vec3(.0,-.12,.06*side),E,z.y),z.y); float r=.050*(1.-.72*z.y*z.y)*(.35+.65*smoothstep(-.1,.25,z.y)); vec3 o=u-on; 
        float l=z.x-r; float wv=(o.x*cos(.4)+o.y*.25)*105.+7.*sin(z.y*7.+hs*9.); l-=.0055*(1.-.85*me)*sin(wv)*smoothstep(.0,.2,z.y); if(l<M){ M=l; gr=cos(wv); } } 
      float k=mix(.018,.055,me); d=smin(d,M*.75,k); gFrost=max(gFrost,smoothstep(.02,.0,M-d)*smoothstep(.2,-.7,gr)*(1.-me)); }
  // 前髪
  { vec2 z=bez(h,vec3(-.03,.125,.0),vec3(.09,.150,.035),vec3(.185,.080,.062)); float l=z.x-.026*(1.-.8*z.y); l-=.003*sin(dot(h,vec3(20.,60.,120.))); d=smin(d,l*.8,.014); }
  // 尾: 背から台座の縁を越えて流れ落ち、先は水になる
  { vec3 A=vec3(-1.08,.50,.02),B=vec3(-1.42,.62,.20),C=vec3(-1.22,.10,.46),D=vec3(-1.10,-.18,.62),E=vec3(-1.0,-.52,.60); vec2 z=bez(u,A,B,C),y=bez(u,C,2.*C-mix(B,C,.55)-vec3(0.,0.,-.0),E); 
    float l=z.x-mix(.050,.105,smoothstep(0.,.8,z.y)); float l2=y.x-mix(.105,.045,y.y); float g=.012*(1.-.7*me)*sin(dot(u,vec3(46.,-8.,40.))+4.*sin(u.y*6.)+2.*sin(u.x*9.)); d=smin(d,(smin(l,l2,.03)-g)*.75,mix(.04,.09,me)); }
  return d*US; }
// 台座: 荒彫りの岩肌の氷＋青く澄んだ切り出し氷
float pedestal(vec3 u){ vec3 q=u-vec3(-.12,-.13,.02); float f=.055*vn(vec3(u.x*3.2,u.y*1.1,u.z*3.2))+.022*vn(vec3(u.x*11.,u.y*2.6,u.z*11.));
  float top=box(q,vec3(1.02,.10,.46))-.05+f*(1.-.6*gMelt); vec3 b=u-vec3(-.12,-.40,.02); float lo=box(b,vec3(1.10,.150,.52))-.012; return smin(top,lo,.03)*US*.9; }

// 白鳥: 台の上に浮かぶ姿。+x=向き
const vec3 WO=vec3(-1.95,.62,.55); const float WS=.95;
vec3 toSwan(vec3 p){ p-=WO; float a=-.35; float c=cos(a),s=sin(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/WS; }
float swan(vec3 u){ vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.02,.120,0),vec3(.330,.140,.175)); d=smin(d,ell(u-vec3(.20,.150,0),vec3(.150,.135,.125)),.08);
  { vec3 q=u-vec3(-.34,.21,0); q.xy=q.xy*rot2(.50); float t=length(vec3(q.x,q.y*2.6,q.z*1.0))-.135; d=smin(d,t*.55,.06); }   // 尾羽
  vec2 a=bez(u,vec3(.25,.19,0),vec3(.50,.30,0),vec3(.385,.50,0)),b=bez(u,vec3(.385,.50,0),vec3(.270,.70,0),vec3(.420,.735,0));
  d=smin(d,a.x-mix(.082,.044,smoothstep(0.,.9,a.y)),.05); d=smin(d,b.x-mix(.044,.038,b.y),.012);
  d=smin(d,ell(u-vec3(.452,.728,0),vec3(.066,.041,.037)),.02); { vec3 q=u-vec3(.500,.716,0); q.xy=q.xy*rot2(.36); float s=sat(q.x/.095); float bk=length(vec3(q.x-.095*s,q.y*1.25,q.z*.95))-mix(.024,.012,s); d=smin(d,bk*.8,.008); }
  d=smin(d,length(m-vec3(.478,.738,.030))-.0085,.004); d=smin(d,length(u-vec3(.502,.744,0))-.013,.012);
  // 翼: 羽根を扇状に3段重ねる
  float W=1e3; for(int j=0;j<3;j++) for(int i=0;i<8;i++){ float f=float(i)/7.; float an=mix(2.55,1.05,f)-.06*float(j); float L=(.47-.10*float(j)-.10*f*f)*(1.); vec3 rt=vec3(.13-.05*f*0.-.16*(1.-f)*.6,.135,.120+.012*float(j)); vec3 dr=normalize(vec3(cos(an),sin(an),.30+.10*sin(an))); 
      vec3 q=m-rt; float s=clamp(dot(q,dr),0.,L); vec3 o=q-dr*s; vec3 zz=normalize(cross(dr,vec3(-dr.y,dr.x,0.))); float oz=dot(o,zz),ox=length(o-zz*oz); float w=.050*(.35+.65*sin(PI*sat(s/L*.86+.10)))*(1.-.15*float(j)); float e=length(vec2(max(ox-w,0.)+0.,max(abs(oz+.9*ox*ox)-.006,0.)))-.007; W=smin(W,e,.007); }
  d=smin(d,W*.8,.020); return d*WS; }
