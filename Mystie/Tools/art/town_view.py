"""python town_view.py out.png shot [width] : night picture of the town with fog, glow and sky"""
import os,sys,json;os.environ['NIGHT']='1'
import glob;from render import *;from anim import *;from meshlib import rot as mrot,tr,load as mload;import OpenEXR
import town
CY=lambda x:float(town.cy(x))
def who_at(who,clip,i,x,y,yaw):return dict(who=who,clip=clip,i=i,at=(x,y,float(yaw)))
SHOTS=dict(
 street=dict(eye=(-2860,CY(-2860)-110,190),at=(-1650,CY(-1650)-40,300),fov=70,cast=[who_at('mystie','idle',0,-2330,CY(-2330)-70,16),who_at('hoshi','idle',40,-2290,CY(-2290)+60,215)]),
 books=dict(eye=(-1130,CY(-1130)+300,165),at=(-1530,CY(-1530)-520,235),fov=66,cast=[who_at('mystie','idle',100,-1400,CY(-1400)-190,-70),who_at('hoshi','idle',36,-1510,CY(-1510)-175,-20)]),
 bridge=dict(eye=(640,-90,230),at=(3000,30,600),fov=66,cast=[who_at('mystie','run',3,1130,-50,0)]),
 square=dict(eye=(2010,-360,190),at=(3700,60,400),fov=84,cast=[who_at('mystie','attack',19,2500,-140,0)]),
 watcher=dict(eye=(-2130,CY(-2130)-150,150),at=(-1300,CY(-1300)+60,250),fov=62,cast=[who_at('mystie','idle',0,-1830,CY(-1830)-110,18)]),
 over=dict(eye=(-3000,-2600,3300),at=(900,0,0),fov=62,cast=[]))
EXTRA=[]          # lights that move
def go(out,name,W=960,spp=10):
    c=SHOTS[name];H=int(W*9/16);reset();eye,at=np.array(c['eye'],float),np.array(c['at'],float)
    for f in glob.glob(town.OUT+'/*.msh'):add(mload(f))
    if name=='watcher':add(mload(town.OUT+'/../watcher.msh'),tr(-330,CY(-330)-130,0)@mrot('z',180))
    for a in c['cast']:
        r=get(a['who']);fr=bake(r,a['clip'])[a['i']];O=r.skin(fr[1],fr[2],fr[4]);h=fr[4].get('sword_hard',1)<.5;x,y,yaw=a['at'];z=0
        if 1060<x<1900:z=118*sin(pi*(x-1060)/840)**1.15
        elif x>1900 or abs(y-CY(x))>376:z=1
        O={k:(v if 'face' not in k else v) for k,v in O.items() if not(h and k.startswith('hard:'))};add(O,tr(x-fr[5],y,z+14*(x>1060 or abs(y-CY(x))>376))@mrot('z',yaw))
    LG=json.load(open(HERE+'/../../Content/Raw/town.json'))['lights']
    for l in LG:light('POINT',l['at'],l['power']*6.,l['color'],l['radius']/100)
    light('SUN',(-900,-1500,1700),.42,(.50,.66,1.))
    s=bpy.context.scene;import addon_utils;addon_utils.enable('cycles',default_set=True);s.render.engine='CYCLES';y=s.cycles;y.samples=spp;y.use_denoising=True;y.max_bounces=4;y.diffuse_bounces=1;y.glossy_bounces=2;y.transparent_max_bounces=12;y.sample_clamp_indirect=3;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('THREADS','1'))
    w=bpy.data.worlds.new('w');w.use_nodes=True;b=w.node_tree.nodes.get('Background');b.inputs[0].default_value=(.10,.16,.34,1);b.inputs[1].default_value=.55;s.world=w
    k=bpy.data.cameras.new('c');k.angle=radians(c['fov']);k.clip_end=5000;o=bpy.data.objects.new('c',k);v3=lambda p:Vector((p[0]/100,-p[1]/100,p[2]/100));o.location=v3(eye);o.rotation_euler=(v3(at)-v3(eye)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);s.camera=o
    s.render.resolution_x,s.render.resolution_y=W,H;s.view_layers[0].use_pass_z=True;im=s.render.image_settings
    if hasattr(im,'media_type'):im.media_type='MULTI_LAYER_IMAGE'
    im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32';fn=out[:-4]+'.exr';s.render.filepath=fn;s.render.film_transparent=True;bpy.ops.render.render(write_still=True)
    read=lambda:{n.split('.')[-1]:p.pixels.astype(float) for n,p in OpenEXR.File(fn,separate_channels=True).channels().items()};ch=read();C=np.stack([ch[q] for q in 'RGB'],2);al=np.clip(ch['A'],0,1)[...,None]
    m=bpy.data.materials.new('dist');m.use_nodes=True;n=m.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');q=n.nodes.new('ShaderNodeCameraData');p=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(q.outputs['View Distance'],e.inputs['Strength']);n.links.new(e.outputs[0],p.inputs[0])
    s.view_layers[0].material_override=m;y.samples=1;y.use_denoising=False;y.filter_width=.01;y.max_bounces=0;s.render.film_transparent=True;bpy.ops.render.render(write_still=True);ch=read();D=np.where(ch['A']>.5,ch['R']*100,1e6)
    np.savez_compressed(out[:-4]+'.npz',C=C.astype('f4'),al=al.astype('f4'),D=D.astype('f4'));os.remove(fn);grade(out,name)
def grade(out,name):
    from PIL import Image;from scipy.ndimage import gaussian_filter as gf,zoom
    c=SHOTS[name];Z=np.load(out[:-4]+'.npz');C,al,D=Z['C'].astype(float),Z['al'].astype(float),Z['D'].astype(float);H,W=D.shape;eye,at=np.array(c['eye'],float),np.array(c['at'],float);LG=json.load(open(HERE+'/../../Content/Raw/town.json'))['lights']+EXTRA
    f=unit(at-eye);r=unit(np.cross(A(0,0,1),f));u=np.cross(f,r);t=tan(radians(c['fov'])/2);X,Y=np.meshgrid((np.arange(W)+.5)/W*2-1,(1-(np.arange(H)+.5)/H*2)*H/W);d=f+X[...,None]*t*r+Y[...,None]*t*u;ln=np.linalg.norm(d,axis=2);d/=ln[...,None];far=(D>4e5)|(al[...,0]<.02);D=np.where(far,3e4,D)
    # sky: deep blue to fog colour, stars, a big moon
    el=np.clip(d[...,2],0,1);FOG=np.array([.016,.036,.088]);sky=FOG*1.5*np.exp(-el*4.2)[...,None]+np.array([.012,.017,.055])*(1-np.exp(-el*4))[...,None];R=np.random.default_rng(2)
    st=R.normal(size=(1100,3));st[:,2]=abs(st[:,2]);st/=np.linalg.norm(st,axis=1)[:,None];sz=R.pareto(1.6,1100)
    for p,q in zip(st,sz):
        k=p@f
        if k>.1:
            x=(p@r)/k/t;y_=(p@u)/k/t;i=int((x+1)/2*W);j=int((1-y_*W/H)/2*H)
            if 1<i<W-2 and 1<j<H-2:b=min(.10+.12*q,1.3)*(1-np.exp(-el[j,i]*7));sky[j,i]+=b;[sky.__setitem__((j+a,i+e),sky[j+a,i+e]+b*.22) for a,e in((1,0),(-1,0),(0,1),(0,-1))]
    mo=unit(A(.80,.42,.62));an=np.degrees(np.arccos(np.clip(d@mo,-1,1)));m_=np.clip((3.6-an)/.12,0,1);q=np.sin(d[...,1]*90+3*np.sin(d[...,2]*70))*np.sin(d[...,2]*110);sky+=(m_*(.85+.10*q))[...,None]*np.array([1.,.97,.86])+(np.exp(-an/5)*.12)[...,None]*np.array([.6,.75,1.])
    C=C+sky*(1-al)
    # fog that lies thick near the ground
    a,h=1/6000.,420.;dz=d[...,2]*D;q=np.where(abs(dz)<1,1.,(1-np.exp(-np.clip(dz/h,-6,60)))/np.where(abs(dz)<1,1,dz/h));T=np.exp(-a*np.exp(-eye[2]/h*.6)*q*D-D/42000.);T=np.where(far,T**.55,T)
    s=3;ds=d[::s,::s];Dd=np.minimum(gf(D,.8)[::s,::s],9000);gl=np.zeros(ds.shape)
    for l in LG:                      # light hanging in the fog around every lamp
        v=np.array(l['at'])-eye;b=ds@v;c_=np.sqrt(np.maximum(v@v-b*b,0)+(l['radius']*1.4+16)**2);I=(np.arctan((Dd-b)/c_)+np.arctan(b/c_))/c_;gl+=(I*l['power']*np.exp(-np.linalg.norm(v)/5200.))[...,None]*np.array(l['color'])
    gl=np.stack([zoom(gl[...,i],(H/gl.shape[0],W/gl.shape[1]),order=1) for i in range(3)],2)
    C=C*T[...,None]+FOG*(1-T)[...,None]*1.5+gl*.026
    br=np.maximum(C-1.0,0);C+=sum(gf(br,(W*k,W*k,0))*w for k,w in((.003,.25),(.012,.16),(.035,.10)))
    C=C*1.75;C=np.clip((C*(2.51*C+.03))/(C*(2.43*C+.59)+.14),0,1);C=C**(1/2.2)
    g=C.mean(2,keepdims=True);C=g+(C-g)*1.16;vg=1-.26*np.clip((X**2+(Y*W/H)**2)/2,0,1)**1.4;Image.fromarray((np.clip(C*vg[...,None],0,1)*255).astype('uint8')).save(out)
if __name__=='__main__':
    if len(sys.argv)>3 and sys.argv[3]=='grade':grade(sys.argv[1],sys.argv[2])
    else:go(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 960,int(os.environ.get('SPP','10')))
