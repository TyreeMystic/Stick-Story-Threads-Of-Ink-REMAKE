"""python play.py who clip outdir every offset [yaw] : renders frames of a clip"""
import sys;from anim import *;import render as Z;from meshlib import *
who,clip,out,ev,off=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);yaw=float(sys.argv[6]) if len(sys.argv)>6 else (24 if who=='mystie' else 34 if clip=='attack' else -26)
r=get(who);fr=bake(r,clip);W,H=map(int,os.environ.get('RES','480x540').split('x'));os.makedirs(out,exist_ok=True)
v=clip=='attack';ey=radians(yaw);dist=(600 if who=='mystie' else 540) if v else 500;aim=(18 if v else 0,0,100 if v else 92)
STAR=None
def ribbon(P,Q,name='girl_white#e'):     # the shape a cut leaves in the air
    n=len(P);G=np.array([[p+(q-p)*(1-(i/(n-1))**.8*(.75)),q] for i,(p,q) in enumerate(zip(P[::-1],Q[::-1]))]);m=Mesh();U=np.zeros((n,2));m.surf(name,G,U,U);m.surf(name,G,U,U,flip=True);return m.flat()
def star(at,s,sp):
    m=Mesh();Q=np.array([(1.2,0,0)]+[(0,(3.6 if i%2==0 else 1.5)*sin(i*pi/5+sp),(3.6 if i%2==0 else 1.5)*cos(i*pi/5+sp)) for i in range(10)])*s;F=np.array([(0,1+i,1+(i+1)%10) for i in range(10)]);d=unit(A(cos(ey),sin(ey),.1));B=frame(d,A(0,0,1));Q=Q@np.array([d,np.cross(A(0,0,1),d),A(0,0,1)])
    for tex,k,o in(('ink',1.22,-.5),('girl_gold#e',1.,.6)):P=Q*k+at+d*o;m.raw(tex,P,np.zeros((11,2)),F,False);m.raw(tex,P,np.zeros((11,2)),F[:,::-1],False)
    return m.flat()
import bpy
KEEP=None
FLOOR=lambda:[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('cobble')]
def body(O):           # build the model once, then only move its points
    global KEEP
    if KEEP is None:
        Z.reset();Z.MAT.clear();KEEP={}
        for k,x in O.items():Z.add({k:x});KEEP[k]=bpy.context.collection.objects[-1]
        g=Mesh();g.box('cobble',(0,0,-5),(5000,5000,10),160);Z.add(g.flat());Z.light('SUN',(330,-230,330),1.75,(1,.97,.90));KEEP['']=set(bpy.data.objects)
    else:
        for o in set(bpy.data.objects)-KEEP['']:bpy.data.objects.remove(o,do_unlink=True)
        for k,(P,N,*_) in O.items():me=KEEP[k].data;me.vertices.foreach_set('co',(P*[.01,-.01,.01]).ravel().astype('f4'));me.normals_split_custom_set_from_vertices((N*[1,-1,1]).tolist());me.update()
N=len(fr);TOT=int(os.environ.get('TOTAL',N));trv=np.array([f[5] for f in fr]);cam=np.array([np.mean(trv[max(k-7,0):k+4]) for k in range(N)])
for i in range(off,TOT,ev):
    L,R,T,mv,sc_,tx,ex=fr[i%N];O=r.skin(R,T,sc_);body(O);h_=sc_.get('sword_hard',1)<.5
    for k in O:
        if k.startswith('hard:'):KEEP[k].hide_render=h_
    fk_=[k for k in KEEP if 'face' in k][0];KEEP[fk_].data.materials[0]=Z.mat(face_of(who,clip,i));fx=RUN[who][0]*i%160 if clip=='run' else cam[i%N]
    for o in FLOOR():o.location.x=-(fx if clip=='run' else 0)*.01
    cut=[c for c in CUTS if c[0]<i<=c[1]+2.5] if who=='mystie' and v else []
    if cut:
        c=cut[0];f0=max(i-2.6,c[0]);t1=min(i,c[1]+.6);PP=[];QQ=[]
        for t in np.linspace(f0,t1,30):o,q=blade_at(r,fr,CLIPS[who][clip][0],t);dr=unit(q-o);PP.append(o+dr*20);QQ.append(o+dr*71)
        i_=t1
        if t1-f0>.7:Z.add(ribbon(PP,QQ))
    if 'star' in ex:
        s=float(ex['star']);HP=lambda k:fr[k][2]['hand_r']+unit(fr[k][2]['hand_r']-fr[k][2]['lowerarm_r'])*17
        hp=(T['hand_r']+T['hand_l'])/2+R['chest']@A(5,0,-2) if i<6 else HP(i)
        if i>THROW:hp=HP(THROW)+A((i-THROW)*24,0,0)
        if s>.05 and i<THROW+16:Z.add(star(hp,s*1.9,i*.5))
    cx=0 if clip=='run' else cam[i%N]
    Z.shot(f'{out}/{i:03}.png',(cx+aim[0]+dist*cos(ey),dist*sin(ey),aim[2]+18),(cx+aim[0],0,aim[2]),27,(W,H),(.16,.17,.24),spp=int(os.environ.get('SPP','6')))
