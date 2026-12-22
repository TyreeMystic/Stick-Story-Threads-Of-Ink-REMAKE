"""python export_town.py -> Content/Raw/Fbx/Town.fbx (one object per building), then reads it back"""
import glob,os;from render import *;from meshlib import load as mload;import town
HERE=town.HERE
reset();n0=0;O=[]
for f in sorted(glob.glob(town.OUT+'/*.msh'))+[town.OUT+'/../watcher.msh']:
    secs=mload(f);b=set(bpy.data.objects);add(secs);new=[o for o in bpy.data.objects if o not in b];nm=os.path.basename(f)[:-4]
    for o in bpy.context.selected_objects:o.select_set(False)
    for o in new:o.select_set(True)
    bpy.context.view_layer.objects.active=new[0]
    if len(new)>1:
        with bpy.context.temp_override(active_object=new[0],selected_editable_objects=new,selected_objects=new):bpy.ops.object.join()
    o=new[0];o.name='SM_'+nm;O.append(o);n0+=sum(len(p.vertices)-2 for p in o.data.polygons)
bb=lambda os_:np.array([[f(c) for c in zip(*[(o.matrix_world@Vector(v))[:] for o in os_ for v in o.bound_box])] for f in(min,max)])
B0=bb(O);names=sorted(o.name for o in O);fn=HERE+'/../../Content/Raw/Fbx/Town.fbx';bpy.ops.export_scene.fbx(filepath=fn,object_types={'MESH'},apply_unit_scale=True,mesh_smooth_type='FACE',path_mode='STRIP',add_leaf_bones=False,bake_anim=False)
reset();bpy.ops.import_scene.fbx(filepath=fn);Q=[o for o in bpy.data.objects if o.type=='MESH'];bpy.context.view_layer.update();n1=sum(len(p.vertices)-2 for o in Q for p in o.data.polygons)
print('objects',len(O),len(Q),'names ok',names==sorted(o.name for o in Q),'triangles',n0,n1,'biggest size error cm',round(float(abs(bb(Q)-B0).max()*100),3),'MB',round(os.path.getsize(fn)/1e6,1))
