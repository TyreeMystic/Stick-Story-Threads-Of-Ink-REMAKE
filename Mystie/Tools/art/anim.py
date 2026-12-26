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
# hd is where the head looks in the world, so the eyes stay on the target while the body twists under them.
bump=lambda t,a,b,c,d:float(ss(a,b,t)*(1-ss(c,d,t)))      # eases in from a to b, out from c to d
def m_idle(t):         # 6 s: slow breaths, a glance to each side, one quiet pull at his scarf
    b=S2(t,0,2);w=S2(t,-.1);e=bump(t,.36,.50,.62,.78);pull=bump(t,.48,.55,.57,.66);lk=11*bump(t,.02,.14,.24,.36)-12*bump(t,.72,.84,.88,.99)
    A0,A1=A(.21,.24,-.82+.010*S2(t,-.1,2)),A(.40,-.34,.02+.09*pull);m_=A0+(A1-A0)*e+A(.12,.07,0)*4*e*(1-e)
    return dict(pel=(0,2.4+.9*w,-5.5+.35*b),pr=(4,3.2+.7*w,-14+1.2*w),sp=(5+.7*b+1.5*e,-3.4-.6*w,5),ch=(7+1.5*b+1.5*e,-1.5-.3*w,7+.15*lk-3*e),hd=(6-.8*b+7*e-3*pull,-2.5+.8*w-3*e,lk+3),shr=2.4*b+2+3*e,
        lh=(.20,-.27,-.83+.010*S2(t,-.1,2)),rh=tuple(m_),lf=(10,-5,0,0),rf=(-11,4,0,0),grip=(.42,.35+.5*e),re=(-.6+.5*e,.6+.3*e,-.5-.3*e))
def h_idle(t):         # 5 s: weight on one hip, a hand on her waist, the other hand talks along with her
    b=S2(t,0,2);w=S2(t,-.05);g=bump(t,.04,.18,.44,.60);h=bump(t,.22,.30,.32,.42);A0,A1=A(.20,.26,-.80+.01*b),A(.50,.34-.12*h,-.34+.10*h);m_=A0+(A1-A0)*g
    return dict(pel=(0,-3.4+.9*w,-3.6+.35*b),pr=(0,-5.0+.8*w,7+1.5*w),sp=(-1+.5*b,4.2-.7*w,-2),ch=(-1+1.2*b,2.6-.5*w,-4-4*g),hd=(-1-.6*b+2*h,-6+3*w+5*g,2+5*g-3*h),shr=1.8*b+1.5,
        lh=(.13,-.17,-.60+.008*b),rh=tuple(m_),lf=(-3,2,0,0),rf=(7,4,0,0),grip=(.35,.30-.25*g),le=(-.35,-1,-.05))
def stride(S,v,n,H,kick,st):        # while a foot is down it moves back at exactly running speed v (cm a frame), so it never slides
    e=S-v*st*n;at=[0,st*.5,st,st+.12,.56,.74,.90];x=loop(S,(S+e)/2,e,e-9,e*.35,S*.85,S*1.14,at=at);z=loop(0,0,2.5,H*.72,H,H*.62,H*.17,at=at);p=loop(-14,0,36,kick,kick*.85,10,-20,at=at);return lambda t:(x(t),0,max(z(t),0),p(t))
RUN=dict(mystie=(640/28,14),hoshi=(15.,16))
MR,HR=stride(36,RUN['mystie'][0],14,40,92,.22),stride(33,15.,16,33,84,.26)
def m_run(t):          # head down and fast: hardly any bounce, all of it goes forward
    l,r=MR(t),MR(t+.5);c=lambda p:cos(2*pi*(t-p));b=lambda p:cos(4*pi*(t-p));s=c(.03);sh=lambda q,s:(-.06+.50*s,q*(.17-.16*max(s,0)+.07*max(-s,0)),-.44+.17*max(s,0)+.03*max(-s,0))
    return dict(pel=(5,.8*c(.13),-11-2.6*b(.12)),pr=(20+1*b(.1),2.5*c(.13),-10*s),sp=(10+1*b(.17),-1.5*c(.16),8*c(.04)),ch=(9+1.2*b(.20),-1.5*c(.19),13*c(.06)),hd=(6+.8*b(.26),-1*c(.2),0),shr=1.5*b(.2)+3,
        lh=sh(-1,-c(.06)),rh=sh(1,c(.06)),lf=(l[0],6,l[2],l[3]),rf=(r[0],-6,r[2],r[3]),grip=(.9,.9),wind=-6.5,le=(-1,-.22,-.40),re=(-1,.22,-.40))
def h_run(t):          # light and quick, but a real sprint: long steps, elbows in, eyes ahead
    l,r=HR(t),HR(t+.5);c=lambda p:cos(2*pi*(t-p));b=lambda p:cos(4*pi*(t-p));s=c(.03);sh=lambda q,s:(-.05+.44*s,q*(.22-.16*max(s,0)+.08*max(-s,0)),-.44+.18*max(s,0)+.04*max(-s,0))
    return dict(pel=(5,1.0*c(.13),-9.5-2.4*b(.12)),pr=(20+1*b(.1),3.2*c(.13),-10*s),sp=(11+1*b(.17),-2*c(.16),8*c(.04)),ch=(9+1.2*b(.20),-2*c(.19),12*c(.06)),hd=(2+.8*b(.26),-1*c(.2),0),shr=1.2*b(.2)+2,
        lh=sh(-1,-c(.06)),rh=sh(1,c(.06)),lf=(l[0],5,l[2],l[3]),rf=(r[0],-5,r[2],r[3]),grip=(.55,.55),wind=-6.,le=(-1,-.30,-.40),re=(-1,.30,-.40))
def V_(d,n):return {k:(d[n] if v is None else v) for k,v in n}
i0=m_idle(0);END=104
def ks(z,**K):         # shorthand: 'z' opens and closes on the idle pose
    return {n:{k:(z[n] if isinstance(v,str) else v) for k,v in d.items()} for n,d in K.items()}
# three cuts: draw and cut down across, step through and cut back, leap and bring it straight down
M_ATT=keys(**ks(i0,
 tx={0:0,4:0,8:22,13:27,16:31,19:52,23:57,29:100,33:END,48:END},
 pel={0:'',4:(-7,0,-17),8:(12,0,-19),13:(11,0,-21),16:(5,0,-13),19:(12,0,-22),23:(3,0,-25),26.3:(0,0,13),29.2:(9,0,-31),33:(8,0,-27),34:(6,0,-24),41:(1,1,-8),48:''},
 pr={0:'',4:(6,0,-28),8:(15,0,22),13:(15,0,30),15.5:(8,0,34),19:(13,0,-24),23:(12,0,-34),26.5:(-8,0,-16),29.3:(24,0,12),34:(18,0,14),41:(4,2,-20),48:''},
 sp={0:'',4:(9,0,-14),8:(13,0,16),13:(16,3,22),15.5:(6,0,24),19:(9,0,-18),23:(9,0,-24),26.5:(-16,0,-10),29.3:(22,0,10),34:(15,0,8),41:(0,0,-6),48:''},
 ch={0:'',4:(7,0,-18),8:(15,0,24),13:(16,5,30),15.5:(3,0,32),19:(9,-5,-26),23:(9,-6,-34),26.5:(-22,0,-12),29.3:(24,0,12),34:(13,0,10),41:(-4,0,-12),48:''},
 hd={0:'',4:(12,0,4),8:(2,4,0),19:(3,-5,0),26.5:(16,0,0),30:(2,0,0),34:(4,0,0),41:(9,-4,-22),48:''},shr={0:2,4:8,8:-3,26:10,30:-4,41:7,48:2},
 lh={0:'',2:(.26,-.52,-.14),4:(-.14,-.42,.50),5.6:(-.12,-.42,.58),6.4:(.12,-.42,.80),7.2:(.60,-.20,.66),8.1:(.86,.22,.06),9.4:(.58,.58,-.44),13:(.40,.68,-.50),15.2:(.34,.72,-.06),16.8:(.70,.48,.05),17.9:(.90,-.12,.08),19:(.56,-.74,.08),22.6:(.10,-.93,.02),24.5:(-.02,-.66,.62),26.6:(-.02,-.14,.97),27.8:(.50,.02,.80),28.8:(.90,-.10,.12),29.8:(.72,-.30,-.40),34:(.64,-.34,-.40),36.5:(.46,-.72,-.22),38.6:(.02,-.62,.56),40.4:(-.14,-.42,.54),41.4:(-.14,-.42,.52),44:(.24,-.52,-.12),48:''},
 rh={0:'',4:(.62,.10,-.24),8:(-.52,.72,-.16),13:(-.60,.70,-.02),16:(.05,.70,-.34),19:(-.52,.76,.20),23:(.36,.52,-.26),26.4:(.20,.80,.48),29.4:(-.58,.66,.30),34:(-.50,.66,.12),41:(.34,.30,-.60),48:''},
 rf={0:'',4:'',6:(12,4,11,-18),7.8:(46,6,0,0),22:(46,6,0,0),24.4:(46,6,2,46),26.6:(98,5,34,30),29:(146,6,0,0),34:(146,6,0,0),37:(122,6,10,14),40:(END-11,4,0,0),48:(END-11,4,0,0)},
 lf={0:'',4:(9,-5,0,4),8:(2,-7,0,42),14:(2,-7,0,40),16.4:(40,-10,12,24),18.8:(86,-10,0,0),23:(86,-10,0,10),24.6:(86,-10,2,46),27:(84,-7,30,74),29.2:(72,-11,0,46),35:(72,-11,0,44),38.5:(96,-8,9,20),42:(END+10,-5,0,0),48:(END+10,-5,0,0)},
 bl={5.4:(-.34,-.60,-.72),6.2:(-.62,-.30,.72),7:(.05,-.35,.94),7.7:(.75,.05,.66),8.4:(.86,.48,-.15),9.4:(.22,.80,-.56),13:(-.38,.80,-.46),15:(-.55,.82,.14),16.6:(.10,.99,.10),17.4:(.82,.57,.06),18.1:(.96,-.28,.03),19:(.36,-.93,.0),21.5:(-.56,-.83,.04),24.5:(-.74,-.46,.50),26.7:(-.84,-.10,.52),27.7:(-.05,.0,.99),28.5:(.80,.03,.60),29.2:(.97,-.10,-.06),30.2:(.86,-.30,-.40),34:(.88,-.34,-.30),36.2:(.35,-.86,-.36),38:(-.10,-.60,.79),40.4:(-.34,-.60,-.72)},
 grip={0:'',2.5:(.0,.3),4:(1,.95),41.2:(1,.95),43.5:(.1,.4),48:''},hard={0:0,5.3:0,5.4:1,40.3:1,40.4:0,48:0},le={0:(-.6,-.6,-.5),4:(.5,-1,.1),41:(.5,-1,.1),48:(-.6,-.6,-.5)}))
CUTS=[(6.6,9.6),(16.4,19.6),(27,30)]
j0=h_idle(0)
H_ATT=keys(**ks(j0,tx={0:0,4:0,12:26,40:26},
 pel={0:'',4.5:(-5,0,-23),8:(0,0,4),12:(0,0,2),14:(10,0,-15),23:(9,0,-12),30:(2,0,-9),34:(0,0,2),40:''},spin={0:0,4:26,11.5:-350,13.5:-360,40:-360},hop={5:0,8.3:26,9.6:25,12.6:0},
 pr={0:'',4.5:(16,0,14),9:(-4,0,0),14:(18,0,-12),23:(14,0,-10),33:(0,0,0),40:''},sp={0:'',4.5:(14,0,14),9:(-8,0,0),14:(6,0,-14),23:(2,0,-12),40:''},ch={0:'',4.5:(14,0,24),9:(-12,0,0),14:(6,0,-32),23:(0,0,-26),40:''},
 hd={0:'',4.5:(6,-10,0),9:(-10,0,0),14:(2,10,0),23:(-6,14,4),40:''},shr={0:4,4.5:10,9:0,14:6,40:4},
 rh={0:'',4.5:(.40,-.34,-.44),7.5:(.16,.92,.10),11.5:(-.10,.92,.36),12.8:(.50,.56,.66),14:(.96,-.02,.16),23:(.93,.02,.18),28:(.52,.62,-.16),40:''},lh={0:'',4.5:(.50,.02,-.40),7.5:(.16,-.92,.10),11.5:(.10,-.92,.36),14:(-.66,-.60,.24),23:(-.62,-.62,.34),30:(.1,-.7,-.1),40:''},
 lf={0:'',4.5:(3,-2,0,0),6.5:(6,-1,0,50),9:(8,3,38,62),13:(0,0,22,80),15:(-14,0,44,96),23:(-12,0,46,100),29:(10,-1,14,40),32:(29,-2,0,0),40:(29,-2,0,0)},rf={0:'',4.5:(-2,2,0,0),6.5:(2,0,0,46),9:(14,-3,14,44),12.4:(38,-5,0,0),30:(38,-5,0,0),33:(30,-2,8,20),36:(24,2,0,0),40:(24,2,0,0)},
 grip={0:'',4.5:(.8,.8),7.5:(0,0),12:(.1,.7),14:(0,0),40:''},star={0:0,1.5:0,4.5:1.1,40:1.5}))
THROW=14
# for the game: a low dash, a knock, and going down on his knees. The game itself moves him, so these stay on the spot.
M_DODGE=keys(**ks(i0,pel={0:'',4:(4,0,-34),11:(6,0,-37),18:''},pr={0:'',4:(38,0,-10),11:(40,0,-16),18:''},sp={0:'',4:(14,0,-6),11:(12,0,-8),18:''},ch={0:'',4:(12,4,-8),11:(8,3,-10),18:''},hd={0:'',4:(-4,0,0),11:(-2,0,0),18:''},shr={0:2,4:8,18:2},
 lh={0:'',4:(-.40,-.62,-.10),11:(-.50,-.60,.05),18:''},rh={0:'',4:(.52,.20,-.40),11:(.50,.26,-.44),18:''},lf={0:'',3:(20,-6,10,-10),6:(50,-8,0,0),12:(46,-8,0,0),18:''},rf={0:'',4:(-46,4,10,70),11:(-60,4,8,76),18:''},grip={0:'',4:(.9,.9),18:''}))
M_HURT=keys(**ks(i0,pel={0:'',3:(-14,3,-10),9:(-9,1,-14),18:''},pr={0:'',3:(-20,4,16),9:(6,0,4),18:''},sp={0:'',3:(-10,4,10),10:(12,0,0),18:''},ch={0:'',3:(-14,6,14),10:(16,0,0),18:''},hd={0:'',2:(-20,14,24),8:(16,-6,0),18:''},shr={0:2,3:14,18:2},
 lh={0:'',4:(.40,-.66,-.20),10:(.44,-.10,-.50),18:''},rh={0:'',4:(.36,.74,-.05),10:(.40,.30,-.62),18:''},lf={0:'',18:''},rf={0:'',3:(-24,5,8,20),6:(-40,6,0,10),12:(-40,6,0,10),15:(-22,5,6,8),18:''},grip={0:'',3:(.1,.1),10:(.8,.8),18:''}))
M_DIE=keys(**ks(i0,pel={0:'',5:(-10,0,-10),16:(2,0,-34),24:(4,0,-47),70:(4,0,-48)},pr={0:'',5:(-12,0,8),16:(16,0,0),26:(20,0,2),70:(22,0,2)},sp={0:'',5:(-8,0,6),18:(18,0,0),30:(22,0,2),70:(24,0,2)},ch={0:'',5:(-10,0,6),18:(20,0,0),30:(24,3,3),70:(26,3,3)},hd={0:'',5:(-16,8,10),18:(20,0,0),34:(46,5,4),70:(50,5,4)},shr={0:2,20:-4,70:-6},
 lh={0:'',8:(.4,-.5,-.3),24:(.56,-.20,-.76),70:(.56,-.20,-.76)},rh={0:'',8:(.4,.6,-.2),24:(.30,.18,-.86),70:(.28,.18,-.86)},lf={0:'',10:(6,-5,0,20),24:(-34,-4,2,82),70:(-34,-4,2,82)},rf={0:'',8:(-20,4,4,30),22:(-40,4,2,84),70:(-40,4,2,84)},grip={0:'',24:(.3,.3),70:(.35,.35)}))
CLIPS=dict(mystie=dict(idle=(m_idle,180,1),run=(m_run,14,1),attack=(M_ATT,48,0),dodge=(M_DODGE,18,0),hurt=(M_HURT,18,0),die=(M_DIE,70,0)),hoshi=dict(idle=(h_idle,150,1),run=(h_run,16,1),attack=(H_ATT,40,0)))
def face_of(who,clip,i):
    """which painted face to show on a frame"""
    if who=='mystie':return 'mystie_face'+('_blink' if clip=='idle' and i%180 in(20,21,22,23,142,143,144,145) else '')
    if clip=='attack':return 'girl_face3'+('_smile' if i<5 else '_blink' if i<13 else '' if i<24 else '_happy' if i<33 else '')
    if clip=='run':return 'girl_face3_smile'
    i%=150;return 'girl_face3'+('_happy' if i in(104,105,106,107) else '_smile' if i>=88 or i<6 else ('','_oh','','_smile','','_oh','_smile')[(i-6)//6%7])      # talks for a while, then smiles
# how loosely each part follows its pose: (speed in Hz, bounce 0..1). Hips lead, the rest arrives later and overshoots.
LOOSE=dict(pel=(6.5,.72),pr=(7.5,.70),sp=(6.6,.58),ch=(6.0,.52),hd=(5.0,.50),shr=(5.,.45),rh=(5.2,.48))
def follow(f,ts):
    st={};out=[]
    for t in ts:
        c=f(t)
        for n,(hz,z) in LOOSE.items():
            if n not in c:continue
            x=np.atleast_1d(np.array(c[n],float));y,v=st.get(n,(x,x*0));w=2*pi*hz;h=1/FPS/8
            for _ in range(8):v=v+h*(w*w*(x-y)-2*(1-z*.75)*w*v);y=y+h*v
            st[n]=(y,v);c[n]=y
        out.append(c)
    return out
def solve(r,c,st):
    J,L=r.J,{};m=r.who=='mystie';u=.55 if m else .43;V=lambda n:A(*np.atleast_1d(c[n]))
    L['root']=rot(yaw=float(c.get('spin',0)));hop=A(0,0,float(c.get('hop',0)))
    for n,k in(('pelvis','pr'),('spine','sp'),('chest','ch')):L[n]=rot(*V(k))
    tx=float(c.get('tx',0));R,T=r.fk(L,V('pel')+hop,tx);turn=R['chest'].T@R['root']@rot(*V('hd'));L['neck']=part(turn,.38);L['head']=L['neck'].T@part(turn,.94);R,T=r.fk(L,V('pel')+hop,tx);root=R['root'];AL=np.linalg.norm(J['lowerarm_l']-J['upperarm_l'])+np.linalg.norm(J['hand_l']-J['lowerarm_l'])
    for q,s_,h,e,g in((-1,'_l','lh','le',0),(1,'_r','rh','re',1)):
        P=R['chest'];o=T['chest']+P@(J['upperarm'+s_]-J['chest']);tgt=o+P@(V(h)*AL);cl='clavicle'+s_;L[cl]=rot(0,-q*float(np.atleast_1d(c.get('shr',0))[0]))@part(swing(A(0,q*.35,-.94),V(h)),.24);R[cl]=P@L[cl];T[cl]=T['chest']+P@(J[cl]-J['chest']);pole=P@unit(A(*np.atleast_1d(c[e])) if e in c else A(-.6,q*.6,-.5));Rl=r.limb(L,R,T,'upperarm'+s_,'lowerarm'+s_,'hand'+s_,tgt,pole)
        d=unit(J['hand'+s_]-J['lowerarm'+s_]);sd=unit(A(1,0,0)-d*d[0]);inn=np.cross(d,sd);inn*=1 if inn[1]*q<0 else -1
        if s_=='_l' and float(c.get('hard',0))>.5:
            b=unit(P@V('bl'));f=Rl@d;f=unit(f-b*(f@b));w=np.cross(d,sd);Rh=np.stack([f,b,np.cross(f,b)],1)@np.stack([d,sd,w],1).T;L['hand_l']=Rl.T@Rh
        else:              # an empty hand trails behind its own movement
            tip=T['hand'+s_]+Rl@d*15;x,xp=st.get('tip'+s_,(tip,tip));nx=x+(x-xp)*.50+(tip-x)*.42;v=nx-T['hand'+s_];st['tip'+s_]=(nx,x);W=part(swing(Rl@d,v),.8);L['hand'+s_]=Rl.T@W@Rl
        k=float(np.clip(V('grip')[g],0,1.05));ax=unit(np.cross(d,inn));from scipy.spatial.transform import Rotation as Q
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
    R,T=r.fk(L,V('pel')+hop,tx);scale={}
    if m:h=float(c.get('hard',0))>.5;scale=dict(sword_soft=.001 if h else 1.,sword_hard=1. if h else .001)
    # ---- loose things: each link is a weight on a string, pulled towards where it would hang
    wind=A(float(c.get('wind',0)),0,0)
    for N,o in r.chains:
        for i,n in enumerate(N):
            p=r.par[n];base=T[p]+R[p]@(J[n]-J[p]);v0=r.tail[n]-J[n];ln=np.linalg.norm(v0);G=unit(R[p]@v0*.55+(R['root']@v0)*.45)*ln;goal=base+G;x,xp=st.get(n,(goal,goal));k=o['stiff']*(1-.18*i)
            nx=x+(x-xp)*o['damp']+(goal-x)*k+root@wind*(.32+.10*i);C=R['chest'];lo=C.T@(nx-T['chest'])+J['chest'];lim=r.tail[n][0]+(2 if o['keep']<0 else -2)
            if o['keep']*(lo[0]-lim)<0 and lo[2]<J['neck'][2]+6:lo[0]=lim;nx=T['chest']+C@(lo-J['chest'])
            if 'most' in o:      # hair keeps its shape: it may only lean so far
                an=degrees(acos(np.clip(unit(nx-base)@unit(G),-1,1)));nx=base+part(swing(G,nx-base),min(1,o['most']/max(an,1e-6)))@G if an>o['most'] else nx
            nx=base+unit(nx-base)*ln;st[n]=(nx,x);W=swing(R[p]@v0,nx-base)@R[p];L[n]=R[p].T@W;R[n]=W;T[n]=base
            for j in N[i+1:i+2]:T[j]=T[n]+W@(J[j]-J[n]);R[j]=W
    R,T=r.fk(L,V('pel')+hop,tx);return L,R,T,V('pel')+hop,scale,tx
def bake(r,clip):
    f,n,lp=CLIPS[r.who][clip];st={};fr=[];last=0
    if lp:cs=[f((i%n)/n) for i in range(n*max(2,-(-80//n)))]
    else:cs=follow(f,[0]*40+list(range(n+1)))
    for c in cs:
        s=float(c.get('spin',0));v=abs(s-last);last=s;st['spin_v']=st.get('spin_v',0)*.8+v*.2;fr.append((*solve(r,c,st),c))
    return fr[-n:] if lp else fr[-n-1:]
def blade_at(r,fr,f,t):         # the sword between two frames, for its trail
    a=int(t);w=t-a;c=dict(f(t))
    for n in LOOSE:
        if n in c:c[n]=fr[a][6][n]*(1-w)+fr[min(a+1,len(fr)-1)][6][n]*w
    _,R,T,*_=solve(r,c,{});return [R['sword_hard']@(p-r.J['sword_hard'])+T['sword_hard'] for p in r.blade]
FILES=dict(mystie='mystie_0',hoshi='hoshi')
def get(who):return Rig(who,HERE+f'/../../Content/Raw/Meshes/{FILES[who]}.msh')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for who in sys.argv[1:] or CLIPS:
        r=get(who)
        for clip in CLIPS[who]:
            fr=bake(r,clip);np.savez_compressed(f'{OUT}/{who}_{clip}.npz',bones=np.array(r.order),L=np.stack([np.stack([f[0].get(n,I3) for n in r.order]) for f in fr]).astype('f4'),move=np.stack([f[3] for f in fr]),travel=np.array([f[5] for f in fr]),scale=np.stack([[f[4].get(n,1.) for n in r.order] for f in fr]))
            low=[min(O[n][0][:,2].min() for n in O if n.split('_')[-1].rstrip('0123456789') in('rubber','sole')) for O in(r.skin(f[1],f[2],f[4]) for f in fr[::3])]
            jump=max(np.linalg.norm(np.array([b[2][n]-a[2][n] for n in r.order]),axis=1).max() for a,b in zip(fr,fr[1:]+(fr[:1] if CLIPS[who][clip][2] else [])))
            print(f'{who:7}{clip:7}{len(fr):3} frames  lowest sole {min(low):5.1f}..{max(low):5.1f} cm  biggest step {jump:5.1f} cm')
