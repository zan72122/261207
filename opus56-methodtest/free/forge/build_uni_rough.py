import sys; sys.path.insert(0,"forge"); from unicorn import *; from sculpt import _smooth; import scene
R,t=scene.uni_place(); c,H,a,n,tip=horse(); mane(c,H,a,n); f=bake(c,[-1.45,-.02,-.42],[.95,2.0,.42],.0045); _smooth(f['g'],.02,2); P,I=polygonize(f); mesh('unicorn',P@R.T+t,I)
