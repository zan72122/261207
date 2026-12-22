import numpy as np, princess_pose as pp
np.set_printoptions(precision=3,suppress=True)
print('HEAD_M\n',pp.HEAD_M); print('PLACE\n',pp.PLACE)
M=pp.PLACE@pp.HEAD_M; print('head world',M@np.array([0,-.07,1.515,1]))
print('flow in rest', M[:3,:3].T@np.array([-.8,.35,.35]), 'cam', M[:3,:3].T@np.array([0,0,1]))
for k in ('shoulder.L','shoulder.R','neck','upperchest'): print(k, (np.linalg.inv(pp.HEAD_M)@np.array([*pp.LANDMARKS_POSED[k],1]))[:3])
