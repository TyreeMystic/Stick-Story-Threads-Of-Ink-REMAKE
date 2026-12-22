"""python play.py who clip outdir every offset [yaw] : renders frames of a clip"""
import sys;from anim import *;import render as Z;from meshlib import *
who,clip,out,ev,off=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);yaw=float(sys.argv[6]) if len(sys.argv)>6 else (24 if who=='mystie' else -26)
r=get(who);fr=bake(r,clip);W,H=map(int,os.environ.get('RES','480x540').split('x'));os.makedirs(out,exist_ok=True)
v=clip=='attack';ey=radians(yaw);dist=640 if v else 520;aim=(18 if v else 0,0,100 if v else 92)
STAR=None
def ribbon(P,Q,name='girl_white#e'):     # the shape a cut leaves in the air
    n=len(P);G=np.array([[p+(q-p)*(1-(i/(n-1))**.8*(.75)),q] for i,(p,q) in enumerate(zip(P[::-1],Q[::-1]))]);m=Mesh();U=np.zeros((n,2));m.surf(name,G,U,U);m.surf(name,G,U,U,flip=True);return m.flat()
def star(at,s,sp):
    m=Mesh();Q=np.array([(1.2,0,0)]+[(0,(3.6 if i%2==0 else 1.5)*sin(i*pi/5+sp),(3.6 if i%2==0 else 1.5)*cos(i*pi/5+sp)) for i in range(10)])*s;F=np.array([(0,1+i,1+(i+1)%10) for i in range(10)]);d=unit(A(cos(ey),sin(ey),.1));B=frame(d,A(0,0,1));Q=Q@np.array([d,np.cross(A(0,0,1),d),A(0,0,1)])
    for tex,k,o in(('ink',1.22,-.5),('girl_gold#e',1.,.6)):P=Q*k+at+d*o;m.raw(tex,P,np.zeros((11,2)),F,False);m.raw(tex,P,np.zeros((11,2)),F[:,::-1],False)
    return m.flat()
import bpy
KEEP=None
def body(O):           # build the model once, then only move its points
    global KEEP
    if KEEP is None:
        Z.reset();Z.MAT.clear();KEEP={}
        for k,x in O.items():Z.add({k:x});KEEP[k]=bpy.context.collection.objects[-1]
        g=Mesh();g.box('cobble',(0,0,-5),(5000,5000,10),160);Z.add(g.flat());Z.light('SUN',(330,-230,330),1.75,(1,.97,.90));KEEP['']=set(bpy.data.objects)
    else:
        for o in set(bpy.data.objects)-KEEP['']:bpy.data.objects.remove(o,do_unlink=True)
        for k,(P,N,*_) in O.items():me=KEEP[k].data;me.vertices.foreach_set('co',(P*[.01,-.01,.01]).ravel().astype('f4'));me.normals_split_custom_set_from_vertices((N*[1,-1,1]).tolist());me.update()
for i in range(off,len(fr),ev):
    L,R,T,mv,sc_,ex=fr[i];O=r.skin(R,T,sc_);body(O);h_=sc_.get('sword_hard',1)<.5
    for k in O:
        if k.startswith('hard:'):KEEP[k].hide_render=h_
    if who=='mystie' and v and(15<=i<=21 or 31<=i<=39):
        f0=max(i-3.5,14.6 if i<25 else 30);tk=np.arange(11,45);c0,c1=[CS(tk,np.array([fr[j][1]['sword_hard']@(p-r.J['sword_hard'])+fr[j][2]['sword_hard'] for j in tk])) for p in r.blade];PP=[];QQ=[]
        for t in np.linspace(f0,i,26):o=c0(t);dr=unit(c1(t)-o);PP.append(o+dr*24);QQ.append(o+dr*70)
        if i-f0>0:Z.add(ribbon(PP,QQ))
    if 'star' in ex and i<=46:
        s=float(ex['star']);hp=(T['hand_r']+T['hand_l'])/2+R['chest']@A(5,0,-2) if i<11 else T['hand_r']+unit(T['hand_r']-T['lowerarm_r'])*17
        if i>24:hp=fr[24][2]['hand_r']+A(17+(i-24)*13,(i-24)*.4,0)
        if s>.05:Z.add(star(hp,s*1.7,i*.3))
    Z.shot(f'{out}/{i:03}.png',(aim[0]+dist*cos(ey),dist*sin(ey),aim[2]+36),aim,27,(W,H),(.16,.17,.24),spp=int(os.environ.get('SPP','6')))
