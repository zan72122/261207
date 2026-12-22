from pack import *
r=load_raw(); P=Pack()
for n in ['hallBack','hallSide','arcade','pillars','windows','caps','knots']:
    p=r[n+'@p']; order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.snorm(n+'.n',r[n+'@n'][order],8 if n[:4]=='hall' or n in('windows','caps','knots') else 16); P.index(n+'.i',i)
    if n+'@l' in r: P.quant(n+'.l',np.sqrt(np.maximum(r[n+'@l'][order],0)))
    if n=='arcade': P.quant(n+'.e',r[n+'@e'].reshape(-1,1)[order])
    if n=='windows': P.quant(n+'.a',r[n+'@a'][order])
L=r['floor@l'].reshape(400,320,4); P.half('floor.l',L.reshape(-1,4)); P.quant('floor.h',r['floor@h'].reshape(-1,1))
P.half('probe',r['probe@sh'])
P.write('assets/hall.bin')
