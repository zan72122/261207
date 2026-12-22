// 部屋そのもの：床・壁・空・光
import { Mesh, PlaneGeometry, MeshStandardMaterial, ShaderMaterial, Group, SpotLight, DirectionalLight, HemisphereLight, CanvasTexture, Vector4, Vector3, Color, Scene, SphereGeometry, BackSide, PMREMGenerator, BoxGeometry, MeshBasicMaterial, CylinderGeometry } from 'three';
import { NOISE, G, NGL, DEFORM } from './shader.js';
export const NOCC = 26;
export const occ = { value: Array.from({ length: NOCC }, () => new Vector4(0, 0, 0, 0)) };
export const RX = 3.75, ZB = -2.75, ZF = 5.2, HT = 4.35;
const amb = { value: new Color(1, 1, 1) };

function surf(kind) {
  const m = new MeshStandardMaterial({ roughness: 0.7 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, { uOcc: occ, uAmb: amb });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + `varying vec3 vW; uniform vec4 uOcc[${NOCC}]; uniform vec4 uGp[${NGL}]; uniform vec3 uGc[${NGL}]; uniform float uT; float rg,cut; vec3 emi;
      float starD(vec2 p,float s){ float a=atan(p.x,p.y),n=.6283185; a=abs(mod(a+n,2.*n)-n); return length(p)*cos(a)-s*mix(.48,1.,smoothstep(.62,.0,a)*.9); }`)
      .replace('#include <color_fragment>', kind === 'floor' ? `
        float px=vW.x/.42; float id=floor(px); float off=h31(vec3(id,3.,1.))*2.4; float pz=(vW.z+off)/1.9; float id2=floor(pz); float rn=h31(vec3(id,id2,7.));
        vec2 f=vec2(fract(px),fract(pz)); float gap=min(min(f.x,1.-f.x)*.42,min(f.y,1.-f.y)*1.9); cut=smoothstep(.0,.012,gap);
        float gr=vn(vec3(vW.x*34.+rn*9.,vW.z*2.6,rn*20.)), gr2=vn(vec3(vW.x*9.,vW.z*1.1,rn*30.));
        vec3 c=mix(vec3(.50,.235,.105),vec3(.66,.36,.18),rn); c*=.72+.34*gr+.22*gr2; c*=mix(.38,1.,cut); rg=.42+.25*gr;
        float ao=smoothstep(-.1,1.1,vW.z-(${ZB.toFixed(2)}))*.45+.55; ao*=smoothstep(-.1,.9,${RX.toFixed(2)}-abs(vW.x))*.4+.6;
        float oc=1.; for(int i=0;i<${NOCC};i++){ vec4 q=uOcc[i]; if(q.w<=0.) continue; float d=distance(vW.xz,q.xy)/q.z; oc*=1.-q.w*exp(-d*d*1.6); }
        diffuseColor.rgb=c*mix(vec3(.20,.13,.26),vec3(1.),ao*oc);`
        : `float u=${kind === 'back' ? 'vW.x' : 'vW.z'}, y=vW.y; vec3 c; 
        float br=vn(vec3(u*1.1,y*1.1,1.))*.5+vn(vec3(u*26.,y*26.,4.))*.25+.12; c=mix(vec3(.31,.215,.60),vec3(.40,.275,.68),br); c=mix(c,c*vec3(1.14,.98,1.02),smoothstep(1.2,4.2,y)); rg=.88;
        // 金色の星と月の模様
        vec2 g=vec2(u,y-1.2)/.62; float row=floor(g.y); g.x+=mod(row,2.)*.5; vec2 id=floor(g), f=(fract(g)-.5)*.62; float h=h31(vec3(id,2.)); 
        float s= h>.72 ? max(length(f)-.052,.045-length(f-vec2(.026,.012))) : starD(f,h>.36?.042:.022); float pat=smoothstep(.004,-.004,s)*step(1.3,y); c=mix(c,vec3(.86,.60,.26),pat*.8); rg=mix(rg,.35,pat);
        // 腰板
        float w=smoothstep(1.13,1.12,y); float bd=fract(u/.24); float gv=smoothstep(.0,.05,min(bd,1.-bd)); vec3 wc=vec3(.93,.70,.50)*(.90+.14*vn(vec3(u*30.,y*2.,2.)))*mix(.55,1.,gv); float rail=smoothstep(.075,.065,abs(y-1.13)); wc=mix(wc,vec3(1.,.80,.60),rail); wc*=mix(1.,.62,smoothstep(1.045,1.065,y)*(1.-smoothstep(1.065,1.07,y))); wc=mix(wc,vec3(.98,.78,.58),smoothstep(.2,.19,y)); wc*=1.-.4*smoothstep(.02,.0,abs(y-.195));
        c=mix(c,wc,max(w,rail)); rg=mix(rg,.5,max(w,rail)); c*=1.-.30*smoothstep(.10,.0,1.055-y)*step(y,1.055);
        float ao=smoothstep(-.15,.8,y)*.35+.65; ao*=smoothstep(-.1,1.,${HT.toFixed(2)}-y)*.45+.55; ao*=${kind === 'back' ? `smoothstep(-.1,.9,${RX.toFixed(2)}-abs(vW.x))` : `smoothstep(-.1,.9,vW.z-(${ZB.toFixed(2)}))`}*.4+.6;
        diffuseColor.rgb=c*mix(vec3(.26,.18,.38),vec3(1.),ao);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;')
      .replace('#include <emissivemap_fragment>', `emi=vec3(0.); for(int i=0;i<${NGL};i++){ vec3 L=uGp[i].xyz-vW; float d2=dot(L,L); if(uGp[i].w>.001) emi+=diffuseColor.rgb*uGc[i]*(saturate(dot(normal,(viewMatrix*vec4(L,0.)).xyz)*inversesqrt(d2+1e-4))*.8+.2)*uGp[i].w*1.25/(.16+d2*1.25); } totalEmissiveRadiance=emi;`);
  }; m.customProgramCacheKey = () => 'room' + kind; return m;
}

export const skyU = { uDay: { value: 0.3 }, uSun: { value: new Vector3() }, uW: { value: [new Vector4(), new Vector4(), new Vector4(), new Vector4()] }, uPcol: { value: new Color(1, 1, 1) } };
// 窓の外。窓にかけた薬は、そのまま空の性質になる
export function skyMaterial(u) {
  return new ShaderMaterial({ uniforms: { ...u, ...G, ...skyU }, vertexShader: DEFORM + 'varying vec3 p0; void main(){ p0=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(deform(position,0.),1.); }',
    fragmentShader: NOISE + `uniform float uT,uDay; uniform vec4 uW[4]; uniform vec3 uPcol; varying vec3 p0;
    // uW: 0=(光,きら,冷,熱) 1=(毛,透,蜜,柔) 2=(甘,虹,花,うた) 3=(軽,重,いのち,大きさ)
    float fbm(vec2 p){ return vn(vec3(p,uT*.02))*.55+vn(vec3(p*2.1,3.+uT*.03))*.3+vn(vec3(p*4.3,7.))*.15; }
    void main(){ vec2 p=p0.xy; p.y-=.13; // 0..1.3
      p.x+=uW[1].w*.035*sin(p.y*9.+uT*4.)+uW[1].z*.05*sin(p.y*4.+uT*.6); p.y+=uW[1].w*.03*sin(p.x*8.+uT*4.7)+uW[1].z*.10*vn(vec3(p.x*6.,uT*.15,0.));
      float n=clamp(max(uDay,uW[0].x*.95),0.,1.), dusk=exp(-pow((uDay-.5)/.17,2.))*(1.-uW[0].x*.8);
      vec3 top=mix(vec3(.24,.55,1.),vec3(.045,.05,.20),n), bot=mix(vec3(.72,.90,1.),vec3(.20,.16,.42),n); top=mix(top,vec3(.45,.30,.62),dusk*.8); bot=mix(bot,vec3(1.,.56,.36),dusk); vec3 c=mix(bot,top,smoothstep(.1,1.2,p.y));
      c=mix(c,c*mix(vec3(1.),uPcol*1.6,.6),step(.001,uW[0].x+uW[1].x+uW[1].z+uW[1].w+uW[2].x+uW[2].z+uW[3].z)*.55);
      vec3 rb=rainbow((length(p-vec2(0.,-.25))-.75)*2.2); float rbm=smoothstep(.72,.78,length(p-vec2(0.,-.25)))*smoothstep(1.12,1.04,length(p-vec2(0.,-.25))); c=mix(c,rb*1.1,rbm*clamp(uW[2].y+uW[0].w*uW[0].z*2.,0.,1.)*.8);
      // 星
      vec2 q=p*13.; vec2 id=floor(q); vec3 o=h33(vec3(id,1.)); float d=length(fract(q)-.5-.35*(o.xy-.5)); float tw=.55+.45*sin(uT*(1.+o.x*3.)+o.y*6.); c+=vec3(1.,.95,.8)*smoothstep(.13*(.4+o.z)*(1.+uW[0].y),.0,d)*tw*max(n,uW[0].y)*1.8*step(.35-.3*uW[0].y,o.z);
      float sh=fract(uT*.21); vec2 sp=vec2(-.7+sh*2.4,1.25-sh*.9); vec2 sd=p-sp; float along=dot(sd,normalize(vec2(-2.4,.9))), ac=length(sd-along*normalize(vec2(-2.4,.9))); c+=vec3(1.,.95,.8)*smoothstep(.012,0.,ac)*smoothstep(.35,0.,along)*step(0.,along)*uW[0].y*2.2*step(sh,.75);
      // オーロラ（光）
      float au=exp(-pow((p.y-.75-.12*sin(p.x*4.+uT*.4)-.08*sin(p.x*9.-uT*.3))/.2,2.)); c+=mix(vec3(.2,1.,.7),vec3(.7,.4,1.),p.y)*au*uW[0].x*(.6+.4*sin(p.x*30.+uT*.8+sin(p.x*7.)*3.))*.9;
      // 太陽・月
      float R=.13*(1.+uW[3].w*.7); vec2 sc=vec2(.33-.5*uDay*.2,1.0-.75*smoothstep(.0,.55,uDay)+uW[3].x*.05*sin(uT)), mc=vec2(-.28,.35+.62*smoothstep(.55,.85,n)); float sd2=length(p-sc), md=length(p-mc);
      float sun=smoothstep(R,R-.012,sd2)*(1.-n), moon=smoothstep(R*.92,R*.92-.012,md)*smoothstep(.4,.7,n); c+=vec3(1.,.72,.35)*exp(-sd2*3.4)*(1.-n)*.6*(1.+uW[0].w); c=mix(c,mix(vec3(1.35,1.18,.72),vec3(1.5,.72,.3),max(dusk,uW[0].w*.6)),sun); c+=vec3(.6,.65,1.)*exp(-md*4.)*n*.45; c=mix(c,vec3(1.25,1.18,.92)*(.9+.1*vn(vec3(p*20.,1.))),moon);
      // いのち：太陽と月に顔がひらく
      vec2 fc=n>.5?mc:sc; vec2 fp=(p-fc)/R; float ey=smoothstep(.17,.12,length((vec2(abs(fp.x)-.38,fp.y-.08))*vec2(1.,step(.06,fract(uT*.27))*0.+mix(6.,.8,step(.05,fract(uT*.27)))))); float mo=smoothstep(.07,.03,abs(length(fp-vec2(0.,-.05))-.42))*step(fp.y,-.22); c=mix(c,vec3(.25,.12,.3),max(ey,mo)*clamp(uW[3].z*2.,0.,1.)*max(sun,moon));
      // 雲（ふわふわで大きく、重いとたれこめる）
      float cl=smoothstep(.50-.16*uW[1].x-.10*uW[3].y,.72-.10*uW[1].x,fbm(p*vec2(2.2,3.6)*(1.-.35*uW[1].x)+vec2(uT*(.025+.05*uW[3].x),uW[3].y*.3))+.10*smoothstep(1.3,.2,p.y)*0.); vec3 cc=mix(vec3(1.05,1.02,1.),vec3(.34,.32,.58),n*.85); cc=mix(cc,vec3(1.2,.72,.62),dusk*.8); cc=mix(cc,vec3(.62,.58,.72),uW[3].y*.5); cc=mix(cc,vec3(1.1,.75,.85),uW[2].x*.7); c=mix(c,cc,cl*.82);
      // 丘
      float h1=.24+.07*sin(p.x*4.+1.)+.03*sin(p.x*11.), h2=.13+.06*sin(p.x*5.+4.); vec3 g1=mix(vec3(.42,.72,.42),vec3(.10,.15,.30),n*.9), g2=mix(vec3(.30,.60,.34),vec3(.07,.10,.23),n*.9); vec3 snow=mix(vec3(.92,.96,1.),vec3(.40,.45,.72),n*.8); g1=mix(g1,snow,uW[0].z); g2=mix(g2,snow,uW[0].z); g1=mix(g1,vec3(1.,.66,.78),uW[2].x*.7); g2=mix(g2,vec3(.98,.82,.66),uW[2].x*.7);
      vec2 fq=p*22.; vec3 fo=h33(vec3(floor(fq),5.)); float fl=smoothstep(.34,.26,length(fract(fq)-.5-.2*(fo.xy-.5)))*step(fo.z,uW[2].z*.75); vec3 fcx=rainbow(fo.x)*(1.-.5*n); g1=mix(g1,fcx,fl); g2=mix(g2,fcx,fl); c=mix(c,g1,smoothstep(h1+.006,h1-.006,p.y)); c=mix(c,g2,smoothstep(h2+.006,h2-.006,p.y));
      // 雪・花びら
      for(int i=0;i<3;i++){ float fi=float(i); vec2 s=p*(6.+fi*4.)+vec2(sin(uT*.6+fi+p.y*3.)*.3,uT*(.7+.25*fi)); vec3 so=h33(vec3(floor(s),fi+9.)); float sd3=length(fract(s)-.5-.6*(so.xy-.5)); c=mix(c,vec3(1.),smoothstep(.13,.07,sd3)*uW[0].z*step(.3,so.z)*.95); c=mix(c,vec3(1.,.70,.84),smoothstep(.15,.10,sd3)*uW[2].z*step(.62,so.z)*step(so.x,.7)); }
      c=mix(c,vec3(1.,.98,.95),uW[1].y*.0); c*=mix(1.15,.95,n); c*=.86+.14*smoothstep(0.,.06,min(min(p.x+.6,.6-p.x),min(p.y,1.24-p.y)));
      gl_FragColor=vec4(c,1.); }` });
}

export class Room {
  constructor(scene, renderer) {
    const g = (this.g = new Group()); scene.add(g); const add = (w, h, k, f) => { const m = new Mesh(new PlaneGeometry(w, h), surf(k)); m.receiveShadow = true; f(m); g.add(m); return m; };
    add(RX * 2, ZF - ZB, 'floor', m => { m.rotation.x = -Math.PI / 2; m.position.z = (ZF + ZB) / 2; }); add(RX * 2, HT, 'back', m => m.position.set(0, HT / 2, ZB)); add(ZF - ZB, HT, 'side', m => { m.rotation.y = Math.PI / 2; m.position.set(-RX, HT / 2, (ZF + ZB) / 2); }); add(ZF - ZB, HT, 'side', m => { m.rotation.y = -Math.PI / 2; m.position.set(RX, HT / 2, (ZF + ZB) / 2); });
    // 窓の形をした光（木もれ日つき）
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#48404e'; x.fillRect(0, 0, 512, 512); const pane = (a, b, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, 14) : x.rect(a, b, w, h); x.fill(); };
    x.save(); x.translate(256, 256); x.rotate(-0.1); for (const ox of [-215, 25]) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) pane(ox + i * 98, -190 + j * 128, 88, 116); x.restore(); for (let i = 0; i < 46; i++) { x.fillStyle = 'rgba(120,108,118,.5)'; x.beginPath(); x.ellipse(Math.random() * 512, Math.random() * 190, 8 + Math.random() * 15, 5 + Math.random() * 8, Math.random() * 3, 0, 7); x.fill(); }
    for (const o of [6, 4, 2.5, 1.5]) for (const [a, b] of [[o, 0], [-o, 0], [0, o], [0, -o]]) { x.globalAlpha = 0.25; x.drawImage(c, a, b); } x.globalAlpha = 1; // ふちをやわらかく（filter が無い端末でも同じ見た目）
    const tex = new CanvasTexture(c);
    const key = (this.key = new SpotLight(0xffffff, 1, 0, 0.42, 0.25, 0)); key.position.set(-6.2, 8.2, 8.2); key.target.position.set(0.25, 0.7, -0.7); key.map = tex; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 4; key.shadow.camera.far = 20; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.018; key.shadow.radius = 3.5; scene.add(key, key.target);
    this.rim = new DirectionalLight(0xbfd8ff, 0.7); this.rim.position.set(1.5, 3.6, -4); scene.add(this.rim); this.hemi = new HemisphereLight(0xfff0e6, 0x8a5a78, 0.55); scene.add(this.hemi);
    // 映り込み用の小さな部屋
    const e = new Scene(); e.add(new Mesh(new SphereGeometry(9, 32, 16), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 c=mix(vec3(.34,.20,.22),vec3(.52,.46,.72),smoothstep(-.5,.5,p.y)); c+=vec3(.55,.42,.30)*smoothstep(.2,1.,p.y); c+=vec3(.25,.2,.3)*smoothstep(.0,1.,p.z); gl_FragColor=vec4(c,1.); }' })));
    const lb = (x, y, z, w, h, col, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; lb(-4.5, 4, 4, 2.4, 2.8, '#fff0d8', 9); lb(-2.2, 5, 4.5, 1.6, 2.6, '#fff0d8', 7); lb(4.5, 2.5, 3, 1.6, 3, '#cfe2ff', 3); lb(0, 2.2, -6, 2.6, 2.4, '#bfe0ff', 3.2);
    const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0.02).texture; this.scene = scene;
  }
  // tod: 0 昼 → 0.5 夕 → 1 夜
  light(n, W) {
    const dusk = Math.exp(-(((n - 0.5) / 0.2) ** 2)), k = 1 - n; this.key.color.setRGB(1, 0.89 - 0.24 * dusk - 0.1 * n, 0.74 - 0.38 * dusk + 0.34 * n); this.key.intensity = 0.4 + 2.0 * k - 0.25 * dusk; if (n > 0.5) this.key.color.lerp(new Color(0.5, 0.6, 1), (n - 0.5) * 1.5);
    this.rim.color.setRGB(0.68 + 0.3 * dusk, 0.8 - 0.1 * dusk, 1 - 0.3 * dusk); this.rim.intensity = 0.6 - 0.1 * n; this.hemi.intensity = 0.36 - 0.12 * n; this.hemi.color.setRGB(1 - 0.35 * n, 0.93 - 0.2 * n, 0.9 + 0.1 * n); this.scene.environmentIntensity = 0.42 - 0.2 * n;
  }
}
