/* ============================================================
   部品 31  Outdoor  ─ 外の景色と時間（汎用）
     const o = new PARTS.Outdoor({ w:14, h:8 }); o.time = 0(朝) … .5(昼) … 1(夕焼け) … 1.6(星空) … 2(夜明け=朝へ)
   空・雲・星・丘・木立を 1 枚の背景と数本の立体の木で見せる。窓や扉の向こうに置く。
   ============================================================ */
PARTS.Outdoor = class {
  constructor({ w = 14, h = 8, z = -8, seed = 4 } = {}) {
    this.group = new THREE.Group(); const c = (...a) => ({ value: PARTS.oklch(...a) }); this.u = { uT: { value: 0 }, uTime: { value: 0 } };
    const v3 = (L, C, H) => { const k = PARTS.oklch(L, C, H); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
    this.keys = (a, b, n) => `mix(mix(${a},${b},smoothstep(.55,1.,uT)),${n},smoothstep(1.1,1.5,uT)*(1.-smoothstep(1.75,2.,uT)))`;
    const K = this.keys, day = `(uT>1.9?0.:uT)`;
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform float uT,uTime; ${PARTS.shaderPatch.NOISE}
      float fbm(vec2 p){ return pNoise(vec3(p,1.))*.5+pNoise(vec3(p*2.1,3.))*.3+pNoise(vec3(p*4.3,7.))*.2; }
      void main(){ vec2 p=vec2((v.x-.5)*${(w / h).toFixed(3)},v.y); vec3 top=${K(v3(.70, .115, 238), v3(.58, .115, 300), v3(.27, .075, 275))}; vec3 hor=${K(v3(.93, .045, 215), v3(.83, .130, 55), v3(.44, .095, 290))};
        vec3 c=mix(hor,top,smoothstep(.34,.95,v.y)); float cl=smoothstep(.50,.72,fbm(vec2(p.x*2.2+uTime*.012,p.y*5.))); vec3 cc=${K(v3(.985, .012, 90), v3(.88, .10, 35), v3(.42, .07, 285))}; c=mix(c,cc,cl*.85*smoothstep(.36,.6,v.y));
        float nt=smoothstep(1.15,1.5,uT)*(1.-smoothstep(1.75,1.95,uT)); vec2 g=p*46.; vec2 id=floor(g); float r=pHash(vec3(id,5.)); vec2 o=vec2(pHash(vec3(id,1.)),pHash(vec3(id,2.)))*.6+.2; c+=nt*step(.86,r)*smoothstep(.13,.0,length(fract(g)-o))*(.55+.45*sin(uTime*2.+r*90.))*vec3(1.,.93,.78)*smoothstep(.38,.55,v.y)*(1.-cl);
        vec2 sp=vec2(.25,mix(.78,.44,smoothstep(.4,1.05,uT))); float sd=length(p-sp); c+=(1.-nt)*(1.-smoothstep(1.,1.25,uT))*(vec3(1.,.82,.5)*exp(-sd*7.)*.8+smoothstep(.075,.065,sd)*vec3(1.2,1.0,.62)); vec2 mp=vec2(-.12,.80); c+=nt*(smoothstep(.055,.050,length(p-mp))*vec3(.95,.9,.72)+exp(-length(p-mp)*9.)*vec3(.28,.26,.32));
        vec3 h1=${K(v3(.80, .085, 165), v3(.63, .085, 330), v3(.33, .055, 275))}, h2=${K(v3(.80, .130, 138), v3(.62, .105, 60), v3(.29, .050, 240))}, h3=${K(v3(.72, .145, 135), v3(.52, .100, 75), v3(.25, .045, 220))};
        float a=.42+.045*sin(p.x*3.1+1.)+.02*sin(p.x*8.3); c=mix(c,mix(h1,hor,.25),smoothstep(.004,-.004,p.y-a)); float b=.33+.05*sin(p.x*2.3+3.4)+.015*sin(p.x*7.+2.); c=mix(c,h2*(.9+.25*smoothstep(b-.2,b,p.y)),smoothstep(.004,-.004,p.y-b)); float d=.24+.035*sin(p.x*3.7+5.); c=mix(c,h3*(.88+.25*smoothstep(d-.2,d,p.y)),smoothstep(.004,-.004,p.y-d));
        gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const s = this.sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(0, h * .5 - h * .42 + .02, z); this.group.add(s);
    this.tint = []; const R = PARTS.rng(seed), mat = (L, C, H) => { const q = new THREE.MeshLambertMaterial({ color: PARTS.oklch(L, C, H) }); this.tint.push([q, q.color.clone()]); return q; };
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.3), mat(.74, .14, 134)); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, -.03, -3.1); const path = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.3), mat(.86, .055, 78)); path.rotation.x = -Math.PI / 2; path.position.set(0, -.02, -3.1); this.group.add(lawn, path); lawn.receiveShadow = path.receiveShadow = true;
    const leaf = [mat(.68, .15, 138), mat(.74, .15, 128), mat(.82, .10, 10)], bark = mat(.52, .07, 50), ball = new THREE.SphereGeometry(1, 20, 14), tr = new THREE.CylinderGeometry(.07, .10, .9, 10);
    for (const [x, zz, k, l] of [[-1.05, -4.1, .62, 0], [1.05, -4.15, .72, 1], [-1.9, -4.1, .8, 1], [1.9, -4.1, .7, 0], [.62, -3.95, .30, 2], [-.58, -3.9, .28, 2]]) { const t = new THREE.Group(); const b = new THREE.Mesh(tr, bark); b.position.y = .45; t.add(b); for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(ball, leaf[l]); const a = i * 1.3; o.position.set(Math.sin(a) * .26, 1.05 + i * .11, Math.cos(a) * .22); o.scale.setScalar(.42 - i * .035); t.add(o); } if (l === 2) { b.visible = false; t.children.forEach(o => o.position.y -= .8); } t.position.set(x, 0, zz); t.scale.setScalar(k); this.group.add(t); }
  }
  set time(t) { this.u.uT.value = t; const n = PARTS.smooth(1.05, 1.5, t) * (1 - PARTS.smooth(1.75, 2, t)), e = PARTS.smooth(.5, 1, t) * (1 - n) * (t < 1.8 ? 1 : 0); for (const [m, c] of this.tint) m.color.copy(c).multiply(new THREE.Color(1 - .10 * e - .72 * n, 1 - .32 * e - .70 * n, 1 - .45 * e - .45 * n)); }
  update(dt) { this.u.uTime.value += dt; }
};
