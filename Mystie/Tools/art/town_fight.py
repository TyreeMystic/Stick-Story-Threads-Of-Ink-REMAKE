"""python town_fight.py outdir every offset [width] : Mystie against the first Guest, at night in the street by the toy shop"""
import os,sys;from town_view import *;import town_view as TV,guest_anim as G;from meshlib import Mesh;from anim import CUTS,CLIPS as MC,blade_at,bake as mbake,get as mget
X0=-1130.;BASE=tr(X0,CY(X0)+20,0)@mrot('z',float(town.ang(X0+60)));WALKN=84;START=165+4.2*WALKN
def script():            # who does what on every frame. hits stop time for a moment
    HOLD=[(WALKN+12+h,k) for h,k in((8,3),(18,3),(29,5))];gc=[];look=[];tx=START;C=G.CLIPS['guest']
    def play(clip,a,b,base,sgn=-1):
        for i in range(a,b):
            f,n,_=C[clip];c=dict(f((i%n)/n) if C[clip][2] else f(i));c['go']=base-4.2*(i-a) if clip=='walk' else base-float(c.get('tx',0));c.setdefault('le',(-.5,-.8,-.4));c.setdefault('re',(-.5,.8,-.4));c.setdefault('wind',0);c.setdefault('limp',0);c['tx']=0.;gc.append(c);look.append(G.look_of(clip,i))
        return gc[-1]['go']
    x=play('walk',0,WALKN,START);cut=[len(gc)];x=play('attack',0,20,x);cut.append(len(gc));x=play('hurt',0,10,x);cut.append(len(gc));x=play('hurt',0,11,x);cut.append(len(gc));x=play('die',0,90,x)
    for k in cut:                     # melt one move into the next over a few frames
        a=gc[k-1]
        for j,w in enumerate((.72,.40,.15)):
            c=gc[k+j]
            for n in c:
                if n!='go':c[n]=np.asarray(a[n],float)*w+np.asarray(c[n],float)*(1-w)
    N=len(gc);r=G.get();st={};cs=G._follow(lambda t:gc[int(t)],[0]*30+list(range(N)));fr=[(*G.solve_g(r,c,st),c) for c in cs][-N:]
    m=mget('mystie');idle=mbake(m,'idle');att=mbake(m,'attack');A0=WALKN+12;mf=[idle[(i-A0)%180] if i<A0 else att[i-A0] if i-A0<len(att) else idle[(i-A0-len(att))%180] for i in range(N)]
    order=[]
    for i in range(N):order+=[(i,0)]+[(i,h+1) for f,k in HOLD if f==i for h in range(k)]
    return dict(r=r,fr=fr,gc=gc,look=look,m=m,mf=mf,att=att,A0=A0,N=N,order=order,hits=[f for f,_ in HOLD])
def flat_star(at,eye,s,n,seed,tex,tint=(.5,.5,.5)):
    R=np.random.default_rng(seed);d=unit(eye-at);u=unit(np.cross(A(0,0,1),d));v=np.cross(d,u);P=[at]+[at+(u*cos(a)+v*sin(a))*s*(R.uniform(.75,1.35) if i%2==0 else .20) for i,a in enumerate(np.linspace(0,2*pi,2*n+1)[:-1])];m=Mesh();F=np.array([(0,1+i,1+(i+1)%(2*n)) for i in range(2*n)]);U=np.zeros((2*n+1,2));m.raw(tex,P,U,F,False,tint);m.raw(tex,P,U,F[:,::-1],False,tint);return m.flat()
W3=lambda p:BASE[:3,:3]@np.asarray(p,float)+BASE[:3,3]
CAM=dict(one=(W3((-330,-185,150)),W3((420,55,186)),52),two=(W3((90,-485,125)),W3((118,0,150)),64),end=(W3((20,-400,165)),W3((215,20,86)),58))
def cam_at(i,S_):return 'one' if i<WALKN+2 else 'two' if i<S_['A0']+76 else 'end'
BG=os.environ['S']+'/fightbg'      # first: python town_fight.py $S/fightbg 1000 <frame of each camera> <width>
def main():
    out,ev,off=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);W=int(sys.argv[4]) if len(sys.argv)>4 else 640;H=int(W*9/16)//2*2;os.makedirs(out,exist_ok=True);S_=script();print('frames',S_['N'],len(S_['order']))
    ids=[i for i in range(int(os.environ.get('FROM','0')),int(os.environ.get('TO',S_['N'])))][off::ev];cur=None;s=None;LG=json.load(open(HERE+'/../../Content/Raw/town.json'))['lights']
    for i in ids:
        nm=cam_at(i,S_);eye,at,fov=CAM[nm]
        if nm!=cur:                  # build the town once for each camera
            cur=nm;reset();MAT.clear();s=bpy.context.scene;import addon_utils;addon_utils.enable('cycles',default_set=True);SHOTS['f']=dict(eye=eye,at=at,fov=fov)
            for f in glob.glob(town.OUT+'/*.msh'):add(mload(f))
            for l in LG:
                if np.hypot(l['at'][0]-X0,l['at'][1]-BASE[1,3])<2300:light('POINT',l['at'],l['power']*6.,l['color'],l['radius']/100)
            light('SUN',(-900,-1500,1700),.42,(.50,.66,1.));s.render.engine='CYCLES';y=s.cycles;y.max_bounces=3;y.diffuse_bounces=1;y.glossy_bounces=1;y.transparent_max_bounces=12;y.sample_clamp_indirect=3;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('THREADS','1'));s.render.use_persistent_data=True
            w=bpy.data.worlds.new('w');w.use_nodes=True;b=w.node_tree.nodes.get('Background');b.inputs[0].default_value=(.10,.16,.34,1);b.inputs[1].default_value=.55;s.world=w;k=bpy.data.cameras.new('c');k.angle=radians(fov);k.clip_end=5000;o=bpy.data.objects.new('c',k);v3=lambda p:Vector((p[0]/100,-p[1]/100,p[2]/100));o.location=v3(eye);o.rotation_euler=(v3(at)-v3(eye)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);s.camera=o
            s.render.resolution_x,s.render.resolution_y=W,H;im=s.render.image_settings;im.media_type='MULTI_LAYER_IMAGE';im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32';s.render.film_transparent=True;keep=set(bpy.data.objects)
            def draw(fn,spp,box=None):
                R_=s.render;R_.use_border=box is not None;R_.use_crop_to_border=False
                if box:R_.border_min_x,R_.border_max_x,R_.border_min_y,R_.border_max_y=map(float,box)
                read=lambda:{n.split('.')[-1]:p.pixels.astype(float) for n,p in OpenEXR.File(fn,separate_channels=True).channels().items()};vl=s.view_layers[0];vl.material_override=None;y=s.cycles;y.samples=spp;y.use_denoising=True;y.filter_width=1.5;y.max_bounces=3;R_.filepath=fn;bpy.ops.render.render(write_still=True);ch=read();C=np.stack([ch[q] for q in 'RGB'],2);al=np.clip(ch['A'],0,1)[...,None]
                vl.material_override=dm;y.samples=1;y.use_denoising=False;y.filter_width=.01;y.max_bounces=0;bpy.ops.render.render(write_still=True);ch=read();os.remove(fn);return C,al,np.where(ch['A']>.5,ch['R']*100,1e6)
            dm=bpy.data.materials.new('dist');dm.use_nodes=True;n=dm.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');q=n.nodes.new('ShaderNodeCameraData');p=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(q.outputs['View Distance'],e.inputs['Strength']);n.links.new(e.outputs[0],p.inputs[0])
            if out==BG:
                C,al,D=draw(f'{BG}/{nm}.exr',20);np.savez(f'{BG}/{nm}_{W}.npz',C=C,al=al,D=D);continue
        elif out==BG:continue
        for o in set(bpy.data.objects)-keep:bpy.data.objects.remove(o,do_unlink=True)
        for me in [x for x in bpy.data.meshes if x.users==0]:bpy.data.meshes.remove(me)
        r,f=S_['r'],S_['fr'][i];MG=BASE@tr(S_['gc'][i]['go'],0,0)@mrot('z',180);face,glow=S_['look'][i];O=r.skin(f[1],f[2]);add({k.replace('guest_mask',face).replace('lan_gold#e',glow+'#e' if glow else 'guest_claw'):v for k,v in O.items()},MG)
        lp=MG[:3,:3]@(f[2]['lure']+f[1]['lure']@(r.tail['lure']-r.J['lure']))+MG[:3,3];TV.EXTRA=[]
        if glow:cl=(1,.70,.30) if glow=='lan_gold' else (1,.07,.10);light('POINT',lp+A(6,0,-3)*[-1,1,1],38,cl,.14);TV.EXTRA=[dict(at=lp.tolist(),power=16,color=cl,radius=14)]
        m,g=S_['m'],S_['mf'][i];h=g[4].get('sword_hard',1)<.5;j=i-S_['A0'];tx=0 if j<0 else S_['att'][-1][5] if j>=len(S_['att']) else 0;bl='mystie_face'+('_blink' if (i%150) in(20,21,22) else '')
        MM=BASE@tr(tx,0,0);add({k.replace('mystie_face',bl):v for k,v in m.skin(g[1],g[2],g[4]).items() if not(h and k.startswith('hard:'))},MM)
        for c in CUTS:
            if c[0]<j<=c[1]+2.5:
                f0=max(j-2.6,c[0]);t1=min(j,c[1]+.6)
                if t1-f0>.7:
                    PP,QQ=[],[]
                    for t in np.linspace(f0,t1,26):a,b_=blade_at(m,S_['att'],MC['mystie']['attack'][0],t);dr=unit(b_-a);PP.append(a+dr*20);QQ.append(a+dr*71)
                    PP,QQ=PP[::-1],QQ[::-1];n_=len(PP);GG=np.array([[p_+(q_-p_)*(1-(k_/(n_-1))**.8*.75),q_] for k_,(p_,q_) in enumerate(zip(PP,QQ))]);T_=Mesh();U=np.zeros((n_,2));[T_.surf('girl_white#e',GG,U,U,tint=(.34,.46,.62),flip=x) for x in(0,1)];add(T_.flat(),MM)
        for k_,hf in enumerate(S_['hits']):
            if hf<=i<hf+3:
                c=W3((S_['gc'][hf]['go']-38,-12,(150,138,128)[k_]));z=(1.,.8,.5,.25)[i-hf]*(1.35 if k_==2 else 1);add(flat_star(c,eye,60*z,8,k_*9+i,'lan_gold#e'));add(flat_star(c+unit(eye-c)*3,eye,27*z,7,k_*9+i+50,'girl_white#e'));light('POINT',c+unit(eye-c)*30,70*z,(1,.7,.35),.1)
        # only the part of the picture round the fighters is drawn again; the rest comes from the still background
        dy=set(bpy.data.objects)-keep;pts=np.concatenate([np.array([o.matrix_world@Vector(c) for c in o.bound_box]) for o in dy if o.type=='MESH'])*[100,-100,100]
        f_=unit(at-eye);r_=unit(np.cross(A(0,0,1),f_));u_=np.cross(f_,r_);t_=tan(radians(fov)/2);v=pts-eye;z=np.maximum(v@f_,20);px=(v@r_/z/t_+1)/2;py=(v@u_/z/t_*W/H+1)/2;mg=.045;bx=[max(px.min()-mg,0),min(px.max()+mg,1),max(py.min()-mg*1.6,0),min(py.max()+mg*1.6,1)]
        C,al,D=draw(f'{out}/{i:03}.exr',int(os.environ.get('SPP','4')),bx);Z=np.load(f'{BG}/{nm}_{W}.npz');X,Y=np.meshgrid((np.arange(W)+.5)/W,1-(np.arange(H)+.5)/H);ft=.03
        e=np.minimum.reduce([(X-bx[0]) if bx[0]>0 else X*0+1,(bx[1]-X) if bx[1]<1 else X*0+1,(Y-bx[2]) if bx[2]>0 else X*0+1,(bx[3]-Y) if bx[3]<1 else X*0+1]);k=np.clip((e-.006)/ft,0,1)[...,None]
        D=np.where(k[...,0]>.02,D,Z['D']);C=C*k+Z['C']*(1-k);al=al*k+Z['al']*(1-k);np.savez(f'{out}/{i:03}.npz',C=C,al=al,D=D);grade(f'{out}/{i:03}.png','f');os.remove(f'{out}/{i:03}.npz')
if __name__=='__main__':main()
