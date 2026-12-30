import { HASH_GLSL } from '../core/hash.js';

/** Everything repeats: noise and cells take their period, and octaves double exactly, so tiles close by themselves. */
export const COMMON = HASH_GLSL + /* glsl */`
uniform float tileMetres; uniform float size; uniform vec2 origin;
// Where on the surface this texel lies, in tiles. The origin is 0 except when check.js bakes a tile from another starting point.
vec2 place(){ return gl_FragCoord.xy/size + origin; }
float sat(float x){ return clamp(x, 0., 1.); }
float hill(float x){ x = sat(x); return x*x*(3. - 2.*x); }
vec2 ease(vec2 t){ return t*t*t*(t*(t*6. - 15.) + 10.); }
// Gradient noise, about -1..1. p in cells, per in cells.
float gn(vec2 p, ivec2 per, int k){
  ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i), w = ease(f); vec4 d;
  for(int c = 0; c < 4; c++){ ivec2 o = ivec2(c & 1, c >> 1); float a = h3(imod(i + o, per), k).x*6.2831853; d[c] = dot(vec2(cos(a), sin(a)), f - vec2(o)); }
  return mix(mix(d.x, d.y, w.x), mix(d.z, d.w, w.x), w.y)*1.5;
}
float fbm(vec2 uv, ivec2 per, int oct, int k){
  float s = 0., a = .5; for(int i = 0; i < oct; i++){ s += a*gn(uv*vec2(per), per, k + i*13); per *= 2; a *= .5; } return s;
}
// Nearest and second nearest cell point; z, w: the cell's own numbers.
float scoop(vec2 uv, int n, int k, out float id){
  vec2 p = uv*float(n); ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i); float best = 1e9; id = .5;
  for(int y = -2; y <= 2; y++) for(int x = -2; x <= 2; x++){ ivec2 c = ivec2(x, y); vec3 h = h3(imod(i + c, ivec2(n)), k), t = h3(imod(i + c, ivec2(n)), k + 1); vec2 q = vec2(c) + .1 + .8*h.xy - f; float v = dot(q, q)*.8 + h.z*.8 + dot(q, t.xy - .5)*.9; if(v < best){ best = v; id = t.z; } }
  return best;
}
vec4 cells(vec2 uv, ivec2 per, int k, float jitter){
  vec2 p = uv*vec2(per); ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i); float a = 9., b = 9.; vec2 own = vec2(0.);
  for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){
    vec3 h = h3(imod(i + ivec2(x, y), per), k); vec2 q = vec2(x, y) + .5 + (h.xy - .5)*jitter - f; float d = dot(q, q);
    if(d < a){ b = a; a = d; own = vec2(h.z, fract(h.x*57.)); } else if(d < b) b = d; }
  return vec4(sqrt(a), sqrt(b), own);
}
vec4 at(sampler2D t, ivec2 p){ int n = int(size); return texelFetch(t, imod(p, ivec2(n)), 0); }
`;

/** Where each unit lies. Mirrored in parts/lattice.js: change both or neither. */
export const ROOF_LATTICE = /* glsl */`
float unitEdge(int i, int r){
  int C = int(columns), R = int(courses);
  return float(i) + stagger*float(imod(r, 2)) + (h3(ivec2(imod(i, C), imod(r, R)), 11).x - .5)*widthJitter;
}
float unitSlip(int i, int r){
  vec3 h = h3(ivec2(imod(i, int(columns)), imod(r, int(courses))), 12);
  return (h.x - .5)*2.*slip - step(h.y, slipChance)*slipFar*h.z;
}
float profileAt(float x){ // across an S-shaped tile, 0..1
  float a = (x - .80)/.135, b = (x + .20)/.135, c = (x - .36)/.24;
  return exp(-a*a) + exp(-b*b) - .28*exp(-c*c);
}
`;

const ROOF_SHAPE = ROOF_LATTICE + /* glsl */`
void main(){
  vec2 uv = place(); float cw = tileMetres/columns, ch = tileMetres/courses;
  float x = uv.x*columns, y = uv.y*courses; int top = int(floor(y)) + 1;
  float d = 0., t = 0., xn = 0., depth = 0.; ivec2 id = ivec2(0); bool hit = false;
  for(int n = 0; n < 5 && !hit; n++){
    int r = top - n; float off = stagger*float(imod(r, 2)); int c = int(floor(x - off));
    if(x < unitEdge(c, r)) c--; else if(x >= unitEdge(c + 1, r)) c++;
    float a = unitEdge(c, r), b = unitEdge(c + 1, r), w = (b - a)*cw;
    float side = min(x - a, b - x)*cw - gap*.5; float s = ((x - a)/(b - a))*2. - 1.;
    float arc = sqrt(max(1e-4, 1. - s*s*.98)); float tail = tailRound*w*.5*(1. - arc);
    float slope = tailRound*s/arc; float over = ((y - float(r) - unitSlip(c, r))*ch - tail)/sqrt(1. + slope*slope);
    vec2 cu = uv + vec2(h3(ivec2(imod(c, int(columns)), imod(r, int(courses))), 5).x, 0.);
    float bite = max(0., fbm(cu, ivec2(24), 3, 21) + .02)*chip*2.6*step(.35, h3(ivec2(imod(c, int(columns)), imod(r, int(courses))), 6).y);
    float e = min(side, over) - bite;
    if(e > 0.){ hit = true; d = e; t = (y - float(r) - unitSlip(c, r)); xn = s; id = ivec2(imod(c, int(columns)), imod(r, int(courses))); depth = float(n); }
  }
  vec3 h = h3(id, 1), g = h3(id, 2);
  float z = thickness*(1. - t);
  z += profileHeight*profile*(profileAt((xn + 1.)*.5) - .35);
  z += cup*(1. - xn*xn) + tilt*((h.x - .5)*2.*xn + (h.y - .5)*(1. - t));
  vec2 own = uv + h.xy;
  float face = fbm(own, ivec2(int(faceScale)*2, int(faceScale)), 5, 31);
  float pit = smoothstep(.42, .62, fbm(own, ivec2(90), 2, 37));
  z += faceRelief*face - pits*pit;
  float bev = sat(1. - d/bevel); z -= bev*bev*min(bevel, thickness*.55);
  float joint = max(1. - smoothstep(0., .0025, d), step(1.02, t)*smoothstep(1.02, 1.12, t)*step(tailRound, .0));
  oA = vec4(z/reliefMetres, sat(d/.012), h.z, g.x);
  oB = vec4(joint, sat(t), face*.5 + .5, g.y);
}`;

const ROOF_ALBEDO = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB;
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec2 uv = place(); vec4 a = at(tA, p), b = at(tB, p);
  float k = sat(.5 + (a.z - .5)*unitVariation*1.15);
  vec3 c = k < .5 ? mix(dark, middle, k*2.) : mix(middle, light, k*2. - 1.);
  c = mix(c, accent, step(a.w, accentChance)*.72);
  // The kiln leaves each tile darker where its neighbour lay on it in the stack.
  float burn = hill((b.y - .35 - .5*b.w) * 1.8 + (b.z - .5)*1.5); c *= mix(vec3(1.), vec3(.66, .60, .62), burn*firing);
  float m = fbm(uv, ivec2(14), 5, 51); c *= 1. + m*mottle*.75;
  c *= 1. + .10*gn(uv*vec2(230., 16.), ivec2(230, 16), 53) + .09*gn(uv*300., ivec2(300), 55); float speck = smoothstep(.40, .75, fbm(uv, ivec2(120), 2, 57)); c = mix(c, light*1.12, speck*.22*mottle);
  c = mix(c, underColour, b.x*.7);
  oA = vec4(max(c, 0.), roughness + m*.10 - gloss*.12*b.z + b.x*.1);
}`;

const BOARD_LATTICE = /* glsl */`
float boardEdge(int i){ int C = int(columns); return float(i) + (h3(ivec2(imod(i, C), 0), 11).x - .5)*widthJitter; }
`;

const BOARD_SHAPE = BOARD_LATTICE + /* glsl */`
void main(){
  vec2 uv = place(); vec2 q = run > .5 ? uv.yx : uv; float cw = tileMetres/columns;
  float x = q.x*columns; int c = int(floor(x)); if(x < boardEdge(c)) c--; else if(x >= boardEdge(c + 1)) c++;
  float a = boardEdge(c), b = boardEdge(c + 1), w = (b - a)*cw, s = (x - a)/(b - a); int id = imod(c, int(columns));
  vec3 h = h3(ivec2(id, 0), 1), g = h3(ivec2(id, 0), 2);
  float px = (s - .5)*w, py = q.y*tileMetres; vec2 own = vec2(q.x, q.y + h.x);
  // The board is cut from a trunk: rings are distances from its heart, which wanders along the board.
  float heart = .018 + .075*h.y + ringWarp*.030*fbm(vec2(h.z, own.y), ivec2(7, 2), 2, 61 + id);
  float across = px - (g.x - .5)*w*1.3 - .010*gn(vec2(h.z*5., own.y*3.), ivec2(5, 3), 67 + id);
  float knot = 0., ringK = 0.;
  for(int n = 0; n < 4; n++){ vec3 e = h3(ivec2(id, n), 7); if(e.x < knots){
    vec2 k = vec2((e.y - .5)*w*.62, (float(n) + .2 + .6*e.z)/4. - q.y); k.y -= round(k.y); vec2 dk = vec2(px - k.x, k.y*tileMetres); float R = knotSize*(.55 + .9*fract(e.z*31.));
    float dd = length(dk*vec2(1., .72)); knot = max(knot, (1. - smoothstep(R*.80, R*1.08, dd))*(.72 + .28*sin(dd/R*16. + e.y*6.))); ringK += (R*2.1)*exp(-dot(dk*vec2(1., .34), dk*vec2(1., .34))/(R*R*5.)); } }
  float r = length(vec2(across, heart)) + ringK + .0016*fbm(vec2(q.x, own.y), ivec2(int(columns)*4, 6), 3, 71);
  float rw = ringWidth*(.75 + .6*g.z); float ph = r/rw + 1.1*fbm(vec2(r*3.1 + h.x, .5), ivec2(1 << 16, 1), 3, 73); float f = fract(ph), fade = 1. - smoothstep(.3, .75, fwidth(r)/rw); float year = h3(ivec2(int(floor(ph)), id), 75).x;
  float late = smoothstep(.35, .88, f)*(1. - smoothstep(.93, 1., f)); late = mix(.36, late*(.45 + .8*year), fade);
  float fibre = fbm(vec2(q.x, own.y), ivec2(int(columns)*30, 4), 3, 81);
  float crack = 0.; for(int n = 0; n < 7; n++){ vec3 e = h3(ivec2(id, n), 91), o = h3(ivec2(id, n), 92); if(e.x > cracks) continue;
    float len = (.03 + .16*o.x*o.x), cy = e.z - q.y; cy -= round(cy); float along = cy/len; if(abs(along) > 1.) continue;
    float lx = (e.y - .5)*w*.9 + .0035*gn(vec2(h.z*5. + float(n), own.y*9.), ivec2(64, 9), 94) + (across - px)*.35*(h.y - .3); float wd = (.0007 + .0016*o.y)*sqrt(1. - along*along);
    crack = max(crack, 1. - smoothstep(wd*.3, wd + tileMetres/size*.7, abs(px - lx))); }
  float edge = min(s, 1. - s)*w - joint*.5 - max(0., fbm(own, ivec2(30, 12), 3, 97))*chip*2.;
  float peelN = fbm(vec2(q.x, own.y), ivec2(int(columns)*3, 5), 5, 101)*.5 + .5 + crack*.35 + (1. - sat(edge/.010))*.22 + knot*.16 - late*.10;
  float worn = smoothstep(-.03, .035, peelN - (1.02 - peel*1.35)); float coat = paint*(1. - worn);
  float grain = (late - .4)*grainRelief*(1. - knot*.5) + fibre*fibreRelief;
  float z = grain*mix(1., 1. - paintBody*.75, coat) + coat*.00035 + coat*paintBody*.00018*fbm(q, ivec2(int(columns)*18, 5), 2, 103);
  z -= crack*crackDepth*mix(1., .55, coat*paintBody); z += knot*.0005;
  z += tilt*((h.z - .5)*2.*(s*2. - 1.) + (g.y - .5)*2.) + cup*(4.*s*(1. - s) - .5) + lap*(.5 - s);
  float bev = sat(1. - edge/bevel); z -= bev*bev*min(bevel, .006); float gapM = 1. - smoothstep(-.0012, .0008, edge); z -= gapM*jointDepth;
  float nail = 0., rustN = 0.; if(nails > .5){ float row = q.y*nailSpacing; float ry = (fract(row) - .5)/nailSpacing*tileMetres; int rr = imod(int(floor(row)), int(nailSpacing)); vec3 e = h3(ivec2(id, rr), 9);
    for(int sd = 0; sd < 2; sd++){ vec2 nd = vec2(px - (sd == 0 ? -.27 : .27)*w - (e.x - .5)*.012, ry - (e.y - .5)*.02); float dn = length(nd); nail = max(nail, 1. - smoothstep(.0030, .0040, dn)); rustN = max(rustN, exp(-dn*dn/.00012)); } }
  z += nail*.0004 - rustN*.0008*(1. - nail);
  oA = vec4(z/reliefMetres, sat(edge/.012), h.z, g.x);
  oB = vec4(max(gapM, crack*.7), coat, late*fade + .36*(1. - fade), max(knot*.5, 0.) + max(nail, rustN*rust*.75)*.5 + step(.5, nail)*.0);
  oC = vec4(knot, nail, rustN, fibre*.5 + .5);
}`;

const BOARD_ALBEDO = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tC;
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec2 uv = place(); vec4 a = at(tA, p), b = at(tB, p), n = at(tC, p);
  float late1 = mix(.36, b.z, contrast); vec3 wood = mix(early, late, sat(late1 + (n.w - .5)*.35));
  wood *= 1. + (a.z - .5)*boardVariation*.8; wood = mix(wood, knotColour, n.x*.75);
  float m = fbm(uv, ivec2(9), 5, 111); float grey = sat(silvering*(1.05 + m*.9 - n.x*.5)); float lum = dot(wood, vec3(.2126, .7152, .0722));
  vec3 sil = silver*(.42 + 1.05*lum/max(.05, dot(early, vec3(.2126, .7152, .0722)))*.72); wood = mix(wood, sil, grey);
  vec3 pt = paintColour*(1. + m*.24 + (n.w - .5)*.18*(1. - paintBody*.6) - (b.z - .36)*.30*(1. - paintBody)); pt *= 1. + (a.w - .5)*boardVariation*.22;
  vec3 c = mix(wood, pt, b.y); float rgh = mix(roughness + .04 + grey*.05, roughness, b.y) - b.z*.05;
  vec3 iron = vec3(.055, .050, .052), rustC = vec3(.16, .060, .022); c = mix(c, rustC, sat(n.z*rust*1.1)*(1. - n.y)); c = mix(c, mix(iron, rustC, rust*.6), n.y); rgh = mix(rgh, .6, n.y);
  c *= mix(1., .35, b.x*.8);
  oA = vec4(max(c, 0.), rgh + m*.05);
}`;

const PLASTER_SHAPE = /* glsl */`
void main(){
  vec2 uv = place(); vec2 warp = vec2(fbm(uv, ivec2(6), 3, 201), fbm(uv, ivec2(6), 3, 203));
  float z = swell*fbm(uv, ivec2(int(swellScale)), 3, 211);
  // Trowel strokes laid over one another: the last stroke across a spot is the one that shows.
  int N = int(trowelCells); vec2 g = uv*trowelCells; ivec2 gi = ivec2(floor(g)); float best = -1., level = 0., lip = 0., along = 0., cross_ = 0., tone = .5;
  for(int y = -2; y <= 2; y++) for(int x = -2; x <= 2; x++) for(int k = 0; k < 2; k++){
    ivec2 c = gi + ivec2(x, y); vec3 h = h3(imod(c, ivec2(N)), 221 + k), e = h3(imod(c, ivec2(N)), 231 + k); 
    vec2 q = (vec2(c) + h.xy - g)/trowelCells*tileMetres*-1.; q += warp*.03; float th = (e.x - .5)*2.1 + (k == 0 ? .35 : 2.4); q = mat2(cos(th), -sin(th), sin(th), cos(th))*q;
    float bend = q.y - (e.y - .5)*2.6*q.x*q.x; float cell = tileMetres/trowelCells, L = cell*(.85 + .5*e.z), W = cell*(.30 + .22*e.y);
    float inX = L - abs(q.x), inY = W - abs(bend); float ed = inY; if(min(inX, inY) <= 0.) continue;
    float fadeX = hill(inX/(L*.55)); level += (e.z - .5)*hill(ed/.035)*fadeX; lip += exp(-ed*ed/(.0028*.0028))*fadeX*step(.45, e.z)*(e.z - .2); best = h.z; along = q.x; cross_ = bend; tone += (e.x - .5)*hill(ed/.05)*fadeX; }
  tone = sat(tone); best = max(best, 0.);
  float stri = gn(vec2(cross_*420., along*9.), ivec2(1 << 20), 241)*.7 + gn(vec2(cross_*1100., along*22.), ivec2(1 << 20), 243)*.3;
  z += trowel*level*1.6 + trowelLip*lip*(.4 + .6*sat(warp.x*2. + .5)) + striation*stri;
  float sandN = fbm(uv, ivec2(int(sandScale)), 2, 251); float drag = smoothstep(.0, .5, fbm(uv, ivec2(9), 4, 253) + .12); z += sand*sandN*(.35 + 1.1*drag);
  float pit = smoothstep(.50, .66, fbm(uv, ivec2(int(sandScale)/4), 2, 257))*smoothstep(-.1, .3, fbm(uv, ivec2(5), 3, 259)); z -= pits*pit;
  vec4 v = cells(uv + warp*.055 + .006*vec2(fbm(uv, ivec2(40), 3, 261), fbm(uv, ivec2(40), 3, 263)), ivec2(int(crackCells)), 265, .95);
  float mk = fbm(uv, ivec2(4), 3, 267)*.5 + .5; float wd = crackWidth*(.35 + 1.3*sat(mk*1.6 - .45)), tx = tileMetres/size; float dm = (v.y - v.x)*.5*tileMetres/crackCells;
  float hair = (1. - smoothstep(wd*.3, max(wd, tx*1.3), dm))*min(1., wd/tx*1.4 + .15)*smoothstep(.86 - cracks*.52, .95 - cracks*.48, mk); z -= hair*crackDepth;
  float sp = fbm(uv, ivec2(int(spallScale)), 6, 271)*.5 + .5 + hair*.02; float lim = .80 - spall*.5; float bare = spall > 0. ? smoothstep(lim - .006, lim + .006, sp) : 0.; float curl = spall > 0. ? exp(-pow((sp - lim + .012)/.010, 2.))*.0009 : 0.;
  z = mix(z + curl, -coat + .0016*fbm(uv, ivec2(60), 4, 273) + swell*fbm(uv, ivec2(int(swellScale)), 3, 211), bare);
  // Dressed stone: shallow scoops left by the chisel, meeting in sharp ridges.
  if(facets > 0.){ float i1, i2; vec2 fu = uv + warp*.02; float f1 = scoop(fu, int(facetScale), 281, i1), f2 = scoop(fu, int(facetScale)*3, 283, i2); z += facets*(f1 - .55) + facets*.24*(f2 - .55); tone = sat(.5 + (i1 - .5)*.9 + (i2 - .5)*.5); }
  oA = vec4(z/reliefMetres, 1., tone, best);
  oB = vec4(max(hair, pit*.6), bare, drag, sat(.5 + stri*.5));
}`;

const PLASTER_ALBEDO = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB;
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec2 uv = place(); vec4 a = at(tA, p), b = at(tB, p);
  float m = fbm(uv, ivec2(4), 7, 301) + .22*gn(uv*46., ivec2(46), 302), n = fbm(uv, ivec2(13), 6, 303); float k = sat(.5 + (m*1.25 + n*.35)*mottle + (a.z - .5)*.22*mottle);
  vec3 c = k < .5 ? mix(shade, base, k*2.) : mix(base, pale, k*2. - 1.);
  // Limewash goes on with a broad brush, so its thin places run in crossed strokes.
  float br = gn(uv*vec2(150., 9.), ivec2(150, 9), 311)*.5 + gn(uv*vec2(11., 170.), ivec2(11, 170), 313)*.5; c *= 1. + br*brush*.085; c *= 1. + (b.w - .5)*.05;
  if(speckle > 0.){ vec4 g = cells(uv, ivec2(int(sandScale)), 321, 1.); c *= 1. + speckle*(g.z < .10 ? -.42 : g.z > .88 ? .26 : (g.z - .5)*.14)*smoothstep(.70, .35, g.x); }
  c = mix(c, under*(1. + .35*fbm(uv, ivec2(50), 3, 317)), b.y); float grit = smoothstep(.4, .7, fbm(uv, ivec2(130), 2, 319)); c = mix(c, under*mix(.7, 1.35, a.z), grit*b.y*.6);
  c *= mix(1., .42, sat(b.x)*(1. - b.y*.5));
  oA = vec4(max(c, 0.), roughness + n*.06 + b.y*.05 - (1. - b.z)*.10);
}`;

const FINISH_SIDE = {
  // How far an upward-facing face, a joint or a tail makes water run off.
  roof: 'b.x*.35 + (1. - smoothstep(.0, .12, b.y))*.65', board: 'b.x*.5 + sat(b.w)*.6', plaster: 'b.x*.35 + b.y*.5'
};

export const FAMILY_SHADERS = {
  roof: { shape: ROOF_SHAPE, shapeOuts: 2, albedo: ROOF_ALBEDO, drip: FINISH_SIDE.roof },
  board: { shape: BOARD_SHAPE, shapeOuts: 3, albedo: BOARD_ALBEDO, drip: FINISH_SIDE.board },
  plaster: { shape: PLASTER_SHAPE, shapeOuts: 2, albedo: PLASTER_ALBEDO, drip: FINISH_SIDE.plaster }
};

export const BLUR = /* glsl */`
uniform sampler2D tA; uniform vec2 axis; uniform float radius;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), d = ivec2(axis); int n = int(min(ceil(radius*2.), 48.)); float s = 0., w = 0.;
  for(int i = -n; i <= n; i++){ float g = exp(-.5*float(i*i)/max(.05, radius*radius)); s += g*at(tA, p + d*i).x; w += g; } oA = vec4(s/w, 0., 0., 1.); }`;

/** Raised and hollow places at two scales, and how much of the sky a texel sees over the relief around it. */
export const RELIEF = /* glsl */`
uniform sampler2D tA; uniform sampler2D tFine; uniform sampler2D tBroad; uniform sampler2D tB; uniform float reliefMetres;
uniform float occlusionMetres; uniform float occlusionStrength; uniform float fineMetres; uniform float broadMetres;
float H(ivec2 p){ return at(tA, p).x*reliefMetres; }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); float h = H(p), f = at(tFine, p).x*reliefMetres, b = at(tBroad, p).x*reliefMetres; float texel = tileMetres/size;
  float turn = h3(imod(ivec2(place()*size), ivec2(int(size))), 401).x; float occ = 0.; float reach = occlusionMetres/texel;
  for(int i = 0; i < 12; i++){ float a = (float(i) + turn)*.5235988; vec2 d = vec2(cos(a), sin(a)); float hor = 0.;
    for(int j = 1; j <= 6; j++){ float s = reach*pow(float(j)/6., 1.6); s = max(s, float(j)); float dh = H(p + ivec2(round(d*s))) - h; hor = max(hor, dh/sqrt(dh*dh + s*s*texel*texel)*(1. - .55*float(j)/6.)); } occ += hor; }
  float ao = pow(sat(1. - occ/12.*1.15), occlusionStrength*1.35);
  float fine = clamp((h - f)/(fineMetres*.16), -1., 1.), broad = clamp((h - b)/(broadMetres*.12), -1., 1.);
  float hx = (H(p + ivec2(1, 0)) - H(p - ivec2(1, 0)))/(2.*texel), hy = (H(p + ivec2(0, 1)) - H(p - ivec2(0, 1)))/(2.*texel); vec4 bb = at(tB, p); vec4 b_ = bb;
  oA = vec4(fine, broad, ao, hy); }`;

export const STREAK = (drip) => /* glsl */`
uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tR; uniform float streakMetres;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec2 uv = place(); float texel = tileMetres/size; int n = 40; float stepT = max(1., streakMetres/texel/float(n)); float s = 0., w = 0.;
  float wob = gn(uv*vec2(26., 5.), ivec2(26, 5), 421)*5.;
  for(int i = 0; i < n; i++){ float k = float(i)/float(n); ivec2 q = p + ivec2(int(wob*k), int(float(i)*stepT)); vec4 b = at(tB, q), r = at(tR, q); float src = ${drip} + sat(r.y)*.25; float g = (1. - k)*(1. - k); s += g*src; w += g; }
  float col = smoothstep(-.15, .55, gn(uv*vec2(70., 2.), ivec2(70, 2), 423) + .5*gn(uv*vec2(190., 3.), ivec2(190, 3), 427)); oA = vec4(s/w*col, 0., 0., 1.); }`;

/** Weathering, one rule for all families: it follows the relief, so colour, gloss and shape agree. */
export const FINISH = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tR; uniform sampler2D tC; uniform sampler2D tS; uniform float reliefMetres;
layout(location = 1) out vec4 oB; layout(location = 2) out vec4 oC; layout(location = 3) out vec4 oD;
float H(ivec2 p){ return at(tA, p).x*reliefMetres; }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec2 uv = place(); float texel = tileMetres/size; vec4 a = at(tA, p), b = at(tB, p), r = at(tR, p), m = at(tC, p); vec3 c = m.rgb; float rgh = m.a;
  float n1 = fbm(uv, ivec2(7), 5, 501), n2 = fbm(uv, ivec2(40), 3, 503);
  float wear = edgeWear*smoothstep(.15, .85, r.x*.7 + r.y*.75 + n2*.7 - .05); c = mix(c, edgeColour, wear*.62); rgh += edgeRoughness*wear;
  float hollow = sat(max(-r.x, 0.)*.45 + max(-r.y, 0.)*.75 + (1. - r.z)*.9 + n1*.30 - .10); float dt = dirt*hollow; c = mix(c, dirtColour*(.7 + .5*(n2 + .5)), dt*.72); rgh += dt*.08;
  float st = streak*smoothstep(.05, .55, at(tS, p).x*(1. + n1)); c = mix(c, c*streakColour*1.9, sat(st*1.5)*.75); rgh += st*.05;
  if(lichen > 0.){ vec2 lw = uv + .012*vec2(n1, n2); vec4 v = cells(lw, ivec2(34), 511, .95); float own = v.z; float R = .10 + .34*fract(own*17.); float on = step(own, lichen*.55)*smoothstep(.02, .30, n1); float disc = on*(1. - smoothstep(R*.55, R, v.x + n2*.34 + .10*gn(uv*240., ivec2(240), 517)))*(.55 + .45*smoothstep(-.3, .2, gn(uv*170., ivec2(170), 519)))*sat(a.y*1.5); float rim = smoothstep(R*.45, R*.8, v.x); vec3 lc = mix(lichenColour, lichenAccent, step(.72, v.w)); c = mix(c, lc*(.72 + .4*rim), disc*.78); rgh = mix(rgh, .95, disc); }
  c = clamp(c, vec3(.0085), vec3(.92));
  float hx = (H(p + ivec2(1, 0)) - H(p - ivec2(1, 0)))/(2.*texel), hy = (H(p + ivec2(0, 1)) - H(p - ivec2(0, 1)))/(2.*texel); vec3 nn = normalize(vec3(-hx, -hy, 1.));
  float settle = sat((1. - r.z)*.9 + max(-r.y, 0.)*.6 + b.x*.3);
  oA = vec4(c, sat(a.x*.5 + .5)); oB = vec4(nn*.5 + .5, 1.); oC = vec4(mix(1., r.z, .92), clamp(rgh, .06, 1.), 0., sat(a.x*.5 + .5)); oD = vec4(settle, sat(st + b.x*.4), a.z, 1.); }`;
