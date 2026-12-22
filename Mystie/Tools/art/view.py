import sys;from render import *;from meshlib import *
import os;SZ=int(os.environ.get("SZ",900));fn,kind,out=sys.argv[1:4];reset();add(load(fn),rot('z',float(sys.argv[4]) if len(sys.argv)>4 else 0))
f=Mesh();f.box('cobble',(0,0,-5),(900,900,10),160);add(f.flat())
light('SUN',(330,-230,330),1.75,(1,.97,.90))
if kind=='body':shot(out,(470,0,125),(0,0,96),27,(700,1125),(.16,.17,.24),spp=8)
elif kind=='head':shot(out,(155,0,173),(0,0,170),22,(SZ,SZ),(.16,.17,.24),spp=8)
elif kind=='hback':shot(out,(165,-10,192),(0,0,169),21,(SZ,SZ),(.16,.17,.24),spp=8)
elif kind=='back':shot(out,(165,-10,196),(0,0,163),30,(SZ,SZ),(.16,.17,.24),spp=8)
else:shot(out,(155,0,172),(0,0,167),36,(SZ,SZ),(.16,.17,.24),spp=8)
