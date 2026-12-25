# 共通部品の見本（人の頭巾3種・らくだの首の毛）。_ で始まる区画は全体画に入らない
import numpy as np
from core.zone import Zone; from core import folk as F
Z = Zone('_folk', seed=1); n = 0
for s in range(60):
    q = np.random.default_rng(s + 977); hat = ('scarf', 'hood')[s % 2]
    m = F.person('stand', ('cloth_violet', 'cloth_rose', 'cloth_teal')[s % 3], ('cloth_cream', 'cloth_saffron', 'cloth_red')[(s // 3) % 3], seed=s, hat=hat, res=.018)
    Z.proto(f'p{n}', m); n += 1
    if n >= 10: break
Z.proto('c0', F.camel('stand', 3)); Z.proto('c1', F.camel('drink', 4))
for i, k in enumerate(list(Z.protos)): Z.put(k, 200 + 3 * i, -200)
Z.save()
