#!/usr/bin/env python3
"""検証一式を並列に走らせて結果を out/verify.txt に書く"""
import subprocess,sys,os,concurrent.futures as cf
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.chdir(R);os.makedirs('out',exist_ok=True);py=sys.executable
for t in ('test_optics','test_film','test_skin'): subprocess.run([py,f'scene/{t}.py'],check=True,stdout=subprocess.DEVNULL)
J=[('test_prism','wall','t_prism',['--spp','40','--nsun','1500000','--ncan','0','--ra','0.0012']),('test_color','c','t_color',['--spp','96','--nsun','0','--ncan','0']),('test_color','c','t_color_rgb',['--spp','96','--nsun','0','--ncan','0','--mode','rgb']),
 ('test_film_shell','c','t_film_shell',['--spp','256','--nsun','0','--ncan','0']),('test_film_oil','c','t_film_oil',['--spp','256','--nsun','0','--ncan','0']),('test_film_shell','c','t_film_shell_rgb',['--spp','64','--nsun','0','--ncan','0','--mode','rgb']),('test_film_oil','c','t_film_oil_rgb',['--spp','64','--nsun','0','--ncan','0','--mode','rgb']),
 ('test_furnace','c','t_fur',['--spp','128','--nsun','0','--ncan','0']),('test_skin','c','t_skin',['--spp','64','--nsun','0','--ncan','0'])]
def go(j): s,c,o,a=j;subprocess.run(['build/spectral','--scene',f'scene/{s}.txt','--cam',c,'--out',f'out/{o}.raw','--threads','1',*a],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(go,J))
o=''
for t in ('check_optics','check_film','check_skin'): o+=f'\n[{t}]\n'+subprocess.run([py,f'tools/{t}.py'],capture_output=True,text=True).stdout
open('out/verify.txt','w').write(o);print(o)
