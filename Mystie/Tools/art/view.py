import sys;from render import *;from meshlib import *
fn,kind,out=sys.argv[1:4];reset();add(load(fn),rot('z',float(sys.argv[4]) if len(sys.argv)>4 else 0))
f=Mesh();f.box('cobble',(0,0,-5),(900,900,10),160);add(f.flat())
light('SUN',(330,-230,330),1.75,(1,.97,.90))
if kind=='body':shot(out,(470,0,125),(0,0,96),27,(700,1125),(.16,.17,.24),spp=8)
elif kind=='back':shot(out,(165,-10,196),(0,0,163),30,(900,900),(.16,.17,.24),spp=8)
else:shot(out,(155,0,172),(0,0,167),36,(900,900),(.16,.17,.24),spp=8)
