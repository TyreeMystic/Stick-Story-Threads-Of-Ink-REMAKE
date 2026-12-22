"""First area: the festival town at night. python town.py  ->  Content/Raw/Meshes/town/*.msh + Content/Raw/town.json
Units cm, X runs up the street (south to north), Y right, Z up. Every building is its own piece, front facing local +X."""
import os,sys,json;import numpy as np;from meshlib import *
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/../../Content/Raw/Meshes/town'
LIGHTS=[];SOLID=[];PIECES={}
def cy(x):return 330*sin(pi*(np.clip(x,-3000,1100)+3000)/4100*1.35)*(1-max(0,(x-300)/800) if x>300 else 1) if x<1100 else 0.     # the street bends, so you never see its end
def ang(x):return degrees(atan2(cy(x+60)-cy(x-60),120))
def light(m,p,col,power,r=12,kind='lamp'):
    q=m.stack[-1]@np.array([*p,1.]);LIGHTS.append(dict(at=[round(float(v),1) for v in q[:3]],color=col,power=power,radius=r,kind=kind))
def solid(m,lo,hi):            # collision box, kept with the turn of its piece
    M=m.stack[-1];c=(np.array(lo)+np.array(hi))/2;q=M@np.array([*c,1.]);SOLID.append(dict(at=[round(float(v),1) for v in q[:3]],size=[round(float(b-a),1) for a,b in zip(lo,hi)],yaw=round(degrees(atan2(M[1,0],M[0,0])),2)))
WARM=(1,.66,.32);COOL=(.45,.6,1)
# ------------------------------------------------------------------ pieces of a house (wall plane x=0, looking out along +X)
def quad(m,tex,x,y,z,w,h,tint=None,u=(0,1),v=(0,1)):
    m.raw(tex,[(x,y-w/2,z),(x,y+w/2,z),(x,y+w/2,z+h),(x,y-w/2,z+h)],[(u[1],v[1]),(u[0],v[1]),(u[0],v[0]),(u[1],v[0])],[(0,1,2),(0,2,3)],False,tint)
def window(m,y,z,w,h,kind,trim='trim_cream',shut=None,box=False,R=None):
    lit=kind in('lit','figure','curtain');quad(m,f'win_{kind}#e' if lit else f'win_{kind}',1.2,y,z,w,h)
    for s in(-1,1):m.box(trim,(3,y+s*(w/2+4),z+h/2),(12,9,h+6),60)
    m.box(trim,(5,y,z+h+7),(18,w+30,12),60);m.box(trim,(8,y,z-5),(26,w+34,9),60);m.box(trim,(6,y,z+h+16),(24,w+40,5),60)
    if shut:
        for s in(-1,1):
            with m.push(tr(4,y+s*(w/2+9),z),rot('z',-s*(12 if R is None else R.uniform(4,26)))):
                m.box(shut,(1,s*w*.25,h/2),(5,w*.5,h),90)
                for zz in(.2,.8):m.box(shut,(4,s*w*.25,h*zz),(3,w*.5,8),90,tint=(.7,.7,.7))
    if box:                      # flower box
        m.box('planks',(20,y,z-3),(24,w+10,16),120)
        for i in range(int(w/7)):
            yy=y-w/2+4+i*7;hh=R.uniform(8,22);m.ball('leaf_night',(20+R.uniform(-5,5),yy,z+hh*.5+3),(7,7,hh*.5),6,4);m.ball(('lan_rose','trim_cream','lan_gold')[R.integers(3)],(24+R.uniform(-5,5),yy,z+hh+5),3.2,6,4,tint=(.75,.7,.75))
def door(m,y,tex,w=104,h=214,steps=2):
    z=steps*15;quad(m,tex,1.5,y,z,w,h)
    for s in(-1,1):m.box('ashlar',(6,y+s*(w/2+10),z+h/2),(22,20,h),150)
    m.box('ashlar',(8,y,z+h+12),(28,w+58,24),150);m.box('trim_cream',(12,y,z+h+27),(38,w+70,7),80)
    for i in range(steps):m.box('ashlar',(14+(steps-1-i)*15,y,i*15+7.5),(34+(steps-1-i)*30,w+30,15),150)
    solid(m,(0,y-w/2-15,0),(30,y+w/2+15,15*steps))
def lantern(m,p,power=9,col=WARM,s=1.):
    x,y,z=p
    with m.push(tr(x,y,z),sc(s)):
        m.lathe('lamp_glass#e',[(7,0),(10,24)],6,smooth=False);m.lathe('iron_black',[(4,-5),(8.5,-2),(8.5,1),(6,1)],6,smooth=False);m.lathe('iron_black',[(9,24),(14,25),(10,31),(3,38),(2,44),(0,46)],6,smooth=False)
        for i in range(6):a=radians(i*60);m.tube('iron_black',[(7.3*cos(a),7.3*sin(a),0),(10.4*cos(a),10.4*sin(a),24)],.8,4)
        light(m,(0,0,12),col,power,9)
def roof(m,tex,L,W,H,ov=34,t=9,sag=1.):
    """ridge along local X, centred. The slope curves out at the eaves like an old hat."""
    k=9;Y=np.linspace(0,1,k);prof=[(W/2+ov)*(1-y) for y in Y];Z=[H*((y**1.0)*.72+.28*y**2.6)-ov*.42*(1-y)**3 for y in Y];ln=np.concatenate([[0],np.cumsum(np.hypot(np.diff(prof),np.diff(Z)))]);nx=max(2,int(L/160));X=np.linspace(-L/2-ov,L/2+ov,nx+1);dip=lambda x:-sag*9*(1-(2*x/(L+2*ov))**2)
    for s in(-1,1):
        G=np.array([[(x,s*p,z+dip(x)*(y)) for x in X] for p,z,y in zip(prof,Z,Y)]);U=np.ones((k,1))*X[None]/190;V=-ln[:,None]/190*np.ones((1,nx+1));m.surf(tex,G,U,V,False,flip=s>0);m.surf('wood_dark',G-[0,0,t],U,V,False,flip=s<0)
        for e in(0,-1):
            E=np.stack([G[:,e]-[0,0,t],G[:,e]+[0,0,2]],1);m.surf('trim_dark',E,np.ones((k,1))*[[0,.1]],ln[:,None]/60*np.ones((1,2)),False,flip=(s>0)==(e==0));m.surf('trim_dark',E,np.ones((k,1))*[[0,.1]],ln[:,None]/60*np.ones((1,2)),False,flip=(s>0)!=(e==0))
        E=np.stack([G[0]-[0,0,t],G[0]],0);m.surf('trim_dark',E,np.array([X/80,X/80]),[[0]*len(X),[.1]*len(X)],False,flip=s>0)
        m.tube('iron_black',[(x,s*(prof[0]+4),Z[0]-6) for x in X],5,6)
    for i in range(int((L+2*ov)/36)):x=-L/2-ov+18+i*36;m.box(tex,(x,0,H+dip(x)+2),(33,20,11),190)
def gable(m,tex,W,H,x,t=1):       # wall triangle under the roof, following its curve
    Y=np.linspace(0,1,9);P=[(x,(W/2)*(1-y),max(0,H*(y*.72+.28*y**2.6)-3)) for y in Y];Q=[(a,-b,c) for a,b,c in P[:-1]];A=[(x,0,0)]+Q+P[::-1];n=len(A);F=[(0,i+1,i) if t>0 else (0,i,i+1) for i in range(1,n-1)];F=[(0,b,a) if t>0 else (0,a,b) for a,b in((i,i+1) for i in range(1,n-1))]
    m.raw(tex,A,[(p[1]/260,-p[2]/260) for p in A],[f[::-1] for f in F],False)
def chimney(m,x,y,z,h,R):
    m.box('brick',(x,y,z+h/2),(52,44,h),170);m.box('ashlar',(x,y,z+h),(64,56,12),120)
    for i in(-1,1):m.lathe('roof_red',[(9,0),(10,8),(8,30),(11,34),(11,38),(7,38)],9,wob=None) if False else None
    for i in(-12,12):
        with m.push(tr(x,y+i,z+h+6)):m.lathe('roof_red',[(9,0),(10,6),(7.5,28),(10,32),(10,36),(5,36)],9)
def house(name,x,y,yaw,W,D,floors,wall,rf,seed,ridge='x',shop=None,trim='trim_cream',shut='wood_blue',dr='door_red',lit=.5,figure=None,H0=300,FH=250,solidity=True,base='ashlar',signpic=None):
    R=np.random.default_rng(seed);m=PIECES.setdefault(name,Mesh());HOUSES[name]=(x,y,radians(yaw),W)
    with m.push(tr(x,y,0),rot('z',yaw)):
        H=H0+FH*(floors-1);jet=lambda f:9*f         # every floor leans out a little more than the one below
        m.box('ashlar',(-D/2,0,18),(D+14,W+14,60),210);
        for f in range(floors):
            z0=0 if f==0 else H0+FH*(f-1);h=H0 if f==0 else FH;j=jet(f);tx=base if (f==0 and base) else wall
            m.box(tx,(-D/2+j/2,0,z0+h/2),(D+j,W+j*.8,h),260 if tx!='ashlar' else 230,tess=130)
            if f:m.box(trim,(-D/2+j/2,0,z0+2),(D+j+16,W+j*.8+16,14),80);m.box('trim_dark',(-D/2+j/2,0,z0-9),(D+j+6,W+j*.8+6,9),80)
        if solidity:solid(m,(-D,-W/2,0),(jet(floors-1),W/2,H+200))
        jt=jet(floors-1);wt=W+jt*.8
        for s in(-1,1):                 # corner stones
            z=60;i=0
            while z<H-30:
                f=0 if z<H0 else 1+int((z-H0)//FH);j=jet(f);ln=(34,22)[i%2];m.box('ashlar',(j-ln/2+3,s*(W/2+j*.4-ln/2+3),z+14),(ln,ln,27),130,tint=(1.05,1.02,1.0));z+=30;i+=1
        # ---- ground floor
        if shop:
            sw=min(W*.62,430);so=-W/2+sw/2+26;h=sw/2;m.box('wood_'+('blue' if shop=='books' else 'red'),(8,so,52),(20,sw+30,64),120);quad(m,f'shop_{shop}#e',10,so,84,sw,min(h,176))
            wd='wood_'+('blue' if shop=='books' else 'red')
            for s in(-1,1):m.box(wd,(10,so+s*(sw/2+8),140),(26,18,240),120)
            m.box(wd,(12,so,272),(30,sw+46,34),160);m.box('trim_cream',(16,so,291),(42,sw+60,7),80)
            G=np.array([[(12+d*105,so-sw/2-14+(sw+28)*i/10,262-d*58-(6 if d==1 else 0)*(i%2)) for i in range(11)] for d in(0,.5,1)])    # awning
            at='cloth_teal' if shop=='books' else 'cloth_rose' if shop=='cafe' else 'cloth_lilac'
            for i in range(10):m.surf(at if i%2 else 'cloth_cream',G[:,i:i+2],[[0,.3]]*3,[[0,0],[.5,.5],[1,1]],False,flip=False);m.surf(at if i%2 else 'cloth_cream',G[:,i:i+2],[[0,.3]]*3,[[0,0],[.5,.5],[1,1]],False,flip=True,tint=(.6,.6,.6));E=np.array([[G[2,i],G[2,i+1]],[(G[2,i]+G[2,i+1])/2+[0,-7,-22],(G[2,i]+G[2,i+1])/2+[0,7,-22]]]);[m.surf(at if i%2 else 'cloth_cream',E,[[0,.3]]*2,[[0,0],[.2,.2]],False,flip=q) for q in(0,1)]
            for s in(-1,1):m.tube('iron_black',[(10,so+s*(sw/2+12),200),(114,so+s*(sw/2+12),204)],1.6,5)
            light(m,(75,so,150),WARM,30,45,'shop');dy=W/2-78
        else:
            dy=(-1)**seed*(W/2-95);n=max(1,int((W-190)/150))
            for i in range(n):
                yy=-dy/abs(dy)*(W/2-95-i*150);window(m,yy,95,84,130,'lit' if R.random()<lit else 'dark',trim,shut,True,R)
        door(m,dy,dr,steps=1 if shop else 2)
        with m.push(tr(0,dy-(78 if dy>0 else -78),214 if shop else 236)):
            m.tube('iron_black',[(2,0,26),(18,0,34),(30,0,26)],2,6);m.tube('iron_black',[(2,0,4),(14,0,14),(18,0,32)],1.4,5);lantern(m,(30,0,-22),7,s=.95)
        if signpic:
            sy=W/2-14
            with m.push(tr(jet(1)+4,sy-10,H0+40)):
                m.tube('iron_black',[(0,0,60),(84,0,60)],2.6,6);m.tube('iron_black',[(0,0,22),(40,0,36),(60,0,58)],1.6,5);[m.tube('iron_black',[(x_,0,60),(x_,0,50)],1,4) for x_ in(26,70)];m.ball('brass',(87,0,60),4,8,5)
                m.box('trim_dark',(48,0,16),(74,6,74),80);
                for s in(-1,1):
                    P=[(14,s*3.4,-18),(82,s*3.4,-18),(82,s*3.4,50),(14,s*3.4,50)];m.raw(signpic,P,[(0,1),(1,1),(1,0),(0,0)] if s<0 else [(1,1),(0,1),(0,0),(1,0)],[(0,1,2),(0,2,3)] if s<0 else [(0,2,1),(0,3,2)],False)
        # ---- upper floors
        n=max(2,int(W/165))
        for f in range(1,floors):
            z0=H0+FH*(f-1);j=jet(f)
            with m.push(tr(j,0,0)):
                for i in range(n):
                    yy=(i-(n-1)/2)*(W-60)/n;k='figure' if figure==(f,i) else (('lit','curtain')[R.integers(2)] if R.random()<lit else ('dark','moon')[R.integers(2)]);window(m,yy,z0+62,86,140,k,trim,shut,R.random()<.35,R)
        for s in(-1,1):                 # side windows
            for f in range(1,floors):
                with m.push(tr(-D/2,s*(W/2+jet(f)*.4),0),rot('z',90*s)):window(m,0,H0+FH*(f-1)+62,80,130,'lit' if R.random()<lit*.6 else 'dark',trim)
        # ---- roof
        RH=(W if ridge=='x' else D)*(.74 if ridge=='x' else .60)
        with m.push(tr(-D/2+jt/2,0,H)):
            if ridge=='x':
                roof(m,rf,D+jt,wt,RH);gable(m,wall,wt,RH,(D+jt)/2,1);gable(m,wall,wt,RH,-(D+jt)/2,-1)
                with m.push(tr((D+jt)/2,0,0)):window(m,0,RH*.20,64,96,'lit' if R.random()<.6 else 'moon',trim);m.box('trim_dark',(10,0,RH*.62),(46,14,14),60)
                chimney(m,-D*.2,wt*.24,RH*.40,RH*.62,R)
            else:
                with m.push(rot('z',90)):roof(m,rf,wt,D+jt,RH);gable(m,wall,D+jt,RH,wt/2,1);gable(m,wall,D+jt,RH,-wt/2,-1)
                chimney(m,-D*.12,wt*.34*(1 if seed%2 else -1),RH*.55,RH*.62,R)
                for i in range(max(1,int(W/300))):          # dormers
                    yy=(i-(max(1,int(W/300))-1)/2)*250
                    with m.push(tr((D+jt)*.30,yy,RH*.16)):
                        m.box(wall,(-30,0,62),(110,112,124),260);
                        with m.push(tr(25,0,0)):window(m,0,14,66,88,'lit' if R.random()<lit else 'dark',trim)
                        with m.push(tr(-30,0,124)):roof(m,rf,96,112,66,16,6,.3);gable(m,wall,112,66,55,1)
        s=1 if dy<0 else -1;m.tube('iron_black',[(jt+12,s*(W/2-22),H-6),(jt+10,s*(W/2-22),H-40),(10,s*(W/2-22),H0-20),(10,s*(W/2-22),16),(26,s*(W/2-22),6)],5,7)
    return m
def fence(m,a,b,h=190):          # garden wall with iron railings, closes a gap between houses
    a,b=np.array(a,float),np.array(b,float);L=float(np.hypot(*(b-a)));
    if L<12:return
    with m.push(tr((a[0]+b[0])/2,(a[1]+b[1])/2,0),rot('z',degrees(atan2(b[1]-a[1],b[0]-a[0])))):
        m.box('ashlar',(0,0,h/2),(L,34,h),200,tess=130);m.box('trim_cream',(0,0,h+4),(L,46,12),80,tint=(.7,.7,.75))
        for i in range(max(1,int(L/16))):
            x=-L/2+(i+.5)*L/max(1,int(L/16));m.tube('iron_black',[(x,0,h+8),(x,0,h+92)],1.7,5);
            with m.push(tr(x,0,h+90)):m.lathe('iron_black',[(3.4,0),(0,16)],5,smooth=False)
        for z in(26,76):m.box('iron_black',(0,0,h+z),(L,5,4),60)
        solid(m,(-L/2,-17,0),(L/2,17,h+300))
def gate(m,x,y,yaw,W):           # the locked town gate behind the start
    with m.push(tr(x,y,0),rot('z',yaw)):
        for s in(-1,1):m.box('ashlar',(0,s*(W/2-60),330),(130,150,660),210,tess=130);m.box('trim_cream',(0,s*(W/2-60),668),(156,176,18),80,tint=(.75,.75,.8));
        n=14;r=W/2-135;P=[[(d,r*cos(t),300+r*.8*sin(t)) for t in np.linspace(0,pi,n+1)] for d in(-55,55)];Q=[[(d,(r+70)*cos(t),300+(r*.8+80)*sin(t)) for t in np.linspace(0,pi,n+1)] for d in(-55,55)];U=[np.linspace(0,4,n+1)]*2
        m.surf('ashlar',P,U,[[0]*(n+1),[.4]*(n+1)],False,flip=False);m.surf('ashlar',Q,U,[[0]*(n+1),[.4]*(n+1)],False,flip=True)
        for k,f in((0,True),(1,False)):m.surf('ashlar',[P[k],Q[k]],U,[[0]*(n+1),[.4]*(n+1)],False,flip=f)
        for i in range(int(2*r/20)+1):
            yy=-r+i*20;m.tube('iron_black',[(0,yy,14),(0,yy,300+r*.8*sqrt(max(0,1-(yy/r)**2)))],2.6,6)
        for z in(40,170,300):m.box('iron_black',(0,0,z),(7,2*r,8),60)
        m.box('brass',(8,0,165),(10,34,40),40);
        for s in(-1,1):m.tube('iron',[(9,s*60,215),(12,s*20,178),(12,-s*20,150),(9,-s*60,118)],3.4,6)
        solid(m,(-60,-W/2,0),(60,W/2,660))
HOUSES={}
# ------------------------------------------------------------------ street furniture
def lamp(m,x,y,yaw=0,on=True):
    with m.push(tr(x,y,14),rot('z',yaw)):
        m.lathe('iron_black',[(26,0),(26,8),(20,14),(17,40),(12,48),(8,60),(7,190),(10,196),(10,202),(6,208),(5,330),(9,336),(4,344)],10);m.tube('iron_black',[(0,0,318),(14,0,346),(42,0,360),(62,0,346),(62,0,334)],3.2,7);m.tube('iron_black',[(4,0,296),(22,0,318),(40,0,356)],1.8,5)
        for s in(-1,1):m.tube('iron_black',[(0,0,246),(0,s*22,250),(0,s*30,244)],2,6)
        if on:lantern(m,(62,0,288),46,s=1.3)
        else:
            with m.push(tr(62,0,288),sc(1.3)):m.lathe('win_dark',[(7,0),(10,24)],6,smooth=False);m.lathe('iron_black',[(9,24),(14,25),(10,31),(3,38),(0,46)],6,smooth=False)
        solid(m,(-14,-14,0),(14,14,330))
def star_lantern(m,p,r,col,a=0,power=5):
    P=[(0,0,0)];n=10;ring=[((r if i%2==0 else r*.46)*sin(i*pi/5),(r if i%2==0 else r*.46)*cos(i*pi/5)) for i in range(n)]
    with m.push(tr(*p),rot('z',a)):
        for s in(-1,1):V=[(s*r*.42,0,0)]+[(0,u,v) for u,v in ring];F=[(0,1+i,1+(i+1)%n) for i in range(n)];m.raw(f'lan_{col}#e',V,np.zeros((n+1,2)),F if s<0 else [f[::-1] for f in F],False,tint=(.95,.95,.95))
        for i in range(0,n,2):m.tube('trim_dark',[(r*.42,0,0),(0,*ring[i])],.7,4);m.tube('trim_dark',[(-r*.42,0,0),(0,*ring[i])],.7,4)
        m.tube('trim_dark',[(0,0,r),(0,0,r+14)],.8,4);m.tube('lan_'+col,[(0,0,-r*.5),(1,0,-r*1.0),(0,1,-r*1.35)],1.6,5,tint=(.7,.7,.7))
        light(m,(0,0,-4),dict(gold=(1,.72,.3),rose=(1,.42,.5),teal=(.35,.9,.85))[col],power,r*.6,'star')
def string(m,a,b,n,drop,seed):      # a wire of star lanterns across the street
    a,b=np.array(a,float),np.array(b,float);f=lambda t:a+(b-a)*t-np.array([0,0,drop*4*t*(1-t)]);m.tube('trim_dark',[f(t) for t in np.linspace(0,1,18)],1.1,4);R=np.random.default_rng(seed)
    for i in range(n):t=(i+1)/(n+1);r=R.uniform(15,24);star_lantern(m,f(t)-[0,0,r+14],r,('gold','rose','teal','gold')[R.integers(4)],R.uniform(-25,25)+90*(abs(b[0]-a[0])>abs(b[1]-a[1])),5)
    for i in range(n*3+2):          # little paper flags between them
        t=(i+.5)/(n*3+2);p=f(t);q=f(t+.022);
        for fl in(0,1):m.raw(('cloth_rose','cloth_teal','cloth_cream')[i%3],[p,q,(p+q)/2-[0,0,20]],[(0,0),(.2,0),(.1,.2)],[(0,1,2)[::-1 if fl else 1]],False)
def stall(m,x,y,yaw,cloth,food,seed):
    R=np.random.default_rng(seed)
    with m.push(tr(x,y,0),rot('z',yaw)):
        for s in(-1,1):
            for d in(0,-120):m.box('planks',(d,s*112,125 if d else 118),(9,9,250 if d else 236),120)
        m.box('planks',(-20,0,92),(74,240,8),160);m.box('planks',(8,0,50),(6,232,80),160);m.surf(cloth,[[(13,-118+i*23.6,96) for i in range(11)],[(15+3*(i%2),-118+i*23.6,44) for i in range(11)]],[np.linspace(0,2,11)]*2,[[0]*11,[.5]*11],False)
        for i in range(10):
            A=np.array([[(-140,-126+i*25.2,276),(-140,-126+(i+1)*25.2,276)],[(-50,-126+i*25.2,296),(-50,-126+(i+1)*25.2,296)],[(44,-126+i*25.2,238),(44,-126+(i+1)*25.2,238)],[(44,-126+i*25.2+4,220),(44,-126+(i+1)*25.2-4,220)]]);
            for q in(0,1):m.surf(cloth if i%2 else 'cloth_cream',A,[[0,.25]]*4,[[0,0],[.4,.4],[.8,.8],[.9,.9]],False,flip=q)
        for i in range(9):
            yy=-104+i*26;x0=-24+R.uniform(-8,8)
            if food=='buns':m.ball('cloth_cream',(x0,yy,104),(11,11,9),9,5,tint=(1,.9,.78));m.ball('lan_rose',(x0,yy,112),2.4,6,4)
            if food=='fruit':
                for k in range(4):m.ball(('lan_rose','lan_gold','roof_red')[(i//3)%3],(x0+(k%2)*12-6,yy+(k//2)*12-6,102),6.5,7,5)
            if food=='masks':m.ball('trim_cream',(x0+10,yy,118),(4,11,15),10,6);[m.ball('iron_black',(x0+13.4,yy+e*4.4,121),(1.4,2.2,1.6),6,4) for e in(-1,1)]
        star_lantern(m,(34,-88,206),14,'gold',90,8);star_lantern(m,(34,88,206),14,'rose',90,6);solid(m,(-60,-120,0),(18,120,110))
def bench(m,x,y,yaw):
    with m.push(tr(x,y,14),rot('z',yaw)):
        for i in range(4):m.box('planks',(-18+i*12,0,46),(10,170,5),120)
        for i in range(3):m.box('planks',(-26-i*3,0,62+i*14),(4,170,10),120)
        for s in(-1,1):m.tube('iron_black',[(20,s*74,0),(18,s*74,44),(-22,s*74,44),(-34,s*74,98)],3,6);m.tube('iron_black',[(-20,s*74,44),(-26,s*74,0)],3,6)
        solid(m,(-34,-85,0),(24,85,60))
def crates(m,x,y,yaw,seed):
    R=np.random.default_rng(seed)
    with m.push(tr(x,y,14),rot('z',yaw)):
        for (a,b,z,s) in((0,0,0,62),(66,8,0,54),(22,2,62,48)):
            with m.push(tr(a,b,z+s/2),rot('z',R.uniform(-14,14))):
                m.box('planks',(0,0,0),(s,s,s),110,tint=(.85,.8,.8))
                for q in(-1,1):
                    for k in(-1,1):m.box('wood_dark',(q*s/2,k*s*.44,0),(4,7,s+2),80);m.box('wood_dark',(k*s*.44,q*s/2,0),(7,4,s+2),80);m.box('wood_dark',(q*s/2,0,k*s*.44),(4,s,7),80);m.box('wood_dark',(0,q*s/2,k*s*.44),(s,4,7),80)
        with m.push(tr(-64,6,0)):m.lathe('planks',[(24,0),(30,22),(32,42),(30,62),(24,84),(22,84),(0,80)],14,ur=3);[m.lathe('iron',[(r,z),(r+1.4,z+1),(r+1.4,z+7),(r,z+8)],14) for r,z in((28.4,14),(29.6,62))]
        solid(m,(-95,-32,0),(98,36,85))
def tree(m,x,y,h,seed,leaf='leaf_rust'):
    R=np.random.default_rng(seed)
    with m.push(tr(x,y,0)):
        m.lathe('ashlar',[(74,0),(74,30),(66,34),(62,34),(60,24)],8,smooth=False,ur=4);m.lathe('grass',[(60,24),(30,30),(0,32)],8)
        lean=R.uniform(-20,20,2);T=lambda t:np.array([lean[0]*t*t+8*sin(t*5+seed),lean[1]*t*t+8*cos(t*4+seed),h*.62*t]);m.tube('bark',[T(t) for t in np.linspace(0,1,9)],[26,19,16,14,13,12,11,9,7],9,vr=4,ur=2)
        for i in range(8):
            a=i*2.4+R.uniform(-.3,.3);o=T(.55+.055*i);r=h*R.uniform(.26,.40);e=o+np.array([r*cos(a),r*sin(a),h*R.uniform(.12,.30)]);md=(o+e)/2+[0,0,-12];m.tube('bark',[o,md,e],[7,5,2.5],6,vr=2)
            for k in range(6):        # leaf clumps: many bumpy balls, bigger low and in the middle
                c=o+(e-o)*R.uniform(.45,1.1)+R.uniform(-1,1,3)*[62,62,46]+[0,0,26];s=R.uniform(34,66);ph=R.uniform(0,6);n_=10;mm=6
                with m.push(tr(*c),rot('z',R.uniform(0,360)),rot('x',R.uniform(-40,40)),sc(s,s,s*.86)):m.lathe(leaf,[(sin(pi*q/mm),-cos(pi*q/mm)) for q in range(mm+1)],n_,ur=2,vr=1,wob=lambda t,l:1+.16*sin(3*t+ph+l*9)+.09*sin(5*t-ph))
        solid(m,(-72,-72,0),(72,72,34));solid(m,(-20,-20,0),(20,20,300))
def busstop(m,x,y,yaw):
    with m.push(tr(x,y,14),rot('z',yaw)):
        for s in(-1,1):m.box('iron_black',(-60,s*140,125),(8,8,250),60);m.box('iron_black',(40,s*140,125),(8,8,250),60);m.box('win_dark',(-10,s*140,130),(96,3,190),200)
        m.box('win_dark',(-62,0,130),(3,272,190),260);m.box('wood_blue',(-8,0,256),(150,320,12),160);m.box('trim_cream',(68,0,256),(4,320,16),80);m.box('planks',(-40,0,52),(40,230,6),120);[m.box('iron_black',(-40,s*90,26),(34,6,50),60) for s in(-1,1)]
        quad(m,'poster_star',-58,70,96,84,126);quad(m,'poster_missing',-58,-60,96,84,126);m.box('lamp_glass#e',(-10,0,247),(14,180,4),60);light(m,(-5,0,232),(.8,.9,1),30,40,'lamp')
        m.tube('iron_black',[(80,190,0),(80,190,270)],4,7);
        with m.push(tr(80,190,286)):m.box('trim_cream',(0,0,0),(5,64,64),80);quad(m,'clock_face',3,0,-28,56,56)
        solid(m,(-66,-145,0),(-56,145,250));solid(m,(-60,-120,0),(-20,120,56))
def vending(m,x,y,yaw):
    with m.push(tr(x,y,14),rot('z',yaw)):
        m.box('wood_red',(-38,0,96),(76,104,192),140);m.box('trim_cream',(2,0,186),(6,104,18),80);quad(m,'win_dark',2,-8,84,78,96);m.box('trim_dark',(2,0,34),(4,80,22),60)
        for r in range(3):
            m.box('trim_cream',(4,-8,90+r*32),(8,78,3),60)
            for i in range(6):c=('lan_gold','lan_rose','lan_teal')[(i+r)%3];m.box(c+'#e',(5,-8-33+i*13,103+r*32),(6,8,21),40,tint=(.8,.8,.8))
        light(m,(40,0,120),(.6,.95,1),16,30,'lamp');solid(m,(-76,-52,0),(4,52,192))
def puddle(m,x,y,rx,ry,seed):
    R=np.random.default_rng(seed);n=26;a=np.linspace(0,2*pi,n+1)[:-1];r=1+.22*np.sin(2*a+R.uniform(0,6))+.12*np.sin(5*a+R.uniform(0,6));P=[(x,y,1.2)]+[(x+rx*q*cos(t),y+ry*q*sin(t),1.2) for t,q in zip(a,r)];m.raw('puddle',P,np.zeros((n+1,2)),[(0,1+i,1+(i+1)%n) for i in range(n)],False)
def watcher():                  # what stands in the fog: too tall, long arms, never moves while you look
    m=Mesh();m.lathe('iron_black',[(44,0),(40,30),(30,120),(24,210),(27,262),(20,290),(8,300),(7,318)],14,wob=lambda t,l:1+.10*sin(5*t+l*2)*(1-min(1,l*.1)));m.ball('iron_black',(2,0,342),(17,16,27),14,10)
    for s in(-1,1):
        m.tube('iron_black',[(0,s*20,284),(2,s*36,250),(6,s*38,170),(16,s*34,92)],[9,7.5,6,4],8)
        for q in range(4):m.tube('iron_black',[(16,s*34+q*2.4-4,94),(20,s*34+q*4-6,72),(24,s*33+q*3.6-6,46)],[1.8,1.5,.5],5)
        m.ball('lamp_glass#e',(17.6,s*6,346),(2,2.6,2.6),8,6)
    return m
# ------------------------------------------------------------------ the map
def build():
    G=PIECES['ground']=Mesh();G.grad=False
    # street, gutters and pavements all follow the bend
    X=np.arange(-3400,1201,100.);Wd=360
    def ribbon(tex,a,b,za,zb,tile,flip=False):P=np.array([[(x,cy(x)+a,za) for x in X],[(x,cy(x)+b,zb) for x in X]]);d=abs(b-a)+abs(zb-za);G.surf(tex,P,[X/tile]*2,[[0]*len(X),[d/tile]*len(X)],False,flip=flip)
    ribbon('cobble',-Wd,-Wd*.33,2,0,300);ribbon('cobble',-Wd*.33,Wd*.33,0,0,300);ribbon('cobble',Wd*.33,Wd,0,2,300)
    for s in(-1,1):
        a=(s*Wd,s*(Wd+16));lo,hi=(a if s>0 else a[::-1]);
        ribbon('ashlar',lo,hi,14.5,14.5,200)
        P=np.array([[(x,cy(x)+s*Wd,-2) for x in X],[(x,cy(x)+s*Wd,14.5) for x in X]]);G.surf('ashlar',P,[X/120]*2,[[0]*len(X),[.2]*len(X)],False,flip=s<0)
        lo,hi=sorted((s*(Wd+16),s*1700));ribbon('paving',lo,hi,14,14,330)
    # ---- canal
    c0,c1=1200,1760
    for x,f in((c0,1),(c1,-1)):
        for z0,z1,t in((-330,14,'ashlar'),):P=np.array([[(x,yy,z0) for yy in range(-5000,5001,250)],[(x,yy,z1) for yy in range(-5000,5001,250)]]);U=np.arange(-5000,5001,250)/260;G.surf(t,P,[U]*2,[[1.3]*len(U),[0]*len(U)],False,flip=f<0)
        for s in(-1,1):
            G.box('ashlar',(x-f*14,s*(2580+0),40),(34,4840,54),200)
            for yy in range(330,4000,330):G.box('ashlar',(x-f*14,s*yy,50),(46,46,86),130)
            SOLID.append(dict(at=[x-f*14,s*2580,60],size=[34,4840,110],yaw=0))
    G.surf('puddle',[[(c0,-5000,-150),(c0,5000,-150)],[(c1,-5000,-150),(c1,5000,-150)]],[[0,0]]*2,[[0,0]]*2,False,flip=False)
    B=PIECES['bridge']=Mesh();n=16;bx=np.linspace(c0-140,c1+140,n+1);bz=lambda x:14+118*sin(pi*(x-c0+140)/(c1-c0+280))**1.15
    P=np.array([[(x,yy,bz(x)) for yy in(-170,-60,60,170)] for x in bx]);B.surf('paving',P,[[-.6,-.2,.2,.6]]*(n+1),[[x/330]*4 for x in bx],False)
    for s in(-1,1):
        for a,b,z0,z1 in((170,196,None,82),):
            for q in(170,200):P=np.array([[(x,s*q,-10 if (x<c0 or x>c1) else -150+min(200,250*sqrt(max(0,1-((x-(c0+c1)/2)/(300))**2)))*.0+max(0,205*sqrt(max(0,1-((x-(c0+c1)/2)/255)**2)))) for x in bx],[(x,s*q,bz(x)+82) for x in bx]]);B.surf('ashlar',P,[bx/230]*2,[[P[0,i,2]/-230 for i in range(n+1)],[P[1,i,2]/-230 for i in range(n+1)]],False,flip=(q==200)==(s<0))
        P=np.array([[(x,s*164,bz(x)+82) for x in bx],[(x,s*206,bz(x)+82) for x in bx]]);B.surf('trim_cream',P,[bx/90]*2,[[0]*(n+1),[.4]*(n+1)],False,flip=s<0,tint=(.7,.7,.75));B.surf('trim_dark',P-[0,0,8],[bx/90]*2,[[0]*(n+1),[.4]*(n+1)],False,flip=s>0)
        for x in(c0-140,c1+140):
            B.box('ashlar',(x,s*185,70),(58,58,150),150);B.box('trim_cream',(x,s*185,148),(70,70,10),80,tint=(.7,.7,.75));
            with B.push(tr(x,s*185,154)):B.lathe('iron_black',[(12,0),(8,10),(4,18),(4,60),(8,64)],8);lantern(B,(0,0,70),34,s=1.5)
        SOLID.append(dict(at=[(c0+c1)/2,s*185,150],size=[c1-c0+280,34,260],yaw=0))
    U_=np.linspace(-1,1,9);P=np.array([[((c0+c1)/2+255*u,yy,-150+205*sqrt(max(0,1-u*u))) for yy in(-185,185)] for u in U_]);B.surf('ashlar',P,[[0,1.6]]*9,[[u*1.5]*2 for u in U_],False,flip=True)
    # ---- square
    sx,sr=3150,1180;G.surf('paving',[[(c1,-5000,14),(c1,5000,14)],[(6000,-5000,14),(6000,5000,14)]],[[-5000/330,5000/330]]*2,[[c1/330]*2,[6000/330]*2],False)
    a=np.linspace(0,2*pi,49);G.raw('plaza',[(sx,0,15)]+[(sx+sr*cos(t),sr*sin(t),15) for t in a[:-1]],[(.5,.5)]+[(.5+.5*sin(t),.5-.5*cos(t)) for t in a[:-1]],[(0,1+i,1+(i+1)%48) for i in range(48)],False)
    # ---- houses along the street: side, distance along, width, depth, floors ...
    walls=('wall_rose','wall_teal','wall_ochre','wall_grey');rows=[]
    L=[(-2900,430,3,0,'x',None,None,'roof_blue'),(-2430,470,3,2,'y','cafe','sign_cup','roof_red'),(-1960,410,4,3,'x',None,None,'roof'),(-1500,470,3,0,'x','books','sign_book','roof_blue'),(-760,500,3,1,'y',None,None,'roof_red'),(-270,420,4,2,'x',None,'sign_bed','roof_blue'),(190,450,3,3,'y',None,None,'roof'),(700,480,3,0,'x',None,None,'roof_red')]
    Rr=[(-2960,460,4,1,'y',None,None,'roof'),(-2470,430,3,3,'x',None,None,'roof_red'),(-1990,480,3,0,'y',None,None,'roof_blue'),(-1490,440,4,2,'x',None,None,'roof_red'),(-1000,480,3,1,'x','dolls','sign_bear','roof_blue'),(-500,430,3,3,'y',None,None,'roof'),(230,470,4,2,'x',None,None,'roof_blue'),(740,470,3,1,'y',None,None,'roof')]
    figs={('l',2):(3,1),('r',3):(2,0),('l',5):(2,1),('r',6):(3,0),('r',0):(2,1)}
    for side,row in(('l',L),('r',Rr)):
        s=-1 if side=='l' else 1
        for i,(x,w,fl,wl,rd,shop,sg,rf) in enumerate(row):
            off=Wd+16+150+(0 if shop else (i*37)%40);y=cy(x)+s*off;yaw=ang(x)+(90 if s<0 else -90)
            house(f'house_{side}{i}',x,y,yaw,w,460,fl,walls[wl],rf,40+i*7+(s>0)*3,rd,shop,shut=('wood_blue','wood_red','wood_dark')[(i+(s>0))%3],dr=('door_red','door_blue','door_green')[(i*2+(s>0))%3],lit=.58 if x>-2600 else .4,figure=figs.get((side,i)),signpic=sg,base=None if i%3==2 else 'ashlar')
    # ---- round the square, leaving the north side to the tower
    for i,(a,w,fl,wl,rf,shop,sg) in enumerate([(128,520,3,1,'roof_red',None,None),(94,500,4,0,'roof_blue','cafe','sign_cup'),(61,480,3,2,'roof',None,None),(33,470,4,3,'roof_red',None,None),(-33,480,4,2,'roof_blue',None,None),(-61,500,3,3,'roof_red','books','sign_book'),(-94,480,4,1,'roof',None,None),(-128,520,3,0,'roof_blue','dolls','sign_bear')]):
        t=radians(a);r=sr+190;house(f'house_s{i}',sx+r*cos(t),r*sin(t),a+180,w,460,fl,walls[wl],rf,90+i*5,'xy'[i%2],shop,dr=('door_green','door_red','door_blue')[i%3],shut=('wood_dark','wood_blue','wood_red')[i%3],lit=.6,figure=(2,0) if i in(1,4,6) else None,signpic=sg)
    # ---- close every gap, so the town keeps you in
    W_=PIECES['walls']=Mesh();cor=lambda n,s,back:(lambda x,y,t,w:np.array([x-back*cos(t)-s*(w/2-12)*sin(t),y-back*sin(t)+s*(w/2-12)*cos(t)]))(*HOUSES[n])
    def link(p,q):               # nearest pair of sides
        g=min(np.hypot(*(cor(p,i,60)-cor(q,j,60))) for i in(-1,1) for j in(-1,1));bk=60 if g<150 else 400;i,j=min(((i,j) for i in(-1,1) for j in(-1,1)),key=lambda k:np.hypot(*(cor(p,k[0],bk)-cor(q,k[1],bk))));fence(W_,cor(p,i,bk),cor(q,j,bk))
    def end(p,to):i=min((-1,1),key=lambda k:np.hypot(*(cor(p,k,60)-np.array(to))));fence(W_,cor(p,i,60),to)
    for c in 'lr':[link(f'house_{c}{i}',f'house_{c}{i+1}') for i in range(7)]
    for i in(0,1,2,4,5,6):link(f'house_s{i}',f'house_s{i+1}')
    for c,s in(('l',-1),('r',1)):
        e=cor(f'house_{c}7',-s,60);e=max((cor(f'house_{c}7',k,60) for k in(-1,1)),key=lambda q:q[0]);fence(W_,e,(c0-14,e[1]))
        g=min((cor(f'house_{c}0',k,60) for k in(-1,1)),key=lambda q:q[0]);y0=cy(-3270)+s*330;fence(W_,g,(-3270,g[1]));fence(W_,(-3270,g[1]),(-3270,y0))
    gate(W_,-3270,cy(-3270),0,700)
    for n in('house_s0','house_s7'):e=min((cor(n,k,60) for k in(-1,1)),key=lambda q:q[0]);fence(W_,e,(c1+14,e[1]))
    for n,s in(('house_s3',1),('house_s4',-1)):end(n,(sx+sr+330,s*270))
    # ---- the clock tower
    T=PIECES['tower']=Mesh();
    with T.push(tr(sx+sr+330,0,0)):
        w=470;T.box('ashlar',(0,0,60),(w+120,w+120,120),230);T.box('trim_cream',(0,0,124),(w+136,w+136,12),90,tint=(.75,.75,.8))
        for i in range(6):z=130+i*250;k=w-i*9;T.box('ashlar',(0,0,z+125),(k,k,250),230,tess=130);T.box('trim_cream',(0,0,z+248),(k+22,k+22,14),90,tint=(.75,.75,.8))
        for sx_,sy_ in((1,1),(1,-1),(-1,1),(-1,-1)):
            for i in range(7):q=88-i*5;T.box('ashlar',(sx_*(w/2-i*5),sy_*(w/2-i*5),130+i*214+107),(q,q,214),180)
        with T.push(rot('z',180),tr(w/2+2,0,0)):
            door(T,0,'door_blue',190,330,4)
            for i in range(3):window(T,0,560+i*250,84,160,('dark','figure','dark')[i])
        for r in(0,90,180,270):
            with T.push(rot('z',r),tr(w/2-20,0,1800)):
                T.box('ashlar',(-20,0,0),(70,430,430),200)
                n=40;a=np.linspace(0,2*pi,n+1)[:-1];T.raw('clock_face#e',[(17,0,0)]+[(17,176*sin(t),176*cos(t)) for t in a],[(.5,.5)]+[(.5-.5*sin(t),.5-.5*cos(t)) for t in a],[(0,1+(i+1)%n,1+i) for i in range(n)],False,tint=(.95,.95,.95))
                for k in range(32):t0=k*2*pi/32;
                T.tube('brass',[(18,184*sin(t),184*cos(t)) for t in np.linspace(0,2*pi,41)],11,7,cap=False)
                light(T,(120,0,0),(1,.8,.45),120,120,'clock')
        T.box('trim_cream',(0,0,2024),(540,540,24),90,tint=(.75,.75,.8))
        for sx_,sy_ in((1,1),(1,-1),(-1,1),(-1,-1)):T.box('ashlar',(sx_*196,sy_*196,2160),(84,84,260),180)
        T.lathe('brass',[(0,2240),(30,2236),(52,2190),(66,2120),(92,2084),(92,2076),(80,2076)],18);T.box('wood_dark',(0,0,2250),(420,30,30),120);T.box('trim_cream',(0,0,2300),(560,560,26),90,tint=(.75,.75,.8))
        T.raw('roof_blue',np.array([(280*a_,280*b_,2312) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]+[(140*a_,140*b_,2560) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]+[(0,0,3300)]),[(0,3),(3,3),(0,3),(3,3),(.7,1.6),(2.3,1.6),(.7,1.6),(2.3,1.6),(1.5,-2)],sum([[(i,(i+1)%4,4+(i+1)%4),(i,4+(i+1)%4,4+i),(4+i,4+(i+1)%4,8)] for i in range(4)],[]),False)
        T.tube('brass',[(0,0,3280),(0,0,3420)],5,7);star_lantern(T,(0,0,3480),74,'gold',0,60)
        solid(T,(-300,-300,0),(300,300,2300))
    # ---- dressing
    P=PIECES['props']=Mesh()
    for i,x in enumerate(range(-3000,1100,560)):
        s=1 if i%2 else -1;lamp(P,x,cy(x)+s*(Wd+42),ang(x)+(-90 if s>0 else 90),on=i!=3)
    for i,(x,h) in enumerate([(-2720,560),(-2180,600),(-1690,560),(-1150,620),(-560,600),(-40,560),(470,620),(960,560)]):
        string(P,(x,cy(x)-Wd-175,h),(x+60,cy(x)+Wd+175,h-20),5,90,i)
    for i in range(8):t=radians(22.5+i*45);t2=t;string(P,(sx+260*cos(t)*0+sx*0+60*cos(t),60*sin(t),900),(sx+(sr+150)*cos(t),(sr+150)*sin(t),620),6,120,30+i)
    with P.push(tr(sx,0,14)):           # festival pole in the middle, holds the strings
        P.lathe('ashlar',[(110,0),(110,20),(80,24),(80,46),(56,50),(40,70)],12,smooth=False,ur=6);P.lathe('wood_red',[(20,60),(16,500),(12,890)],12,vr=5);[P.lathe('brass',[(r,z),(r+4,z+2),(r+4,z+12),(r,z+14)],12) for r,z in((20,90),(18,300),(15,600),(12,880))];star_lantern(P,(0,0,960),58,'gold',0,60);star_lantern(P,(0,0,960),50,'gold',90,1);solid(P,(-80,-80,0),(80,80,60))
    for i,(a,c,f) in enumerate([(150,'cloth_rose','buns'),(112,'cloth_teal','fruit'),(76,'cloth_lilac','masks'),(-46,'cloth_teal','buns'),(-80,'cloth_rose','masks'),(-112,'cloth_lilac','fruit')]):t=radians(a);stall(P,sx+(sr-210)*cos(t),(sr-210)*sin(t),a+180,c,f,i)
    for i,a in enumerate((47,-20,20)):t=radians(a);tree(P,sx+(sr-120)*cos(t),(sr-120)*sin(t),620,i+3)
    tree(P,-1120,cy(-1120)-Wd-330,640,11);tree(P,-130,cy(-130)+Wd+300,600,12);stall(P,-170,cy(-170)+Wd-10+0,ang(-170)-90,'cloth_rose','masks',21)
    busstop(P,-2700,cy(-2700)-Wd-86 if False else cy(-2700)+Wd+92,ang(-2700)-90);vending(P,-1105,cy(-1105)-Wd-250+140,ang(-1105)+90)
    for x,s in((-2050,-1),(-900,1),(330,-1)):bench(P,x,cy(x)+s*(Wd+96),ang(x)+(90 if s<0 else -90))
    for i,(x,s) in enumerate([(-2230,1),(-1270,-1),(-740,1),(520,1),(1010,-1)]):crates(P,x,cy(x)+s*(Wd+110),ang(x)+(12 if i%2 else -8),i)
    for i,(x,o,a,b) in enumerate([(-2350,-90,150,70),(-1750,160,190,80),(-1240,-40,120,60),(-820,120,170,90),(-300,-150,200,80),(260,60,150,85),(820,-120,170,70)]):puddle(G,x,cy(x)+o,a,b,i)
    for i,(x,s,n) in enumerate([(-1735,-1,'poster_missing'),(-1712,1,'poster_star'),(-1240,1,'poster_missing')]):
        with P.push(tr(x,cy(x)+s*(Wd+70),14),rot('z',ang(x)+(90 if s<0 else -90))):
            [P.box('wood_dark',(0,q*52,90),(7,7,180),80) for q in(-1,1)];P.box('planks',(0,0,112),(4,110,130),110);quad(P,n,2.6,0,54,78,117)
    # ---- the town goes on behind: plain far houses that the fog eats
    F=PIECES['far']=Mesh();R=np.random.default_rng(3)
    spots=[(x+R.uniform(-60,60),s*(1450+R.uniform(0,150)+row*620),0) for x in range(-3500,1100,560) for s in(-1,1) for row in(0,1)]+[(sx+(2050+q*650)*cos(t),(2050+q*650)*sin(t),0) for t in np.radians(np.arange(-112,113,16)) for q in(0,1)]+[(-3750,y,0) for y in(-900,-350,250,800)]
    for x,y,_ in spots:
        w=R.uniform(420,560);h=R.uniform(800,1250);
        with F.push(tr(x,y,0),rot('z',R.integers(4)*90+R.uniform(-6,6))):
            t=walls[R.integers(4)];F.box(t,(0,0,h/2),(460,w,h),260,tint=(.8,.8,.85));RH=w*.72
            with F.push(tr(0,0,h)):roof(F,('roof','roof_blue','roof_red')[R.integers(3)],460,w,RH,30);gable(F,t,w,RH,230,1);gable(F,t,w,RH,-230,-1)
            for zz in range(330,int(h)-160,250):
                for yy in(-w*.25,w*.25):
                    k=R.random();
                    for q in(0,180):
                        with F.push(rot('z',q),tr(230,0,0)):quad(F,'win_lit#e' if k<.3 else 'win_moon' if k<.5 else 'win_dark',2,yy,zz,84,130)
    return PIECES
if __name__=='__main__':
    build();os.makedirs(OUT,exist_ok=True);n=0
    for k,m in PIECES.items():n+=m.save(f'{OUT}/{k}.msh')
    watcher().save(OUT+'/../watcher.msh')
    json.dump(dict(name='festival town',start=[-2900,round(cy(-2900)),14],arena=dict(at=[3150,0,15],radius=1180),lights=LIGHTS,solids=SOLID),open(HERE+'/../../Content/Raw/town.json','w'),indent=0);print(len(PIECES),'pieces',n,'triangles',len(LIGHTS),'lights',len(SOLID),'solids')
