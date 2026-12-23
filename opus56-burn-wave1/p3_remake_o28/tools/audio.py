import sys,json,wave,numpy as np
d=sys.argv[1];m=json.load(open(d+'/marks.json'));w=wave.open(d+'/audio.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;sr=w.getframerate();R=[]
db=lambda v:round(float(20*np.log10(max(v,1e-6))),1)
for a,b in zip(m['marks'],m['marks'][1:]):
    s=x[int(a['t']*sr):int(b['t']*sr)]
    if len(s)<2048:continue
    f=np.abs(np.fft.rfft(s*np.hanning(len(s))));q=np.fft.rfftfreq(len(s),1/sr);e=f**2
    fr=s[:len(s)//480*480].reshape(-1,480);r=np.sqrt((fr**2).mean(1));j=np.diff(20*np.log10(r+1e-4))
    R.append(dict(区間=a['m'],秒=round(len(s)/sr,1),peak_dB=db(np.abs(s).max()),rms_dB=db(np.sqrt((s**2).mean())),重心Hz=int((q*e).sum()/e.sum()),高域4k以上の割合=round(float(e[q>4000].sum()/e.sum()),3),立ち上がり最大dB毎10ms=round(float(j.max()),1)))
json.dump(R,open(d+'/audio.json','w'),ensure_ascii=False,indent=1);print(json.dumps(R,ensure_ascii=False));print('errors',m['errs'])
