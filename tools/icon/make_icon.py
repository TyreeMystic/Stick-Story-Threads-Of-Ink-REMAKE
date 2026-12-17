import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(7); np.random.seed(7)
S=2048; OUT=1024
def P(x,y): return (x*S,y*S)
def lerp(a,b,t): return a+(b-a)*t
def mix(c1,c2,t): return tuple(int(lerp(a,b,t)) for a,b in zip(c1,c2))
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def L(): return Image.new('RGBA',(S,S),(0,0,0,0))
yy,xx=np.mgrid[0:S,0:S]/S

# ---------- background: night, warm glow in the top right ----------
gx,gy=0.80,0.17
d=np.sqrt((xx-gx)**2+(yy-gy)**2)
t=np.clip(d/0.95,0,1)[...,None]
col=np.array([16,10,28])*t+np.array([96,34,62])*(1-t)
w=np.exp(-(d/0.30)**2)[...,None];col=col*(1-w)+np.array([255,170,90])*w
w2=np.exp(-(d/0.16)**2)[...,None];col=col*(1-w2*0.6)+np.array([255,226,176])*w2*0.6
ang=np.arctan2(yy-gy,xx-gx)
nz=np.random.randn(S//4,S//4);nz=np.array(Image.fromarray(((nz*20+128).clip(0,255)).astype(np.uint8)).resize((S,S),Image.BICUBIC)).astype(float)-128
col+=nz[...,None]*0.16
bg=Image.fromarray(col.clip(0,255).astype(np.uint8),'RGB')
img=bg.convert('RGBA')

# ink pool at the bottom
ink=L();di=ImageDraw.Draw(ink)
for i in range(50):
    x=random.uniform(0.0,1.0);y=random.uniform(0.84,1.03);r=random.uniform(0.006,0.04)
    di.ellipse([P(x-r,y-r),P(x+r,y+r)],fill=(8,5,14,240))
for i in range(9):
    x=random.uniform(0.0,1.0);di.ellipse([P(x-0.13,0.96),P(x+0.13,1.16)],fill=(8,5,14,255))
img=Image.alpha_composite(img,ink.filter(ImageFilter.GaussianBlur(3)))

# wind streaks blowing from the light (top right) to the left
ws=L();dw=ImageDraw.Draw(ws)
for i in range(10):
    y0=random.uniform(0.15,0.75);x0=random.uniform(0.75,1.05);Ln=random.uniform(0.4,0.75);amp=random.uniform(0.01,0.025)
    pts=[P(x0-Ln*k/40, y0+0.08*(k/40)**1.5+amp*math.sin(k/40*math.pi*2)) for k in range(41)]
    dw.line(pts,fill=(255,236,214,int(random.uniform(35,80))),width=int(S*random.uniform(0.002,0.004)),joint='curve')
img=Image.alpha_composite(img,ws.filter(ImageFilter.GaussianBlur(2)))

# petals
PETALS=[(255,178,206),(255,204,222),(255,226,236),(248,150,186)]
def petal(im,x,y,size,rot,c,alpha=255):
    n=int(size*S*2.8)+6;pl=Image.new('RGBA',(n,n),(0,0,0,0));dp=ImageDraw.Draw(pl);cc=n/2;a=size*S;b=size*S*0.62
    def shape(sc):
        pts=[]
        for i in range(64):
            t=i/64*2*math.pi;px=a*sc*math.cos(t);py=b*sc*math.sin(t)*(0.55+0.45*(1+math.cos(t))/2)
            px-=a*sc*0.22*math.exp(-(min(abs(t),abs(2*math.pi-t))**2)/0.04);pts.append((cc+px,cc+py))
        return pts
    dp.polygon(shape(1),fill=c+(alpha,))
    dp.polygon([(cc+(p[0]-cc)*0.6-a*0.15,cc+(p[1]-cc)*0.45) for p in shape(1)],fill=mix(c,(255,246,250),0.6)+(int(alpha*0.85),))
    pl=pl.rotate(rot,resample=Image.BICUBIC);im.alpha_composite(pl,(int(x*S-cc),int(y*S-cc)))
back=L()
for i in range(16):
    t=random.random();petal(back,lerp(0.98,0.02,t)+random.uniform(-0.05,0.05),lerp(0.16,0.70,t)+random.uniform(-0.1,0.1),random.uniform(0.010,0.017),random.uniform(0,360),random.choice(PETALS),int(random.uniform(120,190)))
img=Image.alpha_composite(img,back.filter(ImageFilter.GaussianBlur(5)))

# ---------- Yellow: no neck — the head sits right on the body ----------
YEL=hexc('#f7d21a');YEL_D=(186,138,6);YEL_L=(255,246,170);OUT_=(12,8,18)
NAVY=hexc('#1c2d8f');NAVY_D=(10,16,58);NAVY_L=(72,106,216);NAVY_HL=(150,178,255)
hx,hy,ro=0.44,0.40,0.245;th=0.105;ri=ro-th
top=(hx+0.012,hy+ro-0.004)                       # where body meets head
hip=(hx+0.08,1.35)
# front arm reaches up toward the light, back arm swings down behind
fe=(hx+0.30,0.86);fh=(hx+0.47,0.64)
be=(hx-0.31,0.90);bh=(hx-0.29,1.22)
def tline(d,a,b,w,fill):
    d.line([P(*a),P(*b)],fill=fill,width=int(w*S));r=w*S/2
    for q in (a,b):d.ellipse([q[0]*S-r,q[1]*S-r,q[0]*S+r,q[1]*S+r],fill=fill)
body=L();db=ImageDraw.Draw(body)
sh=(top[0]+0.015,top[1]+0.07)                     # shoulders sit just under the head
for (w,c) in ((0.118,YEL),):
    tline(db,top,hip,w,c)
    tline(db,sh,be,w*0.9,c);tline(db,be,bh,w*0.9,c)
for (w,c) in ((0.118,YEL),):     # front arm drawn over the body
    tline(db,sh,fe,w*0.9,c);tline(db,fe,fh,w*0.9,c)
bm=body.split()[3]
kb=np.clip(((xx-0.5)*0.7-(yy-0.4)*0.7)*1.2+0.5,0,1)
bl_=np.zeros((S,S,4));bl_[...,:3]=np.array(YEL_L)*kb[...,None]+np.array(YEL_D)*(1-kb[...,None]);bl_[...,3]=np.abs(kb-0.5)*2*120
blI=Image.fromarray(bl_.astype(np.uint8),'RGBA');blI.putalpha(ImageChops.multiply(blI.split()[3],bm))
body=Image.alpha_composite(body,blI)
img_pre=img
img=Image.alpha_composite(img,body)

# ---------- scarf: wrapped right at the base of the head, tail whipping left on the wind ----------
def bez(p0,p1,p2,p3,t):
    u=1-t;return (u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1])
sc=L();ds=ImageDraw.Draw(sc)
wcx,wcy=top[0],top[1]-0.01
n=48;rx,ry,bh_=0.16,0.04,0.105
tp=[(wcx+rx*math.cos(math.pi*i/n),wcy-0.05+ry*math.sin(math.pi*i/n)) for i in range(n+1)]
bt=[(x,y+bh_) for x,y in tp]
for i in range(n):
    k=i/n;shd=0.45+0.25*math.sin(k*math.pi)+0.06*(1-k)
    ds.polygon([P(*tp[i]),P(*tp[i+1]),P(*bt[i+1]),P(*bt[i])],fill=mix(NAVY_D,NAVY_L,shd))
def bez(p0,p1,p2,p3,t):
    u=1-t;return (u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1])
def tail(p0,p1,p2,p3,w0,amp,freq,ph,shade=0.0,ds=None):
    N=260;cen=[bez(p0,p1,p2,p3,i/N) for i in range(N+1)]
    def nrm(i):
        a=cen[max(0,i-1)];b=cen[min(N,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;return (-dy/l,dx/l)
    # ripples grow toward the free end, like cloth catching the wind
    wave=[amp*(0.25+0.75*(i/N))*math.sin(i/N*math.pi*freq+ph) for i in range(N+1)]
    tw=[math.cos(i/N*math.pi*freq*0.8+ph*0.7) for i in range(N+1)]
    wid=[w0*(1-0.38*(i/N))*(1-min(1,(i/N)/0.35)*0.30*(1-abs(tw[i])))*(1 if i/N<0.86 else max(0.18,1-(i/N-0.86)/0.14*0.82)) for i in range(N+1)]
    Lp=[];Rp=[]
    for i in range(N+1):
        nx,ny=nrm(i);cx,cy=cen[i][0]+nx*wave[i],cen[i][1]+ny*wave[i];w=wid[i]/2
        Lp.append((cx+nx*w,cy+ny*w));Rp.append((cx-nx*w,cy-ny*w))
    for i in range(N):
        r=min(1,(i/N)/0.35);c=mix(NAVY_D,NAVY_L,max(0,min(1,0.52+r*0.24*tw[i]-0.06*(i/N)-shade)))
        (ds or tds).polygon([P(*Lp[i]),P(*Lp[i+1]),P(*Rp[i+1]),P(*Rp[i])],fill=c)
kx,ky=wcx-0.15,wcy+0.01
tl_=L();tds=ImageDraw.Draw(tl_)
tail((wcx-0.01,wcy),(wcx-0.26,wcy+0.08),(0.00,0.80),(0.07,0.22),0.135,0.035,3.6,2.83,ds=tds)   # starts behind the neck
tl_=tl_.filter(ImageFilter.GaussianBlur(1.3))
img=Image.alpha_composite(Image.alpha_composite(img_pre,tl_),body)                           # tail behind the character
sc=sc.filter(ImageFilter.GaussianBlur(1.3))
img=Image.alpha_composite(img,sc)

# ---------- head ring, lit from the top right ----------
hd=L();dh=ImageDraw.Draw(hd)
dh.ellipse([P(hx-ro,hy-ro),P(hx+ro,hy+ro)],fill=YEL+(255,))
k=np.clip(((xx-hx)*0.8-(yy-hy)*0.6)/ro*0.5+0.5,0,1)
lt=np.zeros((S,S,4));lt[...,:3]=np.array(YEL_L)*k[...,None]+np.array(YEL_D)*(1-k[...,None]);lt[...,3]=(np.abs(k-0.5)*2)**1.4*160
ring=Image.new('L',(S,S),0);dm=ImageDraw.Draw(ring);dm.ellipse([P(hx-ro,hy-ro),P(hx+ro,hy+ro)],fill=255);dm.ellipse([P(hx-ri,hy-ri),P(hx+ri,hy+ri)],fill=0)
ltI=Image.fromarray(lt.astype(np.uint8),'RGBA');ltI.putalpha(ImageChops.multiply(ltI.split()[3],ring))
hd=Image.alpha_composite(hd,ltI)                         # composite (keeps the ring solid)
hole=Image.new('L',(S,S),0);ImageDraw.Draw(hole).ellipse([P(hx-ri,hy-ri),P(hx+ri,hy+ri)],fill=255)
hd.paste(bg.convert('RGBA'),(0,0),hole)
rim=L();(lambda *a,**k:None)([P(hx-ro+0.016,hy-ro+0.016),P(hx+ro-0.016,hy+ro-0.016)],start=-95,end=5,fill=(255,250,222,120),width=int(S*0.03))
img=Image.alpha_composite(img,hd)
# glow catching the raised fist
gl=L();ImageDraw.Draw(gl).ellipse([P(fh[0]-0.06,fh[1]-0.06),P(fh[0]+0.06,fh[1]+0.06)],fill=(255,220,150,90))

# front petals
front=L()
for i in range(13):
    t=random.random();x=lerp(0.97,0.05,t)+random.uniform(-0.04,0.04);y=lerp(0.14,0.80,t)+random.uniform(-0.09,0.09)
    if abs(x-hx)<0.27 and abs(y-hy)<0.27:continue
    petal(front,x,y,random.uniform(0.016,0.026),random.uniform(0,360),random.choice(PETALS))
img=Image.alpha_composite(img,front)
bl=L();petal(bl,0.14,0.80,0.05,30,PETALS[1],210);petal(bl,0.90,0.62,0.036,-40,PETALS[0],180)
img=Image.alpha_composite(img,bl.filter(ImageFilter.GaussianBlur(14)))

# vignette, rounded badge
v=np.clip((np.sqrt((xx-0.5)**2+(yy-0.5)**2)-0.38)/0.45,0,1)**1.6
vg=np.zeros((S,S,4),np.uint8);vg[...,3]=(v*150).astype(np.uint8);img=Image.alpha_composite(img,Image.fromarray(vg,'RGBA'))
mask=Image.new('L',(S,S),0);ImageDraw.Draw(mask).rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.2),fill=255)
fin=Image.new('RGBA',(S,S),(0,0,0,0));fin.paste(img,(0,0),mask)
ImageDraw.Draw(fin).rounded_rectangle([6,6,S-7,S-7],radius=int(S*0.2)-6,outline=(255,214,150,90),width=10)
out=fin.resize((OUT,OUT),Image.LANCZOS)
out.save('/tmp/icon/icon_1024.png');out.resize((512,512),Image.LANCZOS).save('/tmp/icon/icon.png')
out.save('/tmp/icon/icon.ico',sizes=[(256,256),(128,128),(64,64),(48,48),(32,32),(16,16)])
pv=Image.new('RGBA',(1024+40+256+20+64+20+32+20,1024),(40,40,48,255));pv.paste(out,(0,0),out);x=1064
for s in (256,64,32):
    t=out.resize((s,s),Image.LANCZOS);pv.paste(t,(x,40),t);x+=s+20
pv.convert('RGB').save('/tmp/icon/preview.jpg',quality=92);print('ok')
