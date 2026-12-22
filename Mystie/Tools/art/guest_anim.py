"""The Guest's skeleton and moves. python guest_anim.py : bakes and checks them.
Clips: idle, walk (glides, never steps), attack (two claws), hurt, die (the robe falls empty)."""
import sys,os,json;from anim import *;from anim import follow as _follow;import guest as M;from rig import *
from scipy.spatial.transform import Rotation as Q
CLIPS=dict(guest={})
class Guest(Rig):
    def __init__(s):
        s.who='guest';s.k=A(1,1,1);s.J={};s.par={};s.tail={};s.order=[];s.chains=[]
        def b(n,p,at,to):s.J[n]=A(*at);s.par[n]=p;s.tail[n]=A(*to);s.order.append(n)
        B=M.B;b('root',None,(0,0,0),(0,0,10));ns=list(B);
        for n,p,t in zip(ns,['root']+ns,[*[B[x] for x in ns[1:]],(26,0,232)]):b(n,p,B[n],t)
        for q,S in((-1,'_l'),(1,'_r')):
            sh,el,wr=(M.side(p,q) for p in(M.SH,M.EL,M.WR));w,d,sd,inn=M.hand(q);b('clavicle'+S,'chest',(8,q*6,184),sh);b('upperarm'+S,'clavicle'+S,sh,el);b('lowerarm'+S,'upperarm'+S,el,wr);b('hand'+S,'lowerarm'+S,wr,w+d*13)
            for k in range(5):a,v,L,_=M.finger(q,k);b(f'fing{k}a{S}','hand'+S,a,a+v*L*.52);b(f'fing{k}b{S}',f'fing{k}a{S}',a+v*L*.52,a+v*L)
        def chain(n,p,P,**o):
            N=[f'{n}_{i+1}' for i in range(len(P)-1)]
            for i,x in enumerate(N):b(x,N[i-1] if i else p,P[i],P[i+1])
            s.chains.append((N,o))
        H=M.HOOD;chain('hood','head',[H[0],H[2],H[3],H[5]],stiff=.30,damp=.66,hang=0,most=26);b('lure','hood_3',H[5],M.LURE);s.chains.append((['lure'],dict(stiff=.17,damp=.85,hang=1,most=62)))
        for k in range(M.SK):t=k*2*pi/M.SK;chain(f'skirt{k}','pelvis',[(r*cos(t),r*sin(t),h) for r,h in M.SKP],stiff=.20,damp=.76,hang=.55,floor=1,most=88)
        chain('tail','pelvis',[(-20,0,124),(-36,0,92),(-49,0,50)],stiff=.12,damp=.84,hang=.6,floor=1,most=88)
        s.ix={n:i for i,n in enumerate(s.order)};s.secs=load(M.FN);s.weigh()
    def weigh(s):
        J,ix=s.J,s.ix;slips=json.load(open(M.HERE+'/../../Content/Raw/Meshes/guest_slips.json'));s.W={}
        def seg(P,a,b):d=J[b]-J[a];return (P-J[a])@d/(d@d)*np.linalg.norm(d),np.linalg.norm(d)
        def W(part,P):
            w=np.zeros((len(P),len(ix)));z=P[:,2];put=lambda n,x:w.__setitem__((slice(None),ix[n]),w[:,ix[n]]+x)
            if part.startswith('slip'):n,p=slips[part[4:]];return np.repeat(W(n,A(*p)[None]),len(P),0)
            if part=='skirt':
                t=(np.arctan2(P[:,1],P[:,0])/(2*pi)*M.SK)%M.SK;i=t.astype(int)%M.SK;f=t-np.floor(t);a=ss(116,100,z);c=ss(70,50,z);put('pelvis',1-a)
                for k in range(M.SK):g=np.where(i==k,1-f,0)+np.where((i+1)%M.SK==k,f,0);put(f'skirt{k}_1',g*a*(1-c));put(f'skirt{k}_2',g*a*c)
            elif part=='sash':put('pelvis',1-ss(128,142,z));put('spine',ss(128,142,z))
            elif part=='tails':c=ss(100,84,z);a=ss(127,112,z);put('pelvis',1-a);put('tail_1',a*(1-c));put('tail_2',a*c)
            elif part=='torso':a=ss(118,136,z);b_=ss(146,164,z);n=ss(188,196,z)*.7;put('pelvis',1-a);put('spine',a*(1-b_));put('chest',a*b_*(1-n));put('neck',a*b_*n)
            elif part=='cape':
                o=ss(16,38,abs(P[:,1]))*ss(196,176,z);n=ss(189,197,z)*.8;put('chest',(1-n)*(1-.8*o));put('neck',n*(1-.8*o))
                for S,q in(('_l',P[:,1]<0),('_r',P[:,1]>=0)):put('clavicle'+S,o*.45*q);put('upperarm'+S,o*.35*q)
            elif part[:4]=='arm_' or part[:6]=='sleeve':
                S='_'+part[-1];t,L=seg(P,'upperarm'+S,'lowerarm'+S);t2,L2=seg(P,'lowerarm'+S,'hand'+S);a=ss(-6,10,t);e=ss(-7,7,(t-L+t2)/2) if part[0]=='a' else .30*ss(L-14,L+14,t);h=ss(-2.5,2.5,t2-L2) if part[0]=='a' else 0;put('clavicle'+S,1-a);put('upperarm'+S,a*(1-e));put('lowerarm'+S,a*e*(1-h));put('hand'+S,a*e*h)
            elif part[:4]=='fing':S=part[-2:];k=part[4];t,L=seg(P,f'fing{k}a{S}',f'fing{k}b{S}');e=ss(-2,2,t-L);h=ss(1.5,-1.5,t);put('hand'+S,h);put(f'fing{k}a{S}',(1-h)*(1-e));put(f'fing{k}b{S}',(1-h)*e)
            elif part=='neck':a=ss(190,199,z);put('chest',1-ss(186,193,z));put('neck',ss(186,193,z)*(1-a));put('head',ss(186,193,z)*a)
            elif part=='head':put('head',1)
            elif part=='lure':put('lure',1)
            elif part=='hood':
                x=P[:,0];n=ss(203,193,z);a=ss(236,250,z);b_=ss(8,26,x)*np.maximum(ss(268,280,z),ss(26,34,x)*(z>245));c=ss(32,50,x)*(z>250);put('neck',n);put('head',(1-n)*(1-a));put('hood_1',a*(1-b_));put('hood_2',a*b_*(1-c));put('hood_3',a*b_*c)
            return w
        for n,(P,*_) in s.secs.items():
            w=W(n.split(':')[0],P);assert w.sum(1).min()>.5,(n,w.sum(1).min());t=np.sort(w,1)[:,-4][:,None];w=np.where(w>=np.maximum(t,.01),w,0);s.W[n]=w/w.sum(1)[:,None]
# ------------------------------------------------------------------ the moves (same controls as Mystie's, no feet)
def g_idle(t):         # 6 s: hangs there like washing. The head tips over slowly, then snaps back.
    b=S2(t,0,2);w=S2(t,-.1);h=bump(t,.18,.52,.60,.63);h2=bump(t,.74,.77,.86,.97)
    return dict(pel=(1.5*w,3*S2(t,.1),-4+1.6*b),pr=(5+1*b,2.5*w,-5+3*w),sp=(9+1.5*b,-3*w,0),ch=(15+2*b,-2*w,4*w),hd=(8+5*h,34*h-15*h2,6*h-10*h2),shr=3*b,
        lh=(.16+.02*b,-.20-.03*w,-.90),rh=(.20-.02*b,.22-.03*w,-.88),grip=(.22+.10*S2(t,.2,3),.24+.10*S2(t,.5,3)))
WALK=(4.2,48)
def g_walk(t):         # glides without steps; the shoulders pull it forward, one after the other
    s=S2(t);c=S2(t,.25);l=abs(sin(pi*(t*2)))**2.2
    return dict(pel=(4+2*l,4*s,-12-3*l),pr=(15+4*l,-5*s,11*s),sp=(12+3*l,-3*s,8*s),ch=(20+3*l,4*s,10*s),hd=(-3+3*l,9*S2(t,.1),0),shr=4*l,
        lh=(.34+.30*s,-.26,-.76+.10*s),rh=(.34-.30*s,.26,-.76-.10*s),grip=(.05-.15*s,.05+.15*s),wind=-3.2,le=(-.6,-1,-.1),re=(-.6,1,-.1))
z0=g_idle(0)
# star turns red (4), arm goes up and hangs there long enough to read, then claw one across and claw two back
G_ATT=keys(**ks(z0,tx={0:0,18:-14,24:-16,29:70,40:78,46:128,62:132,78:132},
 pel={0:'',12:(-12,0,-2),23:(-16,0,4),29:(20,0,-34),35:(14,0,-32),46:(20,0,-36),54:(12,0,-30),78:''},
 pr={0:'',12:(-6,0,30),23:(-14,0,44),29:(24,0,-26),36:(18,0,-34),40:(14,0,-40),46:(24,0,28),54:(16,0,30),78:''},
 sp={0:'',12:(-4,0,18),23:(-10,0,24),29:(20,0,-18),36:(14,0,-22),46:(18,0,20),54:(14,0,20),78:''},ch={0:'',12:(0,-6,20),23:(-10,-10,26),29:(28,8,-24),36:(20,6,-28),46:(26,-8,26),54:(20,-4,26),78:''},
 hd={0:'',7:(4,30,0),11:(0,-24,0),23:(4,-28,0),29:(-4,6,0),40:(0,18,0),46:(-4,-6,0),58:(2,14,0),78:''},shr={0:0,20:16,29:-6,40:8,78:0},
 rh={0:'',10:(.30,.62,-.10),18:(-.30,.62,.66),24:(-.38,.56,.74),26.5:(.42,.62,.62),28.5:(.92,.10,-.10),30.5:(.60,-.52,-.50),38:(.46,-.50,-.52),48:(-.1,.62,-.62),78:''},
 lh={0:'',14:(.46,-.42,-.50),24:(.60,-.44,-.36),30:(-.30,-.66,-.40),37:(-.20,-.82,.26),41:(-.14,-.86,.42),44:(.50,-.76,.26),46:(.92,-.06,-.12),48.5:(.52,.56,-.50),58:(.40,.50,-.58),78:''},
 grip={0:'',10:(.3,.7),16:(.2,-.18),30:(.1,.12),38:(-.18,.4),50:(.15,.4),78:''},le={0:(-.5,-.8,-.4),78:(-.5,-.8,-.4)},re={0:(-.5,.8,-.4),24:(-.3,1,.2),40:(-.5,.8,-.2),78:(-.5,.8,-.4)}))
CLAWS=[(25,31,'_r'),(43,49,'_l')]
G_HURT=keys(**ks(z0,tx={0:0,5:-26,24:-34,30:-34},pel={0:'',4:(-14,3,-10),12:(-8,0,-14),30:''},pr={0:'',4:(-24,6,-18),12:(4,0,-8),30:''},sp={0:'',4:(-18,6,-16),13:(12,0,0),30:''},ch={0:'',4:(-20,8,-22),13:(24,0,4),30:''},hd={0:'',3:(-34,30,-24),9:(18,-18,10),15:(10,14,0),30:''},shr={0:0,4:12,30:0},
 lh={0:'',5:(.50,-.70,.10),13:(.40,-.30,-.70),30:''},rh={0:'',5:(.40,.80,.24),14:(.46,.26,-.70),30:''},grip={0:'',5:(-.2,-.2),14:(.6,.6),30:''}))
# reaches for its own light, the light goes out (40), and there was never anybody in the robe
G_DIE=keys(**ks(z0,tx={0:0,6:-30,40:-44,90:-44},
 pel={0:'',5:(-16,0,-14),16:(-6,0,-22),34:(-4,0,-26),42:(-6,0,-40),50:(-10,0,-98),53:(-10,0,-95),57:(-10,0,-95),90:(-10,0,-96)},
 pr={0:'',5:(-30,8,-20),16:(4,0,-6),34:(-6,0,0),46:(-10,0,4),54:(-52,8,10),62:(-72,8,12),90:(-74,8,12)},sp={0:'',5:(-20,8,-16),16:(12,0,0),36:(-8,0,0),50:(6,6,4),62:(-10,4,4),90:(-11,4,4)},ch={0:'',5:(-22,8,-20),16:(18,0,4),36:(-12,0,0),50:(12,8,6),62:(-6,8,4),90:(-7,8,4)},
 hd={0:'',4:(-36,34,-20),14:(12,-12,8),26:(-14,10,0),36:(-18,-4,0),48:(10,20,0),60:(-66,16,10),90:(-68,16,10)},shr={0:0,5:12,36:14,52:0,90:0},
 lh={0:'',5:(.5,-.7,.2),16:(.5,-.3,-.5),44:(.4,-.4,-.7),54:(.1,-.9,-.2),64:(-.1,-.93,-.2),90:(-.1,-.93,-.2)},rh={0:'',5:(.4,.8,.24),18:(.62,.22,.20),30:(.66,.05,.50),39:(.70,.02,.56),48:(.50,.6,.5),58:(.10,.9,.1),66:(-.05,.93,0),90:(-.05,.93,0)},
 limp={0:0,44:0,60:1,90:1},grip={0:'',5:(-.2,-.2),18:(.5,.1),36:(.5,-.05),40:(.5,.3),56:(.0,.0),62:(-.25,-.25),90:(-.25,-.25)}))
CLIPS['guest']=dict(idle=(g_idle,180,1),walk=(g_walk,WALK[1],1),attack=(G_ATT,78,0),hurt=(G_HURT,30,0),die=(G_DIE,90,0))
def look_of(clip,i):
    """(mask picture, colour of its star or None when it is out)"""
    if clip=='attack':return 'guest_mask'+('_angry' if 11<=i<66 else ''),'lan_red' if 5<=i<62 else 'lan_gold'
    if clip=='hurt':return 'guest_mask_broken','lan_gold' if i>8 and i not in(12,13,17) else None
    if clip=='die':return 'guest_mask_broken',None if i>=40 or i in(3,4,5,9,10,15,22,23,30,31,35,37) else 'lan_gold'
    return 'guest_mask','lan_gold'
def solve_g(r,c,st):
    J,L=r.J,{};V=lambda n:A(*np.atleast_1d(c[n]))
    for n,k in(('pelvis','pr'),('spine','sp'),('chest','ch')):L[n]=rot(*V(k))
    tx=float(c.get('tx',0));mv=V('pel');R,T=r.fk(L,mv,tx);turn=R['chest'].T@rot(*V('hd'));L['neck']=part(turn,.45);L['head']=L['neck'].T@turn;R,T=r.fk(L,mv,tx);AL=np.linalg.norm(J['lowerarm_l']-J['upperarm_l'])+np.linalg.norm(J['hand_l']-J['lowerarm_l'])
    lm=float(c.get('limp',0))
    for q,S,h,e,g in((-1,'_l','lh','le',0),(1,'_r','rh','re',1)):
        P=R['chest'];o=T['chest']+P@(J['upperarm'+S]-J['chest']);tgt=o+P@(V(h)*AL);tgt[2]=max(tgt[2]*(1-lm)+8*lm,8.);tgt[1]=tgt[1]*(1-lm)+(T['chest'][1]+q*(118 if q>0 else 104))*lm;cl='clavicle'+S;L[cl]=rot(0,-q*float(np.atleast_1d(c.get('shr',0))[0]))@part(swing(A(0,q*.25,-.97),V(h)),.22);R[cl]=P@L[cl];T[cl]=T['chest']+P@(J[cl]-J['chest']);pole=P@unit(A(*np.atleast_1d(c[e])) if e in c else A(-.5,q*.8,-.4));pole=unit(pole*(1-lm)+A(-1,q*.3,-.12)*lm);Rl=r.limb(L,R,T,'upperarm'+S,'lowerarm'+S,'hand'+S,tgt,pole)
        w,d,sd,inn=M.hand(q);tip=T['hand'+S]+Rl@d*24;x,xp=st.get('tip'+S,(tip,tip));nx=x+(x-xp)*.48+(tip-x)*.46;nx[2]=max(nx[2],5.);v=nx-T['hand'+S];st['tip'+S]=(nx,x);Wd=part(swing(Rl@d,v),.8);L['hand'+S]=Rl.T@Wd@Rl
        k=float(np.clip(V('grip')[g],-.25,1.05));ax=unit(np.cross(d,inn))
        for f in range(5):kk=k*(1+.12*(f-1.5)) if f<4 else k*.6;L[f'fing{f}a{S}']=Q.from_rotvec(ax*radians(62*kk)).as_matrix();L[f'fing{f}b{S}']=Q.from_rotvec(ax*radians(20+66*kk if f<4 else 40*kk)).as_matrix()
    R,T=r.fk(L,mv,tx);wind=A(float(c.get('wind',0)),0,0)
    for N,o in r.chains:           # hood, star, skirt and bow tails swing by themselves; cloth lies down where it meets the floor
        for i,n in enumerate(N):
            p=r.par[n];base=T[p]+R[p]@(J[n]-J[p]);v0=r.tail[n]-J[n];ln=np.linalg.norm(v0);a=R[p]@v0;w=v0 if o.get('floor') else A(0,0,-ln)*(1 if o['hang'] else 0)+(0 if o['hang'] else a);yaw=T['root']*0;G=unit(a*(1-o['hang'])+w*o['hang'])*ln;G=unit(G*(1-lm)+A(-.2 if i<2 else .3,.9,-1.2)*ln*lm)*ln if n[:4] in('hood','lure') else G;lo_=(9,6.5,5,4)[min(i,3)] if n[:4]=='hood' else 6
            goal=base+G;x,xp=st.get(n,(goal,goal));nx=x+(x-xp)*o['damp']+(goal-x)*o['stiff']*(1-.15*i)+wind*(.4+.12*i)*(1 if o['hang'] else .5);an=degrees(acos(np.clip(unit(nx-base)@unit(G),-1,1)))
            if an>o['most']:nx=base+part(swing(G,nx-base),o['most']/an)@G
            nx=base+unit(nx-base)*ln
            lo_=lo_ if lm>.02 and n[:4] in('hood','lure') else 3.5 if o.get('floor') else -1e9
            if nx[2]<lo_:
                dz=np.clip(lo_-base[2],-ln*.999,ln*.999);out=(nx-base)*[1,1,0];out=out if np.linalg.norm(out)>4 else v0*[1,1,0];nx=base+A(0,0,dz)+unit(out)*sqrt(ln*ln-dz*dz)
            st[n]=(nx,x);W_=swing(a,nx-base)@R[p];L[n]=R[p].T@W_;R[n]=W_;T[n]=base
            for j in N[i+1:i+2]:T[j]=T[n]+W_@(J[j]-J[n]);R[j]=W_
        if N[-1]=='hood_3':R['hood_3'],T['hood_3']=R[N[-1]],T[N[-1]]
    R,T=r.fk(L,mv,tx);return L,R,T,mv,{},tx
def bake(r,clip):
    f,n,lp=CLIPS['guest'][clip];st={};cs=[f((i%n)/n) for i in range(n*max(3,-(-150//n)))] if lp else _follow(f,[0]*60+list(range(n+1)));fr=[(*solve_g(r,c,st),c) for c in cs];return fr[-n:] if lp else fr[-n-1:]
def get(who='guest'):return Guest()
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);r=get();O=r.skin(*r.fk({}));print('bones',len(r.order),'rest error',max(abs(O[n][0]-r.secs[n][0]).max() for n in O))
    for clip in sys.argv[1:] or CLIPS['guest']:
        fr=bake(r,clip);np.savez_compressed(f'{OUT}/guest_{clip}.npz',bones=np.array(r.order),L=np.stack([np.stack([f[0].get(n,I3) for n in r.order]) for f in fr]).astype('f4'),move=np.stack([f[3] for f in fr]),travel=np.array([f[5] for f in fr]),scale=np.ones((len(fr),len(r.order))))
        X=np.array([[f[2][n]+f[1][n]@(r.tail[n]-r.J[n]) for n in r.order] for f in fr]);lp=CLIPS['guest'][clip][2];X_=np.concatenate([X,X[:1]]) if lp else X;st=np.linalg.norm(np.diff(X_,axis=0),axis=2);low,wh=min((v[0][:,2].min(),(n,i*4)) for i,f in enumerate(fr[::4]) for n,v in r.skin(f[1],f[2]).items());w=np.unravel_index(st.argmax(),st.shape)
        print(f'{clip:7}{len(fr):4} frames, lowest point {low:6.1f} cm {wh}, biggest step {st.max():5.1f} cm ({r.order[w[1]]} at {w[0]})'+(f', loop seam {st[-1].max():.1f} cm' if lp else ''))
