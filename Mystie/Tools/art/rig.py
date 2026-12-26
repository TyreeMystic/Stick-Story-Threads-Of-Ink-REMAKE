"""Skeletons, skin weights and inverse kinematics for Mystie and Hoshi.
Everything is in model space: cm, X forward, Y right, Z up."""
import numpy as np;from math import *;from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
from meshlib import load
A=lambda *a:np.array(a,float);I3=np.eye(3)
def unit(v):return v/max(np.linalg.norm(v),1e-9)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rot(pitch=0,roll=0,yaw=0):
    """+pitch: upright things lean forward. +roll: hanging things swing right. +yaw: turn right."""
    p,r,y=map(radians,(pitch,roll,yaw));Y=np.array([[cos(p),0,sin(p)],[0,1,0],[-sin(p),0,cos(p)]]);X=np.array([[1,0,0],[0,cos(r),-sin(r)],[0,sin(r),cos(r)]]);Z=np.array([[cos(y),-sin(y),0],[sin(y),cos(y),0],[0,0,1]]);return Z@X@Y
def frame(d,n):
    d=unit(d);n=unit(n-d*(n@d));return np.stack([d,n,np.cross(d,n)],1)
def part(R,t):            # a fraction t of a rotation
    from scipy.spatial.transform import Rotation as Q;return Q.from_rotvec(Q.from_matrix(R).as_rotvec()*t).as_matrix()
def swing(a,b):           # shortest turn taking direction a to b
    from scipy.spatial.transform import Rotation as Q
    a,b=unit(a),unit(b);c=np.cross(a,b);s=np.linalg.norm(c);return I3 if s<1e-7 else Q.from_rotvec(c/s*atan2(s,a@b)).as_matrix()
class Rig:
    def __init__(s,who,fn):
        s.who=who;m=who=='mystie';s.k=k=A(.963,.963,1.0755) if m else A(.8956,.8956,1.0002);s.J=J={};s.par={};s.tail={};s.order=[]
        def b(n,p,at,to=None,raw=False):J[n]=A(*at)*(1 if raw else k);s.par[n]=p;s.order.append(n);s.tail[n]=J[n]+A(0,0,5) if to is None else A(*to)*(1 if raw else k)
        b('root',None,(0,0,0),(0,0,10));b('pelvis','root',(-1,0,88),(-1,0,100));b('spine','pelvis',(-1.5,0,101),(-1.5,0,117));b('chest','spine',(-1.5,0,117),(-1.5,0,135))
        nz=(150.,160.,190.) if m else (138.,145.5,172.);b('neck','chest',(-1.5,0,nz[0]),(-1,0,nz[1]),True);b('head','neck',(-1,0,nz[1]),(-1,0,nz[2]),True)
        for q,S in((-1,'_l'),(1,'_r')):
            if m:sh=(-1,q*20.5,133.5);el={-1:(2.5,-29.5,109),1:(-2.5,30,109)}[q];wr={-1:(12,-28.5,87.5),1:(7,30.5,86)}[q];g=1.
            else:sh=(-.8,q*13.6,130.5);el=(-2,q*24.5,109);wr=(9,q*23.5,91);g=.84
            e,w=A(*el),A(*wr);d=unit(w-e);side=A(1,0,0);side=unit(side-d*(side@d));inn=np.cross(d,side);inn*=1 if inn[1]*q<0 else -1;pt=lambda a,bb,c:tuple(w+(d*a+side*bb+inn*c)*g)
            b('clavicle'+S,'chest',(-1,q*3.5,sh[2]-1),sh);b('upperarm'+S,'clavicle'+S,sh,el);b('lowerarm'+S,'upperarm'+S,el,wr);b('hand'+S,'lowerarm'+S,wr,pt(6.8,0,0));b('finger1'+S,'hand'+S,pt(7.0,0,-.6),pt(10.4,0,0));b('finger2'+S,'finger1'+S,pt(10.4,0,-.2),pt(14,0,2))
            fx,fy=({-1:(1.5,-12.5),1:(-3,13.5)} if m else {-1:(2.5,-9.5),1:(-2.5,10.5)})[q]
            hp,kn,an=((0,q*7.8,84),(2.4+fx*.4,q*10.6,49.),(fx-1.5,fy,20.5)) if m else ((-.4,q*7.2,84),(2+fx*.4,q*8.4,48.5),(fx-1.2,fy,17));an=(an[0],an[1],12.)
            b('thigh'+S,'pelvis',hp,kn);b('calf'+S,'thigh'+S,kn,an);b('foot'+S,'calf'+S,an,(an[0]+13,an[1]+q*3,3))
        s.chains=[]
        def chain(n,p,P,**o):
            N=[f'{n}_{i+1}' for i in range(len(P)-1)]
            for i,x in enumerate(N):b(x,N[i-1] if i else p,P[i],P[i+1],True)
            s.chains.append((N,o))
        if m:
            for S,P in(('l',[(-13,1,138),(-23,2,134),(-22,-2,116),(-27,-5,100),(-31,-9,88)]),('r',[(-13,7,139),(-24,10,137),(-23,13,112),(-30,17,92),(-36,21,74)])):chain('scarf_'+S,'chest',[A(*p)*k for p in P[1:]],stiff=.15,damp=.82,keep=-1)
            chain('hair','head',[(-1,0,172),(-9,0,193)],stiff=.34,damp=.66,keep=0,most=13)
            hd=unit(A(-.34,-.74,.58));b('sword_soft','chest',A(-21.5,-29,150.5)*k*1,None,True);b('sword_hard','hand_l',J['hand_l'],J['hand_l']+A(20,0,0),True)
        else:
            chain('hair_b','head',[(-13,0,158),(-19,0,138),(-20,0,118),(-19,0,99)],stiff=.19,damp=.74,keep=-1,most=48)
            for q,S in((-1,'l'),(1,'r')):chain('hair_'+S,'head',[(8,q*12,150),(9,q*13,133),(9,q*13,117)],stiff=.24,damp=.74,keep=1,most=42)
            for S in 'lr':q=1 if S=='r' else -1;b('cape_'+S,'chest',(-1,q*11,133),(-1,q*20,110),True)
            for S in('fl','fr','bl','br'):b('skirt_'+S,'pelvis',(-.5,(1 if S[1]=='r' else -1)*4,92),((1 if S[0]=='f' else -1)*14,(1 if S[1]=='r' else -1)*12,74),True)
        s.ix={n:i for i,n in enumerate(s.order)};s.secs={n:v for n,v in load(fn).items()}
        if m:s.katana()
        s.weigh()
    # ---- the hard sword, resting in the left hand
    def katana(s):
        J=s.J;w=J['hand_l'];d=unit(w-J['lowerarm_l']);side=unit(A(1,0,0)-d*d[0]);inn=np.cross(d,side);inn*=1 if inn[1]>0 else -1;c=w+d*8.4+inn*2.0;s.grip=(c,side,d);s.hard=set()
        def bar(tex,rows,n=16,vv=1,ink=.3):     # rows: along, half width, half thickness, shift
            th=np.linspace(0,2*pi,n+1);G=np.array([[c+side*l+d*(o+a*cos(t))+inn*(b_*sin(t)) for t in th] for l,a,b_,o in rows]);h,q=G.shape[:2];i,j=np.mgrid[0:h-1,0:q-1];z=(i*q+j).ravel();F=np.r_[np.stack([z,z+1,z+q+1],1),np.stack([z,z+q+1,z+q],1)]
            P=G.reshape(-1,3);N=np.zeros_like(P)
            for f in F.T:np.add.at(N,f,np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]))
            N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None];mid=np.repeat(G.mean(1),q,0)
            if np.sum(N*(P-mid))<0:N=-N;F=F[:,::-1]
            U=np.stack([np.tile(np.linspace(0,1,q),h),np.repeat(np.linspace(0,vv,h),q)],1);C=np.ones((len(P),4));s.secs['hard:'+tex]=(P,N,U,C,F);s.secs['hard:'+tex+':ink#o']=(P+N*ink,N,U,C*[0,0,0,1],F[:,::-1])
        bar('mystie_tsuka',[(-17,.2,.2,0)]+[(l,1.85,1.45,0) for l in(-17,-12,-7,-2,3,6.4)])
        bar('mystie_metal',[(6.3,.4,.4,0),(6.4,4.6,4.3,0),(7.3,4.6,4.3,0),(7.4,.4,.4,0)]);bar('mystie_gold',[(7.4,1.9,1.1,0),(9.6,1.9,1.1,0),(9.7,1.5,.3,0)])
        L=np.linspace(9.6,82,24);bow=lambda l:-.0016*(l-9.6)**2;bar('mystie_blade',[(l,1.7*(1-.12*(l-9.6)/72)*(1 if l<76 else max(1-((l-76)/6)**1.6,.02)),.42,bow(l)+(0 if l<76 else -1.2*((l-76)/6)**1.6)) for l in L])
        s.blade=(c+side*12,c+side*82+d*bow(82))
    def weigh(s):
        ix,J,k,m=s.ix,s.J,s.k,s.who=='mystie';s.W={};AP,AW,AL=[],[],[];nl=0;late=[]
        def seg(P,a,b):d=b-a;return (P-a)@d/(d@d)*np.linalg.norm(d)
        for n,(P,N,U,C,F) in s.secs.items():
            if n.startswith('hard:'):W=np.zeros((len(P),len(ix)));W[:,ix['sword_hard']]=1;s.W[n]=W;continue
            if n.startswith('ink'):continue
            u,inv=np.unique(np.round(P,2),axis=0,return_inverse=True);inv=inv.ravel();E=inv[F];_,lab=connected_components(coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(len(u),)*2),directed=False);lab=lab[inv];W=np.zeros((len(P),len(ix)))
            def put(sel,**w):
                for b,x in w.items():W[sel,ix[b]]+=x
            X_=P
            def torso(sel):
                z=P[sel,2];a=ss(96*k[2],107*k[2],z);b=ss(111*k[2],124*k[2],z);y=X_[sel,1];c=.62*ss(8*k[1],18*k[1],abs(y))*ss(114*k[2],128*k[2],z);put(sel,pelvis=1-a,spine=a*(1-b),chest=a*b*(1-c),clavicle_r=a*b*c*(y>0),clavicle_l=a*b*c*(y<=0))
            for c in range(lab.max()+1):
                sel=np.where(lab==c)[0];X=P[sel];lo,hi,mid=X.min(0),X.max(0),X.mean(0);S='_r' if mid[1]>0 else '_l';hz=J['head'][2];base=n.split('_')[1].rstrip('0123456789b') if '_' in n else n
                def arm(top=True):
                    t=seg(X,J['upperarm'+S],J['lowerarm'+S]);L=np.linalg.norm(J['lowerarm'+S]-J['upperarm'+S]);t2=seg(X,J['lowerarm'+S],J['hand'+S]);a=ss(-3,8,t) if top else 1.;e=ss(-4.5,4.5,(t-L+t2)/2);h=ss(-1.5,1.5,t2-np.linalg.norm(J['hand'+S]-J['lowerarm'+S]))
                    put(sel,**{'clavicle'+S:1-a,'upperarm'+S:a*(1-e),'lowerarm'+S:a*e*(1-h),'hand'+S:a*e*h})
                if m and base in('tsuka','gold','metal','blade'):put(sel,sword_soft=1.)
                elif base in('face','horn') or (base in('gold','hair') and lo[2]>hz-3 and base!='hair'):put(sel,head=1.)
                elif base=='hair':
                    if m:w=.85*ss(9,24,np.linalg.norm(X-A(0,0,168),axis=1))*ss(11,3,X[:,0]);put(sel,head=1-w,hair_1=w)
                    else:
                        z=X[:,2];fr=ss(-4,3,X[:,0]);sd=ss(-3,3,X[:,1]);b1=ss(162,146,z);b2=ss(142,130,z);b3=ss(122,110,z);f1=ss(154,142,z);f2=ss(137,126,z)
                        put(sel,head=(1-fr)*(1-b1)+fr*(1-f1),hair_b_1=(1-fr)*b1*(1-b2),hair_b_2=(1-fr)*b1*b2*(1-b3),hair_b_3=(1-fr)*b1*b2*b3)
                        for q_,o in(('r',sd),('l',1-sd)):put(sel,**{f'hair_{q_}_1':fr*f1*(1-f2)*o,f'hair_{q_}_2':fr*f1*f2*o})
                elif base=='skin' and abs(mid[1])<4:a=ss(J['neck'][2]-4,J['neck'][2]+2,X[:,2]);b=ss(J['head'][2]-2,J['head'][2]+4,X[:,2]);put(sel,chest=1-a,neck=a*(1-b),head=a*b)
                elif base=='skin':
                    d=unit(J['hand'+S]-J['lowerarm'+S]);sd=unit(A(1,0,0)-d*d[0]);t=(X-J['hand'+S])@d;b_=(X-J['hand'+S])@sd;g=1 if m else .75
                    th=ss(3.6*g,4.4*g,b_)*ss(11*g,9.5*g,t);a=ss(6.2*g,8.2*g,t)*(1-th);b=ss(9.4*g,11.4*g,t);put(sel,**{'hand'+S:1-a,'finger1'+S:a*(1-b),'finger2'+S:a*b})
                elif base in('pants','tights'):
                    z=X[:,2];q=ss(-2.6,2.6,X[:,1]);a=ss(96*k[2],76*k[2],z);b=ss((49+6)*k[2],(49-6)*k[2],z)
                    for q_,o in(('_r',q),('_l',1-q)):put(sel,**{'thigh'+q_:a*(1-b)*o,'calf'+q_:a*b*o})
                    put(sel,pelvis=1-a)
                elif base in('shoe','rubber','boot','sole') or hi[2]<32:a=ss(17,10,X[:,2]);put(sel,**{'calf'+S:1-a,'foot'+S:a})
                elif base=='scarf' and mid[0]<-15:
                    N_=[x for x in s.order if x.startswith('scarf_'+('r' if mid[1]>4 else 'l'))];z=X[:,2];zs=[J[x][2] for x in N_];g=np.ones(len(z));rem=np.ones(len(z))
                    f=ss(zs[0]+3,zs[0]-6,z);W[sel,ix['chest']]+=1-f;rem=f
                    for i,x in enumerate(N_):
                        nx=ss(zs[i+1]+4,zs[i+1]-4,z) if i+1<len(N_) else 0;W[sel,ix[x]]+=rem*(1-nx);rem=rem*nx
                elif base=='cape':
                    a=ss(133,119,X[:,2]);q=ss(-9,9,X[:,1]);put(sel,chest=1-a*abs(2*q-1),cape_r=a*np.maximum(2*q-1,0),cape_l=a*np.maximum(1-2*q,0))
                elif base=='skirt':
                    a=ss(101,82,X[:,2]);f=ss(-9,9,X[:,0]);q=ss(-9,9,X[:,1]);put(sel,pelvis=1-a,skirt_fr=a*f*q,skirt_fl=a*f*(1-q),skirt_br=a*(1-f)*q,skirt_bl=a*(1-f)*(1-q))
                elif abs(mid[1])>12 and hi[1]-lo[1]<30:arm(base not in('gold',) and not(m and base=='black' and len(sel)<400))
                elif base in('scarf','lilac') or (base=='black' and lo[2]>125):c=.55*ss(9*k[1],22*k[1],abs(X[:,1]));put(sel,chest=1-c,clavicle_r=c*(X[:,1]>0),clavicle_l=c*(X[:,1]<=0))
                elif base=='gold' and mid[2]<112:torso(sel)
                elif base=='gold' and hi[2]-lo[2]>10:      # cape edging
                    put(sel,chest=1.);late.append((n,sel))
                else:torso(sel)
            W/=np.maximum(W.sum(1),1e-9)[:,None];s.W[n]=W;AP.append(P);AW.append(W);AL.append(lab+nl);nl+=lab.max()+1
        AP,AW,AL=map(np.concatenate,(AP,AW,AL));T=cKDTree(AP)
        for n,sel in late:c=[x for x in s.secs if 'cape' in x][0];W=s.W[n];W[sel]=s.W[c][cKDTree(s.secs[c][0]).query(s.secs[n][0][sel])[1]]
        for n,v in s.secs.items():      # every ink line belongs to one piece, and moves with that piece only
            if n in s.W:continue
            P,F=v[0],v[4];u,inv=np.unique(np.round(P,2),axis=0,return_inverse=True);inv=inv.ravel();E=inv[F];_,lab=connected_components(coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(len(u),)*2),directed=False);lab=lab[inv];W=np.zeros((len(P),len(ix)));near=AL[T.query(P)[1]]
            for c in range(lab.max()+1):
                sel=np.where(lab==c)[0];o,k_=np.unique(near[sel],return_counts=True);o=o[k_>=.08*len(sel)]
                if len(o)>1:o=[min(o,key=lambda x:np.median(cKDTree(AP[AL==x]).query(P[sel])[0]))]
                a=np.where(AL==o[0])[0];W[sel]=AW[a[cKDTree(AP[a]).query(P[sel])[1]]]
            s.W[n]=W
        for n,W in s.W.items():          # four bones a vertex, as games want
            if n in s.W:t=np.sort(W,1)[:,-4][:,None];W=np.where(W>=np.maximum(t,.01),W,0);s.W[n]=W/W.sum(1)[:,None]
    # ---- a pose is {bone: turn relative to its parent} plus where the pelvis is
    def fk(s,L,move=A(0,0,0),tx=0.):
        R,T={},{}
        for n in s.order:
            p=s.par[n]
            if p is None:R[n]=L.get(n,I3);T[n]=s.J[n]+A(tx,0,0)
            else:R[n]=R[p]@L.get(n,I3);T[n]=T[p]+R[p]@(s.J[n]-s.J[p])+(move if n=='pelvis' else 0)
        return R,T
    def limb(s,L,R,T,up,lo,end,target,pole):
        """Bend a two-bone limb so its end reaches a world target, elbow or knee pointing at pole."""
        J=s.J;a=np.linalg.norm(J[lo]-J[up]);b=np.linalg.norm(J[end]-J[lo]);o=T[s.par[up]]+R[s.par[up]]@(J[up]-J[s.par[up]]);v=target-o;D=np.clip(np.linalg.norm(v),abs(a-b)+2,(a+b)*.997);v=unit(v);h=(a*a-b*b+D*D)/(2*D);r=sqrt(max(a*a-h*h,0));p=unit(pole-v*(pole@v));K=o+v*h+p*r;E=o+v*D
        r1=J[lo]-J[up];r2=J[end]-J[lo];n0=np.cross(r1,r2);n1=np.cross(K-o,E-K)
        Ru=frame(K-o,n1)@frame(r1,n0).T;Rl=frame(E-K,n1)@frame(r2,n0).T;P=R[s.par[up]];L[up]=P.T@Ru;L[lo]=Ru.T@Rl;R[up],R[lo]=Ru,Rl;T[up],T[lo],T[end]=o,K,E;return Rl
    def skin(s,R,T,scale={}):
        O={};B=np.stack([R[n]*scale.get(n,1.) for n in s.order]);D=np.stack([T[n]-B[i]@s.J[n] for i,n in enumerate(s.order)])
        for n,(P,N,U,C,F) in s.secs.items():
            W=s.W[n];M=np.einsum('vb,bij->vij',W,B);P2=np.einsum('vij,vj->vi',M,P)+W@D;N2=np.einsum('vij,vj->vi',M,N);O[n]=(P2,N2/np.maximum(np.linalg.norm(N2,axis=1),1e-9)[:,None],U,C,F)
        return O
