"""Brings Mystie, the Guest and the town into Unreal, makes their materials and the level. Safe to run again:
Tools > Execute Python Script > Content/Python/mystie_setup.py"""
import os
import unreal

RAW = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_content_dir()) + 'Raw/'
ROOT = '/Game/Mystie/'
EAL, MEL = unreal.EditorAssetLibrary, unreal.MaterialEditingLibrary
TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
MP = unreal.MaterialProperty
CEL = ('mystie', 'guest')
MOVES = {'Mystie': ('idle', 'run', 'attack', 'dodge', 'hurt', 'die'), 'Guest': ('idle', 'walk', 'attack', 'hurt', 'die')}


def task(filename, folder, name, options=None, factory=None):
    t = unreal.AssetImportTask()
    t.filename, t.destination_path, t.destination_name = filename, folder, name
    t.automated, t.replace_existing, t.save = True, True, True
    if factory:
        t.factory = factory
    if options:
        t.options = options
    return t


def textures():
    files = sorted(f for f in os.listdir(RAW + 'Textures') if f.endswith('.png'))
    jobs = [task(RAW + 'Textures/' + f, ROOT + 'Textures', f[:-4]) for f in files if not EAL.does_asset_exist(ROOT + 'Textures/' + f[:-4])]
    if jobs:
        TOOLS.import_asset_tasks(jobs)
    unreal.log('Mystie: %d pictures ready' % len(files))


def new_material(name):
    path = ROOT + 'Materials/' + name
    if EAL.does_asset_exist(path):
        m = EAL.load_asset(path)
        MEL.delete_all_material_expressions(m)
        return m
    return TOOLS.create_asset(name, ROOT + 'Materials', unreal.Material, unreal.MaterialFactoryNew())


def node(m, kind, x, y, **props):
    n = MEL.create_material_expression(m, getattr(unreal, 'MaterialExpression' + kind), x, y)
    for k, v in props.items():
        n.set_editor_property(k, v)
    return n


def custom(m, code, inputs, x=-300, y=0):
    """a few lines of shader code, with named inputs"""
    c = node(m, 'Custom', x, y, code=code, output_type=unreal.CustomMaterialOutputType.CMOT_FLOAT3)
    pins = []
    for k in inputs:
        p = unreal.CustomInput()
        p.set_editor_property('input_name', k)
        pins.append(p)
    c.set_editor_property('inputs', pins)
    for k, (n, out) in inputs.items():
        MEL.connect_material_expressions(n, out, c, k)
    return c


def finish(m):
    MEL.recompile_material(m)
    EAL.save_loaded_asset(m)


def picture_node(m):
    return node(m, 'TextureSampleParameter2D', -700, 0, parameter_name='Map', texture=EAL.load_asset(ROOT + 'Textures/cobble'))


def materials():
    unlit = unreal.MaterialShadingModel.MSM_UNLIT
    # people: drawn shading, one hard shadow edge, lit by the light the game works out for them
    m = new_material('M_Cel')
    m.set_editor_property('shading_model', unlit)
    m.set_editor_property('two_sided', True)
    m.set_editor_property('used_with_skeletal_mesh', True)
    c = custom(m, '''float3 n=normalize(N);float3 v=normalize(V);float s=smoothstep(.02,.07,dot(n,normalize(KD)));
float r=smoothstep(.62,.70,1.-dot(n,v))*smoothstep(-.1,.5,n.z+.25);
return T*(float3(.13,.15,.27)+KC*.1925+KC*s)+r*float3(.05,.08,.15)*(.35+T);''', {
        'T': (picture_node(m), 'RGB'), 'N': (node(m, 'VertexNormalWS', -700, 250), ''), 'V': (node(m, 'CameraVectorWS', -700, 350), ''),
        'KD': (node(m, 'VectorParameter', -700, 450, parameter_name='KeyDir', default_value=unreal.LinearColor(.3, -.4, .8, 0)), ''),
        'KC': (node(m, 'VectorParameter', -700, 650, parameter_name='KeyColor', default_value=unreal.LinearColor(.6, .5, .4, 0)), '')})
    MEL.connect_material_property(c, '', MP.MP_EMISSIVE_COLOR)
    finish(m)
    # the ink line round them: a thin shell turned inside out
    m = new_material('M_Ink')
    m.set_editor_property('shading_model', unlit)
    m.set_editor_property('used_with_skeletal_mesh', True)
    MEL.connect_material_property(node(m, 'Constant3Vector', -300, 0, constant=unreal.LinearColor(.004, .003, .006, 1)), '', MP.MP_EMISSIVE_COLOR)
    finish(m)
    # anything that shines by itself
    m = new_material('M_Shine')
    m.set_editor_property('shading_model', unlit)
    m.set_editor_property('two_sided', True)
    m.set_editor_property('used_with_skeletal_mesh', True)
    c = custom(m, 'return T*K;', {'T': (picture_node(m), 'RGB'), 'K': (node(m, 'ScalarParameter', -700, 250, parameter_name='Strength', default_value=1.5), '')})
    MEL.connect_material_property(c, '', MP.MP_EMISSIVE_COLOR)
    finish(m)
    # the town: real light from every lamp, plus the blue of the night sky
    m = new_material('M_Town')
    m.set_editor_property('two_sided', True)
    t = picture_node(m)
    MEL.connect_material_property(t, 'RGB', MP.MP_BASE_COLOR)
    MEL.connect_material_property(node(m, 'ScalarParameter', -300, 300, parameter_name='Roughness', default_value=.8), '', MP.MP_ROUGHNESS)
    c = custom(m, 'return T*float3(.10,.16,.34)*.55*(.75+.25*normalize(N).z)*1.25;', {'T': (t, 'RGB'), 'N': (node(m, 'VertexNormalWS', -700, 500), '')}, y=450)
    MEL.connect_material_property(c, '', MP.MP_EMISSIVE_COLOR)
    finish(m)
    # sword trail, sparks and paper: added on top of the picture
    m = new_material('M_Glow')
    m.set_editor_property('shading_model', unlit)
    m.set_editor_property('two_sided', True)
    m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_ADDITIVE)
    MEL.connect_material_property(node(m, 'VertexColor', -300, 0), '', MP.MP_EMISSIVE_COLOR)
    finish(m)
    # night sky: stars and a big moon
    m = new_material('M_Sky')
    m.set_editor_property('shading_model', unlit)
    m.set_editor_property('two_sided', True)
    c = custom(m, '''float3 v=-normalize(V);float e=saturate(v.z);float3 C=float3(.016,.036,.088)*1.5*exp(-e*4.2)+float3(.012,.017,.055)*(1.-exp(-e*4.));
float3 g=v*70.,i=floor(g),k=float3(12.99,78.23,37.72);
float r=frac(sin(dot(i,k))*43758.5453),a=frac(sin(dot(i+1.,k))*43758.5453),b=frac(sin(dot(i+2.,k))*43758.5453),d=frac(sin(dot(i+3.,k))*43758.5453);
if(r>.955){float3 o=normalize(i+.5+(float3(a,b,d)-.5)*.6);C+=smoothstep(.11+.10*b,0.,length(cross(v,o))*70.)*(.3+1.1*d)*(1.-exp(-e*7.));}
float q=degrees(acos(clamp(dot(v,normalize(float3(.80,.42,.62))),-1.,1.)));float moon=saturate((3.6-q)/.10);
C=lerp(C,float3(1.,.97,.86)*(.85+.10*sin(v.y*90.+3.*sin(v.z*70.))*sin(v.z*110.)),moon);return C+exp(-q/5.)*.12*float3(.6,.75,1.);''', {'V': (node(m, 'CameraVectorWS', -700, 0), '')})
    MEL.connect_material_property(c, '', MP.MP_EMISSIVE_COLOR)
    finish(m)


def skin(slot):
    """the material for one part, from the name it was given when it was drawn"""
    s = str(slot)
    s = s[2:] if s.startswith('M_') else s
    glow = s.endswith('#e') or s.endswith('_e')
    if glow:
        s = s[:-2]
    if s == 'ink_outline':
        return EAL.load_asset(ROOT + 'Materials/M_Ink')
    name = 'MI_' + s + ('_glow' if glow else '')
    path = ROOT + 'Materials/' + name
    parent = 'M_Shine' if glow else 'M_Cel' if s.startswith(CEL) or s == 'ink' else 'M_Town'
    mi = EAL.load_asset(path) if EAL.does_asset_exist(path) else TOOLS.create_asset(name, ROOT + 'Materials', unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
    MEL.set_material_instance_parent(mi, EAL.load_asset(ROOT + 'Materials/' + parent))
    pic = EAL.load_asset(ROOT + 'Textures/' + s)
    if pic:
        MEL.set_material_instance_texture_parameter_value(mi, 'Map', pic)
    else:
        unreal.log_warning('Mystie: no picture called ' + s)
    if glow:
        MEL.set_material_instance_scalar_parameter_value(mi, 'Strength', 4. if s.startswith(('lan_', 'lamp_')) else 1.5)
    elif parent == 'M_Town':
        MEL.set_material_instance_scalar_parameter_value(mi, 'Roughness', .06 if s == 'puddle' else .34 if s in ('cobble', 'plaza') else .45 if s == 'paving' or s.startswith('roof') else .25 if s == 'brass' else .8)
    EAL.save_loaded_asset(mi)
    return mi


def body(who):
    folder = ROOT + who
    if not EAL.does_asset_exist(folder + '/' + who):
        ui = unreal.FbxImportUI()
        for k, v in dict(import_mesh=True, import_as_skeletal=True, import_animations=True, import_materials=False, import_textures=False, create_physics_asset=False,
                         mesh_type_to_import=unreal.FBXImportType.FBXIT_SKELETAL_MESH, automated_import_should_detect_type=False).items():
            ui.set_editor_property(k, v)
        ui.skeletal_mesh_import_data.set_editor_property('normal_import_method', unreal.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS)
        TOOLS.import_asset_tasks([task(RAW + 'Fbx/' + who + '.fbx', folder, who, ui, unreal.FbxFactory())])
    mesh = EAL.load_asset(folder + '/' + who)
    if not isinstance(mesh, unreal.SkeletalMesh):
        raise RuntimeError(who + '.fbx did not come in as a skeletal mesh')
    slots = mesh.get_editor_property('materials')
    out = []
    for s in slots:
        s.set_editor_property('material_interface', skin(s.get_editor_property('imported_material_slot_name') or s.get_editor_property('material_slot_name')))
        out.append(s)
    mesh.set_editor_property('materials', out)
    EAL.save_loaded_asset(mesh)
    # the moves arrive with long names: give them short ones
    left = set(MOVES[who])
    for path in EAL.list_assets(folder, recursive=True):
        a = EAL.load_asset(path)
        if not isinstance(a, unreal.AnimSequence):
            continue
        name = a.get_name()
        for move in MOVES[who]:
            if name.lower().endswith(move):
                want = folder + '/' + who + '_' + move
                a.set_editor_property('force_root_lock', True)          # the rules move the body, not the clip
                EAL.save_loaded_asset(a)
                if a.get_path_name().split('.')[0] != want:
                    EAL.rename_asset(a.get_path_name().split('.')[0], want)
                left.discard(move)
    if left:
        raise RuntimeError('%s is missing the moves %s' % (who, sorted(left)))


def town():
    if not EAL.does_asset_exist(ROOT + 'Town/Town'):
        ui = unreal.FbxImportUI()
        for k, v in dict(import_mesh=True, import_as_skeletal=False, import_animations=False, import_materials=False, import_textures=False,
                         mesh_type_to_import=unreal.FBXImportType.FBXIT_STATIC_MESH, automated_import_should_detect_type=False).items():
            ui.set_editor_property(k, v)
        d = ui.static_mesh_import_data
        for k, v in dict(combine_meshes=True, auto_generate_collision=False, generate_lightmap_u_vs=False, transform_vertex_to_absolute=True,
                         normal_import_method=unreal.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS).items():
            d.set_editor_property(k, v)
        TOOLS.import_asset_tasks([task(RAW + 'Fbx/Town.fbx', ROOT + 'Town', 'Town', ui, unreal.FbxFactory())])
    mesh = EAL.load_asset(ROOT + 'Town/Town')
    if not isinstance(mesh, unreal.StaticMesh):
        raise RuntimeError('Town.fbx did not come in as one static mesh')
    for i, s in enumerate(mesh.get_editor_property('static_materials')):
        mesh.set_material(i, skin(s.get_editor_property('imported_material_slot_name')))
    EAL.save_loaded_asset(mesh)


def main():
    unreal.log('Mystie: setting up. This takes a few minutes the first time.')
    unreal.SystemLibrary.execute_console_command(None, 'Interchange.FeatureFlags.Import.FBX 0')      # use the classic FBX reader, whose settings are used here
    steps = [('pictures', textures), ('materials', materials), ('Mystie', lambda: body('Mystie')), ('the Guest', lambda: body('Guest')), ('the town', town)]
    with unreal.ScopedSlowTask(len(steps) + 1, 'Building Mystie') as bar:
        bar.make_dialog(False)
        for name, step in steps:
            bar.enter_progress_frame(1, 'Building Mystie: ' + name)
            step()
        bar.enter_progress_frame(1, 'Building Mystie: the level')
        level = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
        if EAL.does_asset_exist(ROOT + 'Maps/Town'):
            level.load_level(ROOT + 'Maps/Town')
        else:
            level.new_level(ROOT + 'Maps/Town')                     # empty on purpose: the game puts everything in when you press Play
            level.save_current_level()
    unreal.log('Mystie: ready. Press Play.')


if __name__ == '__main__':
    main()
