"""Mystie, built from TyreeMystic's own drawings. python mystie.py OUT.msh"""
import sys, os, numpy as np
from math import *
from PIL import Image, ImageDraw
from meshlib import *
from sculpt import *
import textures as T
TEX=T.OUT
def flat(name,col,var=.03,seed=1,n=128):
    a=T.noise(seed,2.3,2,1,256)[::2,::2]-.5;c=np.clip(T.hx(col)*(1+var*4*a[...,None]),0,1);Image.fromarray((c*255).astype('uint8')).resize((256,256),1).save(f'{TEX}/{name}.png',optimize=True)
def face(name='mystie_face',mood='calm'):
    """painted front-on: 24 cm wide (y -12..12), 28 cm tall (z 171..143)"""
    K=8;W,H=192,224;im=Image.new('RGB',(W*K,H*K),'#f3f1f6');d=ImageDraw.Draw(im);s=W*K/24
    X=lambda y:(y+12)*s; Z=lambda z:(171-z)*s
    def line(P,w,c='#0c0a10',taper=True):
        P=np.array(P,float);t=np.linspace(0,1,40);n=len(P)-1;Q=np.zeros((40,2))
        for i in range(n+1): Q+=comb(n,i)*((1-t)**(n-i)*t**i)[:,None]*P[i]
        for i,(y,z) in enumerate(Q): r=w*s*(.5 if not taper else .5*(sin(pi*min(max(t[i],.04),.96))**.55)); d.ellipse([X(y)-r,Z(z)-r,X(y)+r,Z(z)+r],fill=c)
    # soft shade under the fringe
    for i in range(40): pass
    d.polygon([(X(-12),Z(171)),(X(12),Z(171)),(X(12),Z(161)),(X(6),Z(160.4)),(X(0),Z(159.4)),(X(-6),Z(160.4)),(X(-12),Z(161))],fill='#f3f1f6')
    for q in(-1,1):
        c=q*5.35; w=3.55; top=158.9; bot=152.3; P=[]
        for a in np.linspace(0,2*pi,90):
            ca,sa=cos(a),sin(a); u=np.sign(ca)*abs(ca)**.72; v=np.sign(sa)*abs(sa)**.78; P.append((X(c+w*u),Z((top+bot)/2+(top-bot)/2*v)))
        d.polygon(P,fill='#ffffff'); px=c-q*.35
        d.ellipse([X(px-1.75),Z(157.9),X(px+1.75),Z(153.3)],fill='#b4afc4'); d.ellipse([X(px-1.55),Z(157.65),X(px+1.55),Z(153.5)],fill='#efedf5'); d.ellipse([X(px-.5),Z(156.9),X(px+.5),Z(154.3)],fill='#0c0a10'); d.ellipse([X(px+.5),Z(157.3),X(px+1.25),Z(156.3)],fill='#ffffff')
        lid=[(c-w*u_,z_) for u_,z_ in((1,0),)]
        line([(c-q*w*1.03,156.2),(c-q*w*.98,159.3),(c,159.9),(c+q*w*1.0,159.4),(c+q*w*1.06,156.0)],.85)
        line([(c-q*w*.8,153.4),(c-q*w*.4,151.95),(c+q*w*.5,151.95),(c+q*w*1.0,152.4),(c+q*w*1.0,155.2)],.24)
        line([(c-q*w*.8,161.2),(c-q*.2,162.5),(c+q*w*1.1,162.0)],.85)
    line([(.1,150.6),(.75,149.9),(.15,149.7)],.26); 
    line([(-2.0,146.8),(0,146.35),(2.1,146.9)],.3)
    im=im.resize((W*4,H*4),Image.LANCZOS); im.save(f'{TEX}/{name}.png',optimize=True)
def crease(m,V,F,lines,w=.3,tex='ink',off=.06):
    from mathutils.bvhtree import BVHTree
    b=BVHTree.FromPolygons(V.tolist(),F.tolist())
    for L_ in lines:
        P=[]
        for p in curve(L_,12): h=b.find_nearest(p.tolist());P.append(np.array(h[0])+np.array(h[1])*off)
        m.tube(tex,P,[w*sin(pi*(i+.6)/12.2)**.7 for i in range(12)],5)
def curve(P,n=7):
    P=np.array(P,float);t=np.linspace(0,1,n);k=len(P)-1;return sum(comb(k,i)*((1-t)**(k-i)*t**i)[:,None]*P[i] for i in range(k+1))
def build():
    m=Mesh();m.grad=False
    m.push(tr(.6,0,149),sc(1.17),tr(0,0,-146.6))
    # ---- head -----------------------------------------------------------
    h=Clay(3.5);h.ell((-.6,0,160.6),(12.2,11.8,11.6)); h.ell((2.2,0,152.8),(8.8,10.5,7.6),5); h.ell((4.0,0,147.6),(5.8,6.8,4.4),5); h.cone((9.6,0,153),(10.7,0,151.6),.7,.85,1.6)
    for q in(-1,1): h.ell((-.6,q*12.3,154.4),(2.4,1.3,3.7),1.2);h.ell((-.9,q*13.0,155.6),(2.6,.9,2.6),.8); h.ell((8.0,q*5.4,151.4),(2.2,2.6,2.0),3)
    V,F=h.mesh(.7,3600); put(m,'mystie_face',V,F,uv=lambda V,N:np.stack([np.where((N[:,0]>-.1)&(V[:,0]>-1),(V[:,1]+12)/24,.02),np.where((N[:,0]>-.1)&(V[:,0]>-1),(171-V[:,2])/28,.9)],1),line=.28)
    n=Clay(3);n.cone((-1.8,0,134),(-.4,0,151),6.4,5.8);V,F=n.mesh(1,200);put(m,'mystie_skin',V,F,line=.25)
    n=Clay(2);n.cone((-1.6,0,131),(-1.0,0,141.4),8.6,7.0);n.cut(lambda P:P[:,2]-143.2-.14*(P[:,0]*-1));V,F=n.mesh(.7,900);put(m,'mystie_black',V,F,line=.25)
    m.stack.pop();m.push(tr(1.6,0,149),sc(1.06,1.10,1.09),tr(0,0,-146.6))     # head grows, hair stays its own size
    # ---- hair: a round cloud in stepped layers, every wave ending in an outward flick ----
    c0=np.array([-2.4,0,160.6]);H=Clay(3);H.ell((-2.6,0,163.0),(13.8,14.4,12.0),3);H.ell((-6.2,0,155.5),(10.2,14.2,11.5),4)
    H.cut(lambda P:-np.maximum(np.maximum(3.2-P[:,0],P[:,2]-163.9),np.abs(P[:,1])-11.2))
    V,F=H.mesh(.9,1100);ang=lambda V,N:np.stack([np.arctan2(V[:,1],V[:,0]+3)*4/pi,(182-V[:,2])/46],1);put(m,'mystie_hair',V,F,uv=ang,line=0)
    def dome(th,ph,R=1.,th2=0):
        t=radians(th);p=radians(ph);return c0+np.array([15.0*R*sin(p)*cos(t),15.9*R*sin(p)*sin(t),(14.4 if p<pi/2 else 18.5)*R*cos(p)])
    def lock(P,w,flat=.42,up=None,line=.32,n=16,tip=1.6,v=1.):
        P=np.array(P,float);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);
        from scipy.interpolate import CubicSpline
        C=CubicSpline(d/d[-1],P)(np.linspace(0,1,n));t=np.linspace(0,1,n);R=w*np.minimum(1,.45+1.9*t)*np.maximum(1-t**1.7,0)**1.0+.02
        u=np.array(C[n//3]-c0 if up is None else up,float);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];A_=np.cross(u,T_[0]);G=np.zeros((n+1,13,3));th=np.linspace(0,2*pi,13);lx=np.cos(th);ly=np.sign(np.sin(th))*(1-np.abs(lx)**1.5)*np.where(np.sin(th)>0,1.,.55)
        for i in range(n):                              # carry the frame along the curl so the ribbon never flips
            A_=A_-T_[i]*(A_@T_[i]);A_/=np.linalg.norm(A_);B_=np.cross(T_[i],A_);G[i+1]=C[i]+R[i]*(lx[:,None]*A_+ly[:,None]*B_*flat*1.25)
        G[0]=C[0];q=Mesh();q.surf('h',G,np.linspace(0,1,13)[None]*np.ones((n+1,1)),np.linspace(0,v,n+1)[:,None]*np.ones((1,13)));P_,N_,U_,_,F_=q.flat()['h']
        m.raw('mystie_hair',P_,U_*[1,.8]+[w*.37%1,0],F_);m.raw('ink#o',P_+N_*line,np.zeros((len(P_),2)),F_[:,::-1])
    r=np.random.default_rng(12)
    def wave(th,ph0,ph1,w,R,drift,fl,dn=-1.5):   # follow the dome, then sweep out and sideways in one curve
        a=[dome(th+drift*k*k,ph0+(ph1-ph0)*k,R*(1+.05*sin(k*3.1))) for k in(0,.33,.66,1)];e=a[-1];o=e-c0;o[2]=0;o/=np.linalg.norm(o);tan=np.array([-o[1],o[0],0])*np.sign(drift)
        lock(a+[e+o*fl*.75+tan*fl*.55+np.array([0,0,dn-1.5]),e+o*fl*1.35+tan*fl*1.5+np.array([0,0,dn+1.2])],w*1.08,.40,n=22)
    sg=lambda th:-1 if th<180 else 1
    for i,th in enumerate(np.linspace(94,266,9)): wave(th,60,140-abs(th-180)*.07+(i%2)*8,6.4,.95,9*sg(th)*(1 if i%3 else -.6),3.6+(i%2)*1.2,-1.8)
    for i,th in enumerate(np.linspace(84,276,9)): wave(th,34,112+(i%2)*11,7.6,1.04,10*sg(th)*(1 if i%3!=1 else -.6),3.6+(i%3)*.9,-1.4)
    for i,th in enumerate(np.linspace(74,286,8)): wave(th,14,82+(i%2)*12,8.4,1.13,12*sg(th)*(1 if i%3 else -.6),4.4+(i%2)*1.2,-1.6)
    for i,th in enumerate(np.linspace(62,298,7)): wave(th,2,50+(i%2)*13,8.6,1.20,13*sg(th)*(1 if i%2 else -.7),4.2+(i%3)*.8,-1.8)
    lock([(-2,2,174.6),(0,5,177.6),(0,8.4,178.6),(-1,11.6,177.4)],3.0);lock([(-4,-1,175),(-6,-5,178),(-8,-8.4,178.4),(-9.6,-11.6,176.4)],3.0)
    # face framing: in front of the ears, kicks out at the jaw
    for q in(-1,1):
        lock([(2,q*6,174.6),(6.4,q*13.4,170.6),(6.0,q*15.4,163),(3.4,q*14.8,157.5),(2.4,q*15.4,154.6)],4.6,.36,(.8,q*.8,.1))
        lock([(0,q*6,174.6),(2.4,q*15.6,170),(1.0,q*17.4,160),(-1.6,q*15.4,150),(-1.2,q*17,145.4),(-.4,q*20.4,143.6)],5.4,.36,(.4,q,0))
    # fringe: arch, long middle lock swooping to the nose, arch
    F_=(1,0,.12)
    lock([(0,-3.0,175.6),(9.0,-7.2,173.8),(13.2,-10.6,168.4),(12.4,-12.6,163.2),(10.4,-13.8,159.2)],5.4,.34,(1,-.42,.1))
    lock([(0,3.4,175.6),(9.0,7.8,173.8),(13.2,11.0,168.4),(12.4,12.8,163.0),(10.4,14.0,158.8)],5.4,.34,(1,.42,.1))
    lock([(0,-1,176),(9.6,-3.0,174.8),(14.4,-5.4,169.4),(14.4,-7.8,164.8),(13.0,-10.4,161.0)],5.0,.32,F_)
    lock([(0,4,176),(9.6,5.0,174.8),(14.4,6.2,169.4),(14.4,7.6,165.2),(13.4,9.6,161.8)],5.0,.32,F_)
    lock([(0,1,176.4),(9.8,1.0,175.4),(15.4,1.2,169.8),(15.8,.9,163.4),(14.6,-.6,158),(13.6,-2.2,153.8)],6.0,.30,F_,n=20)
    lock([(0,-2,176.6),(8.6,-1.6,176.2),(14.6,-2.4,171.4),(15.6,-3.8,166.4),(14.9,-5.4,162.6)],3.6,.34,F_)
    m.stack.pop()
    # ---- body: solid and athletic ------------------------------------------
    sh=(-1,20.5,133.5)
    pose={-1:dict(el=(2.5,-29.5,109),wr=(12,-28.5,87.5)),1:dict(el=(-2.5,30,109),wr=(7,30.5,86))}
    b=Clay(4)
    for q in(-1,1):
        b=Clay(4);sv=np.array([sh[0],q*sh[1],sh[2]]);e=np.array(pose[q]['el']);w=np.array(pose[q]['wr']);mid=(sv+e)/2
        b.cone(sv*.65+e*.35,e,5.9,5.0,3);b.ell(sv*.35+e*.65+(1.4,0,0),(5.0,5.2,8.0),4);b.ell(sv*.4+e*.6+(-1.6,0,0),(4.8,5.0,8.5),4);b.cone(e,e+(w-e)*.35,4.9,5.3,2.5);b.cone(e+(w-e)*.35,w,5.3,3.5,2.5)
        V,F=b.mesh(.8,2600);put(m,'mystie_black',V,F,30)
        crease(m,V,F,[[e+(5,q*3,3),e+(6,0,1.5),e+(4,-q*4,3)],[e+(5,q*4,-2),e+(6,0,-3),e+(4,-q*4,-1.5)],[w+(4,q*2,5),w+(5,0,3.6),w+(3,-q*3,5)]],.2)
    feet={-1:(1.5,-12.5),1:(-3,13.5)};p=Clay(4.5);p.ell((-.3,0,90),(9.8,13.2,7));p.ell((-4.0,0,86),(7.0,11.8,8))
    LN=[]
    for q in(-1,1):
        fx,fy=feet[q];hp=np.array([0,q*7.8,84]);kn=np.array([2.4+fx*.4,q*10.6,49.]);an=np.array([fx-1.5,fy,20.5])
        p.cone(hp,kn,8.8,6.6,3);p.ell(hp*.62+kn*.38+(1.4,q*1.0,0),(8.6,8.4,15),4);p.cone(kn,an,6.7,5.9,3);p.ell(kn*.68+an*.32+(-2.2,0,0),(6.4,6.6,10),4)
        p.path([an+(0,0,1.2)+np.array([6.4*cos(a),6.4*sin(a),.8*sin(2*a+q)]) for a in np.linspace(0,2*pi,15)],[1.5]*15,1.6)
        x,y,z=kn;LN+=[[(x+8,y-q*5,z+3),(x+9,y,z+1.2),(x+7,y+q*5,z+3.4)],[(x+7,y-q*6,z-3),(x+9,y-q*1,z-4.6),(x+7,y+q*4,z-3.2)],[(x-8,y-q*4,z+2),(x-9,y+q*1,z),(x-7,y+q*5,z+2)],[(an[0]+7,an[1]-q*5,28),(an[0]+8,an[1],25.8),(an[0]+6,an[1]+q*4,27.4)],[(an[0]+7,an[1]+q*5,33),(an[0]+8,an[1]+q*1,30.6),(an[0]+7,an[1]-q*3,31.6)],[(8,q*2.4,84),(10,q*7,80.5),(8,q*12,80)],[(8,q*1.6,80),(10,q*5,76),(9,q*9,74.5)],[(-9,q*3,78),(-11,q*8,75),(-8,q*13,76)]]
    LN+=[[(12,0,90),(12,.3,84),(9,0,79)]]
    V,F=p.mesh(.95,7000);put(m,'mystie_pants',V,F,34);crease(m,V,F,LN,.27)
    for q in(-1,1):     # chunky high-top trainers
        fx,fy=feet[q];t=radians(q*13);f=lambda x,y,z:(fx-1+x*cos(t)-y*sin(t),fy+x*sin(t)+y*cos(t),z)
        B=Clay(4);B.cone(f(-1,0,20),f(-2,0,9),5.6,6.0);B.cone(f(-3,0,8),f(9,0,6.8),6.2,5.6);B.ell(f(12,0,6.2),(7.4,6.8,5.0),4);B.cut(lambda P:3.0-P[:,2]);V,F=B.mesh(.7,3000);put(m,'mystie_shoe',V,F,30)
        S=Clay(3);S.cone(f(-4,0,2.6),f(4,0,2.6),6.8,6.9);S.cone(f(4,0,2.6),f(12.4,0,2.6),6.9,7.4);S.cut(lambda P:np.maximum(-P[:,2],P[:,2]-4.6));V,F=S.mesh(.7,900);put(m,'mystie_rubber',V,F,30)
        B2=B.mesh(.7,3000)
        crease(m,*B2,[[f(9.4-i*2.7,-4.6,11+i*2.6),f(10.6-i*2.7,0,13.5+i*2.6),f(9.4-i*2.7,4.6,11+i*2.6)] for i in range(4)],.62,'mystie_rubber',.35)
        crease(m,*B2,[[f(17,-4,7),f(14.6,0,10),f(17,4,7)],[f(-6,-5,12),f(-8,0,12),f(-6,5,12)]],.22)
        # hands
        e=np.array(pose[q]['el']);w=np.array(pose[q]['wr']);d=(w-e)/np.linalg.norm(w-e);side=np.array([1.,0,0]);side-=d*(side@d);side/=np.linalg.norm(side);inn=np.cross(d,side)*(1 if np.cross(d,side)[1]*q<0 else -1)
        G=Clay(1.3);pt=lambda a,bb,c:w+d*a+side*bb+inn*c
        G.cone(pt(-2,0,0),pt(2,0,0),3.0,3.0);G.ell(pt(5.2,.2,.2),(3.6,2.4,4.4),1.8)
        for i,bb in enumerate((-2.7,-.9,.95,2.7)): l=(5.6,6.8,7.2,6.4)[i]; G.path([pt(7.6,bb,.2),pt(7.6+l*.5,bb*1.12,1.0),pt(7.6+l*.92,bb*1.1,2.9)],[1.35,1.25,1.0],.5)
        G.path([pt(3,2.6,.6),pt(6.0,4.9,1.6),pt(9.2,4.9,2.6)],[1.6,1.4,1.05],1.); V,F=G.mesh(.5,2200); put(m,'mystie_skin',V,F,line=.25)
        S=Clay(.6);c=w-d*.6;n=11;S.path([c+side*(3.7*cos(a))+inn*(3.7*sin(a)) for a in np.linspace(0,2*pi,n)],[.75]*n,.6);V,F=S.mesh(.5,320);put(m,'mystie_black',V,F,26,line=.25)
    # ---- jumper: loose knit, blouses over a ribbed hem, sleeves pushed up over black ones ----
    def shell(tex,G,U,W,line=.38,tint=(1,1,1)):
        G=np.asarray(G);q=Mesh();q.surf('x',G,U,W);P,N,_,_,F=q.flat()['x'];c=G.mean(1);cc=np.repeat(c,G.shape[1],0);fl=((G.reshape(-1,3)-cc)*N[:G.shape[0]*G.shape[1]]).sum()<0 if len(N)==G.shape[0]*G.shape[1] else ((P-P.mean(0))*N).sum()<0
        if fl:q=Mesh();q.surf('x',G,U,W,flip=True);P,N,_,_,F=q.flat()['x']
        m.surf(tex,G,U,W,flip=fl,tint=tint)
        if line:m.raw('ink#o',P+N*line,np.zeros((len(P),2)),F[:,::-1])
    from scipy.interpolate import PchipInterpolator as PI
    SX=np.array([(82,12.8,17.0),(83.4,13.6,18.0),(89,13.2,17.3),(90.4,13.6,17.8),(94,13.9,18.0),(99,12.6,16.4),(107,12.6,17.0),(116,13.8,19.6),(125,14.8,21.6),(131,13.8,21.2),(136,11.2,17.6),(140,8.6,11.6)])
    fx_,fy_=PI(SX[:,0],SX[:,1]),PI(SX[:,0],SX[:,2])
    def body(zs,n=44):
        return np.array([[(np.sign(cos(t))*abs(cos(t))**.86*fx_(z)-.6+(.9*max(cos(t),0) if 112<z<132 else 0),np.sign(sin(t))*abs(sin(t))**.86*fy_(z),z+(1.0*sin(t*2+.6)*np.clip((98-z)/8,0,1)*(z>90))) for t in np.linspace(pi,3*pi,n+1)] for z in zs])
    zs=[90.4,91.6,93,95,98,101,105,109,113,117,121,125,128,131,133.5,136,138,140];G=body(zs);n=45;U=np.linspace(0,1,n)[None]*np.ones((len(zs),1));W=((140-np.array(zs))/51)[:,None]*np.ones((1,n));shell('mystie_jumper',G,U,W);JV=G.reshape(-1,3);k_,n_=G.shape[:2];i_,j_=np.mgrid[0:k_-1,0:n_-1];q_=(i_*n_+j_).ravel();JF=np.concatenate([np.stack([q_,q_+n_+1,q_+1],1),np.stack([q_,q_+n_,q_+n_+1],1)]);JN=1
    crease(m,JV,JF[:,::-1] if False else JF,[[(12,q*17,122),(14,q*12,119),(14,q*7,118.5)] for q in(-1,1)]+[[(9,q*17,110),(13,q*11,106),(14,q*5,105)] for q in(-1,1)]+[[(9,-15,100),(13,-8,97.5),(14,-1,98)],[(9,15,97),(13,9,94.5),(14,4,95)],[(-12,-12,112),(-13,-5,108),(-13,2,107)],[(-12,13,100),(-13,6,97),(-13,-1,97.5)],[(-11,16,120),(-14,10,116),(-14,5,115)]],.26)
    zs=[82,83.4,86,89,90.6];G=body(zs);U=np.linspace(0,6,n)[None]*np.ones((5,1));W=np.linspace(1,0,5)[:,None]*np.ones((1,n));shell('mystie_rib',G,U,W)
    for q in(-1,1):
        sv=np.array([sh[0]+.4,q*15.0,sh[2]-.6]);e=np.array(pose[q]['el']);from scipy.interpolate import CubicSpline as CS
        C=CS([0,.35,.7,1],np.array([sv,sv*.72+e*.28+(0,q*2.0,1.4),sv*.46+e*.54+(0,q*1.3,0),sv*.22+e*.78+(0,q*.5,0)]))(np.linspace(0,1,12));T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];A_=np.array([1.,0,0]);th=np.linspace(0,2*pi,25);rr=np.interp(np.linspace(0,1,12),[0,.15,.4,.75,1],[8.4,8.7,8.5,8.3,8.5]);G=[]
        for i in range(12):A_=A_-T_[i]*(A_@T_[i]);A_/=np.linalg.norm(A_);B_=np.cross(T_[i],A_);G.append([C[i]+rr[i]*(A_*cos(t)+B_*sin(t)) for t in th])
        shell('mystie_jumper',G,np.linspace(0,.6,25)[None]*np.ones((12,1)),np.linspace(0,.5,12)[:,None]*np.ones((1,25)))
        G=[[C[-1]+T_[-1]*l+r*(A_*cos(t)+B_*sin(t)) for t in th] for l,r in((-.5,8.2),(-.3,8.95),(1.7,8.95),(2.0,8.5),(1.6,7.6),(-3,7.2))];shell('mystie_rib',G,np.linspace(0,3.5,25)[None]*np.ones((6,1)),np.array([0,.1,.9,1,1,1])[:,None]*np.ones((1,25)),line=.3)
    # ---- the scarf: one enormous soft cowl --------------------------------------
    n=48;A=np.linspace(pi,3*pi,n+1);CR=np.array([(12,17,131.0,.2),(16.6,23.4,126.6,.7),(17.6,24.4,127.6,.7),(17.2,23.0,131.4,.8),(15.6,20.0,135.6,.9),(14.6,18.0,137.0,1),(15.3,18.8,136.8,1),(15.7,18.8,139.0,1),(14.4,16.6,142.6,1.1),(12.6,14.0,145.0,1.2),(11.4,12.6,144.8,1.2),(10.6,11.6,142.0,1.2),(9.6,10.6,136,1)])
    G=np.array([[((rx+.6*sin(2*t+1.2+i*.3))*cos(t)-.9+(i in(1,2))*1.5*max(cos(t+.5),0),(ry+.6*sin(2*t+1.2+i*.3))*sin(t),z-5.2*dp*max(cos(t+.18),-.30)*(1 if i>3 else .7)+.8*sin(t*3+.4)*dp+(i in(1,2))*(.9*sin(t*13)+.7*sin(t*21+1))) for t in A] for i,(rx,ry,z,dp) in enumerate(CR)])
    # smooth subdivision across the folds
    from scipy.interpolate import CubicSpline as CS;G=np.array(PI(np.arange(len(CR)),G.reshape(len(CR),-1))(np.linspace(0,len(CR)-1,25))).reshape(25,n+1,3)
    shell('mystie_scarf',G,np.linspace(0,3,n+1)[None]*np.ones((25,1)),np.linspace(0,1.1,25)[:,None]*np.ones((1,n+1)),line=.38);SV=G.reshape(-1,3);k_,n_=G.shape[:2];i_,j_=np.mgrid[0:k_-1,0:n_-1];q_=(i_*n_+j_).ravel();SF=np.concatenate([np.stack([q_,q_+n_+1,q_+1],1),np.stack([q_,q_+n_,q_+n_+1],1)])
    crease(m,SV,SF,[[(12,-20,131),(17,-9,127),(18,3,125.5)],[(14,18,133),(18,9,128),(18,2,127.6)],[(12,-15,140),(15,-7,136),(16,1,134.6)],[(12,14,140),(15.5,8,136.5),(16,3,135.6)],[(-14,-16,133),(-18,-7,133),(-18,3,132)],[(-12,14,142),(-15,6,141),(-15,-3,141)]],.28)
    for sg,P0 in((1,[(-13,7,139),(-24,10,137),(-23,13,112),(-30,17,92),(-36,21,74)]),(-1,[(-13,1,138),(-23,2,134),(-22,-2,116),(-27,-5,100),(-31,-9,88)])):   # two long tails
        C=curve(P0,14);w=np.linspace(4.2,7.4,14);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];Sd=np.array([.12,1,.0]);G=np.zeros((14,5,3))
        for i in range(14):
            for j,u in enumerate(np.linspace(-1,1,5)): G[i,j]=C[i]+Sd*w[i]*u+np.array([-1.1*cos(u*2.6+i*.5),0,(i==13)*1.8*sin(u*5)])
        U=np.linspace(0,.6,5)[None]*np.ones((14,1));W=np.linspace(0,2,14)[:,None]*np.ones((1,5));m.surf('mystie_scarf',G,U,W);m.surf('mystie_scarf',G+[.5,0,0],U,W,flip=True,tint=(.7,.7,.72));
        for E in(G[:,0],G[:,-1],G[-1]):m.tube('ink',E,.36,5)
    # ---- sword, sheathed through the scarf at his back -------------------------------
    hd=np.array([-.12,-.62,.78]);hd/=np.linalg.norm(hd);o=np.array([-20.,-9,137.]);x=np.cross(hd,[1,0,0]);x/=np.linalg.norm(x)
    y=np.cross(hd,x);bow=lambda l:o+hd*l+y*(.0021*(l-8)**2)          # one gentle curve through grip and sheath
    def bar(tex,L_,rx,ry,vv,line=.28):
        th=np.linspace(0,2*pi,13);G=[];
        for l,k in zip(L_,rx if hasattr(rx,'__len__') else [1]*len(L_)):
            G.append([bow(l)+(x*cos(t)*ry[0]+y*sin(t)*ry[1])*k for t in th])
        shell(tex,G,np.linspace(0,1,13)[None]*np.ones((len(L_),1)),np.linspace(0,vv,len(L_))[:,None]*np.ones((1,13)),line)
    bar('mystie_tsuka',[8,12,17,22,27,31],[1,1.02,.96,.96,1.02,1],(1.35,1.75),1);bar('mystie_gold',[30.8,31,32.6,33.2],[.2,1.08,1.05,.1],(1.4,1.8),1);bar('mystie_gold',[7.0,7.1,8.4,8.5],[.3,1.1,1.1,.9],(1.45,1.85),1)
    bar('mystie_metal',[5.6,5.7,6.7,6.8],[.1,1,1,.1],(4.3,4.6),1);bar('mystie_gold',[4.4,4.5,5.5,5.6],[.8,1,1,.8],(1.7,2.2),1)
    bar('mystie_saya',list(np.linspace(4.4,-66,12))+[-67.5],[1]*11+[.95,.1],(1.75,2.25),1,.32);bar('mystie_scarf',[-9,-8.8,-5.2,-5],[.9,1.18,1.18,.9],(1.8,2.3),.3)
    return m
def knit():
    im=Image.new('RGB',(512,256),'#5f4042');d=ImageDraw.Draw(im)
    for xx in range(0,512,8): d.line([(xx,0),(xx,256)],fill='#583a3c')
    im.save(f'{TEX}/mystie_jumper.png',optimize=True)
    im=Image.new('RGB',(64,32),'#573a3c');d=ImageDraw.Draw(im)
    for xx in range(0,64,8):d.rectangle([xx,0,xx+2,32],fill='#3f282a')
    im.resize((512,256),1).save(f'{TEX}/mystie_rib.png',optimize=True)
    im=Image.new('RGB',(128,256),'#1b1922');d=ImageDraw.Draw(im)
    for yy in range(-32,256,64):
        for xx in(0,64):d.polygon([(xx+32,yy+14),(xx+50,yy+32),(xx+32,yy+50),(xx+14,yy+32)],fill='#e8e2d8')
    im.save(f'{TEX}/mystie_tsuka.png',optimize=True)
def paint():
    knit();face()
    for i,(n,c) in enumerate(dict(black='#2b2a36',pants='#35343d',scarf='#67554f',shoe='#2a2933',rubber='#eceaf0',saya='#1d1b25',gold='#d3a548',metal='#a9a5b6',skin='#f3f1f6',hair='#ffffff').items()): flat('mystie_'+n,c,.0 if n in('skin','hair') else .02,40+i)
if __name__=='__main__':
    paint();m=build();print('tris',m.save(sys.argv[1]),'drawn',sum(len(v[4]) for k,v in m.flat().items() if '#o' not in k))
