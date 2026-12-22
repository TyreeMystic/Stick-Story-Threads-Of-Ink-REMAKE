"""Paints every texture in the game. Run: python textures.py  (needs numpy, pillow, scipy)"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates
OUT=os.path.join(os.path.dirname(__file__),'../../Content/Raw/Textures')
S=512
def rng(s): return np.random.default_rng(s)
def noise(seed,beta=2.0,ax=1,ay=1,s=S):
    """periodic 1/f noise, 0..1. ax/ay stretch it."""
    r=rng(seed); f=np.fft.fft2(r.normal(size=(s,s)))
    fx=np.fft.fftfreq(s)[None,:]*s*ax; fy=np.fft.fftfreq(s)[:,None]*s*ay
    d=np.sqrt(fx**2+fy**2); d[0,0]=1; a=d**(-beta/1.0*0.75); a[0,0]=0
    n=np.real(np.fft.ifft2(f*a)); n=(n-n.mean())/n.std()
    return np.clip(n*0.2+0.5,0,1)
def hx(c): c=c.lstrip('#'); return np.array([int(c[i:i+2],16) for i in (0,2,4)])/255.
def ramp(t,cols):
    cols=np.array([hx(c) for c in cols]); x=np.clip(t,0,1)*(len(cols)-1); i=np.clip(x.astype(int),0,len(cols)-2); f=(x-i)[...,None]
    return cols[i]*(1-f)+cols[i+1]*f
def paint(img,seed,amt=.05):
    """brush strokes: directional blotches + soft posterise so it reads hand painted"""
    n=noise(seed+900,1.5,1,5)-.5; m=noise(seed+901,1.6,4,1)-.5
    img=img*(1+amt*4*n[...,None])*(1+amt*3*m[...,None])
    q=26.; return np.clip(img*.45+np.round(img*q)/q*.55,0,1)
def save(name,img): Image.fromarray((np.clip(img,0,1)*255).astype('uint8')).save(f'{OUT}/{name}.png',optimize=True)
def wblur(a,s): return gaussian_filter(a,s,mode='wrap')
def cells(rows,cols,seed,offset=.5,mortar=5,jit=0):
    """brick/tile layout -> (edge distance px, id value 0..1, local u, local v)"""
    y,x=np.mgrid[0:S,0:S].astype(float)
    if jit: 
        x=x+(noise(seed+5,1.7)-.5)*jit; y=y+(noise(seed+6,1.7)-.5)*jit
    h=S/rows; r=np.floor(y/h).astype(int)%rows; w=S/cols
    xs=x+(r*offset%1)*w; c=np.floor(xs/w).astype(int)%cols
    u=(xs/w)%1; v=(y/h)%1
    e=np.minimum(np.minimum(u,1-u)*w,np.minimum(v,1-v)*h)
    return e,rng(seed).random((rows,cols))[r,c],u,v
def lit(h,k=1.):
    """fake top-left light from a height map"""
    gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0)
    return 1+np.clip(-(gx+gy)*k,-.45,.45)
def bricks(name,cols,rows,seed,ramp_,mort,offset=.5,m=5,jit=5,moss=None,k=2.2):
    e,i,u,v=cells(rows,cols,seed,offset,m,jit); n=noise(seed+1,1.8); f=noise(seed+2,1.1)
    b=np.clip((e-m*.5)/5,0,1); h=b*.5+f*.18*b+n*.1
    c=ramp(np.clip(i*.55+n*.6-.08,0,1),ramp_)*(.9+.2*f[...,None])
    c=c*b[...,None]+hx(mort)*(.7+.5*n[...,None])*(1-b[...,None])
    c*=lit(wblur(h,1),k)[...,None]*(1.08-.22*v[...,None])
    if moss:
        g=np.clip((noise(seed+3,1.9)-.55+.25*(1-b))*5,0,1)[...,None]; c=c*(1-g*.85)+ramp(f,moss)*g*.85
    save(name,paint(c,seed))
def wood(name,seed,planks,ramp_,dark=.35):
    y,x=np.mgrid[0:S,0:S]; w=S/planks; p=np.floor(x/w).astype(int)%planks; u=(x/w)%1
    r=rng(seed); tone=r.random(planks)[p]; g=np.zeros((S,S))
    for q in range(planks):
        n=noise(seed+q*7+1,1.5,1,9); g=np.where(p==q,n,g)
    ring=.5+.5*np.sin((g*9+tone*6)*6.28); e=np.minimum(u,1-u)*w
    c=ramp(np.clip(g*.65+tone*.4-.05+ring*.1,0,1),ramp_)
    c*=(1-dark*np.exp(-e/2.4))[...,None]*(1+.10*np.exp(-np.abs(u*w-7)/3))[...,None]
    for q in range(planks):   # nail heads
        for yy in (24,S-30):
            d=np.hypot(x-(q+.5)*w,y-yy); c=np.where((d<4.5)[...,None],c*.4,c)
    save(name,paint(c,seed))
def fabric(name,seed,base,shade,trim=None,pattern=None,pc=None):
    y,x=np.mgrid[0:S,0:S]; n=noise(seed,2.1,3,1); f=.5+.5*np.sin((x/S*7+noise(seed+1,2.2)*1.6)*6.28)
    t=np.clip(n*.55+f*.35+.05,0,1); c=hx(shade)*(1-t[...,None])+hx(base)*t[...,None]
    weave=((x//2+y//2)%2)*.03; c*=(1-weave)[...,None]
    if pattern=='star':
        for i,(a,b) in enumerate([(a*128+64*(b%2),b*64+32) for b in range(8) for a in range(4)]):
            dx=np.abs((x-a+S/2)%S-S/2); dy=np.abs((y-b+S/2)%S-S/2); d=np.sqrt(dx)+np.sqrt(dy); c=np.where((d<3.6)[...,None],hx(pc),c)
    if pattern=='stripe':
        s=((x/64)%1<.32)[...,None]; c=np.where(s,hx(pc)*(.75+.4*t[...,None]),c)
    if pattern=='check':
        s=(((x//64)+(y//64))%2==0)[...,None]; c=np.where(s,hx(pc)*(.75+.4*t[...,None]),c)
    if pattern=='flower':
        r=rng(seed+4)
        for k in range(26):
            a,b=r.random(2)*S; dx=(x-a+S/2)%S-S/2; dy=(y-b+S/2)%S-S/2; th=np.arctan2(dy,dx); d=np.hypot(dx,dy)
            R=15*(.65+.35*np.cos(th*5+k)); c=np.where((d<R)[...,None],hx(pc)*(.85+.15*(d/16))[...,None],c); c=np.where((d<4)[...,None],hx('#f6cf63'),c)
    if trim:                                    # bottom band = hem embroidery
        q=(y>S-70)[...,None]; c=np.where(q,hx(trim)*(.8+.3*t[...,None]),c)
        z=((y>S-60)&(y<S-54))|((y>S-16)&(y<S-10)); c=np.where(z[...,None],hx(base)*1.1,c)
        w=np.abs((y-(S-34))-10*np.sin(x/S*6.28*12))<3; c=np.where(w[...,None],hx(base)*1.1,c)
    save(name,paint(c,seed,.03))
def scatter_leaves(name,seed,cols,back,n=900,L=26):
    im=Image.new('RGB',(S,S),back); d=ImageDraw.Draw(im); r=rng(seed)
    for i in range(n):
        x,y=r.random(2)*S; a=r.normal(1.57,.7); l=L*(.6+.7*r.random()); w=l*.3; c=hx(cols[min(int(i/n*len(cols)+r.random()*1.3),len(cols)-1)])
        for ox in(-S,0,S):
            for oy in(-S,0,S):
                p=[(x+ox,y+oy),(x+ox+np.cos(a)*l*.5-np.sin(a)*w,y+oy+np.sin(a)*l*.5+np.cos(a)*w),(x+ox+np.cos(a)*l,y+oy+np.sin(a)*l),(x+ox+np.cos(a)*l*.5+np.sin(a)*w,y+oy+np.sin(a)*l*.5-np.cos(a)*w)]
                if min(q[0] for q in p)>S or max(q[0] for q in p)<0: continue
                d.polygon(p,fill=tuple(int(v*255) for v in c)); d.line([p[0],p[2]],fill=tuple(int(v*190) for v in c),width=2)
    save(name,paint(np.asarray(im)/255.,seed,.03))
def books(seed=60):
    im=Image.new('RGB',(S,S),'#120c12'); d=ImageDraw.Draw(im); r=rng(seed)
    pal=['#5a2530','#2d3a52','#4a4a34','#6b4a2a','#3a2a44','#7a6a50','#27443f','#8a7a66','#4b1c24']
    for row in range(4):
        y1=(row+1)*128-14; x=0
        while x<S:
            w=int(r.integers(14,34)); w=min(w,S-x) if S-x-w>13 else S-x; h=int(r.integers(78,108)); c=pal[r.integers(len(pal))]; b=hx(c)
            for k in range(w):
                s=.55+.65*np.sin(3.14*(k+.5)/w)**.8; d.line([(x+k,y1-h),(x+k,y1)],fill=tuple(int(min(1,v*s)*255) for v in b))
            for yy in (y1-h+10,y1-20): d.rectangle([x+3,yy,x+w-4,yy+3],fill='#b08d4a' if r.random()<.6 else '#1a1216')
            x+=w
        d.rectangle([0,y1,S,y1+13],fill='#4b3020'); d.line([(0,y1),(S,y1)],fill='#8a5f3b',width=3); d.line([(0,y1+13),(S,y1+13)],fill='#1c1010',width=3)
    save('books',paint(np.asarray(im)/255.,seed,.04))
def pages(seed=70):
    n=noise(seed,1.9); c=ramp(n,['#b9a888','#d8c9a8','#ece2c8']); im=Image.fromarray((c*255).astype('uint8')); d=ImageDraw.Draw(im); r=rng(seed)
    for y in range(20,S-10,16):
        x=18
        while x<S-24:
            w=int(r.integers(10,46)); 
            if r.random()<.86: d.line([(x,y+r.integers(-1,2)),(min(x+w,S-18),y+r.integers(-1,2))],fill='#3a3038',width=3)
            x+=w+8
    save('pages',paint(np.asarray(im)/255.,seed,.03))
def sky(name,top,mid,low,seed,cloud,stars=0,moon=None,sil=None,silc=None,ink=False):
    W,H=2048,1024; y=np.linspace(0,1,H)[:,None]*np.ones((1,W)); c=ramp(np.clip(y*1.9,0,1),[top,mid,low,low])
    n=np.concatenate([noise(seed,2.3,1,3,1024)]*2,1); n2=np.concatenate([noise(seed+1,1.7,1,2,1024)]*2,1)
    k=np.clip((n*.7+n2*.3-.5)*4.5,0,1)*np.clip(y*3,0,1)*np.clip((.56-y)*6,0,1); k=np.round(k*5)/5*.6+k*.4
    c=c*(1-k[...,None]*.8)+hx(cloud)*k[...,None]*.8
    r=rng(seed)
    if stars:
        for _ in range(stars):
            a=int(r.integers(W)); b=int(r.random()**1.3*H*.5); z=1 if r.random()<.85 else 2; c[b:b+z,a:a+z]=c[b:b+z,a:a+z]*.2+np.array([1,.97,.9])*(.4+.6*r.random())
    im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8'))
    if moon:
        g=np.zeros((H,W)); yy,xx=np.mgrid[0:H,0:W]; mx,my,mr,mc=moon; dd=np.hypot(xx-mx,(yy-my)); a=np.asarray(im)/255.
        a=a+hx(mc)*(np.exp(-dd/(mr*2.2))*.45)[...,None]; t=(dd<mr)[...,None]; mt=np.resize(noise(seed+4,1.8,1,1,1024),(H,W)); a=np.where(t,hx(mc)*(.85+.3*mt[...,None]),a); im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    if sil:
        for layer in range(3):
            t=layer/2; col=tuple(int(v*255) for v in (hx(low)*(1-.35-.3*t)+hx(silc)*(.35+.3*t))); d=ImageDraw.Draw(im); base=int(H*(.50+.018*layer)); x=0
            while x<W:
                if sil=='town':
                    w=int(r.integers(26,70)); h=int(r.integers(20,95)*(1-.2*t)); w=min(w,W-x); d.rectangle([x,base-h,x+w,H],fill=col)
                    if r.random()<.7: d.polygon([(x-5,base-h),(x+w/2,base-h-r.integers(18,60)),(x+w+5,base-h)],fill=col)
                    if r.random()<.35: d.rectangle([x+w*.4,base-h*.7,x+w*.55,base-h*.7+7],fill='#f2c56a')
                    x+=w
                elif sil=='shelf':
                    w=int(r.integers(40,90)); h=int(r.integers(90,330)*(1-.25*t)); d.rectangle([x,base-h,x+w,H],fill=col)
                    for q in range(base-h+12,base,16): d.line([(x+4,q),(x+w-4,q)],fill=tuple(int(v*.7) for v in col),width=2)
                    x+=w+int(r.integers(0,50))
                elif sil=='tree':
                    w=int(r.integers(50,120)); h=int(r.integers(60,170)); d.polygon([(x+w/2-6,H),(x+w/2-3,base-h),(x+w/2+3,base-h),(x+w/2+6,H)],fill=col)
                    for q in range(9): a=r.random()*w; b=r.random()*h*.6; z=r.integers(12,30); d.ellipse([x+a-z,base-h+b-z*.7,x+a+z,base-h+b+z*.7],fill=col)
                    d.rectangle([x,base+10,x+w,H],fill=col); x+=int(w*.8)
                elif sil=='pillar':
                    w=int(r.integers(18,44)); d.rectangle([x,int(H*.16),x+w,H],fill=col); g=int(r.integers(50,120)); d.pieslice([x+w,int(H*.12),x+w+g,int(H*.12)+int(g*1.8)],180,360,fill=None,outline=col,width=9); x+=w+g
                elif sil=='sketch':
                    w=int(r.integers(40,130)); h=int(r.integers(30,190)); cc='#%02x%02x%02x'%((205-45*layer,)*3)
                    for q in range(3):
                        j=lambda: int(r.integers(-4,5)); d.line([(x+j(),base+j()),(x+j(),base-h+j()),(x+w//2+j(),base-h-30+j()),(x+w+j(),base-h+j()),(x+w+j(),base+j())],fill=cc,width=2)
                    x+=w+int(r.integers(10,90))
    Image.fromarray(np.asarray(im)).save(f'{OUT}/{name}.png',optimize=True)
def main():
    os.makedirs(OUT,exist_ok=True)
    J=[]; A=lambda f,*a,**k: J.append((f,a,k))
    A(bricks,'brick',6,12,1,['#4a2f33','#7a4a45','#9b6a5a','#b98a74'],'#2b2024')
    A(bricks,'stone',4,8,2,['#4a4c58','#6d6f7a','#8e8d92','#aaa7a4'],'#26262f',m=7,jit=12,moss=['#2c3b2b','#4e6340','#75884f'])
    A(bricks,'cobble',8,8,3,['#3f4150','#5d5f6d','#7f7e88','#9a969a'],'#23232c',m=9,jit=26)
    A(bricks,'tile',4,4,4,['#2e4a50','#3f6a6d','#5b8a86','#8ab0a4'],'#1c2a30',offset=0,m=4,jit=0)
    A(bricks,'marble',2,2,5,['#8d8a98','#b6b2bb','#d3ced0','#ebe6e0'],'#5b5866',offset=0,m=4,jit=0,k=1.2)
    A(bricks,'roof',8,10,6,['#2a2438','#40365a','#5a4a72','#76628a'],'#15121f',m=4,jit=3,k=3)
    A(bricks,'cistern',3,6,7,['#1d3038','#2d4850','#45666a','#6a8c86'],'#0e181e',m=8,jit=10,moss=['#123a36','#1f5f50','#4aa07a'])
    A(wood,'planks',10,5,['#2a1a18','#54352a','#7d5540','#a37a58']); A(wood,'wood_dark',11,3,['#160f14','#2e1f24','#4a3230','#66483e'])
    A(wood,'bark',12,9,['#1a141c','#36293a','#574459','#7c6678'],.7)
    def plaster():
        n=noise(20,2.0);f=noise(21,1.2);c=ramp(n*.8+f*.25-.05,['#8a7c78','#b5a598','#d3c4b0','#e6dac6']); cr=np.abs(noise(22,1.9)-.5)<.006; c=np.where(cr[...,None],c*.55,c); save('plaster',paint(c,20,.05))
    A(plaster)
    def grass():
        n=noise(24,1.8);c=ramp(n,['#1c2a33','#2f4a45','#4d6e55','#7d9a68']); r=rng(24); im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8')); d=ImageDraw.Draw(im)
        for _ in range(2600):
            x,y=r.random(2)*S; l=6+r.random()*14; k=ramp(np.array(r.random()),['#23383a','#46694f','#93ad72']); d.line([(x,y),(x+r.normal(0,4),y-l)],fill=tuple(int(v*255) for v in k),width=2)
        save('grass',paint(np.asarray(im)/255.,24,.03))
    A(grass)
    A(scatter_leaves,'leaf_night',30,['#2a1f4a','#4a3575','#7a4f9a','#b578b8','#e2a6cc'],'#1a1433'); A(scatter_leaves,'leaf_rust',31,['#35161e','#6b2a2c','#a3493a','#cf7a4e'],'#1e0f16')
    A(scatter_leaves,'feather',32,['#8a86a0','#b5b0c4','#d8d3de','#f3eff2'],'#6f6b88',420,64); A(scatter_leaves,'ivory_moth',33,['#5a4238','#8a6a50','#c39d72','#ecd2a0'],'#3a2a2a',500,52)
    A(books); A(pages)
    def metal(name,seed,cols,rusty=1):
        n=noise(seed,1.9);b=noise(seed+1,1.2,1,14);c=ramp(n*.5+b*.55,cols); rust=np.clip((noise(seed+2,1.8)-.6)*7,0,1)[...,None]*rusty; c=c*(1-rust*.6)+hx('#5a3a30')*rust*.6; save(name,paint(c,seed,.04))
    A(metal,'brass',40,['#3a2a1c','#7a5a2e','#b98f48','#f0d288']); A(metal,'iron',41,['#16171f','#2d3040','#4a4f62','#7b8296']); A(metal,'blade',42,['#8c93b0','#bcc3da','#e3e8f4','#ffffff'],0)
    def ink():
        n=noise(45,2.2);w=.5+.5*np.sin((n*7)*6.28);c=ramp(w*.55+noise(46,1.5)*.3,['#050409','#0f0c18','#231b36','#4b3a66']); save('ink',paint(c,45,.03))
    A(ink)
    def water():
        n=noise(47,2.0);w=np.exp(-np.abs(noise(48,1.7)-.5)*26);c=ramp(n*.6+.1,['#0a2a33','#12454c','#1f6a6a'])+w[...,None]*hx('#7fd8c4')*.45; save('water',paint(c,47,.02))
    A(water)
    def bone():
        n=noise(50,1.9,1,4);c=ramp(n,['#8c7f7a','#c0b2a4','#e0d6c6','#f4ecdf']);save('bone',paint(c,50,.05))
    A(bone)
    # white-on-white hero surfaces: cool shadows keep the shape readable
    def soft(name,seed,cols,ax,ay):
        n=noise(seed,2.0,ax,ay)*.7+noise(seed+1,1.3,ax,ay*2)*.3; save(name,paint(ramp(np.clip(n*1.3-.1,0,1),cols),seed,.02))
    A(soft,'skin_white',52,['#d9d8e6','#ecebf3','#fbfafd'],1,1); A(soft,'hair_white',54,['#a4a5bf','#d5d6e6','#f7f7fc','#ffffff'],7,1); A(soft,'skin_warm',56,['#b9775c','#cc8e70','#dba284'],1,1)
    A(soft,'blank',57,['#e6e5ea','#f3f2f4','#fdfdfd'],1,1); A(soft,'glow',58,['#fff6da','#ffffff','#fff8e6'],1,1)
    A(fabric,'cloth_ink',60,'#3a3d55','#15161f'); A(fabric,'cloth_scarf',61,'#c2243c','#5a0d20'); A(fabric,'cloth_cream',62,'#f0e6d4','#a8968c',trim='#7d2f49')
    A(fabric,'cloth_rose',63,'#d9788f','#7a3250',trim='#f3dfcf',pattern='flower',pc='#fbe9e4'); A(fabric,'cloth_night',64,'#38407c','#151737',trim='#e2b85c',pattern='star',pc='#f4d98a')
    A(fabric,'cloth_check',65,'#6f7f6a','#343f3a',pattern='check',pc='#4b5b52'); A(fabric,'cloth_stripe',66,'#e9e2dc','#a09aa8',pattern='stripe',pc='#4c4468'); A(fabric,'cloth_teal',67,'#3d8f8c','#123c48',trim='#f0d9a8')
    A(fabric,'cloth_mourn',68,'#33283a','#0d0a12',trim='#8c2440'); A(fabric,'cloth_lilac',69,'#b9a4dc','#5f4f8c',trim='#fff2fa',pattern='flower',pc='#efe2ff'); A(fabric,'cloth_brown',71,'#7c5a44','#37261f')
    A(sky,'sky_hush','#1b1f3f','#6a4f78','#e0a58c',80,'#f0c4a8',400,(1450,210,46,'#fff0d8'),'town','#2a2440')
    A(sky,'sky_archive','#0b0d14','#1c2028','#5a4630',81,'#3a3230',0,None,'shelf','#14100f')
    A(sky,'sky_orchard','#080b26','#2a2460','#8a5a9c',82,'#5a4590',1600,(620,250,88,'#ffe9c4'),'tree','#120d2c')
    A(sky,'sky_cistern','#04090d','#0c262c','#2e7068',83,'#174046',0,None,'pillar','#071418')
    A(sky,'sky_blank','#ffffff','#f6f5f7','#e9e7ec',84,'#ffffff',0,None,'sketch','#999999')
    from multiprocessing import Pool
    global JOBS; JOBS=J
    with __import__('multiprocessing').get_context('fork').Pool(4) as p: p.map(run,range(len(J)))
def run(i): f,a,k=JOBS[i]; f(*a,**k)
if __name__=='__main__': main()
