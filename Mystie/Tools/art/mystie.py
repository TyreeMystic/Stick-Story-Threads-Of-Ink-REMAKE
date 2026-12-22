"""Mystie, built from TyreeMystic's own drawings. python mystie.py OUT.msh"""
import sys, os, numpy as np
from math import *
from PIL import Image, ImageDraw
from meshlib import *
from sculpt import *
import textures as T
TEX=T.OUT
def pixtex(name,seed,cols,fold=.5,n=64,threads=True):
    """crisp low-res cloth: nearest filtered in game"""
    a=T.noise(seed,2.1,3,1,256);b=T.noise(seed+1,1.3,1,1,256);t=(a*fold+b*(1-fold))[::4,::4][:n,:n]; q=len(cols)*2-1; t=np.clip((t-.5)*1.5+.5,0,1); c=T.ramp(np.round(t*q)/q,cols)
    if threads: y,x=np.mgrid[0:n,0:n]; c*=(1-.05*((x+y)%2))[...,None]
    Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).resize((n*4,n*4),0).save(f'{TEX}/{name}.png',optimize=True)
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
    d.polygon([(X(-12),Z(171)),(X(12),Z(171)),(X(12),Z(161)),(X(6),Z(160.4)),(X(0),Z(159.4)),(X(-6),Z(160.4)),(X(-12),Z(161))],fill='#dedae8')
    for q in(-1,1):
        c=q*5.6; w=3.6; top=159.6; bot=153.7; P=[]
        for a in np.linspace(0,2*pi,70):
            ca,sa=cos(a),sin(a); u=np.sign(ca)*abs(ca)**.6; v=np.sign(sa)*abs(sa)**.6; P.append((X(c+w*u),Z((top+bot)/2+(top-bot)/2*v-(.35 if sa>0 and ca*q<0 else 0))))
        d.polygon(P,fill='#ffffff')
        line([(c-w*.96,156.4),(c-w*1.0,153.6),(c,153.6),(c+w*1.0,153.6),(c+w*.96,156.4)],.26)
        line([(c-q*w*1.04,158.0),(c-q*w*.9,159.6),(c,160.2),(c+q*w*.95,160.3),(c+q*w*1.08,157.6)],.72)     # plain straight lid, no lashes
        line([(c-q*w*.95,162.1),(c-q*.2,163.0),(c+q*w*1.05,163.3)],.95)                                 # strong flat brow
        px=c-q*.3; d.ellipse([X(px-.72),Z(158.0),X(px+.72),Z(154.9)],fill='#0c0a10'); d.ellipse([X(px-.26),Z(157.3),X(px+.26),Z(156.2)],fill='#ffffff')
        line([(c-q*w*.55,152.7),(c,152.3),(c+q*w*.4,152.5)],.15,'#a7a1b4')
    line([(-.9,151.4),(.1,151.8),(1.1,151.45)],.26); line([(-.5,151.0),(.1,150.8),(.7,151.0)],.14,'#8d879c')
    line([(-1.9,147.9),(0,147.6),(2.0,148.0)],.34); line([(-.6,146.7),(.1,146.6),(.8,146.7)],.14,'#a7a1b4')
    im=im.resize((W,H),Image.LANCZOS).resize((W*3,H*3),0); im.save(f'{TEX}/{name}.png',optimize=True)
def curve(P,n=7):
    P=np.array(P,float);t=np.linspace(0,1,n);k=len(P)-1;return sum(comb(k,i)*((1-t)**(k-i)*t**i)[:,None]*P[i] for i in range(k+1))
def build():
    m=Mesh();m.grad=False
    m.push(tr(0,0,146),sc(1.13),tr(0,0,-146.6))
    # ---- head -----------------------------------------------------------
    h=Clay(3.5);h.ell((-.6,0,160.6),(12.2,11.8,11.6)); h.ell((2.2,0,152.8),(8.8,10.5,7.6),5); h.ell((4.0,0,147.6),(5.8,6.8,4.4),5); h.cone((9.6,0,153),(10.7,0,151.6),.7,.85,1.6)
    for q in(-1,1): h.ell((-1.2,q*11.5,154.6),(1.7,1.2,3.0),1.); h.ell((8.0,q*5.4,151.4),(2.2,2.6,2.0),3)
    V,F=h.mesh(.8,1500); put(m,'mystie_face',V,F,uv=lambda V,N:np.stack([np.where((N[:,0]>-.1)&(V[:,0]>-1),(V[:,1]+12)/24,.02),np.where((N[:,0]>-.1)&(V[:,0]>-1),(171-V[:,2])/28,.9)],1),line=.28)
    n=Clay(3);n.cone((-1.6,0,136),(-.6,0,148),5.6,5.2);V,F=n.mesh(1,200);put(m,'mystie_skin',V,F,line=0)
    # ---- hair: a round cloud in stepped layers, every wave ending in an outward flick ----
    c0=np.array([-2.4,0,160.6]);H=Clay(3);H.ell((-2.6,0,163.0),(13.8,15.4,12.0),3);H.ell((-6.2,0,155.5),(10.2,14.2,11.5),4)
    H.cut(lambda P:-np.maximum(np.maximum(3.2-P[:,0],P[:,2]-163.9),np.abs(P[:,1])-11.2))
    V,F=H.mesh(.9,1100);ang=lambda V,N:np.stack([np.arctan2(V[:,1],V[:,0]+3)*4/pi,(182-V[:,2])/46],1);put(m,'mystie_hair',V,F,uv=ang,line=0)
    def dome(th,ph,R=1.,th2=0):
        t=radians(th);p=radians(ph);return c0+np.array([15.0*R*sin(p)*cos(t),17.2*R*sin(p)*sin(t),(14.4 if p<pi/2 else 18.5)*R*cos(p)])
    def lock(P,w,flat=.42,up=None,line=.27,n=11,tip=1.6,v=1.):
        P=np.array(P,float);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);
        from scipy.interpolate import CubicSpline
        C=CubicSpline(d/d[-1],P)(np.linspace(0,1,n));t=np.linspace(0,1,n);R=w*np.minimum(1,.45+1.9*t)*np.maximum(1-t**1.9,0)**.95+.04
        u=np.array(C[n//3]-c0 if up is None else up,float);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];A_=np.cross(u,T_[0]);G=np.zeros((n+1,10,3));th=np.linspace(0,2*pi,10)
        for i in range(n):                              # carry the frame along the curl so the ribbon never flips
            A_=A_-T_[i]*(A_@T_[i]);A_/=np.linalg.norm(A_);B_=np.cross(T_[i],A_);G[i+1]=C[i]+R[i]*(np.cos(th)[:,None]*A_+np.sin(th)[:,None]*B_*flat*(1+.25*np.cos(th*2)[:,None]))
        G[0]=C[0];q=Mesh();q.surf('h',G,np.linspace(0,1,10)[None]*np.ones((n+1,1)),np.linspace(0,v,n+1)[:,None]*np.ones((1,10)));P_,N_,U_,_,F_=q.flat()['h']
        m.raw('mystie_hair',P_,U_*[1,.8]+[w*.37%1,0],F_);m.raw('ink#o',P_+N_*line,np.zeros((len(P_),2)),F_[:,::-1])
    r=np.random.default_rng(12)
    def wave(th,ph0,ph1,w,R,drift,fl,dn=-1.5):   # follow the dome, then sweep out and sideways in one curve
        a=[dome(th+drift*k*k,ph0+(ph1-ph0)*k,R*(1+.05*sin(k*3.1))) for k in(0,.33,.66,1)];e=a[-1];o=e-c0;o[2]=0;o/=np.linalg.norm(o);tan=np.array([-o[1],o[0],0])*np.sign(drift)
        lock(a+[e+o*fl*.75+tan*fl*.55+np.array([0,0,dn-1.5]),e+o*fl*1.35+tan*fl*1.5+np.array([0,0,dn+1.2])],w,.40,n=15)
    for i,th in enumerate(np.linspace(90,270,8)): wave(th,55,138-abs(th-180)*.08+(i%2)*6,7.6,.95,(-13 if th<180 else 13)*1,5.6)
    for i,th in enumerate(np.linspace(78,282,7)): wave(th,30,107+(i%2)*7,9.0,1.05,(-14 if th<180 else 14)*1,5.6)
    for i,th in enumerate(np.linspace(66,294,6)): wave(th,10,76+(i%2)*9,9.4,1.10,(-15 if th<180 else 15),5.0,-.8)
    for i,th in enumerate(np.linspace(75,285,4)): wave(th,2,44+(i%2)*6,8.0,1.13,16,3.0,0)
    lock([(-3,2,175),(-1,4,179),(1,7.4,180.6),(1.8,11.6,183)],3.0);lock([(-4,-1,175.4),(-6,-4,179.6),(-7,-8,181),(-7.5,-12.6,183)],3.0)
    # face framing: in front of the ears, kicks out at the jaw
    for q in(-1,1):
        lock([(3,q*5,174.6),(8.6,q*12.6,170),(8.6,q*15.0,161),(6.6,q*13.6,152.6),(5.8,q*14.2,146.4),(7,q*19.6,142.6)],4.8,.42,(1,q*.75,0))
        lock([(2,q*6,174.4),(5.0,q*15.6,170),(4.6,q*19.6,161.5),(3.0,q*17.8,153),(4,q*24.4,150.4)],6.4,.42,(.6,q,0))
    # fringe: arch, long middle lock swooping to the nose, arch
    F_=(1,0,.12)
    lock([(0,-3.0,175.6),(9.0,-7.2,173.8),(13.0,-11.2,168.2),(12.4,-12.8,162.2),(10.6,-12.9,157.4),(10.2,-15.4,155.0)],5.6,.34,(1,-.42,.1))
    lock([(0,3.4,175.6),(9.0,7.8,173.8),(13.0,11.6,168.2),(12.4,13.0,162.0),(10.6,13.0,157.0),(10.2,15.6,154.6)],5.6,.34,(1,.42,.1))
    lock([(0,-1,176),(9.6,-3.0,174.8),(14.4,-5.6,168.4),(14.0,-8.4,163.8),(12.6,-11.4,161.8)],5.2,.32,F_)
    lock([(0,4,176),(9.6,5.4,174.8),(14.4,6.8,168.4),(14.0,9.0,164.2),(12.6,11.6,162.6)],5.2,.32,F_)
    lock([(0,1,176.4),(9.8,1.4,175.4),(15.4,2.0,169.8),(15.4,1.6,163.0),(13.9,-.4,157.4),(12.8,-2.2,153.0)],6.8,.30,F_,n=15)
    m.stack.pop()
    # ---- body: solid and athletic ------------------------------------------
    sh=(-1,20.5,133.5)
    pose={-1:dict(el=(2.5,-29.5,109),wr=(12,-28.5,87.5)),1:dict(el=(-2.5,30,109),wr=(7,30.5,86))}
    b=Clay(4)
    for q in(-1,1):
        b=Clay(4);sv=np.array([sh[0],q*sh[1],sh[2]]);e=np.array(pose[q]['el']);w=np.array(pose[q]['wr']);mid=(sv+e)/2
        b.cone(sv*.6+e*.4,e,5.2,4.9,3);b.cone(e,e+(w-e)*.35,4.9,5.3,2.5);b.cone(e+(w-e)*.35,w,5.3,3.5,2.5)
        V,F=b.mesh(.95,1100);put(m,'mystie_black',V,F,30)
    p=Clay(5); p.ell((-.3,0,93),(10.6,14.2,7.5)); p.ell((-4.4,0,89),(7.4,12.6,8))
    feet={-1:(1,-13.5),1:(-3,14.5)}
    for q in(-1,1):
        fx,fy=feet[q];hp=np.array([0,q*8.2,86]);kn=np.array([2.6+fx*.4,q*11.4,50.]);an=np.array([fx-1.5,fy,14.])
        p.cone(hp,kn,9.0,7.4,3); p.ell(hp*.6+kn*.4+(1.6,q*1.2,0),(8.4,8.4,16),4); p.cone(kn,an+(0,0,8.5),7.8,7.5,5); p.ell(kn*.7+an*.3+(-1.6,0,0),(7.4,7.6,11),5)
    V,F=p.mesh(1.0,4200); put(m,'mystie_pants',V,F,34)
    for q in(-1,1):     # chunky high-top trainers
        fx,fy=feet[q];t=radians(q*13);f=lambda x,y,z:(fx-1+x*cos(t)-y*sin(t),fy+x*sin(t)+y*cos(t),z)
        B=Clay(4);B.cone(f(-1,0,20),f(-2,0,9),6.4,6.5);B.cone(f(-3,0,8),f(9,0,6.8),6.2,5.6);B.ell(f(12,0,6.2),(7.4,6.8,5.0),4);B.cut(lambda P:3.0-P[:,2]);V,F=B.mesh(.8,1500);put(m,'mystie_shoe',V,F,30)
        S=Clay(3);S.cone(f(-4,0,2.6),f(4,0,2.6),6.8,6.9);S.cone(f(4,0,2.6),f(12.4,0,2.6),6.9,7.4);S.cut(lambda P:np.maximum(-P[:,2],P[:,2]-4.6));V,F=S.mesh(.7,900);put(m,'mystie_rubber',V,F,30)
        for i in range(4):
            x=8.6-i*2.5;z=11.0+i*1.35+(i>2)*.5;m.tube('mystie_rubber',[f(x-.2,-3.6,z-1.2),f(x+.5,0,z+.5),f(x-.2,3.6,z-1.2)],.62,6)
        # hands
        e=np.array(pose[q]['el']);w=np.array(pose[q]['wr']);d=(w-e)/np.linalg.norm(w-e);side=np.array([1.,0,0]);side-=d*(side@d);side/=np.linalg.norm(side);inn=np.cross(d,side)*(1 if np.cross(d,side)[1]*q<0 else -1)
        G=Clay(1.3);pt=lambda a,bb,c:w+d*a+side*bb+inn*c
        G.cone(pt(-2,0,0),pt(2,0,0),3.0,3.0);G.ell(pt(5.2,.2,.2),(3.6,2.4,4.4),1.8)
        for i,bb in enumerate((-2.7,-.9,.95,2.7)): l=(5.6,6.8,7.2,6.4)[i]; G.path([pt(7.6,bb,.2),pt(7.6+l*.5,bb*1.12,1.0),pt(7.6+l*.92,bb*1.1,2.9)],[1.35,1.25,1.0],.5)
        G.path([pt(3,2.6,.6),pt(6.0,4.9,1.6),pt(9.2,4.9,2.6)],[1.6,1.4,1.05],1.); V,F=G.mesh(.55,900); put(m,'mystie_skin',V,F,line=.25)
        S=Clay(.6);c=w-d*.6;n=11;S.path([c+side*(3.7*cos(a))+inn*(3.7*sin(a)) for a in np.linspace(0,2*pi,n)],[1.25]*n,.6);V,F=S.mesh(.7,260);put(m,'mystie_black',V,F,26,line=.25)
    # ---- jumper: loose knit, blouses over a ribbed hem, sleeves pushed up over black ones ----
    def shell(tex,G,U,W,line=.38,tint=(1,1,1)):
        G=np.asarray(G);q=Mesh();q.surf('x',G,U,W);P,N,_,_,F=q.flat()['x'];c=G.mean(1);cc=np.repeat(c,G.shape[1],0);fl=((G.reshape(-1,3)-cc)*N[:G.shape[0]*G.shape[1]]).sum()<0 if len(N)==G.shape[0]*G.shape[1] else ((P-P.mean(0))*N).sum()<0
        if fl:q=Mesh();q.surf('x',G,U,W,flip=True);P,N,_,_,F=q.flat()['x']
        m.surf(tex,G,U,W,flip=fl,tint=tint)
        if line:m.raw('ink#o',P+N*line,np.zeros((len(P),2)),F[:,::-1])
    from scipy.interpolate import PchipInterpolator as PI
    SX=np.array([(80.5,12.8,17.0),(82,14.2,18.4),(88,14.0,18.0),(89.4,14.4,18.4),(92.5,15.2,19.8),(98,15.2,19.7),(106,14.6,19.2),(116,14.8,20.2),(125,15.2,21.2),(131,14.2,20.8),(136,11.4,17.2),(140,8.8,11.6)])
    fx_,fy_=PI(SX[:,0],SX[:,1]),PI(SX[:,0],SX[:,2])
    def body(zs,n=44):
        return np.array([[(np.sign(cos(t))*abs(cos(t))**.86*fx_(z)-.6+(.9*max(cos(t),0) if 112<z<132 else 0),np.sign(sin(t))*abs(sin(t))**.86*fy_(z),z+(1.3*sin(t*2+.6)*np.clip((97-z)/9,0,1)*(z>89))) for t in np.linspace(pi,3*pi,n+1)] for z in zs])
    zs=[89.4,91,93,96,100,105,111,117,122,127,131,134,137,140];G=body(zs);n=45;U=np.linspace(0,1,n)[None]*np.ones((len(zs),1));W=((140-np.array(zs))/51)[:,None]*np.ones((1,n));shell('mystie_jumper',G,U,W)
    zs=[80.5,82,85,88,89.6];G=body(zs);U=np.linspace(0,6,n)[None]*np.ones((5,1));W=np.linspace(1,0,5)[:,None]*np.ones((1,n));shell('mystie_rib',G,U,W)
    for q in(-1,1):
        sv=np.array([sh[0]+.4,q*15.0,sh[2]-.6]);e=np.array(pose[q]['el']);w=np.array(pose[q]['wr']);C=np.array([sv,sv*.7+e*.3+(0,q*2.0,1.2),sv*.35+e*.65+(0,q*.6,0),e,e*.72+w*.28]);from scipy.interpolate import CubicSpline as CS
        C=CS([0,.3,.6,.85,1.1],C)(np.linspace(0,1.1,15));T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];A_=np.array([1.,0,0]);th=np.linspace(0,2*pi,23);rr=np.interp(np.linspace(0,1,15),[0,.12,.3,.6,.8,.93,1],[8.4,8.6,8.4,8.0,8.1,8.2,6.2]);G=[]
        for i in range(15):A_=A_-T_[i]*(A_@T_[i]);A_/=np.linalg.norm(A_);B_=np.cross(T_[i],A_);G.append([C[i]+rr[i]*(A_*cos(t)+B_*sin(t)) for t in th])
        U=np.linspace(0,1,23)[None]*np.ones((15,1))*.6;W=np.linspace(0,.75,15)[:,None]*np.ones((1,23));shell('mystie_jumper',G,U,W)
        G=[[C[-1]+T_[-1]*l+r*(A_*cos(t)+B_*sin(t)) for t in th] for l,r in((-.6,5.9),(0,6.5),(3.6,6.2),(4.4,5.3))];shell('mystie_rib',G,np.linspace(0,3,23)[None]*np.ones((4,1)),np.array([0,.1,.9,1])[:,None]*np.ones((1,23)))
    # ---- the scarf: one enormous soft cowl --------------------------------------
    n=48;A=np.linspace(pi,3*pi,n+1);CR=np.array([(12,16,133.0,.2),(16.8,21.4,130.6,.5),(18.9,23.6,132.2,.6),(18.6,23.0,135.0,.8),(16.6,20.2,138.4,.9),(14.6,17.4,140.4,1),(13.9,16.3,140.0,1),(14.9,17.4,142.0,1),(14.6,16.8,144.6,1.1),(12.9,14.6,146.6,1.2),(11.0,12.2,146.8,1.2),(9.6,10.6,145.0,1.2),(9.2,10.0,140,1)])
    G=np.array([[((rx+.5*sin(2*t+1.2+i*.35)+.35*sin(5*t+i*.8)*(0<i<10))*cos(t)-.9,(ry+.5*sin(2*t+1.2+i*.35))*sin(t),z-3.6*dp*max(cos(t),-.35)*(1 if i>3 else .6)+.7*sin(t*3+.4)*dp) for t in A] for i,(rx,ry,z,dp) in enumerate(CR)])
    # smooth subdivision across the folds
    from scipy.interpolate import CubicSpline as CS;G=np.array(PI(np.arange(len(CR)),G.reshape(len(CR),-1))(np.linspace(0,len(CR)-1,25))).reshape(25,n+1,3)
    shell('mystie_scarf',G,np.linspace(0,3,n+1)[None]*np.ones((25,1)),np.linspace(0,1.1,25)[:,None]*np.ones((1,n+1)),line=.42)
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
    r=np.random.default_rng(3);im=Image.new('RGB',(192,128));d=ImageDraw.Draw(im);a=T.noise(231,2.2,2,1,256)
    for yy in range(0,128,4):
        for xx in range(0,192,6):
            t=float(np.clip((a[yy*2%256,xx%256]-.5)*1.3+.5,0,1));c=np.array([92,54,56])*(.80+.34*t);q=lambda k:tuple(int(v) for v in np.clip(c*k,0,255))
            d.rectangle([xx,yy,xx+5,yy+3],fill=q(.80));d.line([(xx,yy),(xx+2,yy+3)],fill=q(1.1));d.line([(xx+5,yy),(xx+3,yy+3)],fill=q(1.0))
    im.resize((768,512),0).save(f'{TEX}/mystie_jumper.png',optimize=True)
    im=Image.new('RGB',(48,24));d=ImageDraw.Draw(im)
    for xx in range(0,48,6):d.rectangle([xx,0,xx+5,24],fill='#3c2325');d.rectangle([xx+1,0,xx+3,24],fill='#6b4142');d.line([(xx+1,0),(xx+1,24)],fill='#7f5250')
    im.resize((384,192),0).save(f'{TEX}/mystie_rib.png',optimize=True)
    im=Image.new('RGB',(32,64),'#17151c');d=ImageDraw.Draw(im)          # diamond wrapped grip
    for yy in range(-8,64,16):
        for xx in(0,16):d.polygon([(xx+8,yy+4),(xx+12,yy+8),(xx+8,yy+12),(xx+4,yy+8)],fill='#e8e2d8');d.line([(xx,yy),(xx+16,yy+16)],fill='#34303e');d.line([(xx+16,yy),(xx,yy+16)],fill='#34303e')
    im.resize((256,512),0).save(f'{TEX}/mystie_tsuka.png',optimize=True)
def paint():
    knit();pixtex('mystie_shoe',233,['#17171d','#23232c','#32323e']);pixtex('mystie_rubber',235,['#c9c5cd','#dedbe2','#f0edf2'],.5,64,False);pixtex('mystie_saya',237,['#0c0b10','#15131b','#211d2a'],.5,64,False)
    pixtex('mystie_gold',221,['#6a4a1e','#b0843a','#e6c06a','#fbe7a8'],.5,64,False)
    pixtex('mystie_black',201,['#101016','#1b1b24','#2a2a36']);pixtex('mystie_pants',203,['#1d1c24','#2d2b36','#403d4a']);
    pixtex('mystie_scarf',207,['#3c2e30','#51403f','#5f4d4c','#74605d'],.65);
    pixtex('mystie_metal',215,['#5b5666','#8d879a','#c6c1cf'],.5,64,False);pixtex('mystie_skin',217,['#eae7f0','#f2f0f6','#f6f4f9'],.5,64,False);pixtex('mystie_hair',219,['#d9d8e4','#eeedf4','#fcfcfe','#ffffff'],.95,64,False);face()
if __name__=='__main__':
    paint();m=build();print('tris',m.save(sys.argv[1]),'drawn',sum(len(v[4]) for k,v in m.flat().items() if '#o' not in k))
