// ------------------------------------------------------------ 10 後処理
#ifdef PASS_RAW
uniform sampler2D tCol; layout(location=0) out vec4 o; void main(){ o=vec4(pow(max(texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb,0.),vec3(1./2.2)),1); }
#endif
#ifdef PASS_DENOISE
// à-trous 型の双方向フィルタ。下地色・法線・奥行きの近い画素だけを混ぜる（下地色で割ってから平滑化）
uniform sampler2D tCol,tAlb,tNrm,tRaw; layout(location=0) out vec4 o;
float lum(vec3 c){ return dot(c,vec3(.25,.6,.15)); }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy),S=textureSize(tCol,0); vec4 a=texelFetch(tAlb,c,0); vec3 n=texelFetch(tNrm,c,0).xyz; vec3 cc=texelFetch(tCol,c,0).rgb; float spp=max(texelFetch(tRaw,c,0).a,1.); vec3 ac=a.rgb+.03;
  float m=0.,m2=0.,mx=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; float l=log(1.+4.*lum(texelFetch(tCol,clamp(c+ivec2(x,y),ivec2(0),S-1),0).rgb/(texelFetch(tAlb,clamp(c+ivec2(x,y),ivec2(0),S-1),0).rgb+.03))); m+=l; m2+=l*l; if(max(abs(x),abs(y))<2) mx=max(mx,l); } m/=24.; float sd=sqrt(max(m2/24.-m*m,0.));
  float l0=log(1.+4.*lum(cc/ac)); float lim=max(m+2.2*sd,min(mx,m+4.*sd)); if(uStep==1&&l0>lim){ cc*=(exp(lim)-1.)/(exp(l0)-1.); l0=lim; }          // 孤立した輝点を周囲並みに抑える
  float q0=clamp((log2(spp)-3.)/5.,0.,1.); float sg=mix(3.0,1.3,q0)*sd/float(uStep==1?1:(uStep==2?1.5:2.2))+.05/sqrt(spp)+.004; float wn=mix(5.,14.,q0),wa=mix(120.,400.,q0);
  vec3 s=vec3(0),s2=vec3(0); float w=0.,w2=0.;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ ivec2 q=clamp(c+ivec2(x,y)*uStep,ivec2(0),S-1); vec4 b=texelFetch(tAlb,q,0); vec3 m_=texelFetch(tNrm,q,0).xyz; vec3 k=(x==0&&y==0?cc:texelFetch(tCol,q,0).rgb)/(b.rgb+.03); vec3 da=b.rgb-a.rgb,dn=m_-n; float dz=abs(b.a-a.a)/(a.a*.02+.004); float lk=min(log(1.+4.*lum(k)),lim+sd); float dl=(lk-l0)/sg;
    vec3 kk=k*(exp(lk)-1.)/max(4.*lum(k),1e-5); float g=exp(-.5*float(x*x+y*y)/1.8-dot(da,da)*wa-dot(dn,dn)*wn-dz*dz*.25-dl*dl*.5); s+=g*kk; w+=g;
    g=exp(-.5*float(x*x+y*y)/.8-dot(da,da)*wa*.10-dot(dn,dn)*wn*.10-dl*dl*.18); s2+=g*kk; w2+=g; }
  if(uStep==1){ float t=smoothstep(1.4,3.2,w); s=mix(s2/w2,s/w,t); w=1.; }                                             // 輪郭の画素は似た仲間が居ないので、ゆるい基準で隣とならす
  o=vec4(s/w*ac,1); }
#endif
#ifdef PASS_FINAL
uniform sampler2D tCol; layout(location=0) out vec4 o;
vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
void main(){ vec2 S=vec2(textureSize(tCol,0)); vec2 uv=gl_FragCoord.xy/S; vec3 c=texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb;
  vec3 b=vec3(0); float w=0.; for(int i=1;i<96;i++){ float r=pow(float(i)/96.,1.6)*.075*uRes.y,a=float(i)*2.39996; float g=1./(1.+r*r/(uRes.y*uRes.y*1.5e-4)); vec2 q=(gl_FragCoord.xy+r*vec2(cos(a),sin(a)))/S; b+=g*min(textureLod(tCol,q,0.).rgb,vec3(14.)); w+=g; }
  c=mix(c,b/w,.075); c*=uExp*.92; { float l=dot(c,vec3(.25,.6,.15))+1e-5; c=max(mix(vec3(l),c,1.18),0.); c*=pow(l/.50,.27); } vec2 v=(gl_FragCoord.xy+uOfs)/uRes-.5; c*=1.-.35*dot(v,v); c=aces(c); c=max(c,lch(.13,.03,265.)*.55); c=min(c,lch(.992,.008,90.)); o=vec4(mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)),1); }
#endif
