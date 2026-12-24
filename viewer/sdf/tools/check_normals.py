import os, numpy as np
from extract import Field, WORK, jobs
f = Field(); bad = []
for j in jobs():
    z = np.load(os.path.join(WORK, j["name"] + ".baked.npz")); V, N = z["V"], z["N"]
    i = np.random.default_rng(1).integers(0, len(V), 20000); e = j["h"] * .6
    s = np.sign(f(j["layer"], (V[i] + N[i] * e).astype("f4")) - f(j["layer"], (V[i] - N[i] * e).astype("f4")))
    print(f'{j["name"]:10s} {s.mean():+.2f}')
    if s.mean() < .3: bad.append(j["name"])
print("BAD", *bad)
