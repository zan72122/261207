  // face: slim oval, almond eyes, short straight nose, soft small mouth (weights tuned against measured photographs, see RESEARCH.md)
  T("head/head-oval",.60f);T("head/head-round",FE("RND",.18f));T("head/head-invertedtriangular",FE("INV",.0f));T("head/head-age-decr",.25f);
  LR("eyes/@-eye-scale-incr",.38f);LR("eyes/@-eye-corner2-up",.20f);LR("eyes/@-eye-bag-decr",.55f);LR("eyes/@-eye-trans-out",.04f);
  T("eyebrows/eyebrows-trans-up",.10f);T("forehead/forehead-trans-backward",.10f);T("forehead/forehead-temple-incr",.10f);
  T("nose/nose-scale-horiz-decr",.40f);T("nose/nose-scale-vert-decr",.14f);T("nose/nose-point-width-decr",.45f);T("nose/nose-width2-decr",.30f);T("nose/nose-width1-decr",.20f);T("nose/nose-base-up",.16f);T("nose/nose-point-up",.18f);T("nose/nose-flaring-decr",.40f);T("nose/nose-hump-decr",.25f);
  T("mouth/mouth-scale-horiz-decr",.10f);T("mouth/mouth-lowerlip-volume-incr",.15f);T("mouth/mouth-upperlip-volume-incr",.05f);T("mouth/mouth-cupidsbow-incr",.35f);T("mouth/mouth-angles-up",.30f);T("mouth/mouth-trans-up",.10f);T("mouth/mouth-scale-vert-decr",FE("MV",.35f));
  T("chin/chin-width-decr",.25f);T("chin/chin-bones-decr",.20f);T("chin/chin-prominent-incr",.06f);
  LR("cheek/@-cheek-bones-incr",.22f);LR("cheek/@-cheek-trans-up",.20f);LR("ears/@-ear-scale-decr",.35f);LR("ears/@-ear-wing-decr",.45f);
  // expression units: wonder and a small smile
  T("face/mouthSmileLeft",FE("SM",.74f));T("face/mouthSmileRight",FE("SM",.74f)*.94f);T("face/cheekSquintLeft",.30f);T("face/cheekSquintRight",.30f);T("face/browInnerUp",.05f);T("face/browOuterUpLeft",.12f);T("face/browOuterUpRight",.12f);T("face/eyeWideLeft",FE("WI",.34f));T("face/eyeWideRight",FE("WI",.34f));T("face/jawOpen",FE("JO",.0f));T("face/eyeLookDownLeft",FE("LD",.12f));T("face/eyeLookDownRight",FE("LD",.12f));
  // ---- own sculpt pass (rest space, dm) ----
  {vec3 eC[2];float eR=0;for(int e=0;e<2;e++){vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[e?"helper-r-eye":"helper-l-eye"])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}eC[e]=(lo+hi)*.5f;eR=(hi.x-lo.x)*.5f;}
   std::vector<char> eyeV(H.P.size(),0);for(auto&f:H.F)if(f.grp==H.gid["helper-r-eye"]||f.grp==H.gid["helper-l-eye"])for(auto v:f.v)eyeV[v]=1;
   const float jaw=FE("JAW",.055f),wd=FE("EW",.17f),up=FE("EU",.22f),dn=FE("ED",.02f),tl=FE("ET",.045f),drop=FE("CH",-.006f);
   // a slimmer, slightly hollowed neck between collarbones and jaw
   {const float nk=FE("NK",.11f);vec3 c(0);int n=0;for(auto&p:H.P)if(p.y>5.05f&&p.y<5.25f&&std::fabs(p.x)<.8f){c+=p;n++;}c=c/float(std::max(1,n));for(size_t i=0;i<H.P.size();i++){vec3&p=H.P[i];if(p.y<4.6f||p.y>5.75f||std::fabs(p.x)>1.0f)continue;float w=smooth(4.72f,5.10f,p.y)*smooth(5.72f,5.42f,p.y+.22f*smooth(.35f,.95f,p.z-c.z))*smooth(1.0f,.75f,std::fabs(p.x));p.x-=(p.x-c.x)*nk*w;p.z-=(p.z-c.z)*nk*.6f*w;}}
   for(size_t i=0;i<H.P.size();i++){vec3&p=H.P[i];if(p.y<5.35f||eyeV[i])continue;
     // jaw line: narrow the face below the cheekbones, keep the neck
     float y=p.y;float w=smooth(6.62f,6.16f,y)*smooth(5.42f,5.72f,y+.25f*smooth(.6f,.2f,p.z))*smooth(-.35f,.45f,p.z);float ax=std::fabs(p.x);p.x*=1-jaw*w*smooth(.10f,.50f,ax);
     // slightly longer lower face, gently pointed chin
     p.x*=1-FE("CHW",.10f)*smooth(5.95f,5.72f,y)*smooth(5.30f,5.50f,y)*smooth(.55f,1.0f,p.z);
     p.y-=drop*smooth(6.25f,5.85f,y)*smooth(.2f,.7f,p.z);
     // lids: warp in the angular space of the eyeball so that they keep gliding on it
     for(int e=0;e<2;e++){float sg=e?-1.f:1.f;vec3 q=p-eC[e];q.x*=sg;float r=length(q);float k=smooth(2.55f*eR,1.25f*eR,r)*smooth(-.2f,.35f,q.z/r);if(k<=0)continue;float az=std::atan2(q.x,q.z),el=std::asin(clampf(q.y/r,-1,1));const float ai=-.72f;float t=(az-ai);
       float lat=smooth(2.15f,1.55f,t);k*=mix(.25f,1.f,lat);float a2=ai+t*(1+wd*smooth(-.1f,.9f,t));float e2=el>0?el*(1+up):el*(1+dn);e2+=tl*t*smooth(.2f,1.3f,t);az=mix(az,a2,k);el=mix(el,e2,k);q=vec3(std::sin(az)*std::cos(el),std::sin(el),std::cos(az)*std::cos(el))*r;q.x*=sg;p=eC[e]+q;}
   }}
