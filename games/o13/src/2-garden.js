/* ============================================================
   2. 庭（空・地面・池・木・草・花）
   ============================================================ */

/* ---------- 花びらや葉っぱの絵（起動時にその場で描く） ---------- */
const tAtlas = (() => {
  const S = 256, cv = document.createElement('canvas'); cv.width = S * 4; cv.height = S * 3; const c = cv.getContext('2d');
  const at = (i, f) => { c.save(); c.translate((i % 4) * S + S / 2, (i >> 2) * S + S / 2); c.beginPath(); c.rect(-S / 2 + 3, -S / 2 + 3, S - 6, S - 6); c.clip(); f(); c.restore(); };
  const blossom = (x, y, r, a, sh) => {
    c.save(); c.translate(x, y); c.rotate(a);
    for (let k = 0; k < 5; k++) {
      c.save(); c.rotate(k * TAU / 5);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgb(${sh},${sh * .62 | 0},${sh * .74 | 0})`); g.addColorStop(.5, `rgb(${sh},${sh * .95 | 0},${sh * .97 | 0})`); g.addColorStop(1, `rgb(${sh},${sh},${sh})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * .62, -r * .35, -r * .5, -r * 1.02, -r * .1, -r * .97); c.lineTo(0, -r * .84); c.lineTo(r * .1, -r * .97); c.bezierCurveTo(r * .5, -r * 1.02, r * .62, -r * .35, 0, 0); c.fill();
      c.strokeStyle = 'rgba(190,90,130,.28)'; c.lineWidth = 1.3; c.stroke(); c.restore();
    }
    c.fillStyle = '#ffe07a'; for (let k = 0; k < 7; k++) { const q = k * TAU / 7; c.beginPath(); c.arc(Math.cos(q) * r * .19, Math.sin(q) * r * .19, r * .06, 0, TAU); c.fill(); }
    c.restore();
  };
  const leaf = (x, y, L, a, sh) => {
    c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(-L * .3, 0, L * .3, 0); g.addColorStop(0, `rgb(${sh},${sh},${sh})`); g.addColorStop(.5, `rgb(${sh * .84 | 0},${sh * .84 | 0},${sh * .84 | 0})`); g.addColorStop(1, `rgb(${sh},${sh},${sh})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-L * .42, -L * .3, -L * .28, -L * .8, 0, -L); c.bezierCurveTo(L * .28, -L * .8, L * .42, -L * .3, 0, 0); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * .9); c.stroke(); c.restore();
  };
  const maple = (x, y, L, a, sh) => {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `rgb(${sh},${sh},${sh})`; c.beginPath(); c.moveTo(0, L * .16);
    const tips = [[-1.95, .5], [-1.25, .82], [-.62, .95], [0, 1.08], [.62, .95], [1.25, .82], [1.95, .5]];
    tips.forEach(([q, l], i) => {
      const px = Math.sin(q) * l * L, py = -Math.cos(q) * l * L;
      const e = .1; c.lineTo(Math.sin(q - e * 1.6) * l * L * .66, -Math.cos(q - e * 1.6) * l * L * .66); c.lineTo(px, py); c.lineTo(Math.sin(q + e * 1.6) * l * L * .66, -Math.cos(q + e * 1.6) * l * L * .66);
      if (i < 6) { const m = (q + tips[i + 1][0]) / 2; c.lineTo(Math.sin(m) * L * .3, -Math.cos(m) * L * .3); }
    });
    c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,50,20,.35)'; c.lineWidth = 2;
    for (const [q, l] of tips) { c.beginPath(); c.moveTo(0, L * .05); c.lineTo(Math.sin(q) * l * L * .8, -Math.cos(q) * l * L * .8); c.stroke(); }
    c.strokeStyle = `rgb(${sh * .8 | 0},${sh * .7 | 0},${sh * .6 | 0})`; c.lineWidth = 4; c.beginPath(); c.moveTo(0, L * .1); c.lineTo(L * .04, L * .5); c.stroke(); c.restore();
  };
  const around = (n, rad, fn) => { for (let k = 0; k < n; k++) { const a = k * TAU / n + rr(-.3, .3); fn(Math.cos(a) * rad, Math.sin(a) * rad, a, k); } };
  at(0, () => { around(6, 66, (x, y, a) => blossom(x, y, 48, a, rr(205, 235) | 0)); blossom(0, 0, 52, .3, 255); blossom(40, -40, 40, 1.3, 250); });
  at(1, () => { around(8, 26, (x, y, a) => leaf(x, y, 92, a + Math.PI / 2, rr(150, 200) | 0)); around(6, 8, (x, y, a) => leaf(x, y, 76, a + 2, rr(215, 255) | 0)); });
  at(2, () => { around(5, 58, (x, y, a) => maple(x, y, 60, a + 1.5, rr(170, 210) | 0)); maple(4, 8, 66, .3, 255); });
  at(3, () => { for (let k = 0; k < 26; k++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 76, s = 225 + rnd() * 30 | 0; c.fillStyle = `rgb(${s - 8},${s - 2},255)`; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * .7, rr(20, 40), 0, TAU); c.fill(); } });
  at(4, () => { const r = 112; c.translate(0, r * .5); const g = c.createLinearGradient(0, 0, 0, -r); g.addColorStop(0, '#ffc4d8'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.beginPath(); c.moveTo(0, r * .3); c.bezierCurveTo(-r * .8, -r * .25, -r * .6, -r * 1.02, -r * .12, -r * .95); c.lineTo(0, -r * .78); c.lineTo(r * .12, -r * .95); c.bezierCurveTo(r * .6, -r * 1.02, r * .8, -r * .25, 0, r * .3); c.fill(); });
  at(5, () => maple(0, 22, 108, 0, 250));
  at(6, () => { c.translate(0, 100); const g = c.createLinearGradient(0, 0, 0, -200); g.addColorStop(0, '#ffb060'); g.addColorStop(.5, '#fff'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-62, -60, -40, -170, 0, -200); c.bezierCurveTo(40, -170, 62, -60, 0, 0); c.fill(); });
  at(7, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 118); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-128, -128, 256, 256); });
  at(8, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 96); c.bezierCurveTo(-150, -10, -90, -120, 0, -48); c.bezierCurveTo(90, -120, 150, -10, 0, 96); c.fill(); });
  at(9, () => { c.fillStyle = '#fff'; c.beginPath(); for (let k = 0; k < 8; k++) { const r = k & 1 ? 20 : 116, a = k * TAU / 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); });
  at(10, () => { const g = c.createRadialGradient(-14, 6, 4, 0, 20, 80); g.addColorStop(0, '#fff'); g.addColorStop(1, '#a8d4ff'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(20, -40, 68, -10, 68, 36); c.arc(0, 36, 68, 0, Math.PI); c.bezierCurveTo(-68, -10, -20, -40, 0, -100); c.fill(); });
  at(11, () => { c.strokeStyle = '#fff'; c.lineWidth = 13; c.lineCap = 'round'; for (let k = 0; k < 6; k++) { c.save(); c.rotate(k * TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -104); c.moveTo(0, -66); c.lineTo(-28, -90); c.moveTo(0, -66); c.lineTo(28, -90); c.stroke(); c.restore(); } });
  const t = new T.CanvasTexture(cv); t.premultiplyAlpha = true; t.colorSpace = T.NoColorSpace; t.flipY = false; t.anisotropy = 2; return t;
})();
U.tAtlas.value = tAtlas;
const ATLAS = /* glsl */`
vec2 tileUV(vec2 uv,float t){ return (vec2(mod(t+.01,4.),floor((t+.01)/4.))+uv)/vec2(4.,3.); }
void tileCut(){ vec4 a=texture2D(tAtlas,vUv2); if(a.a<.42) discard; gTex=a.rgb/a.a; gTex*=gTex; }
`;

/* ---------- 空 ---------- */
const sky = (() => {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: COMMON + /* glsl */`
    varying vec3 vD;
    vec3 top(float q){ return q<.5?vec3(.13,.45,.93):q<1.5?vec3(.055,.33,.86):q<2.5?vec3(.24,.42,.74):vec3(.34,.47,.74); }
    vec3 hor(float q){ return q<.5?vec3(.96,.84,.93):q<1.5?vec3(.62,.86,1.):q<2.5?vec3(1.,.74,.42):vec3(.84,.88,.97); }
    void main(){
      vec3 d=normalize(vD); float az=atan(d.x,-d.z), el=d.y;
      float dd=clamp(.42+.5*length(vec2(az*.75,el*1.1))+(texture2D(tNoise,vec2(az*.35,el*.5)).r-.5)*.2,0.,.97);
      float S=seasonD(dd), f=fract(S), q0=mod(floor(S+.001),4.), q1=mod(q0+1.,4.); f=S-floor(S+.001)<0.?0.:f;
      vec4 w=wAll(S);
      vec3 T0=top(0.)*w.x+top(1.)*w.y+top(2.)*w.z+top(3.)*w.w, H0=hor(0.)*w.x+hor(1.)*w.y+hor(2.)*w.z+hor(3.)*w.w;
      vec3 c=mix(H0,T0,smoothstep(.0,.27,el)); 
      float sd=max(dot(d,uSun),0.); c+=uSunCol*(pow(sd,160.)*.55+pow(sd,10.)*.10);
      // 雲：もくもくの入道雲／うろこ雲／雪雲
      vec2 cu=vec2(az*1.1+uTime*.0035,el*2.6);
      float n=texture2D(tNoise,cu*vec2(.35,.55)).r*.62+texture2D(tNoise,cu*1.3+.2).g*.28+texture2D(tNoise,cu*4.).b*.12;
      float n2=texture2D(tNoise,cu*vec2(.35,.55)+vec2(.012,.03)).r*.62+texture2D(tNoise,cu*1.3+.2+vec2(.012,.03)).g*.28+.06;
      float fl=texture2D(tNoise,cu*vec2(1.6,3.4)).g; n=mix(n,n*.62+fl*.4,w.z);
      float th=.60*w.x+.52*w.y+.55*w.z+.42*w.w, cl=smoothstep(th,th+.13,n)*smoothstep(-.02,.10,el);
      vec3 lit=mix(vec3(1.),vec3(1.,.93,.95),w.x); lit=mix(lit,vec3(1.,.88,.74),w.z);
      vec3 cc=mix(mix(mix(T0,H0,.7),vec3(.9),.25)*.94,lit,clamp(.55+(n-n2)*4.5+el*.6,0.,1.)); c=mix(c,cc,cl*.9);
      // 遠い山なみ（二重）
      for(int i=0;i<2;i++){ float fi=float(i);
        float r=.082-.034*fi+.075*(texture2D(tNoise,vec2(az*.16+fi*.37+.12,.3+fi*.2)).r-.45)+.022*(texture2D(tNoise,vec2(az*.9,.7)).g-.5);
        float k=smoothstep(r+.002,r-.002,el); float hgt=clamp((el+.03)/max(r+.03,.01),0.,1.);
        vec3 mc=vec3(.34,.56,.62)*w.x+vec3(.20,.50,.42)*w.y+vec3(.72,.36,.20)*w.z+vec3(.52,.62,.78)*w.w;
        float t=texture2D(tNoise,vec2(az*1.7,el*5.)).g; mc*=.8+.4*t;
        float sn=smoothstep(.45,.72,hgt+(t-.5)*.6); mc=mix(mc,vec3(.93,.96,1.),sn*(w.w+w.x*(1.-uAge.x)*step(fi,.5)*.45));
        c=mix(c,mix(mc,H0,.46-.24*fi),k); }
      float gb=4.*f*(1.-f); c=mix(c,sandOf(floor(S+.001)+1.),gb*.35);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const s = new T.Mesh(new T.SphereGeometry(100, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); return s;
})();

/* ---------- 地面 ---------- */
const GROUND_GLSL = /* glsl */`
// 散り敷いた花びら・葉っぱ。一枚ずつ現れて一枚ずつ消える
vec3 litter(vec2 p,float dens,float cs,float kind){
  vec3 o=vec3(0.); if(dens<.004) return o; float fw=max(fwidth(p.x),fwidth(p.y))/cs;
  for(int l=0;l<3;l++){ float fl=float(l); vec2 q=rot(fl*1.1+.3)*p/cs+fl*7.7; vec2 id=floor(q), g=fract(q)-.5; vec2 r=h22(id+fl*31.+kind*17.);
    float on=smoothstep(r.x-.02,r.x+.02,dens*1.02); if(on<=0.) continue;
    g-=(r-.5)*.34; g=rot(r.y*6.283)*g; float m;
    if(kind<.5){ g*=vec2(1.5,1.); m=length(g)-.27+.07*smoothstep(.08,.0,abs(g.x))*step(0.,g.y); }
    else if(kind<1.5){ float a=atan(g.x,g.y); m=length(g)-(.15+.19*pow(abs(cos(a*2.5)),1.4)*(.75+.25*cos(a))); }
    else { m=length(g*vec2(2.7,1.))-.33; }
    float k=smoothstep(fw+.015,-fw,m)*on; o=mix(o,vec3(1.,r.y,.72+.42*g.y+.25*r.x),k); }
  o.x=mix(o.x,dens*.55,smoothstep(.25,.7,fw)); return o; }
float snowCover(float h,float n){ return smoothstep(.03,.16,h+(n-.55)*.34*smoothstep(.75,.2,h)*step(.004,h)); }
`;
const autumnLeaf = /* glsl */`vec3 leafCol(float r){ return r<.33?mix(vec3(.93,.52,.04),vec3(.96,.66,.10),r*3.):r<.7?mix(vec3(.86,.20,.03),vec3(.95,.36,.04),(r-.33)*2.7):mix(vec3(.62,.05,.03),vec3(.80,.10,.04),(r-.7)*3.3); }`;
const groundMat = seasonal('MeshLambertMaterial', {
  vary: 'varying float vPond;', fhead: GROUND_GLSL + autumnLeaf + 'vec3 gN;',
  vhead: 'attribute float aPond;',
  vs: `vPond=aPond; float sh=textureLod(tDepA,fuv(P.xz),0.).g; P.y+=smoothstep(.02,.9,sh)*.34*(1.-aPond);`,
  fs: /* glsl */`
    vec2 p=vWP.xz; vec4 n1=texture2D(tNoise,p*.045), n2=texture2D(tNoise,p*.31), n3=texture2D(tNoise,p*1.7);
    vec2 uvg=fuv(p); vec4 A=texture2D(tDepA,uvg), B=texture2D(tDepB,uvg);
    float S=seasonD(clamp(texture2D(tDelay,uvg).r+(n2.g-.5)*.07+(n3.b-.5)*.025,0.,.985)); vec4 w=wAll(S);
    float gr=.62*n2.g+.38*n3.g;
    vec3 c=w.x*mix(vec3(.18,.44,.075),vec3(.42,.66,.15),gr)+w.y*mix(vec3(.07,.30,.045),vec3(.20,.50,.075),gr)
          +w.z*mix(vec3(.42,.25,.07),vec3(.72,.50,.14),gr)+w.w*mix(vec3(.30,.27,.21),vec3(.50,.46,.36),gr);
    c*=.80+.42*n1.r; 
    float r=length(p);
    // 土の広場
    float pl=smoothstep(3.75,3.2,r+(n2.g-.5)*.9); vec3 soil=mix(vec3(.40,.27,.17),vec3(.60,.44,.29),n3.g*.6+n2.g*.4); c=mix(c,soil,pl*.92);
    // 前の季節たちの砂の年輪（ひっくり返すたびに一輪ずつ増える）
    float ri=(r-1.72+(n2.r-.5)*.62+(n3.g-.5)*.16+(n3.b-.5)*.10)/.19+(1.-uFlow); float rk=floor(ri);
    if(ri>1.-uFlow && rk<8.){ vec4 rc=texelFetch(tRing,ivec2(int(max(rk,0.)),0),0); float e=smoothstep(0.,.15,fract(ri))*smoothstep(1.,.8,fract(ri));
      vec3 sc=sandOf(floor(rc.r*255.+.5)); float gq=texture2D(tNoise,p*5.3).a; float grain=.70+.5*gq; float keep=(1.-smoothstep(1.,8.5,ri))*step(.5,rc.a)*(.35+.65*smoothstep(.15,.55,n3.g+smoothstep(8.,0.,ri)*.5));
      keep*=smoothstep(.12,.55,gq*.75+n3.b*.35+smoothstep(7.,0.,ri)*.22); c=mix(c,sc*grain,keep*(.34+.36*e)); }
    // しみ・水のあと
    c*=1.-.42*smoothstep(.05,.8,B.b)*(.7+.6*n2.g);
    c=mix(c,vec3(.36,.30,.20)*(.6+.6*n3.g),B.g*.35*(1.-smoothstep(.0,.3,A.g)));
    // 池の底
    c=mix(c,mix(vec3(.10,.17,.14),vec3(.33,.30,.22),n2.g),vPond);
    // 積もった花びら・葉っぱ
    vec3 lf=litter(p,A.b*.95,.52,1.); c=mix(c,leafCol(lf.y)*lf.z*mix(1.,.62,w.w*.7+w.x*.8),lf.x);
    vec3 sp=litter(p,B.r*.75,.40,2.); c=mix(c,mix(vec3(.98,.60,.03),vec3(.62,.36,.05),w.z*.7+w.w)*sp.z,sp.x);
    vec3 pt=litter(p,A.r*.9,.30,0.); c=mix(c,mix(vec3(1.,.60,.74),vec3(1.,.82,.88),pt.y)*mix(1.05,.72,w.y*.9)*pt.z*1.1,pt.x*.96);
    // 雪どけの水たまり
    float wet=smoothstep(.10,.75,A.a); c*=1.-.45*wet;
    float pud=smoothstep(.60,.68,A.a*1.05+(.5-n1.g)*.55+(n2.g-.5)*.16)*(1.-vPond)*smoothstep(.2,.05,A.g);
    vec3 V=normalize(cameraPosition-vWP);
    // 雪
    float cov=snowCover(A.g,n2.g*.6+n1.g*.25+n3.g*.15);
    float tx=1./${GN}.; vec2 g=vec2(texture2D(tDepA,uvg+vec2(tx,0.)).g-texture2D(tDepA,uvg-vec2(tx,0.)).g,texture2D(tDepA,uvg+vec2(0.,tx)).g-texture2D(tDepA,uvg-vec2(0.,tx)).g);
    vec3 snow=mix(vec3(.74,.84,.98),vec3(.96,.98,1.),smoothstep(.1,.7,A.g+(n1.g-.5)*.3)); snow=mix(snow,vec3(.62,.76,.97),smoothstep(.05,.5,length(g))*.6);
    c=mix(c,snow,cov); 
    float tw=h21(floor(p*26.)); glow+=cov*step(.9965,tw)*pow(max(0.,sin(uTime*1.7+tw*4000.)),8.)*vec3(.9,.95,1.)*.9;
    gN=normalize(vWN); gN=normalize(gN+vec3(-g.x,0.,-g.y)*1.9*cov+vec3(n2.r-.5,0.,n2.b-.5)*.35*(1.-cov)*(1.-pud));
    float fr=pow(1.-max(V.y,0.),3.); vec3 rf=mix(uTop,uFog,.55+.35*fr)*(1.+.25*sin(uTime*1.3+p.x*3.+n2.r*9.)*.2);
    c=mix(c,rf*.35,pud*.55); glow+=pud*rf*(.22+.4*fr); 
    // 季節の波：流れる砂そのものが地面を塗りかえる
    float f=fract(S+.0005), b=4.*f*(1.-f); if(b>.02){ vec2 dir=normalize(p+.001); float a=atan(p.y,p.x);
      float gn=texture2D(tNoise,vec2(a*5.,r*.22-uTime*.35)).b*.6+texture2D(tNoise,p*3.1-dir*uTime*.9).a*.6;
      vec3 sc=sandOf(floor(S+.0005)+1.); float k=b*smoothstep(.25,.62,gn+b*.35); c=mix(c,sc*(.65+.6*gn),k*.93); glow+=sc*k*(.10+.35*step(.80,gn)); }
    diffuseColor.rgb=c;
  `, nrm: 'gN'
});
const ground = (() => {
  const nx = 190, nz = 170, pos = [], nor = [], pd = [], ix = [];
  const wx = u => { const s = u * 2 - 1; return s * 17 + Math.sign(s) * Math.pow(Math.abs(s), 5) * 42; };
  const wz = v => { const s = v * 2 - 1; return s < 0 ? s * 15 - Math.pow(-s, 5) * 34 : s * 15; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = wx(i / nx), z = wz(j / nz), e = .05; pos.push(x, groundH(x, z), z);
    const n = V3(groundH(x - e, z) - groundH(x + e, z), 2 * e, groundH(x, z - e) - groundH(x, z + e)).normalize(); nor.push(n.x, n.y, n.z);
    pd.push(1 - sstep(.86, 1.1, pondE(x, z)));
    if (i < nx && j < nz) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aPond', new T.BufferAttribute(new Float32Array(pd), 1)); g.setIndex(ix);
  const m = add(g, groundMat, 'r'); m.frustumCulled = false; return m;
})();
const tRing = (() => { const d = new Uint8Array(16 * 4); const t = new T.DataTexture(d, 16, 1, T.RGBAFormat); t.d = d; [3, 2, 1, 0, 3].forEach((q, i) => { d[i * 4] = q; d[i * 4 + 3] = 255; }); t.needsUpdate = true; return t; })();
U.tRing.value = tRing;
function pushRing(q) { tRing.d.copyWithin(4, 0, 60); tRing.d[0] = q; tRing.d[3] = 255; tRing.needsUpdate = true; U.uFlow.value = 0; }

/* ---------- 池 ---------- */
const ripples = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0)); let ripI = 0;
const cracks = Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0)); let crI = 0;
const pond = (() => {
  const g = new T.PlaneGeometry(10, 6, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new T.ShaderMaterial({
    transparent: true, uniforms: Object.assign({ uRip: { value: ripples }, uCrk: { value: cracks } }, U),
    vertexShader: 'varying vec3 vWP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: COMMON + 'varying vec3 vWP; uniform vec4 uRip[8]; uniform vec4 uCrk[5];' + GROUND_GLSL + autumnLeaf + /* glsl */`
    float vor(vec2 x,out float id){ vec2 n=floor(x),f=fract(x); float a=9.,b=9.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h22(n+g); vec2 r=g+o-f; float d=dot(r,r); if(d<a){b=a;a=d;id=h21(n+g+9.);} else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
    void main(){
      vec2 p=vWP.xz; vec2 uvg=fuv(p); vec4 A=texture2D(tDepA,uvg),B=texture2D(tDepB,uvg); vec4 n2=texture2D(tNoise,p*.31);
      float S=seasonD(clamp(texture2D(tDelay,uvg).r+(n2.g-.5)*.07,0.,.985)); vec4 w=wAll(S);
      vec2 g=vec2(texture2D(tNoise,p*.22+uTime*vec2(.014,.009)).g-texture2D(tNoise,p*.22+uTime*vec2(-.011,.012)+.4).g, texture2D(tNoise,p*.25-uTime*vec2(.012,.01)).g-.5)*.32;
      float crest=0.;
      for(int i=0;i<8;i++){ vec4 q=uRip[i]; float t=uTime-q.z; if(t<0.||t>5.) continue; vec2 d=p-q.xy; d.y*=1.; float r=length(d)+.001; float ph=(r-t*1.35)*7.; float e=exp(-pow((r-t*1.35)*1.6,2.))*exp(-t*.8)*q.w; g+=d/r*sin(ph)*e*.55; crest+=cos(ph)*e; }
      vec3 V=normalize(cameraPosition-vWP); vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 R=reflect(-V,N); float fr=.04+.96*pow(1.-max(dot(N,V),0.),4.);
      vec3 sk=mix(uFog,uTop,smoothstep(0.,.75,R.y)); vec2 cu=R.xz/(R.y+.3); sk=mix(sk,vec3(1.),smoothstep(.55,.75,texture2D(tNoise,cu*.22+uTime*.004).r)*.6);
      vec3 deep=vec3(.05,.30,.34)*w.x+vec3(.02,.30,.40)*w.y+vec3(.12,.25,.26)*w.z+vec3(.12,.28,.42)*w.w;
      vec3 c=mix(deep,sk,clamp(fr*1.1+.16,0.,1.)); c+=crest*.10*uSunCol; c+=uSunCol*pow(max(dot(R,uSun),0.),220.)*2.2; float a=.86;
      // 浮かぶ花びらと落ち葉（ゆっくり流れる）
      vec2 dr=p+vec2(sin(uTime*.05)*.6+uTime*.012,cos(uTime*.043)*.25)+g*.35;
      vec3 pt=litter(dr,A.r*.8*(1.-w.w),.30,0.); c=mix(c,mix(vec3(1.,.60,.74),vec3(1.,.84,.90),pt.y)*pt.z,pt.x*.95); a=max(a,pt.x);
      vec3 lf=litter(dr*1.02,A.b*.6*(1.-w.w),.50,1.); c=mix(c,leafCol(lf.y)*lf.z,lf.x*.95); a=max(a,lf.x);
      // 氷：ふちから凍って、春は板にわかれてとけていく
      float edge=B.a; float id; float v=vor(p*.95+n2.rg*.35,id); 
      float grow=w.w*smoothstep(0.,1.,uAge.w*7.-(1.-edge)*1.2); float melt=w.x*step(id*.75+.12,1.-uAge.x*2.6)*smoothstep(uAge.x*1.6,uAge.x*1.6+.05,v);
      float ice=clamp(grow+melt,0.,1.);
      if(ice>.001){ vec3 ic=mix(vec3(.58,.80,.93),vec3(.88,.96,1.),n2.r*.55+.25*texture2D(tNoise,p*vec2(.15,.8)).g); float ln=smoothstep(.035,.0,abs(texture2D(tNoise,p*.16+.3).g-.5))*.35; ic+=ln;
        ic=mix(ic,vec3(.96,.98,1.),snowCover(A.g*.55,n2.g)*.75);
        for(int i=0;i<5;i++){ vec4 k=uCrk[i]; if(k.z<=0.) continue; vec2 d=p-k.xy; float r=length(d), an=atan(d.y,d.x); float sp=abs(sin(an*3.5+k.w*6.+sin(r*7.+k.w*9.)*.35)); float ck=smoothstep(.10+.05/(r+.12),.0,sp*r*1.6)*smoothstep(k.z,k.z*.55,r); ck+=smoothstep(.03,.0,abs(r-k.z*.42+.05*sin(an*5.)))*.7*step(.3,sin(an*4.+k.w*20.)); ic=mix(ic,vec3(1.),clamp(ck,0.,1.)*.95); ic-=clamp(ck,0.,1.)*vec3(.0)+smoothstep(.2,.0,abs(sp*r*1.6-.14))*smoothstep(k.z,.0,r)*.08; }
        ic+=uSunCol*pow(max(dot(reflect(-V,normalize(vec3(n2.r-.5,9.,n2.b-.5))),uSun),0.),60.)*.7; ic=mix(ic,sk,.18);
        c=mix(c,ic,ice); a=mix(a,.97,ice); }
      float f=fract(S+.0005), b=4.*f*(1.-f); vec3 sc=sandOf(floor(S+.0005)+1.); float gn=texture2D(tNoise,p*3.-uTime*.3).a; c=mix(c,sc*(.7+.6*gn),b*.75*smoothstep(.2,.6,gn+b*.4));
      c=mix(c,vec3(1.),smoothstep(.10,.0,edge)*.0);
      gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const w = new T.Mesh(g, m); w.position.set(POND.x, POND.y, POND.z); scene.add(w); return w;
})();
function ripple(x, z, s) { ripples[ripI = (ripI + 1) % 8].set(x, z, U.uTime.value, s); }

/* ---------- 木 ---------- */
const barkMat = seasonal('MeshLambertMaterial', {
  vc: true, vhead: 'attribute vec4 aSway;',
  vs: 'float sw=aSway.x; P+=vec3(uWind.x,0.,uWind.z)*sw*sw*(.05+.03*sin(uTime*1.1+aSway.y));',
  fs: /* glsl */`vec4 nb=texture2D(tNoise,vec2(vWP.x*.5+vWP.z*.5,vWP.y*.12)*1.6); diffuseColor.rgb*=.62+.75*nb.g; float S=seasonD(clamp(delayV(vWP.xz)+vWP.y*.012,0.,.985)); 
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.30,.08),smoothstep(.55,.8,nb.r)*.4*smoothstep(2.5,0.,vWP.y)); float k=smoothstep(.15,.55,normalize(vWN).y+(nb.g-.5)*.5)*capSnow(S); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),k);`
});
const LEAF_VS = /* glsl */`
  vec3 C=aC; float d=clamp(delayV(aRoot.xz)+aC.y*.011*aRoot.w+aR.x*.11,0.,.985), S=seasonD(d);
  float fl=floor(S+.0005), f=S-fl, q0=mod(fl,4.); f=max(f,0.); float q=f<.5?q0:mod(q0+1.,4.); float g=f<.5?1.-f*2.:f*2.-1.; float age=ageOf(q); float t,sz=1.; vec3 col; float r=aR.y, r2=aR.w, dry=0.;
  if(q<.5){ t=0.; sz=smoothstep(r*.10-.02,r*.10+.04,age+.03); sz*=.72+.28*smoothstep(0.,.2,age); if(aR.z<smoothstep(.35,1.,age)*.42){ t=1.; sz*=.8; col=mix(vec3(.55,.72,.18),vec3(.42,.62,.14),r2);} else { float yr=mod(uYear,3.); vec3 a=yr<.5?vec3(1.,.56,.70):yr<1.5?vec3(1.,.80,.84):vec3(.86,.62,.95); col=mix(a,vec3(1.,.86,.90),r2*.75); } }
  else if(q<1.5){ t=1.; col=mix(vec3(.10,.40,.05),vec3(.36,.62,.10),r2*.8+.2*r); if(aR.z<.10*(1.-smoothstep(.2,.7,age))){ t=0.; col=vec3(.95,.70,.74); sz=.6; } }
  else if(q<2.5){ t=2.; float k=clamp(r2*.75+age*.75-.12+aC.y*.03,0.,1.); col=k<.4?mix(vec3(.90,.62,.06),vec3(.97,.48,.03),k*2.5):mix(vec3(.95,.32,.03),vec3(.72,.05,.04),(k-.4)*1.67); if(aR.z<.07*(1.-age)){ t=1.; col=vec3(.35,.50,.10);} sz=1.-smoothstep(aR.z*1.5,aR.z*1.5+.05,age-.25); if(sz>.0) sz=max(sz,.0); }
  else { if(r<.05){ t=2.; col=vec3(.40,.17,.06); sz=.62; dry=1.; } else if(r<.42){ t=3.; col=vec3(.93,.96,1.); sz=.95*smoothstep(r*.8,r*.8+.15,age*3.); C.y+=.05; } else { t=3.; col=vec3(1.); sz=0.; } }
  if(q<.5&&r>.05&&r<.17){ float m=1.-smoothstep(r*1.2,r*1.2+.06,age); if(m>.1&&t<.5&&aR.z>.5){ t=3.; col=vec3(.93,.96,1.); sz=.8*m; } }
  float s=aScale*sz*g; vTint=col; vGl=4.*f*(1.-f); vSc=sandOf(fl+1.);
  vec3 sway=vec3(uWind.x,0.,uWind.z)*(.05*sin(uTime*1.3+aR.x*6.+C.x)+.035*sin(uTime*2.9+aR.w*30.))*(.4+C.y*.12);
  vec3 nd=normalize(aN*.7+(aR.xyz-.5)*1.1+normalize(cameraPosition-aRoot.xyz-C)*.75); vec3 tx=normalize(cross(nd,vec3(aR.w-.5,1.,aR.x-.5))), ty=cross(nd,tx); float ca=cos(aR.w*6.28+.12*sin(uTime*2.+aR.x*40.)), sa=sin(aR.w*6.28);
  vec2 k2=position.xy; k2=vec2(ca*k2.x-sa*k2.y,sa*k2.x+ca*k2.y);
  P=aRoot.xyz+(C+sway)*aRoot.w+(tx*k2.x+ty*k2.y)*s; N=normalize(aN+vec3(0.,.25,0.)); vUv2=tileUV(position.xy+.5,t); vAO=aAO;`;
const leafMat = seasonal('MeshLambertMaterial', {
  side: T.DoubleSide, vary: 'varying vec2 vUv2; varying vec3 vTint,vSc; varying float vAO,vGl;',
  vhead: 'attribute vec3 aC,aN; attribute vec4 aRoot,aR; attribute float aScale,aAO;' + ATLAS.split('\n')[1], fhead: 'vec3 gTex;' + ATLAS,
  vs: LEAF_VS, cut: 'tileCut();',
  fs: 'diffuseColor.rgb=gTex*vTint*(.45+.62*vAO); diffuseColor.rgb=mix(diffuseColor.rgb,vSc,vGl*.7); glow+=diffuseColor.rgb*(.10+.22*vAO)+vSc*vGl*.18;', nrm: 'normalize(vWN)'
});
const trees = [];
const leafA = { C: [], N: [], R: [], root: [], s: [], ao: [] }, barkList = [];
function makeTree(x, z, H, leaves, size, spread = 1, detail = 1) {
  const y = groundH(x, z) - .1, tips = [];
  const branch = (p, dir, len, rad, dep) => {
    const seg = dep === 0 ? 9 : 5, rs = dep === 0 ? 10 : dep === 1 ? 7 : 5, pts = []; let q = p.clone(), d = dir.clone();
    for (let i = 0; i <= seg; i++) { pts.push({ p: q.clone(), d: d.clone(), r: rad * mix(1, .55, i / seg) * (dep === 0 && i === 0 ? 1.55 : dep === 0 && i === 1 ? 1.12 : 1) }); d.add(V3(rr(-.16, .16), dep ? rr(-.02, .14) : .05, rr(-.16, .16))).normalize(); q = q.clone().addScaledVector(d, len / seg); }
    if (detail || dep < 2) {
      const pos = [], nor = [], ix = [], sw = [];
      pts.forEach((o, i) => { const a = V3(0, 0, 1).cross(o.d).normalize(); if (a.lengthSq() < .1) a.set(1, 0, 0); const b = o.d.clone().cross(a); for (let k = 0; k <= rs; k++) { const t = k / rs * TAU, bump = 1 + (dep ? 0 : .10 * Math.sin(t * 3 + i * .5)); const n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); const v = o.p.clone().addScaledVector(n, o.r * bump); pos.push(x + v.x, y + v.y, z + v.z); nor.push(n.x, n.y, n.z); sw.push(v.y / 7, x, 0, 0); } if (i < seg) for (let k = 0; k < rs; k++) { const A = i * (rs + 1) + k; ix.push(A, A + 1, A + rs + 1, A + 1, A + rs + 2, A + rs + 1); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.sway = sw; g.setIndex(ix); barkList.push({ g, c: '#8a6248' });
    }
    if (dep >= 2) pts.forEach((o, i) => { if (i) tips.push(o.p); });
    if (dep < 3) {
      const n = dep === 0 ? 6 : 3; const base = rnd() * TAU;
      for (let k = 0; k < n; k++) {
        const o = pts[dep === 0 ? 5 + Math.min(4, k >> 0) : 2 + k + (k === 2 ? 1 : 0)] || pts[seg], a = base + k * 2.4;
        const out = V3(Math.cos(a), 0, Math.sin(a) * .85), nd = o.d.clone().multiplyScalar(dep ? .75 : .5).add(out.multiplyScalar((dep ? .8 : 1) * spread)).add(V3(0, dep ? .05 : .22, 0)).normalize();
        branch(o.p, nd, len * (dep ? .66 : .62) * rr(.85, 1.12), o.r * .62, dep + 1);
      }
    }
  };
  branch(V3(0, 0, 0), V3(rr(-.12, .12), 1, rr(-.06, .06)).normalize(), H * .55, H * .055, 0);
  const c = V3(); tips.forEach(t => c.add(t)); c.multiplyScalar(1 / tips.length); let R = 0; tips.forEach(t => R = Math.max(R, t.distanceTo(c)));
  for (let i = 0; i < leaves; i++) {
    const t = tips[rnd() * tips.length | 0], o = V3(rr(-1, 1), rr(-.8, .9), rr(-1, 1)).multiplyScalar(H * .062 * spread).add(t), n = o.clone().sub(c); const e = clamp(n.length() / R, 0, 1); n.normalize();
    leafA.C.push(o.x, o.y, o.z); leafA.N.push(n.x, n.y, n.z); leafA.R.push(rnd(), rnd(), rnd(), rnd()); leafA.root.push(x, y, z, 1); leafA.s.push(size * rr(.75, 1.25)); leafA.ao.push(clamp(e * .75 + n.y * .35 + .12, 0, 1));
  }
  trees.push({ x, z, y, c: c.clone().add(V3(x, y, z)), R, H, tips: tips.map(t => t.clone().add(V3(x, y, z))), shake: 0 });
}
makeTree(-7.3, -3.2, 8.6, 4600, .62, 1.05);
makeTree(8.6, -6.4, 7.2, 2700, .62, 1.0);
makeTree(-13.5, -10.5, 7.2, 1300, .8, 1, 0);
makeTree(2.6, -15, 6.4, 900, .85, 1.05, 0);
makeTree(15.5, -13, 7.4, 1100, .85, 1, 0);
for (const [x, z, h] of [[-21, -17, 7], [-7, -19, 6], [9.5, -20, 6.6], [22, -19, 7.4], [-14, -24, 7], [-1.5, -25, 6], [15, -26, 7], [-27, -24, 8], [29, -25, 8], [-19, -5, 6.4]]) makeTree(x, z, h, 380, 1.15, 1.1, 0);
// しげみ（幹のない丸い木）
const bushes = [[-4.6, -6.6, 1.15], [4.4, -7.4, 1.3], [-11.4, -1.4, 1.25], [12.2, -3.4, 1.3], [-10.6, 4.6, 1.0], [.2, -9.4, 1.2], [6.2, -9.5, 1.4]];
for (const [x, z, R] of bushes) for (let i = 0; i < 330; i++) {
  const a = rnd() * TAU, u = rr(-.1, 1), k = Math.sqrt(1 - u * u), q = 1 + .12 * Math.sin(a * 4 + x); const n = V3(Math.cos(a) * k, u, Math.sin(a) * k);
  leafA.C.push(n.x * R * q, n.y * R * .85, n.z * R * q); leafA.N.push(n.x, n.y, n.z); leafA.R.push(rnd(), rnd(), Math.max(rnd(), .3), rnd()); leafA.root.push(x, groundH(x, z) + .1, z, 1); leafA.s.push(.42 * rr(.8, 1.2)); leafA.ao.push(clamp(.35 + u * .6, 0, 1));
}
{
  const n = leafA.s.length, f = a => new Float32Array(a), q = new T.PlaneGeometry(1, 1);
  const g = instanced(q, { aC: [f(leafA.C), 3], aN: [f(leafA.N), 3], aR: [f(leafA.R), 4], aRoot: [f(leafA.root), 4], aScale: [f(leafA.s), 1], aAO: [f(leafA.ao), 1] }, n);
  const m = add(g, leafMat, 'cr'); m.frustumCulled = false;
  const b = merge(barkList), sw = []; for (const p of barkList) sw.push(...p.g.sway); b.setAttribute('aSway', new T.BufferAttribute(f(sw), 4)); const bm = add(b, barkMat, 'cr'); bm.frustumCulled = false;
}
// 木の下ほど花びら・落ち葉が多い
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
  const x = F0X + (i + .5) / GN * FS, z = F0Z + (j + .5) / GN * FS, k = j * GN + i; let t = 0;
  for (const q of trees) t = Math.max(t, 1 - Math.hypot(x - q.c.x, z - q.c.z) / (q.R * 1.5)); cellTree[k] = clamp(t, 0, 1);
  cellD[k] = clamp(delayAt(x, z) + (tNoise.cpu(x * .31 / 1, z * .31, 1) - .5) * .07, 0, .985); cellN[k] = tNoise.cpu(x * .05, z * .05, 1) * .6 + tNoise.cpu(x * .31, z * .31, 1) * .4;
  depB[k * 4 + 3] = clamp((1 - pondE(x, z)) * 1.0, 0, 1) < .001 ? 0 : 1 - clamp(1 - pondE(x, z), 0, 1);
  depA[k * 4 + 1] = .55 + .45 * cellN[k]; depA[k * 4 + 2] = .25 * cellTree[k] + .05;
}
for (let i = 0; i < depA.length; i++) { bytA[i] = clamp(depA[i], 0, 1) * 255; bytB[i] = clamp(depB[i], 0, 1) * 255; }
tDepA.needsUpdate = tDepB.needsUpdate = true;

/* ---------- 草 ---------- */
const clear = (x, z, m = 0) => Math.hypot(x, z) > 3.3 + m && pondE(x, z) > 1.1 + m * .2 && !trees.some(t => Math.hypot(x - t.x, z - t.z) < .7 + m * .3) && !bushes.some(b => Math.hypot(x - b[0], z - b[1]) < b[2] * .9);
{
  const bl = []; for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .03 + .07 * (i % 3), g = petal(rr(.32, .55), .028, rr(.3, .8), .2, 2, .25); bl.push({ g, m: mtx(Math.cos(a) * r, 0, Math.sin(a) * r, 0, rnd() * TAU, 0), c: (x, y) => new T.Color(y * 2, y * 2, y * 2) }); }
  const pos = [], R = []; let n = 0;
  while (n < 6400) { const x = rr(-17, 17), z = rr(-15, 11); if (!clear(x, z, -.35) || (z > 0 ? 0 : rnd() < -z / 26)) continue; if (tNoise.cpu(x * .06, z * .06, 1) < rr(.1, .5)) continue; pos.push(x, groundH(x, z), z); R.push(rnd(), rnd(), rnd(), rr(.7, 1.35)); n++; }
  const m = seasonal('MeshLambertMaterial', {
    side: T.DoubleSide, vc: true, vary: 'varying vec3 vT;', vhead: 'attribute vec3 iPos; attribute vec4 iR;',
    vs: /* glsl */`vec2 uvg=fuv(iPos.xz); float d=clamp(texture(tDelay,uvg).r+(iR.x-.5)*.05,0.,.985),S=seasonD(d); vec4 w=wAll(S); vec4 A=textureLod(tDepA,uvg,0.); float tr=textureLod(tDepB,uvg,0.).g;
      float hs=w.x*(.62+.3*uAge.x)+w.y*(1.05+.35*uAge.y)+w.z*(.9-.25*uAge.z)+w.w*.5*step(iR.z,.42); hs*=iR.w*(1.-.6*tr); float y=position.y; mat2 q=rot(iR.y*6.28); vec3 p2=position; p2.xz=q*p2.xz; N=vec3(0.,1.,0.);
      p2*=vec3(1.,hs,1.); vec2 wd=uWind.xz*(.35*sin(uTime*1.7-iPos.x*.6+iPos.z*.3)+.2*sin(uTime*3.7+iR.x*20.)+.25); vec2 tv=iPos.xz-uTouch.xy; float td=length(tv)+.01; wd+=tv/td*uTouch.z*smoothstep(1.6,0.,td)*1.8; wd+=vec2(iR.x-.5,iR.z-.5)*(w.z+w.w)*1.4;
      p2.xz+=wd*y*y*1.3*hs; p2.y-=dot(wd,wd)*y*y*.25; p2*=1.05; P=iPos+p2;
      vec3 c0=w.x*mix(vec3(.24,.52,.07),vec3(.46,.68,.13),iR.x)+w.y*mix(vec3(.12,.44,.05),vec3(.30,.60,.09),iR.x)+w.z*mix(vec3(.80,.55,.14),vec3(.68,.36,.08),iR.x)+w.w*mix(vec3(.45,.37,.24),vec3(.62,.54,.38),iR.x);
      float f=fract(S+.0005); vec3 sc=sandOf(floor(S+.0005)+1.); vT=mix(c0*(.5+.75*color.r),sc,4.*f*(1.-f)*.7);`,
    fs: 'diffuseColor.rgb=vT; glow+=vT*.12;', nrm: 'normalize(vWN)'
  });
  const g = add(instanced(merge(bl), { iPos: [new Float32Array(pos), 3], iR: [new Float32Array(R), 4] }, n), m, 'r'); g.frustumCulled = false;
}

/* ---------- 季節の草花（そだつ → しおれる → 少しだけ残る） ---------- */
class Plants {
  /** q:季節 keep:つぎの季節まで名残がのこる割合 */
  constructor(geo, q, keep, cap, o = {}) {
    this.cap = cap; this.n = 0; this.pos = new Float32Array(cap * 3); this.R = new Float32Array(cap * 4); this.sb = new Float32Array(cap * 2); this.col = new Float32Array(cap * 3).fill(1);
    this.geo = instanced(geo, { iPos: [this.pos, 3], iR: [this.R, 4], iSB: [this.sb, 2], iCol: [this.col, 3] }, 0); this.mark = 0; this.q = q;
    const mat = seasonal('MeshLambertMaterial', {
      vc: true, side: T.DoubleSide, vary: 'varying vec3 vC; varying vec4 vX;', vhead: 'attribute vec3 iPos,iCol; attribute vec4 iR; attribute vec2 iSB; attribute float aTag;',
      vs: /* glsl */`const float QQ=${q}.; float d=clamp(delayV(iPos.xz)+(iR.x-.5)*.06,0.,.985),S=seasonD(d); float x=mod(S-QQ+1.0005,4.)-1.; float ag=ageOf(QQ), an=ageOf(${(q + 1) % 4}.);
        float kp=step(iR.y,${keep.toFixed(2)}); float g=0.,wi=0.;
        if(x<0.) g=smoothstep(iR.z*.4,iR.z*.4+.6,x+1.); else if(x<1.){ g=mix(1.,kp*.88,x); wi=x; } else if(x<2.){ wi=1.; g=kp*.88*(1.-(x-1.))*(1.-smoothstep(${(o.f0 || .5).toFixed(2)},${(o.f1 || 1.2).toFixed(2)},an+iR.w*.2)); }
        g*=(.80+.2*smoothstep(0.,.3,ag)); g*=backOut((uTime-iSB.y)*.9); float s=iSB.x*max(g,0.); 
        vec3 p=position; vec3 nn=normal; ${o.vs || ''}
        mat2 ry=rot(iR.w*6.283); p.xz=ry*p.xz; nn.xz=ry*nn.xz; ${o.vs2 || ''}
        float y=max(p.y,0.); vec2 wd=uWind.xz*(sin(uTime*1.35+iPos.x*.7+iR.x*3.)*.05+.03+.02*sin(uTime*3.1+iR.z*9.)); vec2 tv=iPos.xz-uTouch.xy; float td=length(tv)+.01; wd+=tv/td*uTouch.z*smoothstep(1.5,0.,td)*.35; p.xz+=wd*y*${(o.sway ?? 1).toFixed(2)}; 
        ${o.lift === undefined ? '' : `p.y+=${o.lift.toFixed(2)};`}
        P=iPos+p*s; float hs=smoothstep(.02,.9,textureLod(tDepA,fuv(iPos.xz),0.).g)*.30; P.y+=hs*${(o.onSnow || 0).toFixed(2)}; N=nn; 
        vC=color*mix(vec3(1.),iCol,step(.5,aTag)*step(aTag,1.5)); vec3 dead=vec3(.34,.20,.09)*(.6+dot(vC,vec3(.5))); vC=mix(vC,dead,wi*${(o.wither ?? .75).toFixed(2)}); vX=vec4(capSnow(S),x<0.?-x*step(.02,g):0.,position.xy);`,
      fs: `diffuseColor.rgb=vC; ${o.fs || ''} diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),vX.x*smoothstep(.35,.75,normalize(vWN).y)*${(o.cap ?? .9).toFixed(2)}); vec3 sc=uSand[${q}]; diffuseColor.rgb=mix(diffuseColor.rgb,sc,vX.y*.6); glow+=diffuseColor.rgb*${(o.glow || .10).toFixed(2)}+sc*vX.y*.2;`
    });
    this.mesh = add(this.geo, mat, o.noShadow ? 'r' : 'cr'); this.mesh.frustumCulled = false; Plants.all.push(this);
  }
  put(x, z, s, col, born = -9) {
    const i = this.n < this.cap ? this.n++ : (this.mark = Math.max(this.fixed || 0, (this.mark + 1) % this.cap)); this.pos.set([x, groundH(x, z) - .02, z], i * 3); this.R.set([rnd(), rnd(), rnd(), rnd()], i * 4); this.sb.set([s, born], i * 2);
    if (col) { const c = lin(col); this.col.set([c.r, c.g, c.b], i * 3); }
    this.geo.instanceCount = this.n; for (const k of ['iPos', 'iR', 'iSB', 'iCol']) this.geo.attributes[k].needsUpdate = true; return i;
  }
}
Plants.all = [];
const cyl = (r0, r1, h, s = 6, hs = 1) => { const g = new T.CylinderGeometry(r1, r0, h, s, hs, true); g.translate(0, h / 2, 0); return g; };
const ball = (r, a = 10, b = 8) => new T.SphereGeometry(r, a, b);
// 春：チューリップ・ひなぎく・青い小花
const gTulip = (() => { const l = [{ g: cyl(.022, .018, .62), c: '#5fa83a' }]; for (let k = 0; k < 6; k++) l.push({ g: petal(.27, .115, -.12 + (k & 1) * .1, .55, 5, .45), m: mtx(Math.sin(k * TAU / 6) * .055, .60, Math.cos(k * TAU / 6) * .055, .16, k * TAU / 6, 0), c: (x, y) => new T.Color(1, 1, 1).lerp(lin('#ffe9a0'), clamp(.35 - y * 1.8, 0, 1)), t: 1 }); for (const [a, h] of [[.4, .5], [3.3, .42]]) l.push({ g: petal(h, .06, .55, .5, 5, .4), m: mtx(0, .02, 0, .25, a, 0), c: '#6db445' }); return merge(l); })();
const gDaisy = (() => { const l = [{ g: cyl(.012, .01, .3, 5), c: '#5fa83a' }, { g: ball(.055, 9, 6), m: mtx(0, .315, 0, 0, 0, 0, 1, .6, 1), c: '#ffc21f' }]; for (let k = 0; k < 11; k++) l.push({ g: petal(.15, .036, .1, .1, 2, .4), m: mtx(0, .31, 0, 1.25, k * TAU / 11, 0), t: 1 }); for (let k = 0; k < 3; k++) l.push({ g: petal(.16, .035, .8, .3, 2), m: mtx(0, 0, 0, .9, k * 2.1, 0), c: '#6db445' }); return merge(l); })();
const gBlue = (() => { const l = []; for (const [x, z, h] of [[0, 0, .24], [.13, .06, .19], [-.1, .1, .17], [.03, -.13, .2]]) { l.push({ g: cyl(.01, .008, h, 4), m: mtx(x, 0, z), c: '#63ab45' }); for (let k = 0; k < 5; k++) l.push({ g: petal(.085, .042, .1, .1, 2, .3), m: mtx(x, h, z, 1.15, k * TAU / 5 + x * 9, 0), c: (q, y) => new T.Color(1, 1, 1).lerp(new T.Color(.99, .99, .99), y * 9), t: y => 1, }); l.push({ g: ball(.018, 5, 4), m: mtx(x, h + .01, z), c: '#fff6c9' }); } for (const q of l) q.t = q.t ? 1 : 0; return merge(l); })();
const tulips = new Plants(gTulip, 0, .22, 190, { wither: .55 }), daisies = new Plants(gDaisy, 0, .3, 330, { wither: .35, noShadow: true }), blues = new Plants(gBlue, 0, .25, 330, { wither: .5, noShadow: true });
// 夏：ひまわり
const HEADY = 2.0;
const gSun = (() => {
  const l = [{ g: cyl(.05, .036, HEADY, 7, 6), c: '#5a9a34' }];
  for (const [h, a, s] of [[.45, 0, 1], [.75, 2.3, .95], [1.08, 4.4, .85], [1.4, .9, .7]]) l.push({ g: petal(.62 * s, .22 * s, .55, .25, 5, .55), m: mtx(0, h, 0, .95, a, 0), c: (x, y) => lin('#4f9630').lerp(lin('#8cc152'), clamp(y * 1.3, 0, 1)) });
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 18; k++) { const a = (k + ring * .5) * TAU / 18; l.push({ g: petal(.36 - ring * .02, .082, -.18 + ring * .1, .25, 3, .5), m: mtx(Math.sin(a) * -.20, Math.cos(a) * .20, .02 - ring * .035, 0, 0, a).multiply(mtx(0, 0, 0, -.12 - ring * .1)), c: (x, y) => lin('#ff9d0a').lerp(lin('#ffd42a'), clamp(y * 4, 0, 1)), t: 2 }); }
  const disc = new T.SphereGeometry(.245, 22, 10, 0, TAU, 0, Math.PI / 2); l.push({ g: disc, m: mtx(0, 0, .015, Math.PI / 2, 0, 0, 1, .34, 1), c: '#6b3a14', t: 3 });
  l.push({ g: new T.SphereGeometry(.23, 12, 6, 0, TAU, 0, Math.PI / 2), m: mtx(0, 0, -.03, -Math.PI / 2, 0, 0, 1, .4, 1), c: '#5a9a34', t: 4 }); return merge(l);
})();
const sunflowers = new Plants(gSun, 1, .8, 70, {
  wither: .8, sway: .7, f0: .55, f1: 1.1, cap: 1,
  vs: /* glsl */`float hd=step(1.5,aTag); vec3 hp=vec3(iPos.x,iPos.y+${HEADY.toFixed(1)}*iSB.x,iPos.z); vec3 dir=normalize(uLook-hp); dir=normalize(dir+vec3((iR.x-.5)*.5,.15+(iR.z-.5)*.3,0.)); float nod=.10*sin(uTime*.9+iR.x*20.); dir.y+=nod;
    float w2=smoothstep(iR.z*.4,iR.z*.4+.6,wi); vec3 dd=normalize(vec3(sin(iR.w*6.28)*.7,-1.05,.75)); dir=normalize(mix(dir,dd,w2*.93)); vec3 rx=normalize(cross(vec3(0.,1.,0.),dir)), up=cross(dir,rx);
    if(hd<.5){ float t=p.y/${HEADY.toFixed(1)}; if(aTag<.5&&t>.0) p.xz+=dir.xz*(-.10)*t*t*t; p.xz+=vec2(sin(iR.w*6.28)*.5,.4)*w2*t*t*t*.35; p.y-=w2*t*t*.16; if(length(position.xz)>.08) p.y-=w2*.25*length(position.xz); }
    else { if(aTag<2.5) p.xy*=1.-.45*w2*step(.35,iR.x*.5+fract(atan(position.y,position.x)*3.)); vec3 q=p; p=rx*q.x+up*q.y+dir*(q.z+.04); nn=rx*nn.x+up*nn.y+dir*nn.z; p.xz+=dir.xz*(-.10); p.xz+=vec2(sin(iR.w*6.28)*.5,.4)*w2*.35; p.y+=${HEADY.toFixed(1)}-w2*.18; }`,
  vs2: 'if(hd>.5||true){ p.xz=transpose(ry)*p.xz; nn.xz=transpose(ry)*nn.xz; } if(hd<.5&&length(position.xz)>.07){ p.xz=ry*p.xz; nn.xz=ry*nn.xz; } if(aTag>2.5&&aTag<3.5) vC=vec3(0.);',
  fs: /* glsl */`if(vX.w>-.3&&vX.w<.3&&length(vX.zw)<.25&&vC.g<vC.r*.62&&vC.r<.45){ vec2 e=vX.zw; float r=length(e)*4.1,a=atan(e.y,e.x); float sp=sin(a*13.+r*15.)*sin(a*21.-r*22.); diffuseColor.rgb*=.75+.6*sp; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.50,.05),smoothstep(.72,.95,r)*.75*(.6+.4*sp)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.04),smoothstep(.35,.1,r)*.7);}`
});
// 秋：きのこ・すすき・かぼちゃ
const gMush = (() => { const l = []; for (const [x, z, s] of [[0, 0, 1], [.24, .08, .66], [-.17, .16, .5]]) { l.push({ g: new T.LatheGeometry([[.075, 0], [.06, .1], [.05, .22], [.055, .26]].map(p => new T.Vector2(...p)), 9), m: mtx(x, 0, z, 0, 0, 0, s), c: '#fff1dc' }); l.push({ g: new T.LatheGeometry([[0, .235], [.17, .22], [.205, .25], [.18, .33], [.11, .40], [0, .43]].map(p => new T.Vector2(...p)), 14), m: mtx(x, 0, z, 0, 0, 0, s), t: 1 }); for (const [a, h, r] of [[.3, .37, .13], [1.7, .33, .165], [2.9, .37, .13], [4.2, .32, .17], [5.4, .37, .13], [0, .425, 0]]) l.push({ g: ball(.028, 6, 4), m: mtx(x + Math.sin(a) * r * s, h * s, z + Math.cos(a) * r * s, 0, 0, 0, s, s * .8, s), c: '#fff8ea' }); } return merge(l); })();
const gSusuki = (() => { const l = []; for (let k = 0; k < 7; k++) { const a = k * .9, t = rr(.08, .3), h = rr(1.1, 1.6); const M = mtx(0, 0, 0, t, a, 0); l.push({ g: cyl(.013, .008, h, 4, 3), m: M, c: '#b99a4c' }); for (let j = 0; j < 7; j++) l.push({ g: petal(.42 - j * .02, .022, .9, .2, 3, .3), m: M.clone().multiply(mtx(0, h - .12 + j * .035, 0, .35 + (j % 3) * .12, j * .9, 0)), c: '#fff0d2' }); } for (let k = 0; k < 9; k++) l.push({ g: petal(rr(.7, 1.1), .022, 1., .2, 4, .3), m: mtx(0, 0, 0, rr(.1, .4), k * .7, 0), c: '#c8ae58' }); return merge(l); })();
const gPump = (() => { const g = new T.SphereGeometry(.34, 30, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = Math.atan2(z, x), k = .86 + .14 * Math.pow(Math.abs(Math.cos(q * 4)), .7), r = Math.hypot(x, z); const dip = Math.exp(-r * r * 40) * .09; a.setXYZ(i, x * k * 1.12, (y > 0 ? y * .86 - dip : y * .8) + .27, z * k * 1.12); } g.computeVertexNormals(); const l = [{ g, c: (x, y, z) => lin('#ff9130').lerp(lin('#d95c12'), Math.pow(1 - Math.abs(Math.cos(Math.atan2(z, x) * 4)), 2)) }, { g: cyl(.055, .035, .16, 7, 2), m: mtx(0, .48, 0, .15, 0, .25), c: '#6f8a35' }]; for (const [t, s] of [[2.2, .3], [3.6, .26]]) l.push({ g: petal(s, .13, .5, .2, 4, .5), m: mtx(0, .5, 0, 1.1, t, 0), c: '#7f9a3a' }); return merge(l); })();
const mushrooms = new Plants(gMush, 2, .3, 90, { sway: 0, wither: .6, cap: 1 }), susuki = new Plants(gSusuki, 2, .85, 34, { wither: .1, f0: .7, f1: 1.4, cap: .7 }), pumpkins = new Plants(gPump, 2, .9, 14, { sway: 0, wither: .25, f0: .7, f1: 1.4, cap: 1.1, onSnow: .5 });
// 冬：雪の下からのぞく つばき色の小さな花
const gCam = (() => { const l = [{ g: cyl(.02, .014, .36, 5), c: '#4c6b33' }]; for (let k = 0; k < 6; k++) l.push({ g: petal(.2, .085, .5, .4, 3, .5), m: mtx(0, .1 + k * .045, 0, .95, k * 2.4, 0), c: '#2f6b38' }); for (let k = 0; k < 7; k++) l.push({ g: petal(.15, .075, -.35, .5, 3, .4), m: mtx(0, .36, 0, .75, k * TAU / 7, 0), t: 1 }); l.push({ g: ball(.042, 7, 5), m: mtx(0, .41, 0, 0, 0, 0, 1, 1.2, 1), c: '#ffd34d' }); return merge(l); })();
const camellias = new Plants(gCam, 3, .3, 60, { onSnow: 1, cap: .25, wither: .5 });
// 池のはすの葉（夏）
const gLily = (() => { const g = new T.CylinderGeometry(.3, .28, .025, 18, 1, false, .2, TAU - .5); const l = [{ g, c: '#3f9a4a' }]; for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) l.push({ g: petal(.17 - r * .04, .045, -.3, .5, 3, .4), m: mtx(.05, .02, 0, .95 - r * .45, k * TAU / 8 + r * .4, 0), t: 1 }); l.push({ g: ball(.03, 6, 5), m: mtx(.05, .06, 0), c: '#ffd34d' }); return merge(l); })();
const lilies = new Plants(gLily, 1, .4, 12, { sway: 0, wither: .5 });

const scatter = (pl, n, fn, zone) => { let i = 0, g = 0; while (i < n && g++ < 9000) { const [x, z] = zone(); if (!clear(x, z, .1)) continue; fn(x, z); i++; } pl.fixed = pl.n; };
const near = () => [rr(-13, 13), rr(-9, 9.5)];
const patch = (cs, r) => () => { const c = cs[rnd() * cs.length | 0], a = rnd() * TAU, q = Math.sqrt(rnd()) * r; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * .7]; };
{
  const tc = ['#ff4f6d', '#ff7bb0', '#ffc93c', '#fff4f0', '#b26bff', '#ff8a4c'];
  const tp = [[-4.5, 4.5], [-8.4, 1.6], [4.6, 1.3], [-3.6, -4.2], [7.6, 1.9], [1.3, 6.4], [-1.4, 5.9]];
  scatter(tulips, 130, (x, z) => { let b = 0, bd = 99; tp.forEach((c, i) => { const d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; b = i; } }); tulips.put(x, z, rr(.95, 1.35), tc[(b + (rnd() < .2 ? 1 : 0)) % 6]); }, patch(tp, 1.9));
  scatter(daisies, 250, (x, z) => daisies.put(x, z, rr(.9, 1.5), rnd() < .75 ? '#ffffff' : '#ffc6dc'), near);
  scatter(blues, 250, (x, z) => blues.put(x, z, rr(1, 1.5), rnd() < .8 ? '#5a9bff' : '#a98bff'), patch([[-6.5, 3], [-3, 5], [6.8, 1.8], [6, -3], [-9, -6], [1.4, 4.9]], 3));
  const sp = [[-5.6, 1.4], [-6.6, 2.4], [-4.7, .2], [-7.8, .9], [-8.9, 2.2], [-6, -.9], [-9.8, .3], [-7.6, 3.6], [-9.2, 4.0], [-10.6, 2.6], [5.2, -.6], [6.3, .2], [7.5, -.4], [8.7, .5], [5.9, -2], [7.2, -2.2], [9.8, -.8], [4.6, -3], [10.6, 1], [-3.9, -5], [-2.4, -6], [3.2, -5.6], [1.2, -6.8], [-1, -7.4], [11.8, -1.4], [-12, 1]];
  for (const [x, z] of sp) sunflowers.put(x + rr(-.25, .25), z + rr(-.2, .2), rr(.92, 1.28)); sunflowers.fixed = sunflowers.n;
  scatter(mushrooms, 46, (x, z) => mushrooms.put(x, z, rr(.8, 1.5), ['#e8402c', '#e8402c', '#d98324', '#c77bd0'][rnd() * 4 | 0]), near);
  for (const [x, z] of [[-9.6, -.6], [-10.5, 1.4], [-8.7, 2.4], [10.4, 1.9], [11.4, .2], [9.6, -1.6], [-5.3, -4.8], [4.3, -5], [-11.5, 3.5], [8.4, 3.9], [2.6, -8], [-2.6, -8.4], [6.4, -4], [10.2, 7.4], [7.6, 3]]) susuki.put(x, z, rr(1, 1.35)); susuki.fixed = susuki.n;
  for (const [x, z, s] of [[-4.7, 3.2, 1.35], [-5.6, 3.9, .95], [4.2, -1.9, 1.2], [-6, 1.4, 1.1], [1.5, 5.7, .9], [-3.8, -3.2, 1]]) pumpkins.put(x, z, s); pumpkins.fixed = pumpkins.n;
  scatter(camellias, 34, (x, z) => camellias.put(x, z, rr(.95, 1.4), rnd() < .7 ? '#f0304f' : '#ff9ab8'), near);
  for (const [x, z] of [[3.3, 3.95], [3.9, 4.85], [5.9, 4.55], [5.5, 3.45], [4.5, 3.55]]) { lilies.pos.set([0, 0, 0]); const i = lilies.put(x, z, rr(.9, 1.4), rnd() < .5 ? '#ff9fc6' : '#fff'); lilies.pos[i * 3 + 1] = POND.y + .02; }
}
/* 石 */
{
  const l = [], stone = (x, z, s, f = .6) => { const g = new T.IcosahedronGeometry(1, 2), a = g.attributes.position, o = rnd() * 9; for (let i = 0; i < a.count; i++) { const v = V3(a.getX(i), a.getY(i), a.getZ(i)), k = 1 + .16 * Math.sin(v.x * 2.3 + o) * Math.cos(v.z * 2.7 + o) + .09 * Math.sin(v.y * 4 + o); a.setXYZ(i, v.x * k, v.y * k, v.z * k); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); } l.push({ g, m: mtx(x, groundH(x, z) + s * f * .25, z, 0, rnd() * 6, 0, s, s * f, s * .85), c: new T.Color().setHSL(rr(.06, .12), .10, rr(.38, .55)).getStyle() }); };
  for (let k = 0; k < 24; k++) { const a = k * TAU / 24 + rr(-.08, .08); let r = 1; while (pondE(POND.x + Math.cos(a) * r * POND.rx, POND.z + Math.sin(a) * r * POND.rz) < 1.1) r += .02; if (rnd() < .82) stone(POND.x + Math.cos(a) * r * POND.rx, POND.z + Math.sin(a) * r * POND.rz, rr(.2, .42)); }
  for (const [x, z, s] of [[-3.7, 1.9, .4], [-4.2, 1.5, .26], [3.9, -1.2, .34], [-6.2, -4.4, .6], [-9.9, 6.9, .5], [12.4, 5.6, .6], [1.7, 3.5, .24]]) stone(x, z, s);
  for (const [x, z, s] of [[.3, 4.5, .55], [-.5, 5.6, .5], [.5, 6.7, .55], [-.3, 7.9, .5], [.6, 9, .55], [-4.3, -.6, .45], [-5.5, -1.3, .42]]) stone(x, z, s, .16);
  add(merge(l), seasonal('MeshLambertMaterial', { vc: true, fs: `vec4 n=texture2D(tNoise,(vWP.xz+vWP.y)*.6); diffuseColor.rgb*=.72+.55*n.g; float S=seasonD(delayV(vWP.xz)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.36,.09),smoothstep(.5,.75,n.r)*.55*smoothstep(.1,.7,vWN.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.95,1.),smoothstep(.2,.6,normalize(vWN).y+(n.g-.5)*.5)*capSnow(S));` }));
}
