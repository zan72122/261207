// 描画の土台：空・光・海・地形・台座・仕上げ
import * as THREE from 'three';
import { P, G, T, U, merge, uber, aoY } from './geo.js';
import { ok, lerp, clamp, ss, noise, rng, TAU } from './util.js';
import { TH, TN, TS, EL, E, HW, ground, onBridge, pathDist, CROSS, HOUSES, pol, SW, NODES, seaMask, top, LEVER } from './land.js';

// ── 時間帯の色。0=昼 .45=夕方のはじめ .72=たそがれ 1=星空
const KEY = [
  { t: 0, top: ok(.70, .13, 245), mid: ok(.86, .075, 225), bot: ok(.94, .055, 20), sun: ok(.97, .055, 88), si: 3.3, ei: .82, dir: [-.6, .95, .55], night: 0, sea: ok(.70, .115, 215), deep: ok(.52, .12, 240), exp: .95 },
  { t: .45, top: ok(.66, .11, 262), mid: ok(.82, .10, 45), bot: ok(.90, .085, 75), sun: ok(.86, .125, 66), si: 3.3, ei: .72, dir: [-.85, .62, .45], night: .15, sea: ok(.66, .10, 225), deep: ok(.46, .12, 262), exp: .98 },
  { t: .72, top: ok(.38, .13, 288), mid: ok(.62, .16, 350), bot: ok(.76, .14, 45), sun: ok(.74, .15, 32), si: 1.8, ei: .8, dir: [-.95, .5, .35], night: .65, sea: ok(.48, .11, 262), deep: ok(.33, .12, 280), exp: 1.05 },
  { t: 1, top: ok(.19, .075, 275), mid: ok(.31, .11, 285), bot: ok(.45, .12, 320), sun: ok(.80, .075, 262), si: 1.9, ei: .95, dir: [-.55, .9, .5], night: 1, sea: ok(.36, .10, 255), deep: ok(.24, .09, 270), exp: 1.12 },
];
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}';
const HASH = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}';

export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.world = new THREE.Group(); this.scene.add(this.world);
    this.cam = new THREE.PerspectiveCamera(27, 4 / 3, 12, 90);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 5; sc.far = 60; this.sun.shadow.normalBias = .035; this.sun.shadow.bias = -.0004; this.sun.shadow.radius = 2.2;
    this.scene.add(this.sun, this.sun.target);
    this.T = 0; this.night = 0; this.exposure = 1; this.pr = Math.min(1.75, window.devicePixelRatio || 1); this.prMax = this.pr;
    this.buildSky(); this.buildPost(); this.buildSea(); this.buildLand(); this.buildTray(); this.setTime(0, true); this.resize();
  }
  buildSky() {
    const u = this.skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, night: U.uNight, t: U.uTime, asp: { value: 1.33 }, par: { value: 0 }, uFlash: U.uFlash };
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `varying vec2 vUv;uniform vec3 top,mid,bot,sunC,uFlash;uniform float night,t,asp,par;${HASH}
      void main(){vec2 p=vec2((vUv.x-.5)*asp,vUv.y);float y=vUv.y;
        vec3 c=mix(bot,mid,smoothstep(0.,.42,y));c=mix(c,top,smoothstep(.34,1.05,y));
        // 月（夜）と太陽のにじみ（夕方）
        vec2 mp=p-vec2(-.50*asp/1.333*1.05,.875);float md=length(mp);
        float moon=smoothstep(.050,.0475,md)*(1.-smoothstep(.052,.046,length(mp-vec2(.024,.014))));
        c+=vec3(1.,.93,.74)*(moon*2.2+.16*exp(-md*9.))*night;
        // 星：大きさと色のちがう3層がまたたく
        for(int k=0;k<3;k++){float s=mix(15.,34.,float(k)/2.);vec2 q=p*s+vec2(par*(2.+float(k)),float(k)*9.);vec2 id=floor(q),f=fract(q)-.5;float r=h21(id+float(k)*17.);vec2 o=(vec2(h21(id+3.1),h21(id+8.7))-.5)*.6;float d=length(f-o);
          float tw=.65+.35*sin(t*(1.+r*2.5)+r*40.);float st=step(.72,r)*smoothstep(.045+.06*r*r,.0,d)*tw;c+=mix(vec3(1.,.86,.62),vec3(.72,.85,1.),h21(id+1.7))*st*night*(1.5-.35*float(k))*smoothstep(.0,.25,y);}
        // 天の川
        float mw=exp(-pow((p.y-.80-p.x*.28)*5.5,2.))*fbm(p*5.+3.);c+=vec3(.32,.26,.52)*mw*night*.55;
        // やわらかい雲
        vec2 cp=vec2(p.x*1.6+t*.006+par*.3,y*3.4);float cl=smoothstep(.50,.86,fbm(cp*1.5)+.10*sin(y*7.));
        vec3 cc=mix(vec3(1.),sunC,.5)*mix(1.,.20,night);c=mix(c,mix(c,cc,.62),cl*mix(.75,.35,night));
        c+=uFlash*.25;gl_FragColor=vec4(c,1.);}` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -1000; this.scene.add(this.sky);
    // 映り込み・間接光用の小さな空
    this.envU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunC: { value: new THREE.Color() } };
    this.envScene = new THREE.Scene(); this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: this.envU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 top,mid,bot,sunC;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(mid,top,pow(n.y,.6)):mix(mid,bot,pow(-n.y,.5))*mix(1.,.55,-n.y);c+=sunC*2.6*smoothstep(.86,.98,dot(n,normalize(vec3(-.6,.7,.45))));c+=vec3(1.,.95,.9)*.7*smoothstep(.93,.99,dot(n,normalize(vec3(.8,.35,.5))));gl_FragColor=vec4(c,1.);}' })));
    this.pm = new THREE.PMREMGenerator(this.r); this.envT = -9;
  }
  setTime(t, force) {
    this.T = t; let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1].t) i++; const a = KEY[i], b = KEY[i + 1], k = ss(0, 1, clamp((t - a.t) / (b.t - a.t)));
    const c = (o, n) => o.copy(a[n]).lerp(b[n], k), S = this.skyU; c(S.top.value, 'top'); c(S.mid.value, 'mid'); c(S.bot.value, 'bot'); c(S.sunC.value, 'sun');
    c(this.sun.color, 'sun'); this.sun.intensity = lerp(a.si, b.si, k); this.scene.environmentIntensity = lerp(a.ei, b.ei, k); this.exposure = lerp(a.exp, b.exp, k); this.night = U.uNight.value = lerp(a.night, b.night, k);
    this.sun.position.set(...a.dir.map((v, j) => lerp(v, b.dir[j], k))).normalize().multiplyScalar(30); c(this.seaU.sea.value, 'sea'); c(this.seaU.deep.value, 'deep');
    if (force || Math.abs(t - this.envT) > .05 || (t !== this.envT && (t === 0 || t === 1))) { this.envT = t; const q = this.envU; q.top.value.copy(S.top.value); q.mid.value.copy(S.mid.value); q.bot.value.copy(ok(.74, .06, 80)).lerp(S.bot.value, .45).multiplyScalar(lerp(1, .5, this.night)); q.sunC.value.copy(S.sunC.value); const old = this.envRT; this.envRT = this.pm.fromScene(this.envScene, .03, .1, 50, { size: 64 }); this.scene.environment = this.envRT.texture; old?.dispose(); }
  }
  buildPost() {
    const mk = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.Camera();
    this.down = mk('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec4 s=texture2D(t,vUv)*4.;s+=texture2D(t,vUv+px*vec2(1,1))+texture2D(t,vUv+px*vec2(-1,1))+texture2D(t,vUv+px*vec2(1,-1))+texture2D(t,vUv+px*vec2(-1,-1));gl_FragColor=min(s/8.,vec4(12.));}', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.up = mk('varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec4 s=vec4(0.);s+=texture2D(t,vUv+px*vec2(-1,0))+texture2D(t,vUv+px*vec2(1,0))+texture2D(t,vUv+px*vec2(0,1))+texture2D(t,vUv+px*vec2(0,-1));s*=2.;s+=texture2D(t,vUv+px)+texture2D(t,vUv-px)+texture2D(t,vUv+px*vec2(1,-1))+texture2D(t,vUv+px*vec2(-1,1));s/=12.;gl_FragColor=mix(texture2D(b,vUv),s,k);}', { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .62 } });
    this.comp = mk(`varying vec2 vUv;uniform sampler2D t,bl,sm;uniform float ex,night;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec3 c=texture2D(t,vUv).rgb;vec3 b=texture2D(bl,vUv).rgb,s=texture2D(sm,vUv).rgb;
        float f=smoothstep(.30,.56,abs(vUv.y-.47));c=mix(c,s,f*.85);
        c=mix(c,b,.05+.05*night)+max(b-.75,0.)*(.28+.42*night);
        vec2 q=vUv-.5;c*=mix(vec3(1.),vec3(.80,.76,.90),smoothstep(.32,.85,length(q)));
        c=aces(c*ex*1.32);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.13);
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, bl: { value: null }, sm: { value: null }, ex: { value: 1 }, night: U.uNight });
  }
  resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight); this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false);
    const W = Math.floor(w * this.pr), H = Math.floor(h * this.pr), o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    [this.rt, ...(this.dn || []), ...(this.us || [])].forEach(q => q?.dispose());
    this.rt = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: 4 }); this.dn = []; this.us = [];
    for (let i = 1; i <= 6; i++) { const a = Math.max(2, W >> i), b = Math.max(2, H >> i); this.dn.push(new THREE.WebGLRenderTarget(a, b, o)); if (i < 6) this.us.push(new THREE.WebGLRenderTarget(a, b, o)); }
    this.cam.aspect = w / h; this.skyU.asp.value = w / h; this.dirty = true;
  }
  blit(m, to) { this.qm.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  render() {
    const r = this.r; r.info.reset(); r.setRenderTarget(this.rt); r.render(this.scene, this.cam); let src = this.rt;
    for (const d of this.dn) { this.down.uniforms.t.value = src.texture; this.down.uniforms.px.value.set(1 / src.width, 1 / src.height); this.blit(this.down, d); src = d; }
    for (let i = this.us.length - 1; i >= 0; i--) { const u = this.up.uniforms; u.t.value = src.texture; u.b.value = this.dn[i].texture; u.px.value.set(1 / src.width, 1 / src.height); u.k.value = i === 0 ? .8 : .62; this.blit(this.up, this.us[i]); src = this.us[i]; }
    const c = this.comp.uniforms; c.t.value = this.rt.texture; c.bl.value = this.us[1].texture; c.sm.value = this.dn[1].texture; c.ex.value = this.exposure; this.blit(this.comp, null);
  }
  buildSea() {
    const n = TN + 1, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = clamp((TH[i] + 1.75) / 2.55) * 255; d[i * 4 + 3] = 255; }
    const tx = new THREE.DataTexture(d, n, n); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true;
    this.seaU = { hm: { value: tx }, sea: { value: new THREE.Color() }, deep: { value: new THREE.Color() } };
    const m = new THREE.MeshStandardMaterial({ roughness: .16, metalness: 0, envMapIntensity: 1.1 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.seaU, { uTime: U.uTime, uNight: U.uNight, uFlash: U.uFlash });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position.xz;transformed.y+=.035*sin(position.x*1.3+uTime*1.1)+.035*sin(position.z*1.7-uTime*.9);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP;uniform float uTime,uNight;uniform sampler2D hm;uniform vec3 sea,deep,uFlash;${HASH}
        float wv(vec2 p){return sin(p.x*2.1+uTime*.9+1.7*sin(p.y*.9+uTime*.3))+sin(p.y*2.7-uTime*1.1+1.3*sin(p.x*1.3))+.7*vn(p*3.+uTime*.35)+.35*vn(p*8.-uTime*.6);}`)
        .replace('#include <color_fragment>', `float dep=.0-(texture2D(hm,vP/${(TS * 2).toFixed(1)}+.5).r*2.55-1.75);
          float edge=smoothstep(11.6,13.4,length(vP));dep=max(dep,edge*1.4);
          vec3 w=mix(sea*1.25+vec3(.02,.06,.03),sea,smoothstep(.0,.6,dep));w=mix(w,deep,smoothstep(.5,1.6,dep)*.75);
          vec2 cu=vP*1.7+vec2(.3*sin(uTime*.5+vP.y),.3*cos(uTime*.4+vP.x));float ca=pow(1.-abs(2.*vn(cu+uTime*.12)-1.),5.)*.5+pow(1.-abs(2.*vn(cu*1.9-uTime*.1)-1.),6.)*.4;w+=sea*ca*.35*(1.-.5*uNight);
          float nz=vn(vP*4.+uTime*.2)*.13;float ph=dep*5.5-uTime*.55;float foam=smoothstep(.10,.03,dep-nz*.5)+smoothstep(.80,.97,sin(ph*2.)*.5+.5)*smoothstep(.75,.12,dep)*step(.42,vn(vP*3.2+floor(ph/3.14)*7.))*.65;
          foam+=smoothstep(.12,.0,abs(length(vP)-13.34)-nz)*.6;
          diffuseColor.rgb=mix(w,vec3(.93,.97,1.),clamp(foam,0.,1.)*.8);`)
        .replace('#include <normal_fragment_maps>', 'float e0=wv(vP);vec2 gr=vec2(wv(vP+vec2(.05,0.))-e0,wv(vP+vec2(0.,.05))-e0);normal=normalize(normal+(viewMatrix*vec4(-gr.x*.55,0.,-gr.y*.55,0.)).xyz);')
        .replace('#include <emissivemap_fragment>', 'float gl=pow(max(0.,vn(vP*9.+vec2(uTime*.7,-uTime*.5))*vn(vP*7.-uTime*.6)),14.)*(46.-16.*uNight);totalEmissiveRadiance+=mix(vec3(1.,.97,.85)*.7,vec3(.65,.78,1.),uNight)*gl+uFlash*.6;');
    };
    const g = new THREE.RingGeometry(.1, 13.45, 96, 32); g.rotateX(-Math.PI / 2); const s = new THREE.Mesh(g, m); s.receiveShadow = true; this.world.add(s); this.sea = s;
  }
  buildLand() {
    // 街灯の置き場所（夜の明かりだまりは頂点に焼き込む）
    const o = {}, R = rng(5); this.lamps = [];
    for (const e of EL) for (let s = 1.1; s < e.len - .8; s += .2) { const last = this.lamps.reduce((b, l) => Math.min(b, Math.hypot(l.x - (e.at(s, .98, o), o.x), l.z - o.z)), 99); if (last < 4.1) continue; for (const lat of [.98, -.98]) { e.at(s, lat, o); if (onBridge(e, s, .7) || pathDist(o.x, o.z, e) < .95 || HOUSES.some(h => Math.hypot(h.x - o.x, h.z - o.z) < 1.35 || (h.edge === e && Math.abs(h.js - s) < .9 && h.lat * lat > 0)) || ground(o.x, o.z) < .5 || Math.abs(ground(o.x + .2, o.z) - ground(o.x - .2, o.z)) > .16 || Math.abs(ground(o.x, o.z + .2) - ground(o.x, o.z - .2)) > .16 || Math.hypot(o.x - LEVER.x, o.z - LEVER.z) < 1.1) continue; this.lamps.push({ x: o.x, z: o.z, y: ground(o.x, o.z), s, e }); break; } }
    this.lights = [...this.lamps.map(l => ({ x: l.x, y: l.y + 1.3, z: l.z, k: 1 })), ...HOUSES.map(h => ({ x: h.x + Math.sin(h.yaw) * 1.15, y: h.y + .7, z: h.z + Math.cos(h.yaw) * 1.15, k: .9 })), { x: 0, y: 4.6, z: 0, k: 2.4 }];
    const n = TN + 1, cs = 2 * TS / TN, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), fx = new Float32Array(n * n * 3), mt = new Float32Array(n * n * 2), H = (i, j) => TH[clamp(i, 0, TN) + clamp(j, 0, TN) * n];
    const g1 = ok(.80, .145, 128), g2 = ok(.72, .14, 138), g3 = ok(.86, .13, 115), sand = ok(.90, .06, 85), wet = ok(.80, .06, 80), rock = ok(.70, .045, 60), rock2 = ok(.80, .05, 75), bed = ok(.72, .06, 190), c = new THREE.Color();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = i + j * n, x = -TS + i * cs, z = -TS + j * cs, h = TH[k]; pos.set([x, h, z], k * 3); const a = H(i - 1, j) - H(i + 1, j), b = H(i, j - 1) - H(i, j + 1), l = Math.hypot(a, 2 * cs, b); nor.set([a / l, 2 * cs / l, b / l], k * 3);
      const nz = noise(x * .9 + 3, z * .9 + 7), nz2 = noise(x * 3 + 30, z * 3 + 70), ny = 2 * cs / l; c.copy(g1).lerp(nz > .5 ? g3 : g2, Math.abs(nz - .5) * 1.7); c.lerp(g2, (nz2 - .5) * .35 + .1);
      const sd = 1 - ss(.42, .66, h + (nz - .5) * .15); c.lerp(sand, sd); c.lerp(wet, 1 - ss(.0, .22, h)); c.lerp(bed, 1 - ss(-.9, -.1, h));
      const st = (1 - ss(.62, .80, ny)) * ss(.0, .3, h); c.lerp(nz2 > .5 ? rock2 : rock, st * .95);
      let ao = 1; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [4, 4], [-4, 4], [4, -4], [-4, -4]]) ao -= clamp((H(i + dx, j + dz) - h) * .16, 0, .09); for (const q of HOUSES) ao -= .38 * (1 - ss(.75, 1.55, Math.hypot(x - q.x, z - q.z)));
      ao -= .3 * (1 - ss(.9, 1.7, Math.hypot(x, z))); { const d = Math.hypot(x - CROSS.x, z - CROSS.z); if (h < 1.4) ao -= .3 * (1 - ss(.8, 2, d)); }
      col.set([c.r, c.g, c.b], k * 3); fx.set([0, this.lampAt(x, h, z), clamp(ao, .3, 1)], k * 3); mt.set([h < .2 ? .55 : .92, 0], k * 2);
    }
    const idx = []; for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = -TS + (i + .5) * cs, z = -TS + (j + .5) * cs; if (Math.hypot(x, z) > 13.3) continue; const a = i + j * n; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 2)); g.setIndex(idx);
    this.clay = uber(); const m = new THREE.Mesh(g, this.clay); m.receiveShadow = true; m.castShadow = true; m.name = 'land'; this.world.add(m); this.land = m;
    this.buildPaths();
  }
  lampAt(x, y, z) { let s = 0; for (const l of this.lights) { const d2 = (l.x - x) ** 2 + (l.y - y) ** 2 * .8 + (l.z - z) ** 2; s += l.k * .62 / (1 + d2 * .75) * Math.max(0, 1 - d2 / 22); } return Math.min(1.4, s); }
  // 道：接地計算と同じサンプル列・同じ三角形で張る。まるい光の点が進む向きに流れる
  buildPaths() {
    this.paths = {}; this.beatU = { value: 0 };
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const q = cv.getContext('2d'), R = rng(9); q.roundRect ||= q.rect; q.fillStyle = '#d8bfa4'; q.fillRect(0, 0, 256, 256);
    // 丸石の模様（継ぎ目なし）
    for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) { const w = 256 / 5, h = 256 / 6, x = (k + (r % 2 ? .5 : 0)) * w, y = r * h, t = R(), L = 84 + R() * 11; for (const ox of [0, -256]) { q.fillStyle = `hsl(${30 + t * 16},${38 + t * 16}%,${L}%)`; q.beginPath(); q.roundRect(x + ox + 3.5, y + 3.5, w - 7, h - 7, 13); q.fill(); q.fillStyle = 'rgba(255,255,255,.28)'; q.beginPath(); q.roundRect(x + ox + 8, y + 6, w - 20, h * .3, 7); q.fill(); } }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; const lat = [-HW - .05, -HW, -.21, .21, HW, HW + .05], o = {};
    EL.forEach((e, ei) => {
      const pos = [], nor = [], uv = [], lm = [], idx = [], n = e.n + 1;
      for (let i = 0; i < n; i++) { const nx = -e.tz[i], nz = e.tx[i], i0 = Math.max(0, i - 1), i1 = Math.min(e.n, i + 1), sl = (e.y[i1] - e.y[i0]) / ((i1 - i0) * e.ds), k = 1 / Math.hypot(sl, 1); lat.forEach((l, j) => { const x = e.x[i] + nx * l, z = e.z[i] + nz * l, ed = j === 0 || j === 5; pos.push(x, e.y[i] - (ed ? .16 : 0), z); nor.push(-e.tx[i] * sl * k + (ed ? nx * Math.sign(l) : 0), k, -e.tz[i] * sl * k + (ed ? nz * Math.sign(l) : 0)); uv.push(l, i * e.ds); lm.push(this.lampAt(x, e.y[i], z)); }); }
      for (let i = 0; i < n - 1; i++) { if (e.gate && i * e.ds >= e.gate.s0 - 1e-6 && (i + 1) * e.ds <= e.gate.s1 + 1e-6) continue; for (let j = 0; j < 5; j++) { const a = i * 6 + j; idx.push(a, a + 1, a + 6, a + 1, a + 7, a + 6); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('lm', new THREE.Float32BufferAttribute(lm, 1)); g.setIndex(idx);
      const on = { value: 1 }, off = { value: 0 }, m = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -.5 - ei * .25, polygonOffsetUnits: -1 - ei });
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, { uOn: on, uOff: off, cob: { value: tx }, uTime: U.uTime, uNight: U.uNight, uLamp: U.uLamp, uBeat: this.beatU });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lm;varying vec2 vS;varying float vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=uv;vL=lm;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;varying float vL;uniform float uOn,uOff,uTime,uNight,uBeat;uniform vec3 uLamp;uniform sampler2D cob;')
          .replace('#include <color_fragment>', 'vec3 cb=texture2D(cob,vS*vec2(.8,.8)+.5).rgb;float ax=abs(vS.x);diffuseColor.rgb=mix(cb*vec3(1.,.93,.86),vec3(.93,.80,.62),smoothstep(.50,.53,ax));diffuseColor.rgb*=1.-.18*smoothstep(.47,.5,ax)*(1.-smoothstep(.5,.53,ax));')
          .replace('#include <emissivemap_fragment>', `float st=vS.y+uOff;vec2 dq=vec2(vS.x,(fract(st/.8)-.5)*.8);float dd=smoothstep(.17,.12,length(dq));float pu=pow(.5+.5*cos(6.2832*(floor(st/.8)/6.-uBeat*.25)),5.);
            diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.55,.5),vec3(1.,.62,.12),uOn),dd*mix(.30,1.,uOn));totalEmissiveRadiance+=vec3(1.,.66,.18)*dd*uOn*(.45+pu*2.6)*(1.+uNight*.6)+diffuseColor.rgb*uLamp*vL*uNight*1.5;`);
      };
      m.customProgramCacheKey = () => 'path';
      const me = new THREE.Mesh(g, m); me.receiveShadow = true; me.name = 'path-' + e.id; this.world.add(me); this.paths[e.id] = { mesh: me, on, off };
    });
  }
  buildTray() {
    // オルゴールの台座。真ちゅうの歯車のふちが、まわすための持ち手
    const wood = ok(.52, .10, 45), woodL = ok(.63, .11, 55), br = ok(.80, .13, 82), brD = ok(.68, .13, 72), l = [], stripe = (x, y, z) => { const a = Math.atan2(z, x), k = noise(a * 14 + 40, y * 9); return wood.clone().lerp(woodL, k); };
    l.push(P(G.lathe([[13.2, -3.1], [14.2, -3.0], [14.75, -2.5], [14.65, -1.5], [14.95, -.55], [15.15, -.2]], 96), stripe, { r: .5, ao: (x, y) => ss(-3.4, -1, y) * .5 + .5 }));
    l.push(P(G.lathe([[14.62, -2.45], [14.92, -2.4], [14.96, -2.2], [14.66, -2.15]], 96), br, { r: .3, m: .55, l: .1 }));
    l.push(P(G.lathe([[14.8, -.36], [15.3, -.34], [15.5, -.22], [15.5, .18], [15.35, .30], [14.7, .34], [14.44, .3], [14.32, .16], [14.3, -.5]], 128), br, { r: .3, m: .55, l: .1 }));
    l.push(P(G.lathe([[14.3, -3.3], [11, -3.4], [0, -3.4]], 48), wood, { r: .7, ao: () => .4 }));
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; l.push(P(G.box(.5, .42, .62, .09, 2), brD, { r: .34, m: .55, l: .1, at: [Math.cos(a) * 15.62, -.03, Math.sin(a) * 15.62], rot: [0, -a, 0] })); }
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * TAU; const x = Math.cos(a) * 14.86, z = Math.sin(a) * 14.86; l.push(P(G.ext(star(5, .22, .11), .07, .02), ok(.93, .08, 90), { r: .35, m: .2, at: [x, -1.05, z], rot: [0, Math.PI / 2 - a, 0] })); }
    const tg = merge(l), pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z), k = r > .01 ? (r - 1) / r : 1; pa.setX(i, x * k); pa.setZ(i, z * k); } const m = new THREE.Mesh(tg, this.clay); m.castShadow = false; m.receiveShadow = true; m.name = 'tray'; this.world.add(m); this.tray = m;
    // ふちの宝石＝16分音符。今の拍のところが光る
    const N = 32, jm = this.jewMat = uber(); const jg = P(G.sph(.17, 14, 8), new THREE.Color(1, 1, 1), { r: .12, m: .1, e: -.35, at: [0, 0, 0], s: [1, .55, 1] }), j = new THREE.InstancedMesh(jg, jm, N), M = new THREE.Matrix4();
    this.jewC = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; M.makeTranslation(Math.cos(a) * 13.98, .33, Math.sin(a) * 13.98); j.setMatrixAt(i, M); const c = ok(.74, .16, (i * 360 / 8 + 20) % 360); this.jewC.push(c); j.setColorAt(i, c); } j.frustumCulled = false; this.world.add(j); this.jewels = j; this.jewV = new Float32Array(N);
  }
  jewelBeat(step, dt) { const c = new THREE.Color(); this.jewels.instanceColor.needsUpdate = true; const k = ((Math.floor(step) % 16) + 16) % 16; for (let i = 0; i < 32; i++) { this.jewV[i] = i % 16 === k ? 1 : Math.max(0, this.jewV[i] - dt * 3); c.copy(this.jewC[i]).multiplyScalar(.8 + this.jewV[i] * 2.4); this.jewels.setColorAt(i, c); } }
}
function star(n, R, r) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }
