"""植え込みと飾りの配置。[部品, x, y, z, 向き, 大きさ, 花の組]（花の組 = どの段階の水で咲くか）"""
import numpy as np
from temple import ground
r = np.random.default_rng(77); D = []; PI = np.pi
def put(n, x, y, z, s=1., yaw=None, g=0): D.append([n, round(float(x), 3), round(float(y), 3), round(float(z), 3), round(float(r.uniform(0, 6.28) if yaw is None else yaw), 3), round(float(s), 3), g])
pick = lambda *a: a[r.integers(len(a))]
def bed(x0, x1, z0, z1, y, n, g, big=True):
    """花壇：大きい珊瑚を少し、花と海草をそのまわりに"""
    for i in range(n):
        x, z = r.uniform(x0, x1), r.uniform(z0, z1); k = r.random()
        if big and k < .20: put(pick('stag1', 'stag2', 'stag3', 'plate1', 'plate2'), x, y, z, r.uniform(.8, 1.35))
        elif big and k < .28: put(pick('fan1', 'fan2'), x, y, z, r.uniform(.8, 1.2), r.normal(0, .4))
        elif k < .62: put(pick('flower1', 'flower2', 'flower3'), x, y, z, r.uniform(.7, 1.15), g=g)
        else: put(pick('grass1', 'grass2'), x, y, z, r.uniform(.8, 1.5))
# 前庭：段わきの花壇、壁ぎわ、柱の根もと
for s in (-1, 1): bed(*sorted((s*5.9, s*10.6)), -16.8, -14.9, 1.8, 20, 1)
for s in (-1, 1):
    for z in (12.4, 8.6, -5.2): 
        if s < 0 and z < 0: continue
        bed(*sorted((s*9.7, s*10.5)), z-.8, z+.8, 0, 6, 1, big=False)
put('nautilus', 9.8, .42, 6.3, .9, 2.2); put('conch', -9.7, .55, 2.0, .62, .6); put('starpink', 5.3, .02, 9.1, .20, .4); put('star', -5.9, .02, 1.9, .17, 1.4); put('stag2', 10.1, 0, 4.2, 1.1); put('grass1', 9.6, 0, 3.4, 1.2); put('flower1', 8.9, 0, 3.3, .9, g=1); put('stag1', -10.1, 0, -.6, 1.2); put('flower3', -9.7, 0, .5, .9, g=1); put('flower2', -9.9, 0, 3.4, .8, g=1)
# 泉の間：壁ぎわ
for s in (-1, 1):
    for z in (-19.2, -26.8, -33.0, -38.6): bed(*sorted((s*10.6, s*11.4)), z-1.0, z+1.0, 1.8, 6, 2, big=(z < -30))
for a in (.35, 1.25, 2.0, 2.9, 4.2, 5.3): put(pick('flower1', 'flower2', 'flower3'), np.cos(a)*5.95, 1.8, -28.5+np.sin(a)*5.95, .75, g=2); put(pick('grass1', 'grass2'), np.cos(a+.08)*6.05, 1.8, -28.5+np.sin(a+.08)*6.05, .8)
put('nautilus', -10.4, 2.22, -21.6, .9, .9); put('conchblue', 10.4, 2.35, -23.6, .6, 2.6); put('starpink', 9.2, 1.82, -26.0, .2)
# 大滝の間：回廊のはしと岩のたな
for s in (-1, 1): bed(*sorted((s*10.0, s*11.6)), -49.6, -46.2, 3.4, 9, 3); bed(*sorted((s*10.0, s*11.4)), -68.2, -65.6, 3.4, 9, 4); bed(*sorted((s*6.4, s*12.4)), -75.4, -70.0, 6.6, 16, 5)
put('nautilus', 3.3, 3.8, -46.4, .85, 3.8)
# 祭壇のまわり
for i in range(12):
    a = PI/2+2*PI*(i+.5)/12+.26; 
    if abs(((a-PI/2+PI) % (2*PI))-PI) < .30: continue
    x, z = np.cos(a)*9.0, -87+np.sin(a)*9.0
    for k in range(3): put(pick('flower1', 'flower2', 'flower3', 'grass2'), x+r.normal(0, .35), 6.6, z+r.normal(0, .35), r.uniform(.7, 1.1), g=5)
for a in np.linspace(.5, PI-.5, 0): pass
for i in range(26):
    a = r.uniform(-.2, PI+.2)+PI; R = r.uniform(11.2, 13.2); x, z = np.cos(a)*R, -87+np.sin(a)*R; put(pick('stag1', 'stag2', 'stag3', 'fan1', 'fan2', 'plate1', 'grass1', 'plate2'), x, 6.05, z, r.uniform(1.0, 1.9))
# 泡の外と内側の砂地：珊瑚の丘
n = 0
while n < 150:
    x, z = r.uniform(-46, 46), r.uniform(-104, 34)
    if abs(x) < 13.4 and -101 < z < 19.5: continue
    d = min(abs(x)-13.4, 40) if -101 < z < 19.5 else 8
    if r.random() > np.exp(-d/13)+.10: continue
    k = pick('stag1', 'stag2', 'stag3', 'fan1', 'fan2', 'plate1', 'plate2', 'grass1', 'grass1', 'grass2'); put(k, x, ground(x, z)-.02, z, r.uniform(1.2, 2.6)*(1.3 if 'grass' in k else 1)); n += 1
for i in range(64):
    a = r.uniform(0, 2*PI); R = r.uniform(30, 74); x, z = np.cos(a)*R, -42+np.sin(a)*R*1.15
    if abs(x) < 20 and -104 < z < 26: continue
    put(pick('kelp1', 'kelp2'), x, ground(x, z)-.1, z, r.uniform(.8, 1.7))
if __name__ == '__main__':
    from collections import Counter; print(len(D), Counter(d[0] for d in D))
