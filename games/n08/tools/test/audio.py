# python audio.py <作業フォルダ> … 区間ごと・効果音ごとの大きさ(dB)と、2kHz/4kHz より上の割合
import sys;D=sys.argv[1]
import numpy as np,json
j=json.load(open(D+'/audio.json'));x=np.fromfile(D+'/audio.raw',np.int16)/32768;sr=j['sr'];M=j['marks']+[['end',len(x)/sr]]
def st(a):
    w=int(.05*sr);n=len(a)//w;r=np.sqrt((a[:n*w].reshape(n,w)**2).mean(1)+1e-12);F=np.abs(np.fft.rfft(a*np.hanning(len(a))))**2;f=np.fft.rfftfreq(len(a),1/sr);T=F.sum()+1e-12
    return f'peak {np.abs(a).max():.2f} rms {20*np.log10(np.sqrt((a**2).mean()+1e-12)):.1f}dB max50ms {20*np.log10(r.max()):.1f}dB  >2k {F[f>2000].sum()/T*100:.1f}% >4k {F[f>4000].sum()/T*100:.2f}% centroid {(F*f).sum()/T:.0f}Hz'
for (n,a),(_,b) in zip(M,M[1:]): print(f'{n:22}',st(x[int(a*sr):int(b*sr)]))
for k,t in j['sm']: print('  sfx',f'{k:10}',st(x[int(t*sr):int((t+.55)*sr)]))
