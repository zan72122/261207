import numpy as np
def load(f):
    with open(f,'rb') as h:
        h.readline(); w,hh=map(int,h.readline().split()); h.readline(); return np.frombuffer(h.read(),np.float32).reshape(hh,w,3)[::-1].copy()
