"""The girl: three looks for the second playable character. LOOK=1|2|3 python girl.py OUT.msh"""
import sys, os, numpy as np
from math import *
from PIL import Image, ImageDraw
from scipy.interpolate import CubicSpline, PchipInterpolator as PI
from meshlib import *
from sculpt import *
import textures as T
from mystie import crease, curve
TEX=T.OUT; LOOK=int(os.environ.get('LOOK','1')); A3=lambda *v:np.array(v,float)
# ---------------------------------------------------------------- paint
RIG=bool(os.environ.get('RIG'))
OWN=('tights','boot','sole')
def solid(n,c):
    n+=str(LOOK) if n in OWN else ''
    Image.new('RGB',(64,64),c).save(f'{TEX}/girl_{n}.png')
def face(n,iris,dark,mouth,shut=False):
    K=8;W,H=192,224;im=Image.new('RGB',(W*K,H*K),'#f8f4f4');d=ImageDraw.Draw(im);s=W*K/24;X=lambda y:(y+12)*s;Z=lambda z:(171-z)*s;ink='#0c0a10'
    def line(P,w,c=ink):
        for t in np.linspace(0,1,60):
            y,z=sum(comb(len(P)-1,i)*(1-t)**(len(P)-1-i)*t**i*np.array(p) for i,p in enumerate(P));r=w*s*.5*sin(pi*min(max(t,.05),.95))**.5;d.ellipse([X(y)-r,Z(z)-r,X(y)+r,Z(z)+r],fill=c)
    E=lambda y,z,a,b,c:d.ellipse([X(y-a),Z(z+b),X(y+a),Z(z-b)],fill=c)
    for q in(-1,1):
        o=lambda u,q=q:q*(5.9+u);E(o(1.6),151.6,1.9,.85,'#f7cdd0')
        for k in(-.7,.2,1.1):line([(o(1.6+k)-.25,151.2),(o(1.6+k)+.25,152.0)],.16,'#e79aa2')
        if shut:line([(o(-3.1),155.2),(o(-1.3),158.6),(o(1.3),158.6),(o(3.4),155.0)],.95);line([(o(2.6),157.0),(o(3.9),157.0),(o(4.7),157.8)],.45);line([(o(-1.9),163.6),(o(.2),164.9),(o(2.3),163.9)],.36);continue
        E(o(0),156.7,3.1,3.35,'#ffffff');E(o(-.15),156.6,2.05,2.95,dark);E(o(-.15),156.1,1.75,2.3,iris);E(o(-.15),156.9,.62,1.3,ink);E(-.75+o(-.15),158.3,.75,.85,'#ffffff');E(.8+o(-.15),154.9,.4,.5,'#ffffff')
        line([(o(-3.2),158.2),(o(-1.8),160.9),(o(1.2),161.4),(o(3.2),160.2),(o(3.7),157.2)],1.05)
        line([(o(2.6),159.8),(o(3.9),160.2),(o(4.6),161.1)],.5);line([(o(3.0),158.6),(o(4.2),158.7),(o(4.9),159.3)],.45)     # lashes
        line([(o(-1.9),153.7),(o(0),153.0),(o(2.2),153.7)],.28);line([(o(-1.9),163.2),(o(.2),164.4),(o(2.3),163.4)],.36)
    line([(-.7,151.9),(0,152.3),(.7,151.9)],.26)
    if mouth=='grin':
        P=[(-2.5,149.2),(0,148.7),(2.5,149.2),(2.0,147.3),(0,146.0),(-2.0,147.3)]
        t=np.linspace(-1,1,30);U=[(2.6*a,149.0+.35*a*a) for a in t];L=[(2.6*a,149.0+.35*a*a-2.9*sqrt(max(1-a*a,0))) for a in t[::-1]];d.polygon([(X(a),Z(b)) for a,b in U+L],fill='#7a2436')
        d.polygon([(X(a*.93),Z(b)) for a,b in U]+[(X(2.3*a),Z(148.3)) for a in t[::-1]],fill='#ffffff');E(0,146.9,1.2,.62,'#ee8790');line(U[::5]+[U[-1]],.3);d.line([(X(a),Z(b)) for a,b in L],fill=ink,width=int(.26*s))
    elif mouth=='smile':line([(-2.4,148.9),(-1.0,147.4),(1.0,147.4),(2.4,148.9)],.34)
    elif mouth=='oh':E(0,147.7,1.05,1.25,ink);E(0,147.7,.8,1.0,'#7a2436')
    elif mouth=='cat':
        line([(-2.3,149.0),(-1.5,147.5),(-.4,147.6),(0,148.6)],.32);line([(0,148.6),(.4,147.6),(1.5,147.5),(2.3,149.0)],.32);d.polygon([(X(.7),Z(147.95)),(X(1.35),Z(147.9)),(X(1.0),Z(147.0))],fill='#ffffff',outline=ink,width=int(.12*s))
    else:
        t=np.linspace(-1,1,30);U=[(2.0*a,148.9+.3*a*a) for a in t];L=[(2.0*a,148.9+.3*a*a-3.1*sqrt(max(1-a*a,0))) for a in t[::-1]]
        d.polygon([(X(a),Z(b)) for a,b in U+L],fill='#7a2436');E(0,146.7,1.05,.65,'#ee8790');line(U[::5]+[U[-1]],.32);d.line([(X(a),Z(b)) for a,b in L],fill=ink,width=int(.26*s))
    im.save(f'{TEX}/girl_face{n}.png',optimize=True)
def strip(n,base,bands,w=64,h=256):
    """v=0 top .. 1 hem. bands: (v0,v1,colour)"""
    im=Image.new('RGB',(w,h),base);d=ImageDraw.Draw(im)
    for a,b,c in bands:d.rectangle([0,a*h,w,b*h],fill=c)
    im.save(f'{TEX}/girl_{n}.png');return im
def paint():
    solid('skin','#f8f4f4');solid('hair','#ffffff');solid('white','#f2eee6');solid('black','#26242f');solid('gold','#e0b04a')
    if LOOK==3:
        for t_,mo,sh in(('_smile','smile',0),('_oh','oh',0),('_blink','talk',1),('_happy','smile',1)):face('3'+t_,'#a878ea','#472a7c',mo,sh)
    if LOOK==1:
        face(1,'#f2a93b','#8a4a1c','grin');solid('yellow','#f4b92e');solid('navy','#2c3a68');solid('tights','#2a2b3c');solid('boot','#f4b92e');solid('sole','#f2eee6')
        im=strip('skirt1','#2c3a68',[(.74,.79,'#f2eee6'),(.84,.87,'#f4b92e')])
        im=Image.new('RGB',(64,32),'#f2eee6');d=ImageDraw.Draw(im);[d.rectangle([x,0,x+2,32],fill='#cfc8bd') for x in range(0,64,8)];im.resize((512,256),0).save(f'{TEX}/girl_rib.png')
        strip('jacket','#f4b92e',[(.40,.55,'#f2eee6')])
    if LOOK==2:
        face(2,'#5aa9e6','#1d3f7a','cat');solid('teal','#c23b4e');solid('deep','#8a2437');solid('cream','#f6ead2');solid('tights','#f0ebe4');solid('boot','#5a3a32');solid('sole','#33211d');solid('pink','#33457f')
        im=strip('skirt2','#c23b4e',[(.80,.95,'#f6ead2'),(.80,.812,'#e0b04a'),(.938,.95,'#e0b04a')],256,512);d=ImageDraw.Draw(im)      # embroidered hem: little flowers
        for x in(32,96,160,224):
            for a in range(5):t=a*2*pi/5;d.ellipse([x+9*cos(t)-6,447+9*sin(t)-6,x+9*cos(t)+6,447+9*sin(t)+6],fill='#c23b4e')
            d.ellipse([x-4,443,x+4,451],fill='#e0b04a')
            d.ellipse([x+26,441,x+38,453],fill='#33457f')
        im.save(f'{TEX}/girl_skirt2.png')
    if LOOK==3:
        face(3,'#a878ea','#472a7c','talk');solid('tights','#5a4a86');solid('boot','#2b2438');solid('sole','#e0b04a');solid('dress','#2f2844');solid('horn','#4b3a63');solid('lilac','#c9a9f2')
        def stars(n,base,hem,seed,k,w=512,h=512):
            r=np.random.default_rng(seed);im=Image.new('RGB',(w,h),base);d=ImageDraw.Draw(im)
            for i in range(k):
                x,y,R=r.uniform(20,w-20),r.uniform(20,h*.80),r.choice([5,8,15]);P=[]
                for a in range(8):t=a*pi/4;q=R if a%2==0 else R*.32;P.append((x+q*sin(t),y-q*cos(t)*1.2))
                d.polygon(P,fill='#ffe9a8')
            d.rectangle([0,h*.89,w,h*.94],fill=hem);im.save(f'{TEX}/girl_{n}.png')
        stars('cape','#5b36a0','#e0b04a',3,26);strip('skirt3','#7d55c4',[(.86,.93,'#e0b04a')]);strip('skirt3b','#c9a9f2',[(.88,.94,'#ffffff')])
# ---------------------------------------------------------------- sweeps melted into one skin
class Sweep(Clay):
    def __init__(s): super().__init__(1);s.L=[];s.extra=[]
    def lock(s,P,w,flat=.6,up=(1,0,0),k=1.,fat=2.,R=None,n=22):
        P=np.array(P,float);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);C=CubicSpline(d/d[-1],P)(np.linspace(0,1,n));t=np.linspace(0,1,n)
        r=w*np.sin(np.minimum(1,.15+2.3*t)*pi/2)*np.maximum(1-t**fat,0)**.85 if R is None else np.interp(t,np.linspace(0,1,len(R)),R)*w
        r=np.maximum(r,.34*(t<.99));TT=np.gradient(C,axis=0);TT/=np.linalg.norm(TT,axis=1)[:,None];U=np.array(up,float);N=U-TT*(TT@U)[:,None];N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None]
        s.L.append((C,r,N,flat,k));s.path(C,r);return s
    def field(s,P):
        D=np.full(len(P),1e3)
        for f,k in s.extra: q=f(P);D=s.smin(D,q,k)
        for C,R,N,fl,k in s.L:
            I=np.where(((P>C.min(0)-R.max()-6)&(P<C.max(0)+R.max()+6)).all(1))[0]
            if not len(I):continue
            Q=P[I];q=np.full(len(I),1e3)
            for i in range(len(C)-1):
                ab=C[i+1]-C[i];h=np.clip(((Q-C[i])@ab)/max(ab@ab,1e-6),0,1);e=Q-C[i]-h[:,None]*ab;en=e@N[i];q=np.minimum(q,np.sqrt(np.maximum((e*e).sum(1)-en**2,0)+(en/fl)**2)-R[i]-(R[i+1]-R[i])*h)
            D[I]=s.smin(D[I],q,k)
        return D
    @staticmethod
    def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def cap(L,rad=(16.4,16.4,17.4),low=149.5):
    """skull cap of hair whose front edge follows the drawn fringe line L (face units, viewer-left to right)"""
    L=np.array([(-15,148),(-12.2,151)]+list(L)+[(12.2,151),(15,148)],float);y_=-L[::-1,0]*1.13;z_=146.6+(L[::-1,1]-146.6)*1.055;e_=PI(y_,z_);sl=e_.derivative();r=np.array(rad)
    def f(P):
        y=np.clip(P[:,1],-16.8,16.8);b=np.clip((P[:,0]+1.5)/5,0,1);b=b*b*(3-2*b);e=e_(y)*b+low*(1-b);g=(e-P[:,2])/np.sqrt(1+(sl(y)*b)**2);near=np.exp(-np.maximum(P[:,2]-e,0)/4.)*b;R=r+near[:,None]*[.9,.5,0];Q=P-[-1.6,0,163]
        k0=np.linalg.norm(Q/R,axis=1);k1=np.linalg.norm(Q/R**2,axis=1);d=k0*(k0-1)/np.maximum(k1,1e-6);h=np.maximum(1.3-np.abs(d-g),0)/1.3;return np.maximum(d,g)+h*h*1.3*.25
    return f,e_
# ---------------------------------------------------------------- model
def build():
    m=Mesh();m.grad=False;g=lambda n:'girl_'+n+(str(LOOK) if n in OWN else '')
    def shell(tex,G,U,W,line=.36,inside=False):
        G=np.asarray(G,float);c=G.mean(1)
        def mk(fl): q=Mesh();q.surf('x',G,U,W,flip=fl);return q.flat()['x']
        P,N,_,_,F=mk(False);cc=np.repeat(c,G.shape[1],0);fl=((G.reshape(-1,3)-cc)*N).sum()<0
        if fl:P,N,_,_,F=mk(True)
        m.surf(tex,G,U,W,flip=fl)
        if inside:m.surf(tex,cc.reshape(G.shape)+(G-cc.reshape(G.shape))*.975,U,W,flip=not fl,tint=(.55,.52,.62))
        if line:m.raw('ink#o',P+N*line,np.zeros((len(P),2)),F[:,::-1])
        return G.reshape(-1,3),F
    def loft(tex,rows,arc=(-180,180),n=44,rep=1,wob=None,line=.36,inside=False,pw=.9):
        """rows: (z,rx,ry[,cx]). angle 0 = front"""
        th=np.radians(np.linspace(*arc,n+1));G=[]
        for i,r in enumerate(rows):
            z,rx,ry=r[:3];cx=r[3] if len(r)>3 else -.6;v=i/(len(rows)-1);ring=[]
            for t in th:
                k,dz=wob(t,v) if wob else (1,0);ring.append((np.sign(cos(t))*abs(cos(t))**pw*rx*k+cx,np.sign(sin(t))*abs(sin(t))**pw*ry*k,z+dz))
            G.append(ring)
        return shell(tex,G,np.linspace(0,rep,n+1)[None]*np.ones((len(rows),1)),np.linspace(0,1,len(rows))[:,None]*np.ones((1,n+1)),line,inside)
    def edge(tex,pts,r=.5): m.tube(tex,pts,r,6)
    TB=np.array([(84,11.6,15.6),(89,11.6,15.6),(97,9.8,13.2),(105,8.9,11.7),(113,9.9,13.0),(121,11.6,14.9),(127,11.6,15.8),(132,10.0,14.6),(136,7.6,10.4),(139,6.2,7.4),(142,5.8,6.4)])
    tx,ty=PI(TB[:,0],TB[:,1]),PI(TB[:,0],TB[:,2]);tor=lambda zs,o=0:[(z,float(tx(z))+o,float(ty(z))+o) for z in zs]
    m.push(sc(.93))
    # ---- head
    m.push(sc(.9),tr(0,0,24.2));m.push(tr(.6,0,149),sc(1.15),tr(0,0,-146.6))
    h=Clay(3.5);h.ell((-.6,0,160.6),(12.2,11.8,11.6));h.ell((2.2,0,152.8),(8.8,10.3,7.4),5);h.ell((4.2,0,147.8),(5.6,6.2,4.0),5);h.cone((9.6,0,153),(10.5,0,151.8),.6,.7,1.6)
    for q in(-1,1):h.ell((-.6,q*12.3,154.4),(2.4,1.3,3.7),1.2)
    V,F=h.mesh(.8,3200);put(m,g(f'face{LOOK}'),V,F,uv=lambda V,N:np.stack([np.where((N[:,0]>-.1)&(V[:,0]>-1),(V[:,1]+12)/24,.02),np.where((N[:,0]>-.1)&(V[:,0]>-1),(171-V[:,2])/28,.9)],1),line=.28)
    n=Clay(3);n.cone((-1.8,0,131),(-.4,0,151),5.2,4.9);V,F=n.mesh(1,300);put(m,g('skin'),V,F,line=.25)
    if LOOK==3:      # choker
        m.stack.append(m.stack[-1]@tr(-1.2,0,140.6));m.torus(g('black'),5.4,.8,24,6);m.ball(g('gold'),(6.2,0,-.8),(.6,1.0,1.2));m.stack.pop()
    m.stack.pop();m.push(tr(1.6,0,149),sc(1.06,1.08,1.09),tr(0,0,-146.6))
    H=Sweep()
    if LOOK==1: line_=[(-10.4,155.5),(-9.6,159.5),(-8.4,163.2),(-7.1,165.8),(-6.0,166.2),(-4.2,164.8),(-1.6,162.6),(.6,160.4),(1.6,159.4),(2.2,160.2),(3.0,162.8),(4.6,164.8),(6.6,165.0),(8.4,163.2),(9.7,159.6),(10.4,155.5)]
    if LOOK==2: line_=[(-10.6,154),(-9.9,159),(-8.6,162.6),(-7.0,163.6),(-5.6,162.6),(-4.6,161.9),(-3.9,163.2),(-2.4,163.7),(-.9,161.8),(.1,160.4),(.9,162.0),(2.3,163.8),(3.8,163.0),(4.8,162.0),(5.8,162.9),(7.2,163.6),(8.7,162.5),(9.9,159),(10.6,154)]
    if LOOK==3: line_=[(-10.8,152.5),(-10.0,157),(-8.8,160.6),(-6.8,163.6),(-4.4,166.4),(-2.2,169.3),(-1.0,170.6),(0,170.2),(1.4,168.4),(3.8,165.6),(6.4,163.0),(8.6,160.2),(9.9,156.6),(10.8,152.5)]
    f,e_=cap(line_);H.extra.append((f,.5));H.o.append(('e',A3(-1.6,0,163),A3(17.6,17.4,17.8),None,None,1.))
    if LOOK==1:      # fluffy bob that flips out, plus a bouncy side ponytail
        for q in(-1,1):
            H.lock([(0,q*8,172),(3,q*14.6,166),(3.4,q*16.4,158),(3.4,q*16.0,151),(4.4,q*18.4,147.4),(5.2,q*20.6,148.4)],6.6,.62,(.4,q,0),2.4)
            H.lock([(-5,q*8,172),(-4,q*16,165),(-4,q*17.6,156),(-4,q*17.4,149),(-4,q*20.6,145),(-4,q*23,146.4)],7.6,.62,(0,q,0),2.4)
        for a in(125,155,180,205,235):
            t=radians(a);c,s_=cos(t),sin(t);H.lock([(c*8-2,s_*8,171),(c*16-2,s_*16,164),(c*17.6-2,s_*17,155),(c*17-2,s_*16.6,148.6),(c*20-2,s_*19.6,144.4),(c*22.4-2,s_*22,146)],7.4,.62,(c,s_,0),2.0)
        for P,w in(([(-4,-10,177),(-6,-17,182),(-8,-25,180),(-9,-30,171),(-8,-31,160),(-6,-34,153),(-5,-37.4,153.6)],7.4),([(-4,-10,177),(-7,-17,180),(-11,-23,176),(-13,-26,166),(-13,-26,157),(-14,-29,151),(-15,-32,151)],6.8),([(-3,-10,177),(-3,-17,181.6),(-2,-24,178),(-1,-27.6,169),(0,-27,161),(2,-29,156.4),(3.4,-31,157)],5.8)):H.lock(P,w,.72,(1,0,0),1.6)
        H.lock([(-2,2,176),(-1,5,182),(1,10,184),(4,13.6,182)],3.6,.6,(0,0,1),1.4)
    if LOOK==2:      # sleek crown, very long twin tails
        for q in(-1,1):
            H.lock([(2,q*8,172),(5,q*14.4,165),(5.6,q*15.6,156),(5.4,q*14.8,147),(5.8,q*15.4,139),(7,q*17,135)],4.2,.55,(.5,q,0),1.8,1.7)
            for P,w in(([(-4,q*13,174),(-6,q*20,177),(-9,q*27,171),(-11,q*30,154),(-12,q*28,134),(-13,q*29,114),(-12,q*34,99),(-10,q*38,97)],8.0),([(-4,q*13,174),(-8,q*20,175),(-14,q*25,166),(-17,q*26,148),(-18,q*23,128),(-18,q*23,110),(-19,q*27,97),(-20,q*31,95)],7.6),([(-3,q*13,174),(-3,q*20,176),(-4,q*26,168),(-5,q*27,152),(-6,q*25.6,136),(-6,q*27,122),(-4,q*31,114)],5.4)):H.lock(P,w,.7,(1,0,0),1.8,2.4,n=30)
        H.lock([(-2,0,176),(0,-2,182.4),(3,-6,184),(6,-8.6,181.4)],3.2,.6,(0,0,1),1.4)
    if LOOK==3:      # long loose waves to the waist
        for i,a in enumerate((104,124,143,162,180,198,217,236,256)):
            t=radians(a);c,s_=cos(t),sin(t);w_=2.6*(-1)**i;q=1 if s_>0 else -1;e=1 if i%2 else 0
            H.lock([(c*8-2,s_*8,173),(c*16-2,s_*16,163),(c*17-3,s_*17.4+w_*.4,148),(c*14-6,s_*18.4+w_,132),(c*12-9,s_*17.6-w_,116),(c*12-10,s_*18.6+w_*.6,102+e*5),(c*13-10,s_*22+q*3,95+e*6)],9.6,.66,(c,s_*.8,0),2.0,2.6,n=30)
        for q in(-1,1):
            H.lock([(2,q*8,173),(5,q*14.8,165),(5.6,q*16.4,155),(6.2,q*16,144),(9.4,q*14.6,133),(11.4,q*15,123),(12.4,q*17.4,117)],5.6,.55,(.6,q,0),2.0,2.0,n=28)
        H.lock([(-3,1,176),(-2,4,182),(0,9,184),(3,12.4,182)],3.2,.6,(0,0,1),1.4)
    V,F=H.mesh(.62,20000,1);put(m,g('hair'),V,F,line=.34)
    from mathutils.bvhtree import BVHTree
    bv=BVHTree.FromPolygons(V.tolist(),F.tolist());C=[]
    for y in np.linspace(-10.4*1.13,10.4*1.13,90):
        h=bv.ray_cast((40.,float(y),float(e_(y)+.42)),(-1.,0.,0.),40.)
        if h[0] is not None and h[0][0]>5:C.append(np.array(h[0])+[.12,0,0])
    m.tube('ink',C,[.27*(.25+.75*sin(pi*(i+.5)/len(C))**.5) for i in range(len(C))],6)
    def back(P,w=.24):                 # a few drawn strands on the back of the hair
        C=[]
        for y,z in curve([(0,*p) for p in P],16)[:,1:]:
            h=bv.ray_cast((-60.,float(y),float(z)),(1.,0.,0.),70.)
            if h[0] is not None:C.append(np.array(h[0])-[.1,0,0])
        if len(C)>3:m.tube('ink',C,[w*sin(pi*(i+.6)/(len(C)+.2))**.6 for i in range(len(C))],5)
    for P in {1:[[(1,174),(4,166),(3,156)],[(-6,171),(-9,163),(-8,154)],[(9,170),(11.5,163),(10.5,155)]],2:[[(0,179),(.6,170),(0,158),(.3,150)],[(-4,170),(-9,173),(-13,175)],[(4,170),(9,173),(13,175)]],3:[[(1,172),(4,156),(0,138),(3,118)],[(-7,166),(-10,148),(-6,130),(-9,112)],[(8,166),(12,150),(8,132),(11,114)],[(-2,140),(-4,124),(-2,108)]]}[LOOK]:back(P)
    def side(q,P,w=.24):
        C=[]
        for x,z in curve([(a,0,b) for a,b in P],16)[:,[0,2]]:
            h=bv.ray_cast((float(x),q*60.,float(z)),(0.,-q*1.,0.),58.)
            if h[0] is not None:C.append(np.array(h[0])+[0,q*.1,0])
        if len(C)>3:m.tube('ink',C,[w*sin(pi*(i+.6)/(len(C)+.2))**.6 for i in range(len(C))],5)
    if LOOK==3:
        for q in(-1,1):
            for P in([(3,176),(5,166),(3,152),(4,138)],[(-2,175),(-3,160),(0,146),(-3,128)],[(-7,172),(-9,154),(-6,138),(-9,118)]):side(q,P)
    def bow(c,out,up,s,tex,tails=1.,nrm=(-1,0,0)):
        c,out,up=map(np.array,(c,out,up));B=Sweep()
        for q in(-1,1):B.lock([c,c+out*q*s*.55+up*s*.28,c+out*q*s*1.15+up*s*.42,c+out*q*s*1.5+up*s*.05],s*.62,.42,nrm,.3,R=[.25,.85,1.,.7])
        for q in(-1,1):
            if tails:B.lock([c,c+out*q*s*.35-up*s*.7*tails,c+out*q*s*.75-up*s*1.7*tails],s*.42,.25,nrm,.3,R=[.4,.8,1.05])
        B.lock([c-up*s*.2,c+up*s*.2],s*.34,.9,nrm,.2,R=[1,1]);V,F=B.mesh(.5,2600);put(m,tex,V,F,line=.32)
    if LOOK==1:
        P=[(-5+3.8*cos(t)*.6,-14.8-2.6*cos(t)*.5,179.8+3.8*sin(t)) for t in np.linspace(0,2*pi,16)];m.tube(g('navy'),P,1.5,8)
        with m.push(tr(12.6,9.6,171.5),rot('z',38),rot('y',-24)):      # star clip
            S=[(0,0,0)]+[(0,(3.6 if i%2==0 else 1.6)*sin(i*pi/5),(3.6 if i%2==0 else 1.6)*cos(i*pi/5)) for i in range(10)];Q=np.array([(.9,0,0)]+S[1:]);F=np.array([(0,1+i,1+(i+1)%10) for i in range(10)])
            for tex,k,o in(('ink',1.28,.9),(g('yellow'),1.,1.4)):P=Q*[1,k,k]+[o,0,0];m.raw(tex,P,np.zeros((11,2)),F,False);m.raw(tex,P,np.zeros((11,2)),F[:,::-1],False)
    if LOOK==2:
        for q in(-1,1):bow((-1.5,q*17.6,177.5),(0,.92,-.38*q),(0,.38*q,.92),7.4,g('pink'),1.1,(1,0,0))
    if LOOK==3:
        for q in(-1,1):
            B=Sweep();B.lock([(3,q*9.4,175),(4,q*12.6,180.6),(3.6,q*14.2,185.6),(2.2,q*13.0,190)],2.7,1.,(1,0,0),.3,R=[1,.9,.6,.12]);V,F=B.mesh(.45,900);put(m,g('horn'),V,F,line=.3)
            m.tube(g('gold'),[(3.9+2.75*cos(t),q*12.2+2.75*sin(t),179.8-q*sin(t)*.9) for t in np.linspace(0,2*pi,16)],.5,6)
    m.stack.pop();m.stack.pop();m.push(sc(.9),sc(1.07,1.07,1.195))
    # ---- legs
    feet={-1:(2.5,-9.5),1:(-2.5,10.5)};p=Clay(4);p.ell((-1,0,88),(10.6,14.4,8));LN=[]
    for q in(-1,1):
        fx,fy=feet[q];hp=A3(-.4,q*7.2,84);kn=A3(2+fx*.4,q*8.4,48.5);an=A3(fx-1.2,fy,17);p.cone(hp,kn,8.7,5.3,3);p.ell(hp*.66+kn*.34+(.8,q*.8,0),(8.2,8.0,14),4);p.cone(kn,an,5.3,3.7,3);p.ell(kn*.66+an*.34+(-2.0,0,0),(5.2,5.0,10),4)
        LN+=[[(kn[0]+6,kn[1]-q*3,51),(kn[0]+7,kn[1],49.6),(kn[0]+6,kn[1]+q*3,51)]]
    V,F=p.mesh(.95,5000);put(m,g('tights'),V,F,34,line=.32);crease(m,V,F,LN,.2)
    top={1:33,2:43,3:27}[LOOK];fat={1:1.35,2:.7,3:.9}[LOOK]
    for q in(-1,1):
        fx,fy=feet[q];kn=A3(2+fx*.4,q*8.4,48.5);an=A3(fx-1.2,fy,17);t=radians(q*12);f=lambda x,y,z:(fx-1+x*cos(t)-y*sin(t),fy+x*sin(t)+y*cos(t),z);u=(top-17)/31.5;c=an*(1-u)+kn*u;c[0]-=.9*(LOOK==2)
        B=Clay(3.5);B.cone(c,A3(*f(-1,0,17)),(6.4 if LOOK==2 else 4.9)+fat,4.4+fat);B.cone(f(-1,0,17),f(-1.6,0,8),4.4+fat,4.8+fat*.7);B.cone(f(-2,0,7.4),f(7.6,0,6.4),4.9+fat*.7,4.5+fat*.6);B.ell(f(9.6,0,6.0),(5.8+fat*.8,5.0+fat*.8,4.2+fat*.6),4);B.cut(lambda P:2.6-P[:,2]);B.cut(lambda P:P[:,2]-top)
        BV=B.mesh(.7,3000);put(m,g('boot'),*BV,30)
        S=Clay(3);sh=4.8 if LOOK==1 else 3.4;k=fat*.8
        S.cone(f(-3.4,0,2.4),f(3.6,0,2.4),5.5+k,5.4+k);S.cone(f(3.6,0,2.4),f(10,0,2.4),5.4+k,5.9+k);S.cut(lambda P:np.maximum(-P[:,2],P[:,2]-sh));V,F=S.mesh(.7,900);put(m,g('sole'),V,F,30)
        R=((6.4 if LOOK==2 else 4.9)+fat)+.5;ring=lambda z0,r,tr_=1.1,tex='white':m.tube(g(tex),[(c[0]+r*cos(a),c[1]+r*sin(a),z0) for a in np.linspace(0,2*pi,25)],tr_,8)
        if LOOK==1:
            ring(top-1,R,2.1,'white');crease(m,*BV,[[f(8.6-i*2.5,-4.2,10+i*3.2),f(9.6-i*2.5,0,12.5+i*3.2),f(8.6-i*2.5,4.2,10+i*3.2)] for i in range(4)],.6,'girl_white',.35)
        if LOOK==2:
            ring(top-.6,R,1.5,'cream');crease(m,*BV,[[f(5-i*1.6,-3.0,14+i*5),f(7-i*1.4,0,15.6+i*5),f(5-i*1.6,3.0,14+i*5)] for i in range(5)],.45,'girl_cream',.3)
        if LOOK==3:
            ring(top-.4,R,1.0,'gold')
            for z in(12,19):crease(m,*BV,[[f(3,-8,z),f(9,-4,z+1),f(9,4,z+1),f(3,8,z)]],.8,'girl_lilac',.3)
    # ---- clothes
    pl=lambda n,a:(lambda t,v:(1+a*v*(2*abs(((t*n/(2*pi))%1)-.5)-.5),0))
    arms={1:{-1:((3,-27.5,122),(4,-33,143)),1:((-3,25.5,109),(8,24,90))},2:{-1:((-5,-27.5,112),(6.5,-19.5,99)),1:((0,24.5,109),(6,33,92))},3:{-1:((4,-27.0,111),(13.5,-27.5,127.5)),1:((-2,24.5,109),(9,23,91))}}[LOOK]
    if RIG:arms={q:((-2,q*24.5,109),(9,q*23.5,91)) for q in(-1,1)}      # both arms relaxed, for the skeleton
    def sleeve(tex,q,rs,k=2.,to=1.):
        s_=A3(-.8,q*13.6,130.5);e=A3(*arms[q][0]);w=A3(*arms[q][1]);w2=e+(w-e)*to;P=[s_,s_*.5+e*.5+(0,q*.9,1.2),e,e*.5+w2*.5,w2];B=Sweep()
        d=np.linspace(0,1,18);C=PI([0,.27,.54,.77,1],np.array(P))(d);r=PI([0,.27,.54,.77,1],rs)(d)
        for i in range(17):B.cone(C[i],C[i+1],r[i],r[i+1])
        B.field=lambda P,B=B:np.minimum.reduce([np.linalg.norm(P-a-np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1)[:,None]*(b-a),axis=1)-(c+(dd-c)*np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1)) for _,a,b,c,dd,_ in B.o])
        V,F=B.mesh(.75,2600);put(m,g(tex),V,F,30);dr=(w-e)/np.linalg.norm(w-e)
        crease(m,V,F,[[e+dr*3+(6,q*2,1),e+dr*3+(7,0,0),e+dr*3+(5,-q*4,1)],[e-dr*1+(6,q*3,2),e-dr*1+(7,0,1),e-dr*1+(5,-q*4,2)]],.22);return w2,dr
    def cuff(tex,c,d,r,th=1.2,n=22):
        a=np.cross(d,[0,1,.3]);a/=np.linalg.norm(a);b=np.cross(d,a);m.tube(g(tex),[c+r*(a*cos(t)+b*sin(t)) for t in np.linspace(0,2*pi,n)],th,8)
        m.tube('ink',[c+d*th*.95+(r+th*.35)*(a*cos(t)+b*sin(t)) for t in np.linspace(0,2*pi,n)],.24,5)
    if LOOK==1:
        loft(g('white'),tor([100,105,110,116,122,127,132,136,139]))
        loft(g('skirt1'),[(105,9.6,12.4),(101,10.8,14.0),(95,13.0,16.6),(88,15.6,19.6),(80,18.0,22.4),(74,19.4,24.2)],n=144,rep=1,wob=pl(24,.13),inside=True,pw=1.)
        loft(g('navy'),[(103.4,10.2,13.0),(105.8,9.9,12.7)])
        jk=lambda z,o:(z,float(tx(z))+o,float(ty(z))+o)      # puffer, worn open
        rows=[(137,7.8,10.6),jk(133,2.4),jk(129,3.4),jk(125.6,2.5),jk(122,3.9),jk(118,4.3),jk(114.6,3.2),jk(111.4,4.6),jk(108.4,4.6),jk(106,3.4)]
        loft(g('jacket'),rows,(26,334),n=40,inside=True);loft(g('rib'),[jk(106.4,2.9),jk(105.4,3.9),jk(102.6,3.9),jk(101.6,2.8)],(26,334),n=40,rep=4,inside=True)
        for a in(26,334):
            t=radians(a);edge(g('white'),[(cos(t)**.9*(r[1]+.2)-.6,np.sign(sin(t))*abs(sin(t))**.9*(r[2]+.2),r[0]) for r in rows]+[(cos(t)**.9*(float(tx(102))+3.6)-.6,np.sign(sin(t))*abs(sin(t))**.9*(float(ty(102))+3.6),102)],.75)
        C=Clay(2);C.path([A3(-1.2+8.4*cos(t),9.6*sin(t),138.4-3.0*cos(t)) for t in np.linspace(.5,2*pi-.5,18)],[2.4]*18,1.);V,F=C.mesh(.8,1600);put(m,g('yellow'),V,F)
        for q in(-1,1):
            w,d=sleeve('yellow',q,[6.6,7.4,6.6,6.7,5.4],to=.88);cuff('white',w+d*.6,d,3.6,1.5)
        m.ball(g('gold'),(11.6,0,123.4),(.7,1.5,1.4))
        for q in(-1,1):m.tube(g('gold'),[(8.6,q*6.2,133),(11.2,q*3.6,127),(12.0,0,124)],.28,5)
    if LOOK==2:
        loft(g('teal'),tor([102,105,109,113,117,121,125,129,132,136,139],.7))
        def fall(t,v): return 1+.05*v*sin(t*9),1.0*v*sin(t*9+1)
        loft(g('skirt2'),[(105,9.9,12.7),(100,11.6,15.0),(93,14.4,18.2),(84,17.6,21.8),(74,20.4,25.0),(63,22.8,27.8)],n=108,rep=6,wob=fall,inside=True,pw=1.)
        loft(g('cream'),[(130.4,12.2,17.0),(132.6,11.2,15.8),(136,9.0,12.0),(139.4,7.0,8.4),(140,6.4,7.4)],(12,348),n=40,inside=True)
        loft(g('cream'),[(102.4,10.6,13.4),(103,11.2,14.0),(107.4,10.4,13.2),(108,9.8,12.5)])
        for q in(-1,1):
            for z in(126,120,114):m.ball(g('gold'),(float(tx(z))+.55-.25,q*4.0,z),(.8,1.25,1.15))
            w,d=sleeve('teal',q,[6.4,5.6,5.0,5.2,6.2],to=.84);cuff('cream',w,d,5.2,1.3)
        bow((12.6,0,132.6),(0,1,0),(0,0,1),4.2,g('pink'),1.2,(1,0,0));bow((-13.4,0,106),(0,1,0),(0,0,1),10.5,g('cream'),1.5,(1,0,0))
    if LOOK==3:
        loft(g('dress'),tor([98,102,106,110,115,120,125,129,133,137,140.4],.5))
        sc_=lambda n,a,k:(lambda t,v:(1+k*v*sin(t*n),-a*v*abs(sin(t*n/2))))
        loft(g('skirt3b'),[(96,12,15.4),(88,15.4,19.2),(80,18.4,22.6),(71,20.6,25.2)],n=120,rep=2,wob=sc_(12,2.6,.03),inside=True,pw=1.)
        loft(g('skirt3'),[(104.6,9.6,12.4),(99,11.6,14.8),(91,15.0,18.8),(82.5,18.6,23.0)],n=120,rep=2,wob=sc_(12,2.6,.04),inside=True,pw=1.)
        loft(g('gold'),[(103.4,10.0,12.8),(105.8,9.7,12.4)])
        for q in(-1,1):w,d=sleeve('dress',q,[5.6,4.6,4.0,4.0,3.6],to=.94);cuff('gold',w,d,3.1,.8)
        cp=[(138.6,7.6,8.8),(136,9.6,13.0),(132,12.0,18.4),(127,14.0,22.6),(121,15.6,25.4),(115.5,16.8,27.6),(110.5,17.6,29.0)]
        loft(g('cape'),cp,(17,343),n=88,rep=3,wob=lambda t,v:(1+.03*v*sin(t*10),-1.8*v*abs(sin(t*5))),inside=True)
        for a in(17,343):
            t=radians(a);edge(g('gold'),[(cos(t)**.9*(r[1]+.2)-.6,np.sign(sin(t))*abs(sin(t))**.9*(r[2]+.2),r[0]-1.8*(i/6)*abs(sin(t*5))) for i,r in enumerate(cp)],.6)
        C=Clay(2.5);C.path([A3(-2.4+9.6*cos(t),10.6*sin(t),138.4-2.6*cos(t)+1.0*(cos(t)<0)) for t in np.linspace(.42,2*pi-.42,20)],[2.0+1.6*max(-cos(t),0) for t in np.linspace(.42,2*pi-.42,20)],1.);V,F=C.mesh(.8,1800);put(m,g('lilac'),V,F)
        with m.push(tr(10.6,0,134.4)):
            Q=np.array([(1.5,0,0)]+[(0,(3.6 if i%2==0 else 1.5)*sin(i*pi/5),(3.6 if i%2==0 else 1.5)*cos(i*pi/5)) for i in range(10)]);F=np.array([(0,1+i,1+(i+1)%10) for i in range(10)])
            for tex,k,o in(('ink',1.25,.3),(g('gold'),1.,.8)):P=Q*[1,k,k]+[o,0,0];m.raw(tex,P,np.zeros((11,2)),F,False);m.raw(tex,P,np.zeros((11,2)),F[:,::-1],False)
    # ---- hands
    for q in(-1,1):
        e=A3(*arms[q][0]);w=A3(*arms[q][1]);d=(w-e)/np.linalg.norm(w-e);up_=LOOK in(1,3) and q<0 and not RIG;side=A3(1,0,0) if not up_ else A3(.15,1,0);side-=d*(side@d);side/=np.linalg.norm(side);inn=np.cross(d,side);inn*=1 if (inn[0]>0 if up_ else inn[1]*q<0) else -1
        op=LOOK==1 and q<0 and not RIG;pt=lambda a,b,c:w+(d*a+side*b+inn*c)*.84;G=Clay(1.2);G.cone(pt(-4,0,0),pt(2,0,0),2.9,2.8);G.ell(pt(5.0,.2,.2),(3.2,3.0,3.6),1.6)
        for i,b in enumerate((-2.7,-.9,.95,2.7)):
            l=(5.6,6.8,7.2,6.4)[i];cu=.2 if op else 1.;sp=1.5 if op else 1.05
            if LOOK==3 and up_:      # pointing up, mid-story
                if i==3:G.path([pt(6.6,b,.2),pt(10.6,b*1.05,.1),pt(15.0,b*1.1,.5)],[1.3,1.2,.95],.3)
                else:G.path([pt(6.4,b*1.05,.2),pt(8.6,b*1.05,1.6),pt(7.6,b*1.05,3.6),pt(5.2,b,3.4)],[1.35,1.35,1.25,1.1],.25)
            else:G.path([pt(7.0,b,.2),pt(7.4+l*.5,b*sp,1.0*cu),pt(7.4+l*.92,b*sp*1.08,2.9*cu)],[1.2,1.1,.9],.4)
        if LOOK==3 and up_:G.path([pt(2.6,2.6,.8),pt(4.6,3.8,3.0),pt(6.0,1.6,4.9),pt(6.2,-.4,5.2)],[1.5,1.35,1.2,1.0],.3)
        else:G.path([pt(3,2.6,.6),pt(6.0,5.2,1.4),pt(9.0,5.8,1.8)],[1.45,1.25,.95],.8)
        V,F=G.mesh(.36,3000,2);put(m,g('skin'),V,F,line=.25)
    m.stack.pop();m.stack.pop();return m
if __name__=='__main__':
    paint();m=build();print('look',LOOK,'tris',m.save(sys.argv[1]),'drawn',sum(len(v[4]) for k,v in m.flat().items() if '#o' not in k))
