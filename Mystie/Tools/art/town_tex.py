"""Textures for the first area, the festival town. python town_tex.py"""
import os,numpy as np;from math import *;from PIL import Image,ImageDraw,ImageFilter,ImageFont
import textures as T;from textures import noise,rng,bricks,hx,save
O=T.OUT;L=lambda n:np.asarray(Image.open(f'{O}/{n}.png').convert('RGB')).astype(float)/255
def lum(a):return a@np.array([.3,.59,.11])
def tint(src,dst,cols):        # keep the drawing of a texture, change its colours
    l=lum(L(src));l=(l-l.min())/(np.percentile(l,99)-l.min());l=np.clip(l,0,1);C=np.array([hx(c) for c in cols]);x=l*(len(C)-1);i=np.clip(x.astype(int),0,len(C)-2);f=(x-i)[...,None];save(dst,C[i]*(1-f)+C[i+1]*f)
def wall(name,cols,seed):      # painted plaster that has come off the bricks in places
    tint('plaster','_w',cols);a=L('_w');b=L('brick')*np.array([.80,.72,.78]);n=noise(seed,2.2)*.75+noise(seed+1,1.2)*.25;n=(n-n.min())/np.ptp(n);m=np.clip((n-.735)/.012,0,1);e=np.clip((n-.70)/.03,0,1)*(1-m)
    st=noise(seed+3,1.6,1,6);st=(st-st.min())/np.ptp(st);a=a*(1-.28*np.clip((st-.55)*3,0,1))[...,None];a=a*(1+.10*e)[...,None];sh=np.roll(m,6,0)*(1-m)
    save(name,a*(1-m[...,None])*(1-.45*sh[...,None]*0)+b*m[...,None]*(1-.35*(1-np.roll(m,5,0)))[...,None]);os.remove(f'{O}/_w.png')
def big(w,h,bg):im=Image.new('RGB',(w*2,h*2),bg);return im,ImageDraw.Draw(im)
def done(im,n,g=.04,seed=1):
    im=im.resize((im.width//2,im.height//2),Image.LANCZOS);a=np.asarray(im).astype(float)/255;r=rng(seed).normal(0,1,(a.shape[0]//2+1,a.shape[1]//2+1));r=np.kron(r,np.ones((2,2)))[:a.shape[0],:a.shape[1]];save(n,a*(1+g*r[...,None]))
def vgrad(w,h,a,b):t=np.linspace(0,1,h)[:,None,None];return Image.fromarray(((hx(a)*(1-t)+hx(b)*t)*np.ones((h,w,3))*255).astype('uint8'))
def window(n,kind,frame='#2c2430'):
    W,H=512,768;im=vgrad(W,H,*dict(lit=('#ffd98a','#f29a48'),figure=('#ffd58a','#ee8f43'),curtain=('#ffcf86','#ea8a4a'),dark=('#1d2440','#0f1426'),moon=('#3b4a78','#18203c')).get(kind));d=ImageDraw.Draw(im);R=rng(len(n)*7)
    if kind in('lit','curtain','figure'):
        g=Image.new('L',(W,H),0);ImageDraw.Draw(g).ellipse([90,60,420,420],fill=130);im=Image.composite(Image.new('RGB',(W,H),'#fff0bd'),im,g.filter(ImageFilter.GaussianBlur(70)));d=ImageDraw.Draw(im)
    if kind=='lit':            # a room: shelf, books, plant, hanging lamp
        d.line([(256,0),(256,150)],fill='#6b3c28',width=6);d.polygon([(206,190),(306,190),(280,140),(232,140)],fill='#b5583a');d.ellipse([228,178,284,214],fill='#fffbe0')
        d.rectangle([40,430,472,446],fill='#8a4a2c');x=56
        while x<330:w=R.integers(14,30);h=R.integers(60,110);d.rectangle([x,430-h,x+w,430],fill=['#a34a37','#5a5470','#c9803c','#6f7a58','#813a4a'][R.integers(5)]);x+=w+3
        d.rectangle([372,382,424,430],fill='#8f4a35')
        for a in np.linspace(-1.2,1.2,7):d.line([(398,384),(398+70*sin(a),384-90*cos(a))],fill='#4e6048',width=11)
        d.rectangle([0,620,W,H],fill='#a05a33')
    if kind in('curtain','figure'):
        for q in(0,1):
            for i in range(6):
                x=i*26;c=['#b8464a','#93323f','#a63d45'][i%3];X=lambda v:v if q==0 else W-v;d.polygon([(X(x),0),(X(x+30),0),(X(x*(.62)+24),H),(X(x*.62),H)],fill=c)
    if kind=='figure':         # somebody standing quite still, looking out
        s=Image.new('L',(W,H),0);e=ImageDraw.Draw(s);e.ellipse([206,250,306,384],fill=255);e.rectangle([238,360,274,430],fill=255);e.polygon([(150,H),(168,470),(236,412),(276,412),(344,470),(362,H)],fill=255);im=Image.composite(Image.new('RGB',(W,H),'#251425'),im,s.filter(ImageFilter.GaussianBlur(3)));d=ImageDraw.Draw(im)
        for x in(238,274):d.ellipse([x-7,304,x+7,318],fill='#fff6d8')
    if kind in('dark','moon'):
        for q in((30,0,210),(120,0,70)):d.polygon([(q[0],H),(q[0]+q[2]*.6,H),(q[0]+q[2]*.6+330,0),(q[0]+330,0)],fill='#2a3557' if kind=='dark' else '#5a6da2')
        if kind=='dark':d.rectangle([40,520,220,H],fill='#0b0f1c')
    for x in(0,256,W):d.rectangle([x-15,0,x+15,H],fill=frame)
    for y in(0,250,510,H):d.rectangle([0,y-13,W,y+13],fill=frame)
    for x in(0,256):
        for y in(0,250,510):d.line([(x+17,y+15),(x+239,y+15)],fill='#7a6a72',width=3)
    done(im,n,.03)
def door(n,c,dk,lt,glass):
    im,d=big(256,512,c)
    for x in range(0,512,64):d.line([(x,0),(x,1024)],fill=dk,width=4)
    for y0,y1 in((560,740),(780,960)):
        for x0 in(60,272):d.rectangle([x0,y0,x0+180,y1],fill=dk);d.rectangle([x0+12,y0+14,x0+170,y1-6],fill=c);d.line([(x0+12,y1-6),(x0+170,y1-6)],fill=lt,width=6)
    d.pieslice([70,90,442,462],180,360,fill=dk);d.rectangle([70,276,442,500],fill=dk);d.pieslice([90,110,422,442],180,360,fill=glass);d.rectangle([90,276,422,482],fill=glass)
    for x in(173,256,339):d.line([(x,110),(x,482)],fill=dk,width=14)
    d.line([(90,300),(422,300)],fill=dk,width=14);d.ellipse([430,600,470,640],fill='#e0b04a');d.ellipse([436,604,452,620],fill='#fff0b0');d.rectangle([150,520,362,540],fill='#d9a545')
    d.rectangle([0,0,511,1023],outline=dk,width=22);done(im,n,.05)
def shop(n,kind):              # one big display window, 3 : 1.5
    W,H=1536,768;im=vgrad(W,H,'#ffdf98','#f0954a');d=ImageDraw.Draw(im);R=rng(len(kind)*31+3)
    for x in range(120,W,260):d.line([(x,0),(x,90)],fill='#70402c',width=5);d.polygon([(x-52,128),(x+52,128),(x+24,84),(x-24,84)],fill='#a9523a');d.ellipse([x-26,114,x+26,150],fill='#fffce4')
    pal=['#8e3b3f','#3e5a78','#c77f34','#55704f','#6a4a86','#d9b25a','#2f4358','#b0564a']
    if kind=='books':
        for y in(300,440,580):
            d.rectangle([0,y,W,y+16],fill='#6d3c28');x=10
            while x<W-40:
                w=int(R.integers(16,40));h=int(R.integers(70,118))
                if R.random()<.08:x+=60;continue
                c=pal[R.integers(8)];d.rectangle([x,y-h,x+w,y],fill=c);d.line([(x+3,y-h+16),(x+w-3,y-h+16)],fill='#f0d79a',width=4);x+=w+3
        d.rectangle([0,640,W,H],fill='#7b452c')
        for x in range(90,W,210):
            c=pal[R.integers(8)];d.polygon([(x,640),(x+120,640),(x+104,520),(x+16,520)],fill=c);d.regular_polygon((x+60,580,26),5,fill='#ffe9a8')
    if kind=='cafe':
        d.rectangle([0,520,W,H],fill='#8a4a30');d.rectangle([0,508,W,526],fill='#5d3020')
        for x in range(60,W,150):
            d.ellipse([x,476,x+110,500],fill='#fff3dc');k=R.integers(3)
            if k==0:d.pieslice([x+14,420,x+96,500],180,360,fill='#d98a4a')
            elif k==1:d.rectangle([x+20,430,x+90,484],fill='#f6d7c4');d.rectangle([x+20,452,x+90,462],fill='#c25a5a');d.ellipse([x+46,412,x+66,432],fill='#c2323f')
            else:
                for q in range(3):d.ellipse([x+12+q*28,440,x+46+q*28,484],fill='#c7743a')
        for x in range(150,W,380):d.rectangle([x,240,x+150,360],fill='#3a2430');d.line([(x+18,270),(x+120,270)],fill='#f2e2c0',width=6);d.line([(x+18,300),(x+96,300)],fill='#f2e2c0',width=6);d.line([(x+18,330),(x+110,330)],fill='#f2e2c0',width=6)
    if kind=='dolls':          # toys, all turned to the street
        for y in(380,600):
            d.rectangle([0,y,W,y+18],fill='#6d3c28')
            for x in range(80,W,170):
                h=int(R.integers(70,120));c=pal[R.integers(8)];d.polygon([(x-40,y),(x+40,y),(x+18,y-h),(x-18,y-h)],fill=c);d.ellipse([x-34,y-h-62,x+34,y-h+6],fill='#f6ead8');d.pieslice([x-38,y-h-68,x+38,y-h+2],180,360,fill=['#3a2430','#8a4a30','#d9b25a'][R.integers(3)])
                for e in(-12,12):d.ellipse([x+e-5,y-h-28,x+e+5,y-h-16],fill='#1c1018')
        d.rectangle([0,660,W,H],fill='#7b452c')
    fr='#2a3a40' if kind=='books' else '#4a2632' if kind=='cafe' else '#3c2c50'
    for x in(0,512,1024,W):d.rectangle([x-16,0,x+16,H],fill=fr)
    for y in(0,190,H):d.rectangle([0,y-14,W,y+14],fill=fr)
    done(im,n,.03)
def star(d,x,y,r,c,k=.45,a0=0):d.polygon([(x+(r if i%2==0 else r*k)*sin(i*pi/5+a0),y-(r if i%2==0 else r*k)*cos(i*pi/5+a0)) for i in range(10)],fill=c)
def sign(n,bg,fg,kind):
    im,d=big(256,256,bg);d.rectangle([14,14,497,497],outline=fg,width=10)
    if kind=='book':d.polygon([(80,170),(250,210),(250,400),(80,360)],fill=fg);d.polygon([(432,170),(262,210),(262,400),(432,360)],fill=fg);star(d,256,120,54,fg)
    if kind=='cup':d.pieslice([120,120,380,460],0,180,fill=fg);d.rectangle([120,230,380,294],fill=fg);d.arc([340,240,450,360],-90,90,fill=fg,width=22);[d.line([(x,200),(x+18,160),(x-6,120),(x+12,84)],fill=fg,width=12) for x in(180,244,308)]
    if kind=='bear':d.ellipse([110,130,402,420],fill=fg);d.ellipse([90,90,200,200],fill=fg);d.ellipse([312,90,422,200],fill=fg);d.ellipse([186,236,216,266],fill=bg);d.ellipse([296,236,326,266],fill=bg);d.ellipse([226,300,286,340],fill=bg)
    if kind=='bed':d.rectangle([90,300,420,350],fill=fg);d.rectangle([90,200,118,400],fill=fg);d.rectangle([392,280,420,400],fill=fg);d.ellipse([130,240,230,300],fill=fg);star(d,330,170,46,fg)
    done(im,n,.07)
def main():
    wall('wall_rose',['#3a2536','#7a4a58','#b9808a','#d9a9a4'],11);wall('wall_teal',['#1c2f3c','#33586a','#5f8d95','#93b8b2'],21);wall('wall_ochre',['#3b2a26','#80603f','#c29a5e','#e2c48a'],31);wall('wall_grey',['#262737','#54566e','#8b8ca2','#bdbccb'],41)
    tint('roof','roof_blue',['#0d1120','#263354','#41537c','#7284a6']);tint('roof','roof_red',['#170d14','#4c2430','#7d3d42','#b06a5e'])
    tint('wood_dark','wood_blue',['#111723','#24364a','#3c566c','#5f7f90']);tint('wood_dark','wood_red',['#1a0d12','#4a1e28','#74323a','#9c5450'])
    bricks('paving',5,7,77,['#3a3c50','#5b5e74','#7c7f92','#9a9aa6'],'#1d1f2c',m=5,jit=4);bricks('ashlar',4,8,78,['#33364a','#4e526a','#6d7086','#8d8d9c'],'#1c1e2b',m=6,jit=4,moss=None)
    for k in('lit','figure','curtain','dark','moon'):window('win_'+k,k)
    door('door_red','#8c3440','#4a1a26','#c06a64','#ffd07c');door('door_blue','#2f5470','#162c40','#6d9ab0','#27365c');door('door_green','#3d5f4c','#1c3228','#7aa084','#ffd07c')
    for k in('books','cafe','dolls'):shop('shop_'+k,k)
    sign('sign_book','#23434a','#f0d08a','book');sign('sign_cup','#5a2634','#f4dcc0','cup');sign('sign_bear','#3a2a58','#f2d2a0','bear');sign('sign_bed','#6a4a2a','#f6e2b0','bed')
    # clock: stopped at seven minutes past three, like every clock in town
    im,d=big(512,512,'#f7e6b4');c=512;d.ellipse([10,10,1014,1014],fill='#3a2a2c');d.ellipse([44,44,980,980],fill='#ffeaae');d.ellipse([150,150,874,874],outline='#b98a4a',width=8);star(d,c,c,250,'#f3cf86')
    for i in range(60):a=i*pi/30;r=(430,460) if i%5 else (384,460);d.line([(c+r[0]*sin(a),c-r[0]*cos(a)),(c+r[1]*sin(a),c-r[1]*cos(a))],fill='#3a2a2c',width=24 if i%5==0 else 7)
    for a,l,w in((radians(93.5),250,34),(radians(42),390,22)):d.line([(c-50*sin(a),c+50*cos(a)),(c+l*sin(a),c-l*cos(a))],fill='#21161c',width=w)
    d.ellipse([c-34,c-34,c+34,c+34],fill='#21161c');done(im,'clock_face',.02)
    # festival poster, missing poster
    im,d=big(256,384,'#23284e');d.rectangle([16,16,495,751],outline='#f0c868',width=8);star(d,256,250,170,'#f6cf66');star(d,256,250,96,'#ffeeb4');[star(d,x,y,r,'#f0a0b0') for x,y,r in((90,90,30),(420,110,38),(96,430,34),(410,440,28))]
    for y,w in((560,360),(610,280),(660,320)):d.rectangle([256-w//2,y,256+w//2,y+20],fill='#f6e6c0')
    done(im,'poster_star',.08)
    im,d=big(256,384,'#d9ccb0');d.rectangle([60,40,452,90],fill='#7a2430');d.rectangle([90,120,422,500],fill='#8d8274');d.ellipse([176,190,336,390],fill='#efe6d2');d.pieslice([110,380,402,620],180,360,fill='#4a4450');d.rectangle([80,500,440,768],fill='#d9ccb0')
    for y,w in((540,340),(590,300),(640,340),(690,200)):d.rectangle([256-w//2,y,256+w//2,y+14],fill='#5a5048')
    done(im,'poster_missing',.10)
    # square: a compass star in a ring of stones
    im,d=big(1024,1024,'#4a4d62');c=1024;R=rng(5)
    rs=[1024,930,836,742,648,554,460,366,272,178]
    for k,(a,b) in enumerate(zip(rs,rs[1:]+[0])):
        n=max(8,int(2*pi*a/118));o=R.random()*6
        for i in range(n):
            v=R.uniform(-.16,.16);base=hx(('#6a6d84','#585b72')[k%2] if k not in(1,6) else '#8a7a5e');q=tuple(int(255*np.clip(x*(1+v),0,1)) for x in base);t0=o+i*2*pi/n+.012;t1=o+(i+1)*2*pi/n-.012;P=[(c+(a-6)*cos(t),c+(a-6)*sin(t)) for t in np.linspace(t0,t1,5)]+[(c+(b+6)*cos(t),c+(b+6)*sin(t)) for t in np.linspace(t1,t0,5)];d.polygon(P,fill=q)
    for r,col,a in((560,'#2c2f46',pi/5),(560,'#c39a52',0),(300,'#efd394',0)):star(d,c,c,r,'#20222f',.42,a);star(d,c,c,r-14,col,.42,a)
    done(im,'plaza',.09);a=L('plaza');n=noise(91,1.8);n=(n-n.min())/np.ptp(n);n=np.kron(n,np.ones((2,2)));save('plaza',a*(.72+.45*n[...,None]))
    for n,c in dict(lan_gold='#ffca5a',lan_rose='#ff7f96',lan_teal='#6fe0d2',lamp_glass='#ffdca0').items():Image.new('RGB',(32,32),c).save(f'{O}/{n}.png')
    for n,c in dict(iron_black='#23242f',trim_cream='#cfc3ae',trim_dark='#33303f',puddle='#1a2238').items():
        a=np.ones((128,128,3))*hx(c);r=np.kron(rng(3).normal(0,1,(64,64)),np.ones((2,2)));save(n,a*(1+.07*r[...,None]))
if __name__=='__main__':main()
