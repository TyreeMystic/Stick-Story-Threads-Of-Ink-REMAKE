"""python guest_play.py clip outdir every offset [yaw] : frames of the Guest on a plain floor"""
import sys;from guest_anim import *;import render as Z;from meshlib import *
clip,out,ev,off=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);ey=radians(float(sys.argv[5]) if len(sys.argv)>5 else 32);W_,H_=map(int,os.environ.get('RES','400x480').split('x'));r=get();fr=bake(r,clip);os.makedirs(out,exist_ok=True)
for i in range(off,int(os.environ.get('TOTAL',len(fr))),ev):
    f=fr[i%len(fr)];O=r.skin(f[1],f[2]);face,glow=look_of(clip,i%len(fr));Z.reset();Z.MAT.clear();O={k.replace('guest_mask',face).replace('lan_gold#e',glow+'#e' if glow else 'guest_claw'):v for k,v in O.items()};Z.add(O)
    g=Mesh();g.box('cobble',(-(WALK[0]*i%160) if clip=='walk' else 0,0,-5),(5000,5000,10),160);Z.add(g.flat());Z.light('SUN',(330,-230,330),1.75,(1,.97,.90));lp=f[2]['lure']+f[1]['lure']@(r.tail['lure']-r.J['lure'])
    if glow:Z.light('POINT',lp+A(8,0,0),14,(1,.72,.3) if glow=='lan_gold' else (1,.08,.12),.12)
    c=min(max(f[5],-20),70)*.6;Z.shot(f'{out}/{i:03}.png',(c+820*cos(ey),820*sin(ey),170),(c,0,128),27,(W_,H_),(.16,.17,.24),spp=int(os.environ.get('SPP','4')))
