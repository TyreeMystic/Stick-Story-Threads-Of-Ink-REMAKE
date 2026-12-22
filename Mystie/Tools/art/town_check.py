"""Can the player walk from the start to the square? Also draws the map. python town_check.py map.png"""
import json,sys,os;import numpy as np;from math import *;from PIL import Image,ImageDraw,ImageFont;from scipy.ndimage import label
H=os.path.dirname(os.path.abspath(__file__));J=json.load(open(H+'/../../Content/Raw/town.json'));import town
c=10;x0,x1,y0,y1=-3500,5000,-2000,2000;X,Y=np.meshgrid(np.arange(x0,x1,c),np.arange(y0,y1,c));B=np.zeros(X.shape,bool)
for r_,B_ in((40,B),):
    for s in J['solids']:
        if s['at'][2]-s['size'][2]/2>200:continue
        if s['size'][2]<=31:continue      # steps
        t=radians(s['yaw']);dx,dy=X-s['at'][0],Y-s['at'][1];u,v=dx*cos(t)+dy*sin(t),-dx*sin(t)+dy*cos(t);B_|=(abs(u)<s['size'][0]/2+r_)&(abs(v)<s['size'][1]/2+r_)
B|=(X>1200)&(X<1760)&(abs(Y)>150)
L,n=label(~B);at=lambda p:L[int((p[1]-y0)/c),int((p[0]-x0)/c)];S,A=J['start'],J['arena']['at'];a=at(S);b=at((A[0]-400,A[1]));print('start to square walkable:',a==b and a>0,'| free floor',round((L==a).sum()*c*c/1e4),'m2 | leaks to map edge:',bool((L[0]==a).any() or (L[-1]==a).any() or (L[:,0]==a).any() or (L[:,-1]==a).any()))
W=[(min(X[L==a]),max(X[L==a])),(min(Y[L==a]),max(Y[L==a]))];print('reach x',W[0],'y',W[1])
need=sorted({k.split(':')[-1].split('#')[0] for m in town.build().values() for k in m.sec});miss=[k for k in need if not os.path.exists(f'{H}/../../Content/Raw/Textures/{k}.png')];print(len(need),'textures used, missing:',miss)
im=np.zeros((*B.shape,3),'uint8');im[:]=(28,32,52);im[L==a]=(150,146,150);im[(X>1200)&(X<1760)&(abs(Y)>185)]=(38,78,120);I=Image.fromarray(im).resize((B.shape[1]*2,B.shape[0]*2),0);d=ImageDraw.Draw(I);q=lambda x,y:((x-x0)/c*2,(y-y0)/c*2)
for s in J['solids']:
    if s['size'][2]>400:t=radians(s['yaw']);h=[(i*s['size'][0]/2,j*s['size'][1]/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];d.polygon([q(s['at'][0]+e*cos(t)-f*sin(t),s['at'][1]+e*sin(t)+f*cos(t)) for e,f in h],fill=(122,70,84),outline=(60,30,44))
for l in J['lights']:u,v=q(*l['at'][:2]);k=5 if l['kind']=='lamp' else 3;d.ellipse([u-k,v-k,u+k,v+k],fill=tuple(int(255*min(1,z*1.1)) for z in l['color']))
if len(sys.argv)>1:I.save(sys.argv[1])
