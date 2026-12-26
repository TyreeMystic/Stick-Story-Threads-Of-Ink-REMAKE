"""python guest_sheet.py part outdir : one picture of the character sheet"""
import sys;from guest_anim import *;import render as Z;from meshlib import *
k,out=sys.argv[1:3];r=get();clip,i,eye,at,fov=dict(a=('idle',0,(1000,170,175),(0,-45,143),24),b=('attack',22,(900,420,150),(0,0,150),25),c=('idle',0,(-900,430,200),(0,0,143),24),d=('idle',12,(330,-60,225),(50,-6,222),19),e=('attack',21,None,None,20),f=('die',86,(520,360,190),(-70,-5,30),29))[k];fr=bake(r,clip);f=fr[i]
if eye is None:c=f[2]['head']+f[1]['head']@A(14,0,12);eye=c+f[1]['head']@A(300,-150,-45);at=c
O=r.skin(f[1],f[2]);face,glow=look_of(clip,i);Z.reset();Z.add({q.replace('guest_mask',face).replace('lan_gold#e',glow+'#e' if glow else 'guest_claw'):v for q,v in O.items()},tr(0,30 if k=='a' else 0,0))
if k=='a':
    import anim;m=anim.get('mystie');g_=anim.bake(m,'idle')[0];Z.add({q:v for q,v in m.skin(g_[1],g_[2],g_[4]).items() if not q.startswith('hard:')},tr(0,-118,0))
g=Mesh();g.box('cobble',(0,0,-5),(5000,5000,10),160);Z.add(g.flat());Z.light('SUN',(330,-230,330) if k!='c' else (-330,-100,330),1.75,(1,.97,.90));Z.shot(f'{out}/{k}.png',eye,at,fov,(640,760),(.13,.14,.22),spp=12)
