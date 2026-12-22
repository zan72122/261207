import bpy, sys
p=sys.argv[sys.argv.index('--')+1]
with bpy.data.libraries.load(p) as (a,b):
    print(len(a.objects), a.objects); print(a.collections)
    b.objects=list(a.objects)
for o in b.objects:
    if o and o.type=='MESH':
        me=o.data
        print(o.name,len(me.vertices),len(me.polygons),[m.type for m in o.modifiers],[round(x,3) for x in o.dimensions],'uv',len(me.uv_layers),'sk',len(me.shape_keys.key_blocks) if me.shape_keys else 0,[a.name for a in me.attributes if not a.name.startswith('.')][:8], 'parent', o.parent.name if o.parent else None)
