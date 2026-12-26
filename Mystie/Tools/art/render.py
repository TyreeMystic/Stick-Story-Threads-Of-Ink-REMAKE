"""Preview renderer (Blender's bpy, CPU). from render import shot"""
import bpy, os, numpy as np, math
from mathutils import Vector
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../Content/Raw/Textures')
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
MAT={}
def mat(name):
    base=name.split(':')[-1]
    if base in MAT and MAT[base].name in bpy.data.materials: return MAT[base]
    tex=base.split('#')[0];fl=base.split('#')[1] if '#' in base else ''
    m=bpy.data.materials.new(base);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{TEX}/{tex}.png',check_existing=True);t.interpolation='Linear'
    c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Col';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
    nt.links.new(t.outputs[0],x.inputs[6]);nt.links.new(c.outputs[0],x.inputs[7])
    if 'o' in fl:   # ink outline: inside-out hull, only its back wall is seen
        b=nt.nodes.new('ShaderNodeMixShader');g=nt.nodes.new('ShaderNodeNewGeometry');e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.004,.003,.006,1);tp=nt.nodes.new('ShaderNodeBsdfTransparent');nt.links.new(g.outputs['Backfacing'],b.inputs[0]);nt.links.new(e.outputs[0],b.inputs[1]);nt.links.new(tp.outputs[0],b.inputs[2])
    elif 'e' in fl: b=nt.nodes.new('ShaderNodeEmission');b.inputs[1].default_value=1.0 if tex.startswith('sky') else 1.5 if tex.startswith(('win_','shop_','clock')) else 4. if tex.startswith(('lan_','lamp_')) else 2.4;nt.links.new(x.outputs[2],b.inputs[0])
    elif tex.startswith(('mystie','girl','guest')):   # cel shading: one hard shadow edge
        b=nt.nodes.new('ShaderNodeAddShader');d=nt.nodes.new('ShaderNodeBsdfToon');d.inputs['Size'].default_value=.80;d.inputs['Smooth'].default_value=.02;e=nt.nodes.new('ShaderNodeEmission');k=nt.nodes.new('ShaderNodeMix');k.data_type='RGBA';k.blend_type='MULTIPLY';k.inputs[0].default_value=1;k.inputs[7].default_value=(.13,.15,.27,1) if os.environ.get('NIGHT') else (.40,.38,.55,1)
        nt.links.new(x.outputs[2],k.inputs[6]);nt.links.new(k.outputs[2],e.inputs[0]);nt.links.new(x.outputs[2],d.inputs[0]);nt.links.new(e.outputs[0],b.inputs[0]);nt.links.new(d.outputs[0],b.inputs[1])
    else: b=nt.nodes.new('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.25 if tex in('water','blade','brass') else .03 if tex=='puddle' else .34 if tex in('cobble','plaza') else .45 if tex=='paving' or tex.startswith('roof') else .8;nt.links.new(x.outputs[2],b.inputs['Base Color'])
    if os.environ.get('NIGHT') and b.type=='BSDF_PRINCIPLED' and tex!='puddle':      # the drawing also gives the surface its bumps
        u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.02;nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
    nt.links.new(b.outputs[0],o.inputs[0]);MAT[base]=m;return m
def add(secs,M=np.eye(4),name='o'):
    for k,(P,N,UV,C,F) in secs.items():
        P=P@M[:3,:3].T+M[:3,3];N=N@M[:3,:3].T;P=P*[.01,-.01,.01];N=N*[1,-1,1];F=np.asarray(F)[:,::-1]
        me=bpy.data.meshes.new(name);me.from_pydata(P.tolist(),[],F.tolist());uv=me.uv_layers.new();ix=F.reshape(-1);u=UV[ix].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.ravel().astype('f4'))
        ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',C.astype('f4').ravel());me.shade_smooth();me.normals_split_custom_set_from_vertices(N.tolist());me.materials.append(mat(k));ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
        if '#o' in k: ob.visible_shadow=False;ob.visible_diffuse=False
        if 'sky' in k: ob.visible_diffuse=False;ob.visible_shadow=False
def light(kind,loc,energy,col,size=1,rot=None):
    l=bpy.data.lights.new('l',kind);l.energy=energy;l.color=col
    if kind=='SUN': l.angle=.004
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l);o.location=(loc[0]/100,-loc[1]/100,loc[2]/100)
    if kind=='SUN': o.rotation_euler=(Vector((0,0,0))-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
    bpy.context.collection.objects.link(o)
def shot(fn,eye,at,fov=50,res=(960,540),amb=(.35,.37,.5),strength=1,spp=20,fog=None):
    s=bpy.context.scene
    import addon_utils; addon_utils.enable('cycles',default_set=True)
    s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=not os.environ.get('RAW');s.cycles.max_bounces=3;s.cycles.diffuse_bounces=0;s.cycles.transparent_max_bounces=12;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('THREADS','2'))
    w=bpy.data.worlds.new('w');w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(*amb,1);b.inputs[1].default_value=strength;s.world=w
    c=bpy.data.cameras.new('c');c.angle=math.radians(fov);c.clip_end=5000;o=bpy.data.objects.new('c',c);e=Vector((eye[0]/100,-eye[1]/100,eye[2]/100));a=Vector((at[0]/100,-at[1]/100,at[2]/100));o.location=e;o.rotation_euler=(a-e).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);s.camera=o
    s.render.resolution_x,s.render.resolution_y=res;s.view_settings.view_transform='Standard';s.render.filepath=os.path.abspath(fn);s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
