"""The moves. python anim.py : bakes every clip to Content/Raw/Anim/<who>_<clip>.npz and checks it.
A clip is a function of time giving body, hand and foot targets; hair, scarf and cape follow by themselves."""
import sys,os;from rig import *;from scipy.interpolate import PchipInterpolator as PI,CubicSpline as CS
FPS=30;HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/../../Content/Raw/Anim'
def loop(*v,at=None):
    """a smooth endless curve through these values"""
    at=at or [i/len(v) for i in range(len(v))];f=CS(list(at)+[at[0]+1],np.array(list(v)+[v[0]],float),bc_type='periodic');return lambda t:f((t-at[0])%1+at[0])
def keys(**K):         # name={frame:value}
    f={n:PI(list(d),np.array(list(d.values()),float)) if len(d)>1 else (lambda t,v=np.array(list(d.values())[0],float):v) for n,d in K.items()}
    ends={n:(min(d),max(d)) for n,d in K.items()};return lambda t:{n:g(np.clip(t,*ends[n])) for n,g in f.items()}
S2=lambda t,p=0,k=1:sin(2*pi*(t*k+p))
# hands: position in chest space, relative to that shoulder, in arm lengths. feet: cm from their rest spot, then pitch.
def m_idle(t):
    b=S2(t);return dict(pel=(0,0,-2.6+.5*b),pr=(2,0,-6),sp=(3+.6*b,0,3),ch=(4+1.0*b,0,3),nk=(6,0,2),hd=(3-.8*b,2*S2(t,.1),2+3*S2(t,.25)),lh=(.16,-.24,-.88+.012*b),rh=(.14,.22,-.89+.012*b),lf=(7,-3,0,0),rf=(-7,3,0,0),grip=(.25,.25))
def h_idle(t):
    b=abs(S2(t,0,1));s=S2(t);return dict(pel=(0,2.2*s,-3+2.6*b),pr=(0,3.0*s,4*s),sp=(-1,-3*s,0),ch=(-3+1.2*b,-2.5*s,-3*s),nk=(1,-2*s,0),hd=(-2-2*b,7*S2(t,-.06),3*s),lh=(.34+.05*b,-.52,-.52+.07*b),rh=(.34+.05*b,.52,-.52+.07*b),lf=(2,-1,3*max(-s,0)**2,18*max(-s,0)**2),rf=(-1,1,3*max(s,0)**2,18*max(s,0)**2),grip=(0,0))
def stride(S,H,kick,stand=0):
    at=[0,.12,.3,.44,.58,.74,.9];x=loop(S,S*.35,-S*.85,-S*1.2,-S*.45,S*.75,S*1.12,at=at);z=loop(0,0,4,H*.75,H,H*.62,H*.2,at=at);p=loop(-10,0,34,kick,kick*.8,12,-16,at=at);return lambda t:(x(t)+stand,0,max(z(t),0),p(t))
MR,HR=stride(37,40,82),stride(25,21,62)
def m_run(t):
    l,r=MR(t),MR(t+.5);s=cos(2*pi*(t-.02));b=cos(4*pi*(t-.13));return dict(pel=(3,0,-7.5-3.4*b),pr=(12,2.5*s,-9*s),sp=(9,-1.5*s,8*s),ch=(9,-2*s,13*s),nk=(-7,0,-4*s),hd=(-12,0,-7*s),
        lh=(-.10-.62*s,-.20-.12*max(s,0),-.52-.10*s),rh=(-.10+.62*s,.20+.12*max(-s,0),-.52+.10*s),lf=(l[0],4,l[2],l[3]),rf=(r[0],-4,r[2],r[3]),grip=(.75,.75),wind=-3.4,le=(-1,-.35,-.3),re=(-1,.35,-.3))
def h_run(t):
    l,r=HR(t),HR(t+.5);s=cos(2*pi*(t-.02));b=cos(4*pi*(t-.13));return dict(pel=(0,0,-3-4.6*b),pr=(5,3*s,-8*s),sp=(3,-2*s,6*s),ch=(4,-4*s,9*s),nk=(-2,0,-3*s),hd=(-7,7*s,-4*s),
        lh=(-.22-.30*s,-.66,-.50+.10*b),rh=(-.22+.30*s,.66,-.50+.10*b),lf=(l[0],3,l[2],l[3]),rf=(r[0],-3,r[2],r[3]),grip=(0,0),wind=-2.8)
i0=m_idle(0)
# reach over the shoulder; the sword goes hard as it leaves; cut down across, cut back, then let it go soft again
M_ATT=keys(pel={0:i0['pel'],7:(-3,0,-5),13:(-2,0,-6),18:(9,2,-15),23:(11,2,-17),30:(9,3,-16),35:(16,-2,-19),43:(17,-2,-19),54:(3,0,-7),64:i0['pel'],72:i0['pel']},
 pr={0:i0['pr'],7:(-2,0,-16),13:(-3,0,-18),18:(8,0,14),23:(10,0,18),30:(8,0,22),35:(10,0,-14),43:(10,0,-20),54:(2,0,-10),64:i0['pr']},
 sp={0:i0['sp'],7:(-3,0,-9),13:(-4,0,-12),18:(12,0,13),23:(13,0,16),30:(8,0,18),35:(8,0,-13),43:(8,0,-17),54:(-1,0,-6),64:i0['sp']},
 ch={0:i0['ch'],7:(-4,0,-12),13:(-7,0,-16),18:(12,0,18),23:(14,0,22),30:(7,0,24),35:(7,0,-18),43:(7,0,-24),54:(-3,0,-9),64:i0['ch']},
 nk={0:i0['nk'],10:(6,0,12),18:(-6,0,-14),30:(-5,0,-20),35:(-5,0,14),43:(-5,0,18),54:(3,0,6),64:i0['nk']},
 hd={0:i0['hd'],10:(6,0,22),18:(-9,0,-26),30:(-8,0,-34),35:(-8,0,26),43:(-8,0,34),54:(3,0,14),64:i0['hd']},
 lh={0:i0['lh'],4:(.34,-.42,-.30),8:(-.18,-.42,.50),11:(-.14,-.40,.56),13:(.10,-.42,.80),16:(.72,-.06,.42),18:(.76,.30,-.22),21:(.52,.52,-.50),24:(.46,.58,-.50),30:(.42,.66,-.02),32.5:(.80,.30,.02),35:(.80,-.44,.02),38:(.30,-.86,.02),43:(.20,-.90,-.02),48:(.30,-.66,.40),53:(-.02,-.44,.72),56:(-.16,-.42,.52),58:(-.16,-.42,.50),62:(.36,-.44,-.24),68:i0['lh']},
 rh={0:i0['rh'],10:(.42,.40,-.44),18:(-.30,.62,-.48),23:(-.36,.64,-.44),30:(-.10,.62,-.46),35:(-.42,.66,-.34),43:(-.44,.68,-.32),56:(.2,.4,-.6),66:i0['rh']},
 lf={0:i0['lf'],9:(3,-5,0,0),13:(-4,-6,2,10),17:(-21,-7,0,20),30:(-21,-7,0,20),35:(-26,-8,0,26),44:(-26,-8,0,26),51:(-8,-6,7,16),57:i0['lf']},
 rf={0:i0['rf'],8:(-7,3,0,0),13:(20,5,10,-12),17:(37,5,0,0),44:(37,5,0,0),48:(37,5,0,0),56:(10,5,8,8),63:i0['rf']},
 bl={11:(-.34,-.60,-.72),13:(-.62,-.30,.72),15:(-.05,-.35,.94),16.5:(.62,.0,.78),18:(.90,.42,-.10),20:(.45,.72,-.55),23:(-.10,.84,-.54),30:(-.42,.88,.16),32:(.10,.99,.10),33.5:(.72,.69,.06),35:(.99,-.05,.03),36.5:(.62,-.78,.0),39:(-.25,-.97,.0),43:(-.45,-.89,.05),48:(-.1,-.6,.8),53:(-.60,-.1,.79),56:(-.34,-.60,-.72)},
 grip={0:i0['grip'],7:(.1,.2),10:(1,.9),57:(1,.9),61:(.2,.3),66:i0['grip']},hard={0:0,10.9:0,11:1,55.9:1,56:0,57:0},le={0:(-.6,-.6,-.5),8:(.5,-1,.1),56:(.5,-1,.1),66:(-.6,-.6,-.5)})
j0=h_idle(0)
H_ATT=keys(pel={0:j0['pel'],7:(-2,0,-13),12:(0,0,2),18:(0,0,3),24:(9,0,-6),36:(9,0,-6),46:(1,0,-6),52:(0,0,0),58:j0['pel']},spin={0:0,8:14,22:-345,25:-360,58:-360},hop={8:0,13:15,18:14,23:0},
 pr={0:j0['pr'],7:(10,0,0),14:(0,0,0),24:(10,0,0),36:(9,0,0),50:j0['pr']},sp={0:j0['sp'],7:(9,0,8),14:(-3,0,0),24:(5,0,-10),36:(4,0,-9),50:j0['sp']},ch={0:j0['ch'],7:(10,0,14),14:(-6,0,0),24:(5,0,-22),36:(4,0,-20),50:j0['ch']},
 nk={0:j0['nk'],7:(-7,0,-6),24:(-6,0,10),36:(-6,0,10),50:j0['nk']},hd={0:j0['hd'],7:(-10,-6,-8),14:(-4,0,0),24:(-8,8,18),36:(-10,12,18),52:j0['hd']},
 rh={0:j0['rh'],7:(.46,-.24,-.50),13:(.30,.88,.16),19:(.10,.92,.24),23:(.80,.36,.32),24.5:(.96,.04,.12),36:(.95,.04,.14),50:j0['rh']},lh={0:j0['lh'],7:(.46,.10,-.44),13:(.30,-.88,.16),19:(.10,-.92,.24),24:(-.62,-.56,.12),36:(-.60,-.58,.16),50:j0['lh']},
 lf={0:j0['lf'],7:(6,-3,0,0),12:(2,-1,0,40),17:(0,3,22,42),24:(-32,0,30,72),34:(-32,0,33,76),44:(-6,-1,4,20),48:j0['lf']},rf={0:j0['rf'],7:(-6,3,0,0),12:(-2,0,0,34),17:(0,-3,2,36),23:(9,-5,0,0),36:(9,-5,0,0),42:(9,-5,0,0),46:(4,-2,4,8),50:j0['rf']},
 grip={0:(0,0),7:(.6,.6),13:(0,0),58:(0,0)},star={0:0,3:0,8:1,24:1.5,24.1:1.5,40:1.5})
CLIPS=dict(mystie=dict(idle=(m_idle,72,1),run=(m_run,19,1),attack=(M_ATT,72,0)),hoshi=dict(idle=(h_idle,40,1),run=(h_run,20,1),attack=(H_ATT,58,0)))
def solve(r,c,st):
    J,L=r.J,{};m=r.who=='mystie';u=.55 if m else .43;V=lambda n:A(*np.atleast_1d(c[n]))
    L['root']=rot(yaw=float(c.get('spin',0)));hop=A(0,0,float(c.get('hop',0)))
    for n,k in(('pelvis','pr'),('spine','sp'),('chest','ch'),('neck','nk'),('head','hd')):p=V(k);L[n]=rot(*p)
    R,T=r.fk(L,V('pel')+hop);root=R['root'];AL=np.linalg.norm(J['lowerarm_l']-J['upperarm_l'])+np.linalg.norm(J['hand_l']-J['lowerarm_l'])
    for q,s_,h,e,g in((-1,'_l','lh','le',0),(1,'_r','rh','re',1)):
        P=R['chest'];o=T['chest']+P@(J['upperarm'+s_]-J['chest']);tgt=o+P@(V(h)*AL);pole=P@unit(A(*np.atleast_1d(c[e])) if e in c else A(-.6,q*.6,-.5));Rl=r.limb(L,R,T,'upperarm'+s_,'lowerarm'+s_,'hand'+s_,tgt,pole)
        d=unit(J['hand'+s_]-J['lowerarm'+s_]);sd=unit(A(1,0,0)-d*d[0]);inn=np.cross(d,sd);inn*=1 if inn[1]*q<0 else -1
        if s_=='_l' and float(c.get('hard',0))>.5:
            b=unit(P@V('bl'));f=Rl@d;f=unit(f-b*(f@b));w=np.cross(d,sd);Rh=np.stack([f,b,np.cross(f,b)],1)@np.stack([d,sd,w],1).T;L['hand_l']=Rl.T@Rh
        k=float(V('grip')[g]);ax=unit(np.cross(d,inn));from scipy.spatial.transform import Rotation as Q
        L['finger1'+s_]=Q.from_rotvec(ax*radians(72*k)).as_matrix();L['finger2'+s_]=Q.from_rotvec(ax*radians(82*k)).as_matrix()
    for q,s_,f in((-1,'_l','lf'),(1,'_r','rf')):
        x,y,z,p=V(f);p=float(p);heel=A(0,0,0) if p<0 else rot(p)@A(-9,0,12)-A(-9,0,12);lift=max(0.,12*(cos(radians(p))-1)+ (13*sin(radians(p)) if p>0 else 5*sin(radians(-p)))) if z<8 else 0
        tgt=root@(J['foot'+s_]+A(x,y,z+lift))+hop;Rl=r.limb(L,R,T,'thigh'+s_,'calf'+s_,'foot'+s_,tgt,root@A(1,q*.10,0));L['foot'+s_]=Rl.T@root@rot(p,0,q*2)
    if not m:        # skirt panels ride on the thighs, cape on the arms
        PR=R['pelvis'];sp=st.get('spin_v',0)
        ang={}
        for S in 'lr':v=PR.T@(R['thigh_'+S]@unit(J['calf_'+S]-J['thigh_'+S]));ang[S]=degrees(atan2(v[0],-v[2]))
        for S,O_ in('lr','rl'):
            q=1 if S=='r' else -1;a=ang[S];b=ang[O_];fl=min(sp*.9,24)
            L['skirt_f'+S]=rot(-max(a*.66,b*.36,-4)-fl*.6,q*fl);L['skirt_b'+S]=rot(max(-a*.66,-b*.36,-4)+fl*.6,q*fl)
            U=R['chest'].T@R['upperarm_'+S];L['cape_'+S]=part(U,.62)
    R,T=r.fk(L,V('pel')+hop);scale={}
    if m:h=float(c.get('hard',0))>.5;scale=dict(sword_soft=.001 if h else 1.,sword_hard=1. if h else .001)
    # ---- loose things: each link is a weight on a string, pulled towards where it would hang
    wind=A(float(c.get('wind',0)),0,0)
    for N,o in r.chains:
        for i,n in enumerate(N):
            p=r.par[n];base=T[p]+R[p]@(J[n]-J[p]);v0=r.tail[n]-J[n];ln=np.linalg.norm(v0);G=unit(R[p]@v0*.55+(R['root']@v0)*.45)*ln;goal=base+G;x,xp=st.get(n,(goal,goal));k=o['stiff']*(1-.18*i)
            nx=x+(x-xp)*o['damp']+(goal-x)*k+root@wind*(.32+.10*i);C=R['chest'];lo=C.T@(nx-T['chest'])+J['chest'];lim=r.tail[n][0]+(2 if o['keep']<0 else -2)
            if o['keep']*(lo[0]-lim)<0 and lo[2]<J['neck'][2]+6:lo[0]=lim;nx=T['chest']+C@(lo-J['chest'])
            nx=base+unit(nx-base)*ln;st[n]=(nx,x);W=swing(R[p]@v0,nx-base)@R[p];L[n]=R[p].T@W;R[n]=W;T[n]=base
            for j in N[i+1:i+2]:T[j]=T[n]+W@(J[j]-J[n]);R[j]=W
    R,T=r.fk(L,V('pel')+hop);return L,R,T,V('pel')+hop,scale
def bake(r,clip):
    f,n,lp=CLIPS[r.who][clip];st={};fr=[];last=0
    seq=[(i%n)/n for i in range(n*(4 if n<30 else 2))] if lp else [0]*40+list(range(n+1))
    for t in seq:
        c=f(t);s=float(c.get('spin',0));v=abs(s-last);last=s;st['spin_v']=st.get('spin_v',0)*.8+v*.2;fr.append((*solve(r,c,st),{k:np.array(c[k]) for k in('star',) if k in c}))
    return fr[-n:] if lp else fr[-n-1:]
FILES=dict(mystie='mystie_0',hoshi='hoshi')
def get(who):return Rig(who,HERE+f'/../../Content/Raw/Meshes/{FILES[who]}.msh')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for who in sys.argv[1:] or CLIPS:
        r=get(who)
        for clip in CLIPS[who]:
            fr=bake(r,clip);np.savez_compressed(f'{OUT}/{who}_{clip}.npz',bones=np.array(r.order),L=np.stack([np.stack([f[0].get(n,I3) for n in r.order]) for f in fr]).astype('f4'),move=np.stack([f[3] for f in fr]),scale=np.stack([[f[4].get(n,1.) for n in r.order] for f in fr]))
            low=[min(O[n][0][:,2].min() for n in O if n.split('_')[-1].rstrip('0123456789') in('rubber','sole')) for O in(r.skin(f[1],f[2],f[4]) for f in fr[::3])]
            jump=max(np.linalg.norm(np.array([b[2][n]-a[2][n] for n in r.order]),axis=1).max() for a,b in zip(fr,fr[1:]+(fr[:1] if CLIPS[who][clip][2] else [])))
            print(f'{who:7}{clip:7}{len(fr):3} frames  lowest sole {min(low):5.1f}..{max(low):5.1f} cm  biggest step {jump:5.1f} cm')
