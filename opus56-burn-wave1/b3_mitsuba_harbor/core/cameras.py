"""納品画角。origin/target はワールド座標m、fov は水平画角(度)"""
from . import terrain as T
Z0=float(T.street_z(0.))
CAM=dict(
 full=dict(o=(.35,-5.3,Z0+1.95),t=(-6.6,80.,Z0-5.6),fov=66.),
 aerial=dict(o=(-120.,-330.,420.),t=(-20.,330.,0.),fov=58.),
)
