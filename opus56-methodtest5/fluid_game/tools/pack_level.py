"""level.bin + settled particles of the level test -> dist/data/level.bin (float32: base, soft, start positions) + level.json. usage: pack_level.py work dist/data"""
import numpy as np,json,sys
w,o=sys.argv[1:3]; j=json.load(open(w+'/level.json')); a=np.fromfile(w+'/level.bin','<f4'); b=open(w+'/lt/a_start.bin','rb').read(); n=int(np.frombuffer(b,'<i4',1)[0]); p=np.frombuffer(b,'<f4',n*4,8).reshape(n,4)[:,:3]
j['start']=n; np.concatenate([a,p.ravel()]).astype('<f4').tofile(o+'/level.bin'); json.dump(j,open(o+'/level.json','w')); print('level',len(a),'start',n)
