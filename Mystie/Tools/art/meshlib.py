"""Tiny modelling kit. Units: cm. Axes match Unreal (X forward, Y right, Z up). Outward faces wind so cross(b-a,c-a)=normal."""
import numpy as np, struct
from math import *
def rot(ax,deg):
    a=radians(deg);c,s=cos(a),sin(a);m=np.eye(4)
    i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]; m[i,i]=c;m[i,j]=-s;m[j,i]=s;m[j,j]=c; return m
def tr(x,y=0,z=0): m=np.eye(4);m[:3,3]=(x,y,z);return m
def sc(x,y=None,z=None): y=x if y is None else y;z=x if z is None else z;return np.diag([x,y,z,1.])
class Mesh:
    def __init__(s): s.sec={}; s.stack=[np.eye(4)]; s.prefix=''; s.tint=(1,1,1); s.grad=True
    def push(s,*ms):
        m=s.stack[-1]
        for q in ms: m=m@q
        s.stack.append(m); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.stack.pop()
    def part(s,p): s.prefix=p+':' if p else ''
    def raw(s,tex,P,UV,F,smooth=True,tint=None,crease=None):
        P=np.asarray(P,float);UV=np.asarray(UV,float);F=np.asarray(F,int); M=s.stack[-1]
        P=P@M[:3,:3].T+M[:3,3]
        if np.linalg.det(M[:3,:3])<0: F=F[:,::-1]
        fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); ok=np.linalg.norm(fn,axis=1)>1e-6; F=F[ok];fn=fn[ok]
        if not len(F): return
        if smooth:
            key=np.round(P*50).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel()
            N=np.zeros((inv.max()+1,3)); 
            for k in range(3): np.add.at(N,inv[F[:,k]],fn)
            N=N[inv]
        else:
            P=P[F].reshape(-1,3);UV=UV[F].reshape(-1,2);N=np.repeat(fn,3,0);F=np.arange(len(P)).reshape(-1,3)
        N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
        C=np.ones((len(P),4)); C[:,:3]=np.array(tint or s.tint)
        if s.grad: C[:,:3]*=(.86+.14*N[:,2:3])
        d=s.sec.setdefault(s.prefix+tex,[[],[],[],[],[],0]); d[0].append(P);d[1].append(N);d[2].append(UV);d[3].append(C);d[4].append(F+d[5]);d[5]+=len(P)
    def surf(s,tex,G,U,V,smooth=True,tint=None,flip=False):
        """grid of points G[i][j]; normal = d/dj x d/di flipped as needed"""
        G=np.asarray(G,float);a,b=G.shape[:2];P=G.reshape(-1,3);UV=np.stack([np.asarray(U,float).ravel(),np.asarray(V,float).ravel()],1);F=[]
        i,j=np.mgrid[0:a-1,0:b-1];q=(i*b+j).ravel();F=np.concatenate([np.stack([q,q+1,q+b+1],1),np.stack([q,q+b+1,q+b],1)])
        if flip:F=F[:,::-1]
        s.raw(tex,P,UV,F,smooth,tint)
    def lathe(s,tex,prof,n=14,sx=1,sy=1,ur=2,vr=1,smooth=True,arc=(0,360),wob=None,tint=None,inside=False):
        """prof: [(radius,z)...] bottom->top. wob(theta,t)->radius multiplier"""
        prof=np.array(prof,float);L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]);L/=max(L[-1],1e-6)
        th=np.radians(np.linspace(arc[0],arc[1],n+1)); G=np.zeros((len(prof),n+1,3))
        for i,(r,z) in enumerate(prof):
            w=np.array([wob(t,L[i]) if wob else 1. for t in th]); G[i,:,0]=np.cos(th)*r*sx*w;G[i,:,1]=np.sin(th)*r*sy*w;G[i,:,2]=z
        U=np.linspace(0,ur,n+1)[None,:]*np.ones((len(prof),1));V=(1-L)[:,None]*vr*np.ones((1,n+1)); s.surf(tex,G,U,V,smooth,tint)
        if inside: s.surf(tex,G*np.array([.97,.97,1]),U,V,smooth,tuple(.45*np.array(tint or s.tint)),flip=True)
    def ball(s,tex,c,r,n=12,m=8,ur=2,vr=1,smooth=True,tint=None):
        r=np.ones(3)*np.asarray(r,float)
        with s.push(tr(*c),sc(*r)): s.lathe(tex,[(sin(pi*i/m),-cos(pi*i/m)) for i in range(m+1)],n,ur=ur,vr=vr,smooth=smooth,tint=tint)
    def box(s,tex,c,size,tile=200,tess=None,tint=None,skip='',uv=None):
        """world-scaled uv. tess = max quad size (cm) for baked shading. skip: faces e.g. 'b' bottom"""
        c=np.array(c,float);h=np.array(size,float)/2
        for name,a,b,nn in (('t',0,1,2),('b',1,0,-2),('f',1,2,0),('k',2,1,0),('r',2,0,1),('l',0,2,1)):
            if name in skip: continue
            sign={'t':1,'b':-1,'f':1,'k':-1,'r':1,'l':-1}[name]; ax={'t':2,'b':2,'f':0,'k':0,'r':1,'l':1}[name]
            o=[q for q in range(3) if q!=ax]; u,v=o; na=1+int(size[u]/tess) if tess else 1; nb=1+int(size[v]/tess) if tess else 1
            A=np.linspace(-1,1,na+1);B=np.linspace(-1,1,nb+1);G=np.zeros((nb+1,na+1,3));G[...,u]=c[u]+A[None,:]*h[u];G[...,v]=c[v]+B[:,None]*h[v];G[...,ax]=c[ax]+sign*h[ax]
            if uv: U=(A[None,:]*.5+.5)*uv[0]*np.ones((nb+1,1));V=(.5-B[:,None]*.5)*uv[1]*np.ones((1,na+1))
            else: U=G[...,u]/tile;V=-G[...,v]/tile
            # d/dj = +u, d/di = +v ; u x v
            e=np.eye(3);nrm=np.cross(e[u],e[v])[ax]; s.surf(tex,G,U,V,False,tint,flip=(nrm*sign<0))
    def tube(s,tex,path,rad,n=8,flat=1.,ur=1,vr=1,smooth=True,up=(0,0,1),tint=None,cap=True):
        """swept tube. rad: float or list. flat: thickness ratio (1 round, .2 ribbon)"""
        P=np.array(path,float);k=len(P);R=np.ones(k)*np.asarray(rad,float);T=np.gradient(P,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9)
        if cap: P=np.concatenate([P[:1],P,P[-1:]]);T=np.concatenate([T[:1],T,T[-1:]]);R=np.concatenate([[0],R,[0]]);k+=2
        th=np.linspace(0,2*pi,n+1);G=np.zeros((k,n+1,3)); up=np.array(up,float)
        for i in range(k):
            a=np.cross(up,T[i]); 
            if np.linalg.norm(a)<.05: a=np.cross(np.array([1,.01,0]),T[i])
            a/=np.linalg.norm(a); b=np.cross(T[i],a); G[i]=P[i]+R[i]*(np.cos(th)[:,None]*a+np.sin(th)[:,None]*b*flat)
        L=np.linspace(0,1,k); s.surf(tex,G,np.linspace(0,ur,n+1)[None,:]*np.ones((k,1)),(L[:,None]*vr)*np.ones((1,n+1)),smooth,tint)
    def torus(s,tex,R,r,n=20,m=6,arc=(0,360),tint=None):
        t=np.radians(np.linspace(*arc,n+1)); full=arc[1]-arc[0]>=360; path=np.stack([np.cos(t)*R,np.sin(t)*R,0*t],1); th=np.linspace(0,2*pi,m+1)
        G=np.zeros((n+1,m+1,3))
        for i,a in enumerate(t): o=np.array([cos(a),sin(a),0]); G[i]=path[i]+r*(np.cos(th)[:,None]*o+np.sin(th)[:,None]*np.array([0,0,1.]))
        s.surf(tex,G,np.linspace(0,1,m+1)[None,:]*np.ones((n+1,1)),np.linspace(0,R*6.28/60,n+1)[:,None]*np.ones((1,m+1)),True,tint,flip=True)
    def flat(s):
        out={}
        for k,d in s.sec.items(): out[k]=[np.concatenate(d[i]) for i in range(5)]
        return out
    def save(s,fn):
        o=s.flat()
        with open(fn,'wb') as f:
            f.write(b'MSH1'+struct.pack('<i',len(o)))
            for k,(P,N,UV,C,F) in o.items():
                b=k.encode();f.write(struct.pack('<i',len(b))+b+struct.pack('<ii',len(P),F.size)); f.write(P.astype('<f4').tobytes()+N.astype('<f4').tobytes()+UV.astype('<f4').tobytes()+(np.clip(C,0,1)*255).round().astype('u1').tobytes()+F.astype('<u4').tobytes())
        return sum(len(v[4]) for v in o.values())
def load(fn):
    b=open(fn,'rb').read();o=8;R={};n=struct.unpack_from('<i',b,4)[0]
    for _ in range(n):
        l=struct.unpack_from('<i',b,o)[0];k=b[o+4:o+4+l].decode();o+=4+l;v,i=struct.unpack_from('<ii',b,o);o+=8
        g=lambda t,c,w:np.frombuffer(b,t,v*c,w).reshape(v,c); P=g('<f4',3,o);N=g('<f4',3,o+12*v);U=g('<f4',2,o+24*v);C=g('u1',4,o+32*v)/255.;o+=36*v;F=np.frombuffer(b,'<u4',i,o).reshape(-1,3);o+=4*i;R[k]=(P,N,U,C,F)
    return R
def bez(a,b,c,d,n=8): t=np.linspace(0,1,n)[:,None];a,b,c,d=map(np.array,(a,b,c,d));return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
