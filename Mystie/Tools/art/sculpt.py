"""Smooth sculpting with distance fields -> one continuous low-poly skin per garment."""
import numpy as np, bpy
from skimage.measure import marching_cubes
from meshlib import Mesh
class Clay:
    """blobs joined smoothly. coords in cm"""
    def __init__(s,k=3.): s.o=[];s.k=k
    def cone(s,a,b,ra,rb,k=None): s.o.append(('c',np.array(a,float),np.array(b,float),ra,rb,s.k if k is None else k));return s
    def path(s,P,R,k=None):
        for i in range(len(P)-1): s.cone(P[i],P[i+1],R[i],R[i+1],k)
        return s
    def ell(s,c,r,k=None,R=None): s.o.append(('e',np.array(c,float),np.array(r,float),R,None,s.k if k is None else k));return s
    def cut(s,f): s.o.append(('x',f,None,None,None,None));return s
    def warp(s,f): s.o.append(('w',f,None,None,None,None));return s
    def bounds(s):
        lo=np.full(3,1e9);hi=-lo
        for t,a,b,c,d,k in s.o:
            if t=='c': lo=np.minimum(lo,np.minimum(a-c,b-d));hi=np.maximum(hi,np.maximum(a+c,b+d))
            if t=='e': r=np.full(3,b.max()) if c is not None else b; lo=np.minimum(lo,a-r);hi=np.maximum(hi,a+r)
        return lo-3,hi+3
    def field(s,P):
        D=np.full(len(P),1e3)
        for t,a,b,c,d,k in s.o:
            if t=='c':
                ab=b-a;h=np.clip(((P-a)@ab)/max(ab@ab,1e-6),0,1);q=np.linalg.norm(P-a-h[:,None]*ab,axis=1)-(c+(d-c)*h)
            elif t=='e':
                Q=P-a
                if c is not None: Q=Q@c
                k0=np.linalg.norm(Q/b,axis=1);k1=np.linalg.norm(Q/b**2,axis=1);q=k0*(k0-1)/np.maximum(k1,1e-6)
            elif t=='x': D=np.maximum(D,a(P));continue
            else: D=D+a(P);continue
            if k<=0: D=np.minimum(D,q)
            else: h=np.maximum(k-np.abs(D-q),0)/k;D=np.minimum(D,q)-h*h*k*.25
        return D
    def mesh(s,step=1.,tris=1500,smooth=3):
        lo,hi=s.bounds();n=np.ceil((hi-lo)/step).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*step for i in range(3)],indexing='ij'),-1).reshape(-1,3)
        D=np.concatenate([s.field(c) for c in np.array_split(g,max(1,len(g)//200000))]).reshape(n);V,F,_,_=marching_cubes(D,0.);V=V*step+lo
        a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);vol=(V[F[:,0]]*a).sum()
        if vol<0:F=F[:,::-1]
        me=bpy.data.meshes.new('t');me.from_pydata(V.tolist(),[],F.tolist());ob=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(ob)
        m=ob.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=smooth
        m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1.,tris/len(F));m.use_symmetry=False
        e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
        V=np.array([v.co for v in e.vertices]);F=np.array([t.vertices for t in e.loop_triangles]);bpy.data.objects.remove(ob);return V,F
def normals(V,F):
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,F[:,k],f)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def put(m,tex,V,F,size=40,uv=None,line=.35,tint=(1,1,1)):
    """add to Mesh with box-projected uvs + an inked outline hull"""
    N=normals(V,F)
    if uv is not None: m.raw(tex,V,uv(V,N),F,True,tint)
    else:
        fn=np.abs(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]));ax=fn.argmax(1);P=V[F].reshape(-1,3);A=np.repeat(ax,3)
        U=np.where(A==0,P[:,1],P[:,0]);W=np.where(A==2,P[:,1],-P[:,2]);m.raw(tex,P,np.stack([U,W],1)/size,np.arange(len(P)).reshape(-1,3),True,tint)
    if line: m.raw('ink#o',V+N*line,np.zeros((len(V),2)),F[:,::-1],True)
