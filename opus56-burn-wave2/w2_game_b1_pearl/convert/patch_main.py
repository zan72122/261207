# patch_main.py B1_DIR MESHOPT_DIR — prepares a private copy of the B1 source for the export: the finished world can be saved and loaded again, the layout of the game is set
import sys, re
B, MO = sys.argv[1], sys.argv[2]
def sub(fn, pairs):
    t = open(B + '/' + fn).read()
    for a, b in pairs:
        if b in t: continue
        assert t.count(a) == 1, (fn, t.count(a), a[:80]); t = t.replace(a, b)
    open(B + '/' + fn, 'w').write(t)
sub('src/main.cpp', [
 ('int main(int argc,char**argv){now();', 'void w2dump(Scene&,const char*);void w2load(Scene&,const char*);void w2lite(Scene&,const char*);void w2kit(Scene&,const char*);void w2princess(Scene&,const char*);void w2place(Scene&,const char*);\nint main(int argc,char**argv){now();'),
 ('  G.phase=0;G.run("Terrain","");', '  const char*w2l=getenv("W2_LOAD");if(w2l)w2load(S,w2l);else{\n  G.phase=0;G.run("Terrain","");'),
 ('  if(getenv("LAMPS")){', '  if(const char*d=getenv("W2_DUMP"))w2dump(S,d);}\n  if(const char*d=getenv("W2_LAYOUT"))w2place(S,d);if(const char*d=getenv("W2_KIT")){w2kit(S,d);fflush(stdout);_exit(0);}if(const char*d=getenv("W2_PRINCESS")){w2princess(S,d);fflush(stdout);_exit(0);}if(const char*d=getenv("W2_LITE")){w2lite(S,d);fflush(stdout);_exit(0);}\n  if(getenv("LAMPS")){')])
# ---- the layout of the game: the great clam stands in the middle of the medallion and faces the visitor; loose pearls and the still plume make room for the pearls of the game
sub('sectors/R0_hall/hall.sg', [('[ at(3.20,.02,-1.85) roty(-34) bake("clamplinth2")', '[ at(0,.02,-3.2) roty(0) bake("clamplinth2")')])
sub('sectors/R0_life/life.sg', [
 ('  [ at(3.27,.93,-1.75) plume(', '  if 0>1 { at(3.27,.93,-1.75) plume('), ('dx=.22,dz=.05) tag("trace","pearl strings left by the plume") ]', 'dx=.22,dz=.05) tag("trace","pearl strings left by the plume") }'),
 ('  [ path W { p(1.75,.012,-1.45)', '  if 0>1 { path W { p(1.75,.012,-1.45)'), ('tag("trace","pearls dropped along her steps from the clam") ]', 'tag("trace","pearls dropped along her steps from the clam") }'),
 ('  [ at(2.55,.4,-1.9) size(3.4,1,3.4)', '  if 0>1 { at(2.55,.4,-1.9) size(3.4,1,3.4)'), ('tag("trace","fallen pearls round the clam") ] }', 'tag("trace","fallen pearls round the clam") } }')])
EMB = r'''
// ---- W2 export: the machine embroidery as a picture over the cloth (round the skirt x down its length)
void w2emb(const char*fn){const int N=4096,M=1024;std::vector<uint8_t> o((size_t)N*M*3);pfor(M,[&](size_t j){for(int i=0;i<N;i++){vec3 s(0);for(int k=0;k<4;k++){vec2 uv((i+.25f+.5f*(k&1))/N,(j+.25f+.5f*(k>>1))/M);float c=0,r=0,d=0;vec2 g(0,0);if(embroidery().eval(uv,.0009f,c,g,r,d)&&c>.01f)s+=vec3(c*mix(.88f,1.f,d),clampf(g.x,-3,3)*c,clampf(g.y,-3,3)*c);}s=s*.25f;uint8_t*q=&o[((size_t)j*N+i)*3];q[0]=std::lround(255*sat(s.x));q[1]=std::lround(127.5f+42.f*s.y);q[2]=std::lround(127.5f+42.f*s.z);}});FILE*f=fopen(fn,"wb");fprintf(f,"P6\n%d %d\n255\n",N,M);fwrite(o.data(),1,o.size(),f);fclose(f);puts("embroidery written");}
'''
g = open(B + '/src/princess/gown.cpp').read()
if 'w2emb' not in g: open(B + '/src/princess/gown.cpp', 'w').write(g + EMB)
c = open(B + '/CMakeLists.txt').read()
if 'W2 export' not in c:
    c += f'\n# ---- W2 export\nforeach(t engine)\n  target_include_directories(${{t}} PRIVATE {MO}/src)\nendforeach()\nforeach(t palace palace_base)\n  target_link_libraries(${{t}} {MO}/build/libmeshoptimizer.a)\nendforeach()\n'
    open(B + '/CMakeLists.txt', 'w').write(c)
print('patched')
