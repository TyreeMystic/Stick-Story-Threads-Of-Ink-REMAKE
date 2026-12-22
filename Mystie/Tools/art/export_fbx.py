"""python export_fbx.py who : writes <Who>.fbx (mesh + skeleton + every move) for Unreal, then reads it back to check it.
Unreal: drag the FBX into the Content Browser, tick Skeletal Mesh and Import Animations."""
import sys,bpy;from anim import *;from mathutils import Matrix,Vector
import addon_utils;addon_utils.enable('io_scene_fbx',default_set=True)
who=sys.argv[1]
if who=='guest':from guest_anim import *
r=get(who);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.scale_length=.01;sc.render.fps=FPS     # one unit = one cm, like Unreal
M=np.diag([1.,-1,1]);V=lambda p:Vector((float(p[0]),-float(p[1]),float(p[2])))
ar=bpy.data.armatures.new(who.title());ob=bpy.data.objects.new('Armature',ar);sc.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;bpy.ops.object.mode_set(mode='EDIT')
for n in r.order:
    b=ar.edit_bones.new(n);b.head=V(r.J[n]);b.tail=V(r.tail[n])
    if r.par[n]:b.parent=ar.edit_bones[r.par[n]]
bpy.ops.object.mode_set(mode='OBJECT')
# one mesh, one material slot per texture
Ps,Fs,Us,Ns,Ws,Mi,mats,o=[],[],[],[],[],[],[],0
for n,(P,N,U,C,F) in r.secs.items():
    t=n.split(':')[-1].replace('#o','_outline')
    if t not in mats:mats.append(t)
    Ps.append(P@M);Ns.append(N@M);Fs.append(F[:,::-1]+o);Us.append(U);Ws.append(r.W[n]);Mi+=[mats.index(t)]*len(F);o+=len(P)
P,F,U,N,W=map(np.concatenate,(Ps,Fs,Us,Ns,Ws));me=bpy.data.meshes.new(who);me.from_pydata(P.tolist(),[],F.tolist());uv=me.uv_layers.new();u=U[F.reshape(-1)].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.ravel().astype('f4'))
for t in mats:me.materials.append(bpy.data.materials.new('M_'+t))
me.polygons.foreach_set('material_index',np.array(Mi,'i4'));me.shade_smooth();me.normals_split_custom_set_from_vertices(N.tolist())
mo=bpy.data.objects.new('SK_'+who.title(),me);sc.collection.objects.link(mo);mo.parent=ob;mo.modifiers.new('a','ARMATURE').object=ob
for i,n in enumerate(r.order):
    g=mo.vertex_groups.new(name=n);w=np.round(W[:,i],3)
    for x in np.unique(w[w>0]):g.add(np.where(w==x)[0].tolist(),float(x),'REPLACE')
ob.animation_data_create();chk={}
for pb in ob.pose.bones:pb.rotation_mode='QUATERNION'
for clip in CLIPS[who]:
    fr=bake(r,clip);ac=bpy.data.actions.new(clip);ac.use_fake_user=True;ob.animation_data.action=ac;n=len(fr)
    if CLIPS[who][clip][2]:fr=fr+fr[:1]        # a loop ends on the frame it started with
    for i,f in enumerate(fr):
        for b in r.order:
            pb=ob.pose.bones[b];B=np.array(pb.bone.matrix_local)[:3,:3];q=Matrix((B.T@M@f[0].get(b,I3)@M@B).tolist()).to_quaternion()
            if i and q.dot(pb.rotation_quaternion)<0:q.negate()
            pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=i)
            if b=='pelvis':pb.location=Vector((B.T@M@f[3]).tolist());pb.keyframe_insert('location',frame=i)
            if b=='root':pb.location=Vector((B.T@M@A(f[5],0,0)).tolist());pb.keyframe_insert('location',frame=i)
            if b in f[4]:pb.scale=(f[4].get(b,1.),)*3;pb.keyframe_insert('scale',frame=i)
    k=n//3;chk[clip]=(k,r.skin(fr[k][1],fr[k][2],fr[k][4]))
def err():
    e=[]
    for clip,(k,O) in chk.items():
        a=[x for x in bpy.data.actions if x.name.split('|')[-1]==clip or x.name.split('|')[1:2]==[clip]][0];A_=[x for x in bpy.data.objects if x.type=='ARMATURE'][0];A_.animation_data.action=a
        if a.slots and A_.animation_data.action_slot is None:A_.animation_data.action_slot=a.slots[0]
        off=a.frame_range[0];sc_=bpy.context.scene;sc_.frame_set(int(round(k+off)));m=[x for x in bpy.data.objects if x.type=='MESH'][0].evaluated_get(bpy.context.evaluated_depsgraph_get());q=np.array([m.matrix_world@v.co for v in m.data.vertices])
        t=np.concatenate([x[0] for x in O.values()])@M;s_=np.ptp(t,0).max()/np.ptp(q,0).max();e.append((clip,round(float(np.linalg.norm(q*s_-t,axis=1).max()),2),round(s_,3)))
    return e
print(who,'in Blender: worst vertex error cm',err());fn=f'{HERE}/../../Content/Raw/Fbx/{who.title()}.fbx';os.makedirs(os.path.dirname(fn),exist_ok=True)
sc.frame_start,sc.frame_end=0,72
bpy.ops.export_scene.fbx(filepath=fn,object_types={'ARMATURE','MESH'},add_leaf_bones=False,bake_anim=True,bake_anim_use_all_actions=True,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,mesh_smooth_type='OFF',use_armature_deform_only=False,axis_forward='-Z',axis_up='Y')
if len(sys.argv)>2:                # python export_fbx.py who web_folder : the same thing for the browser version
    addon_utils.enable('io_scene_gltf2',default_set=True);sc.unit_settings.scale_length=1;ob.animation_data.action=None
    for pb in ob.pose.bones:pb.location=(0,0,0);pb.rotation_quaternion=(1,0,0,0);pb.scale=(1,1,1)
    bpy.ops.export_scene.gltf(filepath=f'{sys.argv[2]}/{who}.glb',export_format='GLB',export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=False,export_image_format='NONE',export_yup=True,export_skins=True,export_def_bones=False)
bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('io_scene_fbx',default_set=True);bpy.ops.import_scene.fbx(filepath=fn)
q=[x for x in bpy.data.objects if x.type=='ARMATURE'][0];bpy.context.view_layer.objects.active=q;bpy.ops.object.mode_set(mode='EDIT')
for b in q.data.edit_bones:b.use_connect=False      # Blender's reader glues a bone that sits straight above its parent, and then ignores its movement
bpy.ops.object.mode_set(mode='OBJECT');print(who,'read back:',len([x for x in bpy.data.armatures][0].bones),'bones,',[x.name for x in bpy.data.actions],round(os.path.getsize(fn)/1e6,1),'MB; error',err())
