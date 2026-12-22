"""The first enemy: a festival Guest. python guest.py -> textures, Content/Raw/Meshes/guest.msh
Tall, polite, wearing other people's wishes. The star that hangs from its hood looks like one more lantern in the fog.
A section is called part:texture, and WEIGHT[part] says which bones move it."""
import os,sys,json;import numpy as np;from math import *;from meshlib import Mesh,load
from sculpt import Clay,normals;from rig import A,unit,ss,Rig,I3
HERE=os.path.dirname(os.path.abspath(__file__));FN=HERE+'/../../Content/Raw/Meshes/guest.msh'
B=dict(pelvis=(0,0,118),spine=(1,0,140),chest=(5,0,162),neck=(13,0,192),head=(24,0,206))
SH,EL,WR=[(6,29,181),(-2,45,124),(12,47,68)]
HOOD=[(17,0,234),(5,0,257),(9,0,279),(30,0,291),(54,0,286),(71,0,271)];LURE=(72,0,247)
SK=8;SKP=[(17,112),(35,60),(50,4)]          # skirt links: radius, height
def side(p,q):return A(p[0],p[1]*q,p[2])
def hand(q):
    e,w=side(EL,q),side(WR,q);d=unit(w-e);s=unit(A(1,0,0)-d*d[0]);i=np.cross(d,s);i*=1 if i[1]*q<0 else -1;return w,d,s,i
FING=[(-4.6,-.34,25),(-1.6,-.10,30),(1.5,.12,29),(4.4,.36,24),(4.6,.95,17)]      # place across the palm, fan, length; last one is the thumb
def finger(q,k):
    w,d,s,i=hand(q);o,f,L=FING[k];a=w+d*(13 if k<4 else 5)+s*o;v=unit(d*cos(f)+s*sin(f)+i*.10);return a,v,L,i
WEIGHT={}
# ------------------------------------------------------------------ paint
def paint():
    from PIL import Image,ImageDraw,ImageFilter;import textures as T;from textures import noise,rng,save,hx
    from town_tex import star
    def fin(im,n,g=.035,dirt=.25,seed=1):
        im=im.resize((im.width//2,im.height//2),Image.LANCZOS);a=np.asarray(im.convert('RGB')).astype(float)/255;h,w=a.shape[:2];q=noise(seed,1.8);q=np.asarray(Image.fromarray((q*255).astype('uint8')).resize((w,h)))/255.;a=a*(1-dirt*np.clip((q-.45)*3,0,1))[...,None];a=a*(1+g*np.kron(rng(seed).normal(0,1,(h//2,w//2)),np.ones((2,2))))[...,None];save(n,a)
    def grad(w,h,cs):
        t=np.linspace(0,len(cs)-1,h);C=np.array([hx(c) for c in cs]);i=np.clip(t.astype(int),0,len(cs)-2);f=(t-i)[:,None];return Image.fromarray(((np.repeat((C[i]*(1-f)+C[i+1]*f)[:,None],w,1))*255).astype('uint8'))
    R=rng(4)
    im=grad(1024,1024,['#2b2f66','#2f3470','#343a78','#3b3d74','#4a4468','#4b4258']);d=ImageDraw.Draw(im)
    for x in range(0,1024,16):d.line([(x,0),(x+R.integers(-5,6),1024)],fill=['#262a5c','#3a3f80'][R.integers(2)],width=2)
    for i in range(30):                 # festival stars, neat at the top, worn away below
        x,y=(i*389)%1024,(i*173)%760+20;r=R.uniform(14,34)
        for dx in(-1024,0,1024):star(d,x+dx,y,r,'#d9b463' if y<520 else '#9c8767',.45,R.uniform(0,1))
    for k,(y,c) in enumerate(((800,'#caa457'),(836,'#8c3a52'),(866,'#caa457'))):d.line([(x,y+16*sin(x/1024*2*pi*8)) for x in range(0,1025,8)],fill=c,width=9)
    fin(im,'guest_robe',.03,.35,3)
    im=grad(512,512,['#1d1a30','#241d33','#2e2234']);d=ImageDraw.Draw(im)
    for x in range(0,512,11):d.line([(x,0),(x+R.integers(-9,9),512)],fill=['#151226','#39293e'][R.integers(2)],width=3)
    fin(im,'guest_inner',.05,.3,6)
    im=Image.new('RGB',(512,256),'#8f2f49');d=ImageDraw.Draw(im)
    for y in(16,240):d.line([(0,y),(512,y)],fill='#d6ab58',width=10)
    for x in range(0,512,64):d.polygon([(x+32,64),(x+60,128),(x+32,192),(x+4,128)],outline='#c0566a',width=7);star(d,x+32,128,17,'#e3bd6a')
    fin(im,'guest_sash',.04,.25,8)
    im=grad(512,512,['#5b5876','#4a4767','#3a3757','#2b2846']);d=ImageDraw.Draw(im)       # shoulder cape: rows of torn cloth strips
    for r in range(5):
        for x in range(-20,532,34):
            y=r*104;w=R.integers(30,42);h=R.integers(100,146);c=['#605d7e','#4d4a6c','#57527a','#444063'][R.integers(4)];d.polygon([(x,y),(x+w,y),(x+w-6,y+h-26),(x+w*.5,y+h),(x+5,y+h-18)],fill=c,outline='#24213c');d.line([(x+w*.5,y+12),(x+w*.5,y+h-28)],fill='#35325288'[:7],width=3)
    fin(im,'guest_cape',.04,.25,10)
    for n,c,v in(('skin','#24243c',.10),('void','#05050a',.0),('cord','#d2a14a',.08),('hood','#34366a',.06),('claw','#c9c0c2',.0)):
        im=Image.new('RGB',(512,512),c);d=ImageDraw.Draw(im)
        if n=='hood':
            for x in range(0,512,14):d.line([(x,0),(x,512)],fill=['#2b2c5a','#40437c'][R.integers(2)],width=3)
        if n=='skin':
            for i in range(60):x,y=R.integers(0,512,2);d.line([(x,y),(x+R.integers(-20,20),y+R.integers(40,120))],fill='#33334f',width=4)
        if n=='cord':
            for x in range(-512,512,28):d.line([(x,512),(x+512,0)],fill='#9c6f30',width=7)
        fin(im,'guest_'+n,v*.4,.2 if v else 0,12)
    Image.new('RGB',(32,32),'#ff1424').save(T.OUT+'/lan_red.png')
    for n,c in dict(rose='#f0a7b2',teal='#9fdcd3',cream='#f6ecd0',gold='#f5d385').items():      # wishes
        im=Image.new('RGB',(128,384),c);d=ImageDraw.Draw(im);d.rectangle([0,0,127,383],outline='#2a2033',width=9);d.ellipse([54,18,74,38],fill='#2a2033')
        for x in(40,68,94):
            y=60
            while y<330:h=int(R.integers(12,38));d.line([(x+R.integers(-4,4),y),(x+R.integers(-4,4),y+h)],fill='#4a3a52',width=6);y+=h+int(R.integers(8,20))
        fin(im,'guest_wish_'+n,.03,.3,14)
    def mask(n,mood):
        s=4;W=512*s//2;im=Image.new('RGB',(W,W),'#f3ead9');k=W/100.;d=ImageDraw.Draw(im);P=lambda *a:[(x*k,y*k) for x,y in a]
        def blob(P_,c):d.polygon(P(*P_),fill=c)
        def stroke(f,n_=60,c='#15101c'):             # f(t)->x,y,width
            for i in range(n_*3):x,y,w=f(i/(n_*3-1));d.ellipse([(x-w)*k,(y-w)*k,(x+w)*k,(y+w)*k],fill=c)
        g=Image.new('L',(W,W),0);e=ImageDraw.Draw(g)
        for x in(23,77):e.ellipse([(x-9)*k,(60-6)*k,(x+9)*k,(60+6)*k],fill=190)
        im.paste(Image.new('RGB',(W,W),'#e2878d'),(0,0),g.filter(ImageFilter.GaussianBlur(k*2.2)));g=Image.new('L',(W,W),0);e=ImageDraw.Draw(g);e.ellipse([-6*k,-4*k,106*k,104*k],outline=120,width=int(12*k));im.paste(Image.new('RGB',(W,W),'#a08c92'),(0,0),g.filter(ImageFilter.GaussianBlur(k*3)));d=ImageDraw.Draw(im)
        star(d,50*k,19*k,9*k,'#15101c');star(d,50*k,19*k,7.4*k,'#d6a03c')
        for q in(-1,1):
            X=lambda x:50+q*x
            if mood=='calm':           # smiling shut eyes
                stroke(lambda t:(X(9+25*t),47-9.5*sin(pi*(.08+.86*t))+3*t,.5+2.3*sin(pi*min(1,t*1.02))**.7));stroke(lambda t:(X(33+5*t),48.5-4*t,1.3*(1-t)+.2))
            else:                      # eyes snap open: round, far too wide
                blob([(X(21+13.5*cos(a)),44+12.5*sin(a)) for a in np.linspace(0,2*pi,50)],'#15101c');blob([(X(21+11.7*cos(a)),44+10.6*sin(a)) for a in np.linspace(0,2*pi,50)],'#08060c');blob([(X(19.5+3.1*cos(a)),45+3.1*sin(a)) for a in np.linspace(0,2*pi,30)],'#fff3c4')
            stroke(lambda t:(X(10+22*t),(30-4*sin(pi*t)) if mood=='calm' else 31-7*t+0*t,.4+1.1*sin(pi*t)))
        stroke(lambda t:(48.6+2.8*t,60+.5*sin(pi*t),.55))
        if mood=='calm':stroke(lambda t:(26+48*t,70+9.5*sin(pi*t)-1.5,.5+.75*sin(pi*t)));[stroke(lambda t,x=x,q=q:(x+q*2*t,69-3*t,.8*(1-t)+.2)) for x,q in((26,-1),(74,1))]
        else:
            U=[(22+56*t,67+7*sin(pi*t)) for t in np.linspace(0,1,30)];L=[(22+56*t,67+25*sin(pi*t)**.8) for t in np.linspace(1,0,30)];blob(U+L,'#15101c')
            for row,sg in((U,1),(L[::-1],-1)):
                for i in range(2,27,3):a,b=row[i],row[i+3 if i+3<30 else 29];h=(6.4 if sg>0 else 5.2)*sin(pi*(i+1.5)/29);blob([a,b,((a[0]+b[0])/2,(a[1]+b[1])/2+sg*h)],'#f3ead9')
        C=[(50+i*0,0) for i in(0,)];R2=rng(21);x,y=66,2;pts=[(x,y)]
        while y<(34 if mood!='broken' else 80):x+=R2.uniform(-3.5,4.6);y+=R2.uniform(3,6);pts.append((x,y))
        d.line(P(*pts),fill='#3a2c38',width=int(.8*k));[d.line(P(pts[i],(pts[i][0]+R2.uniform(4,10)*(-1)**i,pts[i][1]+R2.uniform(2,8))),fill='#3a2c38',width=int(.55*k)) for i in range(2,len(pts),2)]
        if mood=='broken':
            for x0,y0,sx in((92,40,-1),(12,78,1),(40,98,1)):
                x,y=x0,y0;q=[(x,y)]
                for _ in range(7):x+=sx*R2.uniform(2,7);y-=R2.uniform(-3,6);q.append((x,y))
                d.line(P(*q),fill='#3a2c38',width=int(.8*k))
        fin(im.resize((1024,1024),Image.LANCZOS),n,.012,.10,17)
    mask('guest_mask','calm');mask('guest_mask_angry','angry');mask('guest_mask_broken','broken')
# ------------------------------------------------------------------ body
def build():
    m=Mesh();m.grad=False;R=np.random.default_rng(7)
    def hull(P,N,F,line):m.raw('ink#o',P+N*line,np.zeros((len(P),2)),F[:,::-1])
    def cloth(tex,G,U,V,flip=False,line=.55,lining='guest_inner',th=.5,tint=None):         # outside, lining and ink line
        q=Mesh();q.grad=False;q.surf('x',G,U,V,flip=flip);P,N,UV,_,F=q.flat()['x'];m.raw(tex,P,UV,F,True,tint);m.raw(lining,P-N*th,UV,F[:,::-1],True,(.62,.6,.7))
        hull(P,N,F,line)
    def solid(tex,fn,line=.45):
        q=Mesh();q.grad=False;fn(q);P,N,UV,_,F=q.flat()['x'];m.raw(tex,P,UV,F);hull(P,N,F,line)
    def clay(tex,c,step,tris,size=40,line=.5):
        V,F=c.mesh(step,tris,4);N=normals(V,F);m.raw(tex,V,np.stack([np.arctan2(V[:,1],-V[:,0]+15)/pi*2,-V[:,2]/size],1),F);hull(V,N,F,line)
    def ring(rows,n=72,wob=lambda t,z:1.,hem=None):  # rows: z, centre x, radius x, radius y
        th=np.linspace(0,2*pi,n+1);G=np.array([[(cx+rx*cos(t)*wob(t,k/(len(rows)-1)),ry*sin(t)*wob(t,k/(len(rows)-1)),z) for t in th] for k,(z,cx,rx,ry) in enumerate(rows)],float)
        if hem is not None:
            for k,w in((-1,1.),(-2,.55),(-3,.15)):G[k,:,2]+=hem*w
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=2).mean(1))];return G,th[None]*np.ones((len(rows),1))/(2*pi),(L/L[-1])[:,None]*np.ones((1,n+1))
    def rag(n,lo,hi,seed,w=3):                       # torn hem: uneven teeth
        r=np.random.default_rng(seed);h=np.zeros(n+1)
        for i in range(n+1):h[i]=0 if i%w==0 else r.uniform(lo,hi)*(1 if i%w==w//2 else .55)
        h=np.array([r.uniform(lo,hi) if i%(2*w)<w else r.uniform(0,max(lo,0)+2) for i in range(n+1)])*.6+h*.6;h[-1]=h[0];return h
    fold=lambda k,a,p=0:(lambda t,s:1+a*s**.8*(.65*sin(k*t+p)+.35*sin((k*2-1)*t+1.3+p)))
    # ---- skirt: a dark underlayer to the floor, the good robe torn off above it
    m.part('skirt');z=np.linspace(116,3,14);rr=lambda z:15+37*((118-z)/115)**.78
    G,U,V=ring([(h,0,rr(h)*.96,rr(h)*.96) for h in z],96,fold(9,.09),rag(96,0,9,1));cloth('guest_inner',G,U*5,V*2,flip=True)
    z=np.linspace(121,31,13);G,U,V=ring([(h,0,rr(min(h,118))+1.6,rr(min(h,118))+1.8) for h in z],96,fold(9,.085),rag(96,0,24,2,4));cloth('guest_robe',G,U*2,V,flip=True)
    # ---- chest
    m.part('torso');TR=[(112,0,15.5,16.5),(122,0,15,17),(134,1,16,18.5),(148,3,18,22),(162,5,20,26),(174,7,19.5,28),(183,9,17,25),(190,11,12,15),(196,13,9,10)];G,U,V=ring(TR,48);cloth('guest_robe',G,U*2,V*.62)
    m.part('sash');G,U,V=ring([(113,0,17.4,18.6),(118,0,18.2,19.4),(126,.4,18.0,19.8),(134,1,18,20.4),(137,1,17.2,19.6)],48);cloth('guest_sash',G,U*4,V)
    solid('guest_cord',lambda q:q.tube('x',[(.4+19.2*cos(t),20.8*sin(t),126+.8*sin(3*t)) for t in np.linspace(0,2*pi,49)],1.35,8,ur=1,vr=22,cap=False))
    for s in(-1,1):solid('guest_cord',lambda q:q.tube('x',[(19.5,s*2,126),(21.5,s*4.5,119),(21.8,s*6,110),(23.5,s*6.5,100)],[1.3,1.1,1.1,1.2],7,vr=6));solid('guest_cord',lambda q:q.tube('x',[(23.5,s*6.5,101),(24.3,s*6.6,96),(26,s*7,86)],[1.6,2.2,3.0],8,vr=2))
    solid('guest_cord',lambda q:q.ball('x',(20.2,0,126),(2.4,3.2,2.6),10,7))
    for s in(-1,1):          # the bow on its back, and its long tails
        P=np.array([(-17,s*2,128),(-25,s*10,137),(-28,s*22,139),(-26,s*30,131),(-24,s*24,122),(-20,s*11,123),(-17,s*2,127)]);w=np.array([4,7,9,9,8,6,4]);G=np.array([[p+A(0,0,1)*a+A(-1,0,0)*(1.5*cos(a/9*1.5)) for a in np.linspace(-k,k,5)] for p,k in zip(P,w)]);cloth('guest_sash',G,np.linspace(0,1.6,7)[:,None]*np.ones((1,5)),np.ones((7,1))*np.linspace(0,1,5)[None],flip=s<0)
    solid('guest_sash',lambda q:q.ball('x',(-20,0,127.5),(5,5.5,7),12,8))
    m.part('tails')
    for s in(-1,1):
        P=np.array([(-20,s*3,125),(-28,s*7,112),(-36,s*10,92),(-43,s*13,70),(-49,s*15,48)]);w=[4,5.5,6.6,7.4,8];G=np.array([[p+A(0,1,0)*a+A(-.8*cos(a*.5),0,(-9 if i==4 and abs(a)>w[i]*.9 else 0)) for a in np.linspace(-w[i],w[i],5)] for i,p in enumerate(P)]);cloth('guest_sash',G,np.linspace(0,1.4,5)[:,None]*np.ones((1,5)),np.ones((5,1))*np.linspace(0,1,5)[None],flip=False)
    # ---- crossed collar edges
    m.part('torso')
    for s in(-1,1):
        def pt(t):z=188-(188-137)*t;c=np.array([np.interp(z,[r[0] for r in TR],[r[j] for r in TR]) for j in(1,2,3)]);a=s*(1.02-1.32*t);return A(c[0]+(c[1]+.9)*cos(a),(c[2]+.9)*sin(a),z)
        solid('guest_sash',lambda q:q.tube('x',[pt(t) for t in np.linspace(0,1,14)],[2.6]*14,8,flat=.45,up=(1,0,0),ur=1,vr=5))
    # ---- shoulder cape in torn layers
    m.part('cape');
    for k,(d,e,sd) in enumerate(((0,1.0,5),(9,.80,6))):
        rows=[(197,13,10.5,12),(193.5+k,12,14.5+k,19+k),(188.5+k,10,19+k,28*1.0+k),(181+k,8,23+k,35+k),(171+d,6,25.5,38.5),(160+d,4,27,40),(150+d,3,28,40.5)];G,U,V=ring(rows,88,fold(11,.05,k),rag(88,-4,13,sd,4));cloth('guest_cape',G,U*(4 if k==0 else 3),V*.95,flip=True,tint=(1,1,1) if k==0 else (1.18,1.14,1.2))
    # ---- arms: wide torn sleeves, thin black arms, hands that are much too long
    for q,S in((-1,'l'),(1,'r')):
        s_,e_,w_=side(SH,q),side(EL,q),side(WR,q);m.part('arm_'+S);w,d,sd,inn=hand(q)
        c=Clay(4);c.path([s_,(s_+e_)/2+A(-1,0,0),e_],[5.5,4.3,4.6]);c.path([e_,(e_*.6+w_*.4)+A(1.2,0,0),w_],[4.8,4.4,3.0]);c.cone(e_+A(-2,0,1),e_+A(-5,0,3),4.0,2.2);c.cone(w_,w_+d*8,3.0,4.6);c.ell(w_+d*9,(5.6,5.6,5.6),5)
        for k in range(5):a,v,L,_=finger(q,k);c.cone(w_+d*(7 if k<4 else 2),a,3,2.3,3)
        V_,F_=c.mesh(1.1,2600,3);N_=normals(V_,F_);m.raw('guest_skin',V_,np.stack([V_[:,0]/30,V_[:,2]/40],1),F_);hull(V_,N_,F_,.45)
        for k in range(5):
            m.part(f'fing{k}_{S}');a,v,L,_=finger(q,k);solid('guest_skin',lambda g:g.tube('x',[a-v*1.5,a+v*L*.24,a+v*L*.46,a+v*L*.54,a+v*L*.62],[2.9,2.4,2.1,2.6,2.1],9),.4);solid('guest_claw',lambda g:g.tube('x',[a+v*L*.58,a+v*L*.72,a+v*L*.88+inn*.6,a+v*L*1.12+inn*2.6],[2.1,1.8,1.2,.12],9),.4)
        m.part('sleeve_'+S);ax=unit(e_-s_);f=unit(A(1,0,0)-ax*ax[0]);g=np.cross(ax,f);n=48;hm=rag(n,0,13,30+q,4);G=[]
        for t,r in((-.02,8.5),(.14,10.5),(.34,12.2),(.56,14.6),(.80,17.6),(1.0,20),(1.14,21.5)):G.append([s_+(e_-s_)*t+ax*(-hm[i]*max(0,(t-.6)/.54))+(f*cos(a)*(r*1.12)+g*sin(a)*r*.84)*(1+.07*max(t,0)*sin(6*a)) for i,a in enumerate(np.linspace(0,2*pi,n+1))])
        G=np.array(G);cloth('guest_robe',G,np.linspace(0,1.5,n+1)[None]*np.ones((7,1)),np.linspace(.30,1.0,7)[:,None]*np.ones((1,n+1)),flip=False)
    # ---- neck, head, mask
    m.part('neck');solid('guest_skin',lambda q:q.tube('x',[(9,0,184),(13,0,194),(19,0,203),(25,0,212)],[7,5.6,5.2,6],12,cap=False))
    m.part('head');solid('guest_void',lambda q:q.ball('x',(27,0,215),(14,14.5,18.5),16,12),.2)
    n=26;th=np.linspace(0,2*pi,49);G=[];
    for i in range(n):
        r=i/(n-1);G.append([(lambda y,z:(33+12.5*sqrt(max(0,1-.93*r**2.3))+1.5*exp(-((y/3)**2+((z+2)/5)**2)),y,215+z))(r*16.6*sin(a)*(1-.17*max(0,-cos(a))**1.5*r),r*(20.5 if cos(a)>0 else 23.5)*cos(a)) for a in th])
    G=np.array(G);q=Mesh();q.grad=False;q.surf('x',G,.5+G[...,1]/36,.5-(G[...,2]-213.6)/46);P,N,UV,_,F=q.flat()['x'];s=1 if (N[:,0].mean()>0) else -1;F=F if s>0 else F[:,::-1];N=N*s;m.raw('guest_mask',P,UV,F);m.raw('guest_void',P-A(1.4,0,0),UV,F[:,::-1]);hull(P,N,F,.6)
    e=G[-1];solid('guest_void',lambda q:q.tube('x',e-A(.6,0,0),.75,6,cap=False),.1)
    m.part('hood');c=Clay(9);c.ell((22,0,215),(20.5,21.5,27));c.path([(21,0,224),*[A(*p) for p in HOOD]],[18.5,15,9,6.2,4.6,3.2,1.5],9);c.path([(12,0,205),(9,0,193)],[17,15],8)
    c.cut(lambda P:-(np.linalg.norm((P-A(40,0,214))/A(19,17.3,23.5),axis=1)-1)*17);c.warp(lambda P:.55*np.sin(P[:,2]*.42+P[:,0]*.25)*ss(232,262,P[:,2]))
    clay('guest_hood',c,1.25,5200,46,.6)
    m.part('lure');tp=A(*HOOD[-1]);L=A(*LURE);solid('guest_cord',lambda q:q.tube('x',[tp+A(0,0,1),(tp+L)/2,L+A(0,0,12)],.42,6),.25)
    r=14;rg=[((r if i%2==0 else r*.47)*sin(i*pi/5),(r if i%2==0 else r*.47)*cos(i*pi/5)) for i in range(10)]
    for s in(-1,1):
        V=np.array([(s*r*.44,0,0)]+[(0,u,v) for u,v in rg])+L;F=np.array([(0,1+i,1+(i+1)%10) for i in range(10)]);F=F if s<0 else F[:,::-1];m.raw('lan_gold#e',V,np.zeros((11,2)),F,False)
    for s in(-1,1):
        for i in range(10):m.tube('guest_void',[L+A(s*r*.45,0,0),L+A(0,*rg[i])],.42 if i%2==0 else .3,5)
    m.tube('guest_void',[L+A(0,*rg[i%10]) for i in range(11)],.5,5,cap=False);solid('guest_sash',lambda q:q.tube('x',[L-A(0,0,7),L-A(0,0,11),L-A(0,0,20)],[1.0,1.9,2.6],8),.3)
    # ---- wishes: paper slips it has taken, tied on wherever there was room
    def slip(k,p,out,col,w=4.2,h=19):
        m.part(f'slip{k}');o=unit(A(out[0],out[1],0));sd=A(-o[1],o[0],0);tw=R.uniform(-.35,.35);sd=unit(sd+o*tw);G=np.array([[A(*p)+o*(.8+2.6*sin(t*2.2)+t*1.5)+sd*w*a-A(0,0,1)*(3+h*t) for a in(-1,1)] for t in np.linspace(0,1,6)]);q=Mesh();q.surf('x',G,[[0,1]]*6,np.linspace(0,1,6)[:,None]*np.ones((1,2)));P,N,UV,_,F=q.flat()['x']
        for e,f in((.12,F),(-.12,F[:,::-1])):m.raw('guest_wish_'+col,P+N*(e if f is F else e),UV,f)
        m.tube('guest_void',[A(*p)+A(0,0,2),A(*p)+o*1.2-A(0,0,4)],.3,4);return A(*p)
    k=0;AN={}
    for a in np.radians([18,-24,52,-58,95,-100,140,-150,178]):p=A(4+29*cos(a),41.5*sin(a),158+R.uniform(-3,3));AN[k]=('cape',slip(k,p,(cos(a),sin(a)),('rose','cream','teal','gold')[k%4]));k+=1
    for a in np.radians([-20,22,48,-62,80,-95,118,205]):h=R.uniform(70,100);p=A((rr(h)+4.4)*cos(a),(rr(h)+4.4)*sin(a),h);AN[k]=('skirt',slip(k,p,(cos(a),sin(a)),('cream','gold','rose','teal')[k%4],4.6,21));k+=1
    m.save(FN);json.dump({str(i):[n,p.tolist()] for i,(n,p) in AN.items()},open(HERE+'/../../Content/Raw/Meshes/guest_slips.json','w'));print('guest',sum(len(v[4]) for v in m.flat().values()),'triangles')
if __name__=='__main__':
    if 'mesh' not in sys.argv[1:]:paint()
    build()
