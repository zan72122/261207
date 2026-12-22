"""彫刻3体（形・なめらか版・中軸・厚み・AO・曲率）を量子化して1ファイルに"""
from pack import *
r=load_raw(); P=Pack()
for n in ['unicorn','swan','lily']:
    p=r[n+'@p']; order,i=reorder(p,r[n+'@i']); P.quant(n+'.p',p[order]); P.index(n+'.i',i); P.snorm(n+'.n',r[n+'@n'][order]); P.quant(n+'.s',r[n+'@s'][order]-p[order],8 if 0 else 16); P.quant(n+'.c',r[n+'@c'][order],16)
    P.quant(n+'.d',r[n+'@d'][order][:,None],8 if 0 else 16); P.quant(n+'.t',r[n+'@t'][order][:,None],8); P.quant(n+'.k',np.column_stack([r[n+'@o'][order],np.clip(r[n+'@f'][order],-.12,.12),r[n+'@y'][order]]),8); print(n,len(order),len(i)//3)
P.raw('eyes',r['eyes@e'].astype('f4'))
P.write('assets/sculpt.bin')
