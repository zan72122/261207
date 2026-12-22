import sys, time
t=time.time()
import numpy, scipy, numba, skimage
print(sys.version, numpy.__version__, numba.__version__, scipy.__version__)
from numba import njit
@njit(fastmath=True)
def f(n):
    s=0.0
    for i in range(n): s+=i**0.5
    return s
print(f(10**7), time.time()-t)
import bpy
bpy.data.materials.new('a')
m=bpy.data.materials['a']; m.use_nodes=True
p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
print([ (i.name, getattr(i,'default_value',None) if not hasattr(getattr(i,'default_value',None),'__len__') else '') for i in p.inputs])
print(p.bl_rna.properties['subsurface_method'].enum_items.keys())
l=bpy.data.objects.new('l',bpy.data.lights.new('l','POINT')); print(l.light_linking.bl_rna.properties.keys(), [k for k in l.data.bl_rna.properties.keys()])
