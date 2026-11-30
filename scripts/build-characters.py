#!/usr/bin/env python3
"""Rebuild CC0 portrait characters with Blender 4.3+ and pinned MPFB core data.

blender -b -t 4 --python scripts/build-characters.py -- --cache /tmp/portrait-characters --output dist/assets/characters
Downloads only official MakeHuman sources. The MPFB Python add-on is a build
 dependency (GPL); generated mesh/rig/texture data are CC0. See ASSET_LICENSES.md.
"""
import argparse, gzip, hashlib, json, math, pathlib, shutil, subprocess, sys, urllib.request, zipfile
import bpy
from mathutils import Vector, Matrix, Quaternion

REVISION = 'd9648f3257a0b9712281d466245f30d656250154'
ASSET_URL = 'https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip'
p = argparse.ArgumentParser()
p.add_argument('--cache', required=True)
p.add_argument('--output', required=True)
p.add_argument('--only', choices=['male', 'female'])
p.add_argument('--preview', action='store_true')
args = p.parse_args(sys.argv[sys.argv.index('--') + 1:])
CACHE = pathlib.Path(args.cache).resolve(); OUT = pathlib.Path(args.output).resolve()
CACHE.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)


def download(url, path):
    if not path.exists():
        print('Downloading', url, flush=True)
        urllib.request.urlretrieve(url, path)
    expected={'mpfb2.zip':'a40865ba247e1a1887df44c7f9f1dfa33c511275581997292d480a71d9144822','system-assets.zip':'b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107'}[path.name]
    if hashlib.sha256(path.read_bytes()).hexdigest()!=expected:
        raise RuntimeError('Source archive checksum mismatch: '+str(path))

source_zip = CACHE / 'mpfb2.zip'
source = CACHE / ('mpfb2-' + REVISION)
download('https://codeload.github.com/makehumancommunity/mpfb2/zip/' + REVISION, source_zip)
if not source.exists():
    with zipfile.ZipFile(source_zip) as z: z.extractall(CACHE)
pack = CACHE / 'system-assets.zip'; assets = CACHE / 'assets'
download(ASSET_URL, pack)
if not assets.exists():
    with zipfile.ZipFile(pack) as z: z.extractall(assets)
sys.path.insert(0, str(source / 'src'))
# Headless registration uses the same services as MPFB's official script samples.
# The temporary data path avoids changing the user's Blender extension settings.
original_extension_path = bpy.utils.extension_path_user
bpy.utils.extension_path_user = lambda module, **kw: str(CACHE / 'userdata') if module == 'mpfb' else original_extension_path(module, **kw)
import mpfb
addon = bpy.context.preferences.addons.new(); addon.module = 'mpfb'
mpfb.register()
from mpfb.services.humanservice import HumanService
from mpfb.services.targetservice import TargetService
from mpfb.services.exportservice import ExportService


def active(obj):
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def aim(rig, name, direction):
    bone = rig.pose.bones[name]
    current = bone.tail - bone.head
    delta = current.rotation_difference(Vector(direction).normalized())
    bone.matrix = Matrix.Translation(bone.head) @ delta.to_matrix().to_4x4() @ bone.matrix.to_3x3().to_4x4()
    bpy.context.view_layer.update()


def rotate_world(rig, name, axis, degrees):
    bone = rig.pose.bones[name]
    bone.matrix = Matrix.Translation(bone.head) @ Matrix.Rotation(math.radians(degrees), 4, axis) @ bone.matrix.to_3x3().to_4x4()
    bpy.context.view_layer.update()


def reset_pose(rig):
    for bone in rig.pose.bones: bone.matrix_basis.identity()
    bpy.context.view_layer.update()


def make_relaxed_bind(rig, meshes):
    for side, sign in [('l', 1), ('r', -1)]:
        aim(rig, 'upperarm_' + side, (sign * .055, -.012, -.25))
        aim(rig, 'lowerarm_' + side, (sign * .012, -.03, -.25))
        aim(rig, 'hand_' + side, (sign * .012, -.02, -.13))
    for obj in meshes:
        active(obj)
        modifier = next((m for m in obj.modifiers if m.type == 'ARMATURE'), None)
        if modifier:
            bpy.ops.object.modifier_apply(modifier=modifier.name)
            modifier = obj.modifiers.new('Portrait skinning', 'ARMATURE'); modifier.object = rig
    active(rig); bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode='OBJECT'); reset_pose(rig)


def pose_actions(rig, height, sex):
    scale = height / 1.75
    def arm(side, elbow, wrist):
        upper = rig.pose.bones['upperarm_' + side]
        aim(rig, upper.name, Vector(elbow) * scale - upper.head)
        lower = rig.pose.bones['lowerarm_' + side]
        aim(rig, lower.name, Vector(wrist) * scale - lower.head)
    def hand(side, direction, curl):
        bone=rig.pose.bones['hand_'+side]
        y=Vector(direction).normalized();z=Vector((0,1,0));z=(z-y*z.dot(y)).normalized();x=y.cross(z).normalized()
        basis=Matrix((x,y,z)).transposed().to_4x4()
        bone.matrix=Matrix.Translation(bone.head) @ basis
        bpy.context.view_layer.update()
        for finger in ['index','middle','ring','pinky']:
            for joint in [1,2,3]:
                b=rig.pose.bones[f'{finger}_{joint:02d}_{side}'];b.rotation_mode='QUATERNION';b.rotation_quaternion=Quaternion((1,0,0),curl if joint<3 else curl*.65)
        bpy.context.view_layer.update()
    ids = ['neutral', 'three-quarter', 'chin-down', 'hand-hip', 'arms-crossed', 'head-tilt', 'hand-chin']
    rig.animation_data_create()
    for pose in ids:
        reset_pose(rig)
        if pose == 'three-quarter':
            rotate_world(rig, 'Root', 'Z', 25)
            rotate_world(rig, 'head', 'Z', -12)
        elif pose == 'chin-down': rotate_world(rig, 'head', 'X', 9)
        elif pose == 'head-tilt': rotate_world(rig, 'head', 'Y', -9)
        elif pose == 'hand-hip':
            arm('l', (.42, -.02, 1.18), (.18, -.02, .98))
            aim(rig, 'hand_l', (-.05, -.015, -.12))
            rotate_world(rig, 'head', 'Y', -4)
        elif pose == 'arms-crossed':
            arm('l', (.26, -.12, 1.13), (-.20, -.21, 1.24))
            arm('r', (-.25, -.16, 1.12), (.20, -.27, 1.22))
            hand('l',(-.12,.02,.03),.50); hand('r',(.12,.02,.03),.50)
        elif pose == 'hand-chin':
            arm('r', (-.23, -.12, 1.13), (-.045, -.16, 1.43+(.035/scale if sex=='female' else 0)))
            hand('r',(.015,0,.10),.95)
            rotate_world(rig, 'head', 'X', 5)
        action = bpy.data.actions.new(pose); rig.animation_data.action = action
        for bone in rig.pose.bones:
            bone.rotation_mode = 'QUATERNION'
            bone.keyframe_insert('location', frame=1)
            bone.keyframe_insert('rotation_quaternion', frame=1)
            bone.keyframe_insert('scale', frame=1)
            bone.keyframe_insert('location', frame=2)
            bone.keyframe_insert('rotation_quaternion', frame=2)
            bone.keyframe_insert('scale', frame=2)
        track = rig.animation_data.nla_tracks.new(); track.name = pose
        track.strips.new(pose, 1, action); track.mute = True
        rig.animation_data.action = None
    reset_pose(rig)
    return ids


def tune_material(obj, kind):
    for material in obj.data.materials:
        if not material or not material.use_nodes: continue
        material.name = 'portrait_' + kind
        material.use_backface_culling = False
        bsdf = next((n for n in material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not bsdf: continue
        bsdf.inputs['Metallic'].default_value = 0
        bsdf.inputs['Roughness'].default_value = {'skin': .56, 'eyes': .13, 'hair': .58, 'eyebrows': .7, 'eyelashes': .7, 'fabric': .82, 'shoes': .75}.get(kind, .55)
        if kind == 'skin':
            bsdf.inputs['Subsurface Weight'].default_value = 0 # Portable glTF; no baked studio illumination.
            bsdf.inputs['Specular IOR Level'].default_value = .28
        if kind in ['hair', 'eyebrows', 'eyelashes', 'eyes']:
            # Alpha masking exports reliably and casts strand silhouette shadows.
            material.surface_render_method = 'DITHERED'
            material.alpha_threshold = .4
        else:
            for link in list(bsdf.inputs['Alpha'].links): material.node_tree.links.remove(link)
            bsdf.inputs['Alpha'].default_value = 1
        for node in material.node_tree.nodes:
            if node.type != 'TEX_IMAGE' or not node.image: continue
            image = node.image
            maximum = 2048 if kind == 'skin' else 1024
            if max(image.size) > maximum:
                ratio = maximum / max(image.size)
                image.scale(max(1, round(image.size[0] * ratio)), max(1, round(image.size[1] * ratio)))
            image.pack()


def plain_fabric(obj, sex):
    # Preserve authored topology, fitted seams and normal map; use quiet studio clothing.
    shirt = obj.data.materials[0]
    shirt.name='portrait_fabric_shirt'
    node=shirt.node_tree.nodes['Principled BSDF']
    for link in list(node.inputs['Base Color'].links): shirt.node_tree.links.remove(link)
    node.inputs['Base Color'].default_value=(.075,.11,.16,1) if sex=='male' else (.045,.14,.14,1)
    pants=shirt.copy();pants.name='portrait_fabric_trousers'
    pants.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.025,.035,.055,1)
    obj.data.materials.append(pants)
    # Clothing consists of disconnected shirt and trousers shells. Partition by shell,
    # not a horizontal cut, so waist hems keep the right material when posed.
    adj={v.index:[] for v in obj.data.vertices}
    for edge in obj.data.edges:
        a,b=edge.vertices;adj[a].append(b);adj[b].append(a)
    remaining=set(adj);trouser_verts=set()
    while remaining:
        stack=[remaining.pop()];component=[]
        while stack:
            v=stack.pop();component.append(v)
            for n in adj[v]:
                if n in remaining:remaining.remove(n);stack.append(n)
        if min(obj.data.vertices[i].co.z for i in component)<.3:trouser_verts.update(component)
    for polygon in obj.data.polygons:
        if polygon.vertices[0] in trouser_verts:polygon.material_index=1


def optimize_glb(path):
    # Pillow is a build-only dependency in the system Python. Repack buffer views
    # after texture compression; indices/accessors, rigging and clips are unchanged.
    optimizer = r"""
import io,json,struct,sys
from PIL import Image
p=sys.argv[1]
f=open(p,'rb');f.seek(12);n,_=struct.unpack('<II',f.read(8));d=json.loads(f.read(n));n,_=struct.unpack('<II',f.read(8));binary=f.read(n)
replacement={}
for im in d.get('images',[]):
 v=d['bufferViews'][im['bufferView']];raw=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
 image=Image.open(io.BytesIO(raw));name=im.get('name','').lower()
 maximum=2048 if 'lightskinned' in name else (768 if any(h in name for h in ['short','long01','ponytail']) else 512)
 image.thumbnail((maximum,maximum),Image.Resampling.LANCZOS)
 has_alpha='A' in image.getbands() and image.getchannel('A').getextrema()[0]<255
 out=io.BytesIO()
 if has_alpha or 'normal' in name:
  image.save(out,format='PNG',optimize=True);im['mimeType']='image/png'
 else:
  image.convert('RGB').save(out,format='JPEG',quality=86,optimize=True);im['mimeType']='image/jpeg'
 replacement[im['bufferView']]=out.getvalue()
new=bytearray()
for i,v in enumerate(d['bufferViews']):
 while len(new)%4:new.append(0)
 raw=replacement.get(i,binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
 v['byteOffset']=len(new);v['byteLength']=len(raw);new.extend(raw)
for m in d.get('materials',[]):
 if m.get('alphaMode')=='BLEND':m['alphaMode']='MASK';m['alphaCutoff']=.4
while len(new)%4:new.append(0)
d['buffers'][0]['byteLength']=len(new)
j=json.dumps(d,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
size=12+8+len(j)+8+len(new)
with open(p,'wb') as f:f.write(struct.pack('<III',0x46546c67,2,size));f.write(struct.pack('<II',len(j),0x4e4f534a));f.write(j);f.write(struct.pack('<II',len(new),0x004e4942));f.write(new)
"""
    subprocess.run([shutil.which('python3') or 'python3','-c',optimizer,str(path)],check=True)

def add_preview(name, rig, eye_height):
    world = bpy.context.scene.world or bpy.data.worlds.new('Preview world')
    bpy.context.scene.world = world; world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.035, .045, .055, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = .3
    target = Vector((0, -.02, eye_height - .08))
    bpy.ops.object.camera_add(location=(.10, -1.30, eye_height - .01)); camera = bpy.context.object
    camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.type = 'PERSP'; camera.data.lens = 70; bpy.context.scene.camera = camera
    for label, pos, energy, size in [('Key',(-1.1,-1.3,2.3),65,1.1),('Fill',(1.3,-1.0,1.7),20,1.3),('Hair',(.5,.8,2.3),25,.5)]:
        bpy.ops.object.light_add(type='AREA', location=pos); light = bpy.context.object
        light.name=label; light.data.energy=energy; light.data.shape='DISK';light.data.size=size
        light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
    scene.render.resolution_x=720;scene.render.resolution_y=900;scene.render.resolution_percentage=100
    scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
    scene.render.filepath=str(CACHE / (name + '-preview.png'))
    bpy.ops.render.render(write_still=True)


def build(sex):
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    for action in list(bpy.data.actions): bpy.data.actions.remove(action)
    macro=TargetService.get_default_macro_info_dict()
    macro.update(gender=1. if sex=='male' else 0., age=.40, muscle=.56 if sex=='male' else .45, weight=.48, height=.5, proportions=.5)
    macro['race']={'caucasian':.75,'african':.10,'asian':.15}
    if sex=='female':macro.update(weight=.58,muscle=.42,cupsize=.72,firmness=.60)
    base=HumanService.create_human(macro_detail_dict=macro)
    modeling=[]
    if sex=='female':
        modeling=[('hip/hip-scale-horiz-incr.target.gz',.25),('torso/measure-waist-circ-decr.target.gz',.18),('buttocks/buttocks-volume-incr.target.gz',.15)]
        for target,weight in modeling:TargetService.load_target(base,str(source/'src/mpfb/data/targets'/target),weight=weight)
        bpy.context.view_layer.update()
    base.name='Portrait ' + sex + ' skin'
    skin='young_caucasian_male2' if sex=='male' else 'young_caucasian_female'
    HumanService.set_character_skin(str(assets/'skins'/skin/(skin+'.mhmat')),base,skin_type='GAMEENGINE')
    rig=HumanService.add_builtin_rig(base,'game_engine');rig.name='Portrait ' + sex + ' rig'
    chosen=[('eyes','high-poly','Eyes','eyes',0),('eyebrows','eyebrow001','Eyebrows','eyebrows',0),('eyelashes','eyelashes01','Eyelashes','eyelashes',0),('teeth','teeth_base','Teeth','teeth',0),('tongue','tongue01','Tongue','tongue',0),('hair','short04' if sex=='male' else 'ponytail01','Hair','hair',1 if sex=='female' else 0),('clothes','male_casualsuit06' if sex=='male' else 'female_casualsuit01','Clothes','fabric',1),('clothes','shoes04','Clothes','shoes',1)]
    meshes=[base]; provenance=[f'skins/{skin}/{skin}.mhmat']
    for sub,asset,atype,kind,subdiv in chosen:
        relative=f'{sub}/{asset}/{asset}.mhclo'
        obj=HumanService.add_mhclo_asset(str(assets/relative),base,asset_type=atype,material_type='GAMEENGINE',subdiv_levels=subdiv)
        obj.name='Portrait ' + sex + ' ' + kind
        tune_material(obj,kind)
        if kind=='fabric':plain_fabric(obj,sex)
        meshes.append(obj);provenance.append(relative)
    tune_material(base,'skin')
    # create_human() supplies masks but no subdivision; refine the real facial and
    # neck surface before export rather than relying only on smooth shading.
    smooth=base.modifiers.new('Portrait surface refinement','SUBSURF');smooth.levels=1;smooth.render_levels=1
    eye=next(o for o in meshes if o.name.endswith(' eyes'))
    coords=[eye.matrix_world @ v.co for v in eye.data.vertices]
    eye_height=(min(v.z for v in coords)+max(v.z for v in coords))/2
    eye_forward=(min(v.y for v in coords)+max(v.y for v in coords))/2
    # Bake actual modeled shape and all non-armature modifiers; helper polygons never ship.
    for obj in meshes:
        active(obj)
        if obj.data.shape_keys: bpy.ops.object.shape_key_remove(all=True,apply_mix=True)
        for mod in list(obj.modifiers):
            if mod.type=='SUBSURF': mod.levels=1;mod.render_levels=1
        if obj==base:
            ExportService.bake_modifiers_remove_helpers(base,bake_masks=True,bake_subdiv=True,remove_helpers=True,also_proxy=False)
        else:
            for mod in list(obj.modifiers):
                if mod.type!='ARMATURE': bpy.ops.object.modifier_apply(modifier=mod.name)
        for polygon in obj.data.polygons: polygon.use_smooth=True
    make_relaxed_bind(rig,meshes)
    bpy.context.view_layer.update()
    coords=[obj.matrix_world @ v.co for obj in meshes for v in obj.data.vertices]
    floor=min(v.z for v in coords)
    # Shoes extend a few mm below skin; translate the entire rig to put soles exactly at0.
    rig.location.z-=floor;eye_height-=floor
    height=max(v.z for v in coords)-floor
    poses=pose_actions(rig,height,sex)
    rig['source']='MakeHuman / MPFB core assets, CC0';rig['faceAnchorY']=eye_height
    anchor=bpy.data.objects.new('portrait_face_anchor',None);bpy.context.collection.objects.link(anchor)
    anchor.parent=rig;anchor.location=(0,eye_forward,eye_height-rig.location.z)
    bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);anchor.select_set(True)
    for obj in meshes: obj.select_set(True)
    bpy.context.view_layer.objects.active=rig
    filepath=OUT/('portrait-'+sex+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(filepath),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='ACTIONS',export_frame_range=False,export_force_sampling=True,export_nla_strips=True,export_anim_single_armature=True,export_morph=False,export_extras=True,export_yup=True,export_image_format='AUTO',export_texture_dir='textures',export_jpeg_quality=85)
    optimize_glb(filepath)
    # A deterministic compressed transfer copy preserves every mesh, texture and
    # animation byte. Browsers with native gzip decompression download this copy;
    # the ordinary GLB remains available for compatibility and external tools.
    source_bytes = filepath.read_bytes()
    compressed_path = filepath.with_suffix(filepath.suffix + '.gz')
    compressed_path.write_bytes(gzip.compress(source_bytes, compresslevel=9, mtime=0))
    info={'file':filepath.name,'source':'MakeHuman MPFB core assets','license':'CC0-1.0','revision':REVISION,'height':round(height,6),'faceAnchorY':round(eye_height,6),'faceAnchor':[0,round(eye_height,6),round(-eye_forward,6)],'units':'meters','up':'+Y','front':'+Z','feetY':0,'bindPose':'relaxed arms down','poseClips':poses,'bones':[b.name for b in rig.data.bones],'assets':provenance,'bytes':filepath.stat().st_size,'vertices':sum(len(o.data.vertices) for o in meshes),'macroConfiguration':macro,'modelingTargets':modeling}
    info.update({'compressedFile':compressed_path.name,'compressedBytes':compressed_path.stat().st_size,'compression':'gzip','sha256':hashlib.sha256(source_bytes).hexdigest()})
    (OUT/('portrait-'+sex+'.json')).write_text(json.dumps(info,indent=2)+'\n')
    bpy.ops.wm.save_as_mainfile(filepath=str(CACHE/('portrait-'+sex+'.blend')))
    if args.preview: add_preview(sex,rig,eye_height)
    print('CHARACTER COMPLETE',json.dumps(info),flush=True)
    return info

results=[]
for sex in (['male','female'] if not args.only else [args.only]): results.append(build(sex))
shutil.copyfile(source/'LICENSE.ASSETS.md',OUT/'CC0-1.0.txt')
metadata={s:json.loads((OUT/('portrait-'+s+'.json')).read_text()) for s in ['male','female'] if (OUT/('portrait-'+s+'.json')).exists()}
metadata['sources']={'mpfbRevision':REVISION,'mpfbArchiveSha256':hashlib.sha256(source_zip.read_bytes()).hexdigest(),'systemAssetsUrl':ASSET_URL,'systemAssetsSha256':hashlib.sha256(pack.read_bytes()).hexdigest()}
(OUT/'metadata.json').write_text(json.dumps(metadata,indent=2)+'\n')
(OUT/'manifest.json').write_text(json.dumps(metadata,indent=2)+'\n')
