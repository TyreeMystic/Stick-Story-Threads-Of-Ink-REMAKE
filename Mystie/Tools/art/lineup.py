"""python lineup.py OUT.png a.msh b.msh ... : characters side by side"""
import sys;from render import *;from meshlib import *
fs=sys.argv[2:];reset();n=len(fs)
for i,f in enumerate(fs): add(load(f),tr(0,(i-(n-1)/2)*-82,0)@rot('z',-8+(i-(n-1)/2)*5))
g=Mesh();g.box('cobble',(0,0,-5),(900,1200,10),160);add(g.flat());light('SUN',(330,-230,330),1.75,(1,.97,.90))
shot(sys.argv[1],(620,0,118),(0,0,93),31,(1600,1000),(.16,.17,.24),spp=8)
