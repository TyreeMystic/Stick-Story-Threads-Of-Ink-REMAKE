"""python export_game.py : writes the numbers the game rules need (Source/Mystie/MystieData.h), and the town and pictures for the browser version (Web/)."""
import json,os,glob,struct;import numpy as np;from PIL import Image;from meshlib import load;import town
from anim import M_ATT,OUT as ANIM
HERE=town.HERE;WEB=HERE+'/../../Web';J=json.load(open(HERE+'/../../Content/Raw/town.json'));TX=HERE+'/../../Content/Raw/Textures/'
def data():
    f=lambda a:'{'+','.join(f'{float(x):.1f}f' for x in a)+'}'
    L=['// Written by Tools/art/export_game.py. Do not edit by hand.','#pragma once','namespace Mystie {']
    S=[s for s in J['solids'] if s['size'][2]>31 and s['at'][2]-s['size'][2]/2<150];L.append(f'struct FBox2 {{ float X,Y,Yaw,HX,HY,Top; }};\nstatic const int NumSolids={len(S)};\nstatic const FBox2 Solids[]={{'+',\n'.join('{'+','.join(f'{v:.3f}f' for v in(s['at'][0],s['at'][1],np.radians(s['yaw']),s['size'][0]/2,s['size'][1]/2,s['at'][2]+s['size'][2]/2))+'}' for s in S)+'};')
    for n,who,c in(('MystieAttackTravel','mystie','attack'),('GuestAttackTravel','guest','attack'),('GuestHurtTravel','guest','hurt'),('GuestDieTravel','guest','die')):t=np.load(f'{ANIM}/{who}_{c}.npz')['travel'];L.append(f'static const int {n}Num={len(t)};\nstatic const float {n}[]={f(t)};')
    L.append(f'struct FLamp {{ float X,Y,Z,R,G,B,Power; }};\nstatic const int NumLamps={len(J["lights"])};\nstatic const FLamp Lamps[]={{'+',\n'.join('{'+','.join(f'{float(v):.3f}f' for v in(*l['at'],*l['color'],l['power']))+'}' for l in J['lights'])+'};')
    from anim import get;m=get('mystie');b=[p-m.J['sword_hard'] for p in m.blade];L.append('static const float Blade[2][3]={'+','.join('{'+','.join(f'{float(v):.3f}f' for v in p)+'}' for p in b)+'};        // hilt end and tip of the sword, measured from its bone')
    open(HERE+'/../../Source/Mystie/MystieData.h','w').write('\n'.join(L)+'\n}\n')
def lit(P,N):                  # light from every lamp, the moon and the sky, like the preview pictures
    E=np.array([.10,.16,.34])*.55*(.75+.25*N[:,2:3])*1.25;m=np.array([-900,-1500,1700.]);m/=np.linalg.norm(m);E=E+.30*np.array([.5,.66,1])/np.pi*np.clip(N@m,0,1)[:,None]
    for l in J['lights']:
        d=np.array(l['at'])-P;r=np.linalg.norm(d,axis=1);k=r<1500
        if not k.any():continue
        c=np.clip((N[k]*d[k]).sum(1)/r[k]*.85+.15,0,1);E[k]+=(l['power']*6*c/(39.5*np.maximum(r[k]/100,.7)**2)*np.clip((1500-r[k])/500,0,1))[:,None]*np.array(l['color'])
    return E
def put(n,b):import base64;open(f'{WEB}/{n}_data.json','w').write('{"data":"'+base64.b64encode(b).decode()+'"}')
def web():
    os.makedirs(WEB+'/tex',exist_ok=True);G={};used=set()
    for fn in sorted(glob.glob(town.OUT+'/*.msh')):
        for k,(P,N,U,C,F) in load(fn).items():
            t=k.split(':')[-1];used.add(t.split('#')[0]);T=P[F].mean(1);b=np.floor((T[:,0]+3500)/1700).astype(int)
            for q in np.unique(b):
                f=F[b==q];u,i=np.unique(f,return_inverse=True);G.setdefault((t,int(q)),[]).append((P[u],N[u],U[u],C[u],i.reshape(-1,3)))
    H=[];B=b''
    for (t,q),L in sorted(G.items()):
        o=0;Fs=[]
        for x in L:Fs.append(x[4]+o);o+=len(x[0])
        P,N,U,C=(np.concatenate([x[i] for x in L]) for i in range(4));F=np.concatenate(Fs)
        if '#e' in t:E=C[:,:3]
        else:E=C[:,:3]*lit(P,N)
        gr=(N[:,2]>.97)&(P[:,2]<140)&t.startswith(('paving','cobble','plaza','puddle','grass'));E[gr]=C[gr,:3]      # the ground takes its light from the picture below
        c=(np.clip(np.sqrt(E/4.),0,1)*255).round().astype('u1');c=np.c_[c,np.where(gr,255,0).astype('u1')]
        lo,hi=U.min(0),U.max(0);H.append(dict(tex=t,at=len(B),nv=len(P),ni=int(F.size),box=[*P.min(0).round(1).tolist(),*P.max(0).round(1).tolist()]));B+=P[:,[0,2,1]].astype('<f4').tobytes()+U.astype('<f4').tobytes()+c.tobytes()+F[:,::-1].astype('<u4').tobytes()
    import gzip;put('town',gzip.compress(B,9,mtime=0))
    # light on the ground, seen from above: 8 cm a pixel. The fighters are lit by it too
    x=np.arange(-3500,4692,8.)+4;y=np.arange(-2048,2048,8.)+4;X,Y=np.meshgrid(x,y);P=np.stack([X.ravel(),Y.ravel(),np.full(X.size,8.)],1);E=np.concatenate([lit(p,np.tile([0,0,1.],(len(p),1))) for p in np.array_split(P,8)]).reshape(*X.shape,3);Image.fromarray((np.clip(np.sqrt(E/4),0,1)*255).round().astype('uint8')).save(WEB+'/tex/ground_light.png')
    from anim import get,CUTS;m=get('mystie');json.dump(dict(blade=[(p-m.J['sword_hard']).tolist() for p in m.blade],cuts=np.array(CUTS,dtype=object).tolist() if not isinstance(CUTS,dict) else CUTS,parts=H,lights=[dict(at=l['at'],color=l['color'],power=l['power'],kind=l['kind']) for l in J['lights']]),open(WEB+'/town.json','w'))
    for who in('mystie_0','guest'):used|={k.split(':')[-1].split('#')[0] for k in load(HERE+f'/../../Content/Raw/Meshes/{who}.msh')}
    used|={'guest_mask_angry','guest_mask_broken','lan_red','mystie_face_blink','mystie_blade','mystie_tsuka','mystie_metal','mystie_gold'};n=0
    for t in sorted(used):
        im=Image.open(TX+t+'.png').convert('RGB');fn=f'{WEB}/tex/{t}.webp';im.save(fn,quality=86,method=6);n+=os.path.getsize(fn)
    L,b={},b''
    for fn in sorted(glob.glob(WEB+'/tex/*')):d=open(fn,'rb').read();L[os.path.basename(fn)]=[len(b),len(d)];b+=d;os.remove(fn)
    h=json.dumps(L).encode();put('pictures',struct.pack('<I',len(h))+h+b);os.rmdir(WEB+'/tex')
    for who in('mystie','guest'):                 # made by export_fbx.py who ../../Web
        if os.path.exists(f'{WEB}/{who}.glb'):put(who,gzip.compress(open(f'{WEB}/{who}.glb','rb').read(),9,mtime=0));os.remove(f'{WEB}/{who}.glb')
    print(len(H),'parts',round(len(B)/1e6,1),'MB town;',len(used),'pictures',round(n/1e6,1),'MB')
if __name__=='__main__':data();web()
