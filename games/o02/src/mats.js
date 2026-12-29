import { CustomBlending, OneFactor, ZeroFactor, MeshStandardMaterial, MeshBasicMaterial, Color, DoubleSide, FrontSide, CanvasTexture, SRGBColorSpace, Vector3, Vector4, PMREMGenerator, Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PlaneGeometry } from 'three';

export const U = { t: { value: 0 }, rim: { value: new Color(0xbfe0ff) }, wind: { value: 1 }, push: { value: Array.from({ length: 8 }, () => new Vector4(0, 0, 0, 0)) } };

export const NOISE = /*glsl*/`
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// three の標準材質へ差し込む
function inject(m, key, { vh = '', vb = '', fh = '', f0 = '', fc = '', fn = '', fe = '', fo = '', uni = {}, flat = 0 }) {
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: U.t, uRim: U.rim }, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;' + vh).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vb);
    if (flat) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uRim;' + NOISE + fh)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + f0)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + fc)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + fn)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fe)
      .replace('#include <opaque_fragment>', fo + '\n#include <opaque_fragment>');
  };
  return m;
}
const RIM = /*glsl*/`{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=uRim*diffuseColor.rgb*pow(fr,3.)*.45;}`;

// ふつうの固い物（木・石・屋根）：物の位置から細かなむらを作る
export const solid = (o = {}) => inject(new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, ...o }), 'solid', {
  vh: 'varying vec3 vP;', vb: 'vP=(modelMatrix*vec4(position,1.)).xyz;', fh: 'varying vec3 vP;',
  fc: /*glsl*/`{float n=vn(vP*9.)*.6+vn(vP*37.)*.4;diffuseColor.rgb*=.86+.28*n;}`, fo: RIM });
// 動く小物（形ごとの座標でむらを付ける）
export const soft = (o = {}) => inject(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, ...o }), 'soft' + (o.side || 0), {
  vh: 'varying vec3 vP;', vb: 'vP=position;', fh: 'varying vec3 vP;', fc: /*glsl*/`diffuseColor.rgb*=.93+.14*vn(vP*26.);`, fo: RIM });

export function fur({ len = 0.1, dens = 40, shell = false, thick = 0.6, id = 0 }) {
  const uni = { uLen: { value: len }, uDens: { value: dens }, uSway: { value: new Vector3() } };
  const m = inject(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, ...(shell ? { alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor } : {}) }), 'fur' + shell + thick, {
    vh: /*glsl*/`attribute float aFur;varying vec3 vB;varying float vF;uniform float uLen;uniform vec3 uSway;` + (shell ? 'attribute float aLayer;varying float vL;' : ''),
    vb: /*glsl*/`vB=position;vF=aFur;` + (shell ? /*glsl*/`vL=aLayer;{float k=uLen*aFur*aLayer;transformed+=normal*k+(vec3(0.,-.5,0.)+uSway)*k*aLayer;}` : ''),
    fh: 'varying vec3 vB;varying float vF;uniform float uDens;' + (shell ? 'varying float vL;float furA=1.;' : ''),
    f0: shell ? /*glsl*/`{vec3 g=vB*uDens,c=floor(g),h=h33(c);float r=length(g-c-.5-(h-.5)*.75);if(vF<.04)discard;furA=clamp((${thick.toFixed(2)}*(1.-vL*(.62+.36*h.x))-r)/max(.12,length(fwidth(g))*.55)+.5,0.,1.);if(furA<.12)discard;}` : '',
    fc: shell ? 'diffuseColor.a=furA;diffuseColor.rgb*=mix(.74,1.1,vL);' : 'diffuseColor.rgb*=mix(1.,.72,vF);',
    fo: /*glsl*/`{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=(uRim*.6+.4)*diffuseColor.rgb*pow(fr,2.5)*${shell ? '(.2+.5*vL)' : '.2'};}`, uni });
  m.userData = uni; return m;
}

// ── たまごの殻：ひびの線と、割れたかけらの形は同じ式（egg.js の JS 版と対）
export const SEEDS = 13;
export const eggUni = { uSeed: { value: [] } };
export const EGLSL = /*glsl*/`
uniform vec3 uSeed[${SEEDS}];
vec3 tri3(vec3 x){return abs(fract(x)-.5)*4.-1.;}
vec3 warp(vec3 d){return d+.085*tri3(d.yzx*2.3+vec3(.1,.4,.7))+.04*tri3(d.zxy*5.1+vec3(.3,.6,.2));}
float ringEdge(float a){return 1.36+.13*(abs(fract(a*11./6.2831853)-.5)*4.-1.)+.05*(abs(fract(a*4./6.2831853+.3)-.5)*4.-1.);}`;
const EV = /*glsl*/`attribute vec3 aP;attribute float aIn;attribute vec3 iC;attribute vec3 iD;attribute vec4 iE;varying vec3 vP;varying float vIn;varying vec3 vC;varying vec3 vD;varying vec4 vE;`;
export const eggMat = (o = {}) => inject(new MeshStandardMaterial({ roughness: 0.3, ...o }), 'egg', {
  vh: EV, vb: 'vP=aP;vIn=aIn;vC=iC;vD=iD;vE=iE;',
  fh: EGLSL + /*glsl*/`varying vec3 vP;varying float vIn;varying vec3 vC;varying vec3 vD;varying vec4 vE;float gCr=0.;float gGold=0.;`,
  fc: /*glsl*/`{
vec3 d=normalize(vP/vec3(.45,.57,.45));vec3 c=vC;float pat=floor(vE.x+.01),sd=fract(vE.x)*40.;float ph=acos(clamp(d.y,-1.,1.)),th=atan(d.z,d.x);
if(pat<.5){vec3 g=d*5.+sd,i=floor(g),h=h33(i);c=mix(c,vD,.5*smoothstep(.2,.1,length(g-i-.5-(h-.5)*.5))*step(.72,h.z));}
else if(pat<1.5){for(int k=0;k<2;k++){vec3 g=d*(k==0?4.5:9.)+sd,i=floor(g),h=h33(i);float r=.12+.24*h.y;c=mix(c,vD,smoothstep(r,r-.08,length(g-i-.5-(h-.5)*.45))*step(.42,h.z)*.85);}}
else if(pat<2.5){float v=ph*5.2/3.14159,rw=floor(v),n=max(1.,floor(9.5*sin((rw+.5)*3.14159/5.2)+.5));float u=th*n/6.28318+rw*.5+sd;vec2 q=vec2((fract(u)-.5)*6.28318*sin(ph)/n,(fract(v)-.5)*3.14159/5.2);c=mix(c,vD,smoothstep(.17,.145,length(q)));}
else if(pat<3.5){float z=ph+.11*(abs(fract(th*7./6.28318)-.5)*4.-1.);float s=abs(fract(z*1.75+.12)-.5);c=mix(c,vD,smoothstep(.13,.115,s));c=mix(c,vec3(1.,.97,.9),smoothstep(.2,.185,s)*smoothstep(.13,.145,s));}
else if(pat<4.5){float s=abs(fract(ph*2.2+.06*sin(th*5.))-.5);c=mix(c,vD,smoothstep(.17,.15,s));vec2 q=vec2(fract(th*12./6.28318)-.5,0.);}
else{gGold=1.;float s=vn(d*3.+sd);c=mix(c,vD,s*.6);}
c*=.96+.08*vn(d*40.);
if(vIn>.5){c=mix(vec3(1.,.93,.84),c,.12);gGold*=.2;}
if(vE.y>0.&&vIn<.5){vec3 w=warp(d);float a=9.,b=9.;vec3 A,B;for(int i=0;i<${SEEDS};i++){float q=distance(w,uSeed[i]);if(q<a){b=a;a=q;}else if(q<b)b=q;}
float rev=vE.y*2.3-distance(d,normalize(vec3(.35,.5,.8)));float wd=.045*clamp(rev*2.,0.,1.);gCr=smoothstep(wd,wd*.35,b-a)*step(0.,rev);}
if(vE.z>0.&&vIn<.5){float e=abs(ph-ringEdge(th));float rv=vE.z*3.4-abs(atan(d.x,d.z));gCr=max(gCr,smoothstep(.05,.02,e)*step(0.,rv));}
c=mix(c,vec3(.32,.17,.14),gCr*(1.-vE.w)*.92);diffuseColor.rgb=c;}`,
  fn: '', fe: /*glsl*/`roughnessFactor=mix(roughnessFactor,.22,gGold);metalnessFactor=gGold*.3;
totalEmissiveRadiance+=vE.w*(vC*vec3(1.,.62,.3)*.55+gCr*vec3(3.,2.1,.8));if(vIn>.5)totalEmissiveRadiance+=vec3(.16,.12,.09);totalEmissiveRadiance+=gGold*vec3(.3,.17,.02);`,
  fo: /*glsl*/`{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=uRim*pow(fr,3.)*.28;}`, uni: eggUni });

// ── きみ（黄身）：ぷるぷる。iJ = (ゆれの大きさ, 位相, 明るさ, 未使用)
export const jelly = () => inject(new MeshStandardMaterial({ roughness: 0.12, color: 0xffffff }), 'jelly', {
  vh: 'attribute vec4 iJ;varying vec3 vP;varying float vG;',
  vb: /*glsl*/`vP=position;vG=iJ.z;transformed+=normal*iJ.x*(sin(position.y*7.+position.x*4.+uT*26.+iJ.y)*.6+sin(position.z*8.-uT*21.+iJ.y*2.)*.4);`,
  fh: 'varying vec3 vP;varying float vG;',
  fe: /*glsl*/`{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.);float up=.5+.5*vP.y/.38;vec3 b=diffuseColor.rgb;
diffuseColor.rgb=mix(b*vec3(1.,.74,.42),b,smoothstep(0.,.7,nv));totalEmissiveRadiance+=b*(.26+.2*(1.-up)+.25*pow(1.-nv,2.))*vec3(1.,.86,.5)+b*vG;}` });
export const albumen = (o = {}) => inject(new MeshStandardMaterial({ roughness: 0.1, color: 0xfffdf6, transparent: true, opacity: 0.95, ...o }), 'alb', {
  fe: 'totalEmissiveRadiance+=vec3(.17,.17,.18);', fo: /*glsl*/`{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight=mix(outgoingLight,outgoingLight*vec3(.93,.97,1.06),fr);}` });

// ── 草・葉：風でゆれ、近くに来た物をよける
export const blade = (o = {}) => { const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide }); return inject(m, 'blade' + (o.key || ''), { flat: 1,
  vh: /*glsl*/`uniform vec4 uPush[8];`, vb: /*glsl*/`{vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float h=position.y;
vec2 w=vec2(sin(uT*1.5+o.x*.55+o.z*.4)+.45*sin(uT*3.7+o.x*1.7),cos(uT*1.2+o.z*.7)*.5)*.09;
for(int i=0;i<8;i++){vec2 d=o.xz-uPush[i].xy;float r=uPush[i].z;float q=length(d);if(r>0.&&q<r)w+=d/max(q,.05)*(1.-q/r)*uPush[i].w;}
vec3 lw=vec3(w.x,-dot(w,w)*.35,w.y)*h*2.2;transformed+=lw*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);}`,
  uni: { uPush: U.push }, fo: /*glsl*/`{outgoingLight+=diffuseColor.rgb*.05;}` }); };

// ── 目と口：1枚の絵から切り出して貼る。iK = (列, 行, 不透明度, 反転)
export const N = 6; // 絵のます目
export function faceTexture() {
  const s = 192, c = document.createElement('canvas'); c.width = c.height = s * N; const g = c.getContext('2d');
  const cell = (i, f) => { g.save(); g.translate((i % N) * s + s / 2, Math.floor(i / N) * s + s / 2); g.scale(s / 200, s / 200); g.beginPath(); g.rect(-98, -98, 196, 196); g.clip(); g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
  const ink = '#33201f', el = (x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const line = (w, p, col = ink) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p(); g.stroke(); };
  const eye = (rx, ry, k = 1) => { el(0, 0, rx, ry, ink); const q = g.createLinearGradient(0, -ry, 0, ry); q.addColorStop(0.45, 'rgba(120,70,50,0)'); q.addColorStop(1, 'rgba(170,96,62,.95)'); el(0, 0, rx * 0.86, ry * 0.88, q); el(-rx * 0.28, -ry * 0.38, rx * 0.36 * k, ry * 0.3 * k, '#fff'); el(rx * 0.34, ry * 0.36, rx * 0.17, ry * 0.13, 'rgba(255,255,255,.85)'); };
  cell(0, () => eye(58, 74)); // ひらいた目
  cell(1, () => line(20, () => { g.moveTo(-56, 6); g.quadraticCurveTo(0, 34, 56, 6); })); // まばたき
  cell(2, () => line(22, () => { g.moveTo(-58, 26); g.quadraticCurveTo(0, -62, 58, 26); })); // にこっ
  cell(3, () => { el(0, 0, 88, 90, ink); el(0, 0, 78, 80, '#fff'); el(0, 0, 25, 27, ink); el(-8, -9, 9, 9, '#fff'); }); // びっくり
  cell(4, () => { el(0, 0, 80, 80, '#fff'); line(15, () => { for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }); }); // ぐるぐる
  cell(5, () => { line(22, () => { g.moveTo(-46, -46); g.lineTo(38, 0); g.lineTo(-46, 46); }); }); // ＞ ぎゅっ
  cell(6, () => { eye(54, 66, 1.35); line(14, () => { g.moveTo(-52, -84); g.quadraticCurveTo(0, -78, 48, -58); }); }); // しんぱい
  cell(7, () => { el(0, 0, 74, 78, ink); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 16 : 50; g.lineTo(-10 + Math.cos(a) * r, -10 + Math.sin(a) * r); } g.fill(); el(32, 34, 13, 13, '#fff'); }); // きらきら
  // 口
  cell(8, () => line(17, () => { g.moveTo(-44, -14); g.quadraticCurveTo(0, 42, 44, -14); }));
  cell(9, () => { g.fillStyle = '#7d2a2c'; g.beginPath(); g.moveTo(-68, -34); g.quadraticCurveTo(0, -18, 68, -34); g.bezierCurveTo(70, 70, -70, 70, -68, -34); g.fill(); g.save(); g.clip(); el(0, 52, 44, 36, '#f58a86'); g.restore(); line(12, () => { g.moveTo(-68, -34); g.quadraticCurveTo(0, -18, 68, -34); g.bezierCurveTo(70, 70, -70, 70, -68, -34); }); });
  cell(10, () => { el(0, 0, 36, 46, ink); el(0, 6, 26, 33, '#8a3033'); });
  cell(11, () => line(17, () => { g.moveTo(-34, 0); g.lineTo(34, 0); }));
  cell(12, () => line(16, () => { g.moveTo(-58, 6); for (let i = 0; i < 4; i++) g.quadraticCurveTo(-58 + 29 * i + 14, i % 2 ? 40 : -32, -58 + 29 * (i + 1), 6); }));
  cell(13, () => line(16, () => { g.moveTo(-50, -10); g.quadraticCurveTo(-25, 34, 0, -8); g.quadraticCurveTo(25, 34, 50, -10); })); // ω
  // ほっぺ
  cell(14, () => { const q = g.createRadialGradient(0, 0, 8, 0, 0, 92); q.addColorStop(0, 'rgba(255,110,120,.78)'); q.addColorStop(0.55, 'rgba(255,120,125,.45)'); q.addColorStop(1, 'rgba(255,130,130,0)'); el(0, 0, 96, 96, q); });
  cell(15, () => { g.scale(1, 0.8); const p = () => { g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(60, -40, 50, 30, 0, 44); g.bezierCurveTo(-50, 30, -60, -40, 0, -34); }; g.fillStyle = '#f2a49a'; p(); g.fill(); el(-12, -14, 14, 8, 'rgba(255,255,255,.55)'); }); // はな
  // 殻のすきまから のぞく目
  cell(16, () => { g.fillStyle = '#2b1713'; g.beginPath(); [[-94, -8], [-70, -40], [-52, -30], [-30, -52], [-6, -34], [18, -54], [40, -32], [64, -44], [94, -4], [72, 34], [48, 24], [26, 46], [0, 30], [-24, 48], [-46, 26], [-70, 36]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill(); for (const x of [-34, 34]) { el(x, -2, 23, 26, '#fff'); el(x + 2, 0, 13, 15, ink); el(x - 3, -6, 5, 6, '#fff'); } });
  cell(17, () => { g.fillStyle = '#2b1713'; g.beginPath(); [[-94, -8], [-70, -40], [-52, -30], [-30, -52], [-6, -34], [18, -54], [40, -32], [64, -44], [94, -4], [72, 34], [48, 24], [26, 46], [0, 30], [-24, 48], [-46, 26], [-70, 36]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill(); for (const x of [-34, 34]) line(9, () => { g.moveTo(x - 20, 0); g.lineTo(x + 20, 0); }, '#fff'); });
  // ばんそうこう
  cell(18, () => { g.rotate(-0.5); g.fillStyle = '#ffd9b8'; g.beginPath(); g.roundRect(-88, -30, 176, 60, 30); g.fill(); g.fillStyle = '#fff3e4'; g.beginPath(); g.roundRect(-34, -30, 68, 60, 6); g.fill(); for (const x of [-68, -52, 52, 68]) for (const y of [-12, 12]) el(x, y, 4, 4, '#e0a684'); line(5, () => { g.roundRect(-88, -30, 176, 60, 30); }, '#e7ad88'); });
  cell(19, () => line(20, () => { g.moveTo(-52, 12); g.quadraticCurveTo(0, 40, 52, 12); g.moveTo(-34, 26); g.lineTo(-44, 46); g.moveTo(34, 26); g.lineTo(44, 46); })); // すやすや
  cell(20, () => { g.fillStyle = '#ff5f7c'; g.beginPath(); g.moveTo(0, 66); g.bezierCurveTo(-110, -10, -62, -92, 0, -36); g.bezierCurveTo(62, -92, 110, -10, 0, 66); g.fill(); el(-32, -30, 14, 10, 'rgba(255,255,255,.8)', -0.6); });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export const faceMat = (tex) => { const m = new MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.customProgramCacheKey = () => 'face'; m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iK;varying float vA;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+.13,1.);gl_Position.z=q.z/q.w*gl_Position.w;}').replace('#include <uv_vertex>', `#include <uv_vertex>\nvA=iK.z;vMapUv=(vec2(iK.w>.5?1.-uv.x:uv.x,uv.y)+vec2(iK.x,${N - 1}.-iK.y))/${N}.;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=vA;if(diffuseColor.a<.02)discard;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.28;'); }; return m; };

// ── 池
export const water = () => inject(new MeshStandardMaterial({ roughness: 0.06, transparent: true, color: 0xffffff }), 'water', {
  vh: 'varying vec3 vW;varying float vE;attribute float aE;', vb: 'vW=(modelMatrix*vec4(position,1.)).xyz;vE=aE;', fh: 'varying vec3 vW;varying float vE;uniform vec4 uRip[6];', uni: { uRip: U.rip = { value: Array.from({ length: 6 }, () => new Vector4(0, 0, -99, 0)) } },
  fc: /*glsl*/`float e=vE+.035*sin(vW.x*5.+uT*1.2)+.025*sin(vW.z*8.-uT*1.6);diffuseColor.rgb=mix(vec3(.045,.42,.55),vec3(.26,.78,.76),smoothstep(.25,.95,e));
float fo=smoothstep(.9,.965,e)*(.75+.25*sin(vW.x*9.+vW.z*7.+uT*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,1.,.98),fo*.8);diffuseColor.a=mix(.93,1.,fo);`,
  fn: /*glsl*/`{vec2 g=vec2(0.);g+=.05*vec2(cos(vW.x*5.+uT*1.7+vW.z*2.),cos(vW.z*6.-uT*1.3+vW.x));g+=.03*vec2(cos(vW.x*13.-uT*2.4),cos(vW.z*11.+uT*2.));
for(int i=0;i<6;i++){float a=uT-uRip[i].z;if(a<2.2){vec2 d=vW.xz-uRip[i].xy;float q=length(d);float w=sin(q*15.-a*16.)*exp(-pow((q-a*1.35)*3.2,2.))*exp(-a*1.4)*uRip[i].w;g+=d/max(q,.02)*w*.9;}}
normal=normalize((viewMatrix*vec4(normalize(vec3(-g.x,1.,-g.y)),0.)).xyz);}` });

// ── 空（遠景はこの一枚に描く）と、つや用の環境光
export const skyMat = () => new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { a: { value: new Color(0x5db7f0) }, b: { value: new Color(0xcdeefb) }, c: { value: new Color(0xfff0cf) }, st: { value: 0 }, uT: U.t },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: /*glsl*/`varying vec3 d;uniform vec3 a,b,c;uniform float st,uT;${NOISE}
void main(){vec3 n=normalize(d);float h=n.y+.44;vec3 k=mix(c,b,smoothstep(-.01,.045,h));k=mix(k,a,smoothstep(.03,.15,h));k=mix(k,c*vec3(.42,.66,.2),smoothstep(-.12,-.2,h));
if(st>0.){vec3 g=n*46.,i=floor(g),q=h33(i);float s=smoothstep(.16*q.y+.04,0.,length(g-i-.5-(q-.5)*.6))*step(.8,q.z);k+=st*s*(.6+.4*sin(uT*2.+q.x*40.))*vec3(1.,.95,.8);}
gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
export function makeEnv(renderer) {
  const s = new Scene(), dome = new Mesh(new SphereGeometry(20, 32, 24), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: /*glsl*/`varying vec3 d;void main(){vec3 n=normalize(d);vec3 k=mix(vec3(.42,.55,.26),vec3(.86,.93,.98),smoothstep(-.12,.1,n.y));k=mix(k,vec3(.42,.68,1.),smoothstep(.1,.8,n.y));k=mix(k,vec3(.3,.36,.18),smoothstep(-.1,-.7,n.y));gl_FragColor=vec4(k*.95,1.);}` }));
  s.add(dome);
  const p = (x, y, z, w, h, c, i) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(-6, 9, 6, 6, 5, 0xfff1d8, 9); p(8, 6, 3, 2.4, 6, 0xe8f4ff, 4); p(2, 3, -10, 10, 3, 0xffe6c8, 1.6);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.025).texture; g.dispose(); return t;
}
export { FrontSide, DoubleSide };

// 巣の「あと何個」：すきとおった たまごの形
export const ghostMat = () => new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying float y;uniform float k;void main(){float f=1.-clamp(dot(normalize(n),normalize(v)),0.,1.);float a=mix(.2,.34,k)+mix(.6,.75,k)*smoothstep(.35,.95,f);gl_FragColor=vec4(mix(vec3(1.,.97,.88),vec3(1.,.93,.6),k*.6),a);}' });
