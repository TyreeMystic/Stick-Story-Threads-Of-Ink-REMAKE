import sys;from render import *;from meshlib import *
fn,kind,out=sys.argv[1:4];reset();add(load(fn),rot('z',float(sys.argv[4]) if len(sys.argv)>4 else 0))
f=Mesh();f.box('cobble',(0,0,-5),(900,900,10),160);add(f.flat())
light('SUN',(380,-240,360),2.2,(1,.97,.93));light('POINT',(260,60,190),160,(1,.98,.96),1.2);light('POINT',(-160,190,230),260,(.5,.6,1),.5)
if kind=='body':shot(out,(430,0,120),(0,0,90),27,(700,1125),(.42,.43,.5),spp=10)
else:shot(out,(150,0,158),(0,0,154),30,(900,900),(.42,.43,.5),spp=12)
