import bpy
import bmesh
import math
import os
import numpy as np
from mathutils import Vector, Euler

OUT_MODELS = r"C:\Users\tycku\.gemini\antigravity\scratch\buildsmart\public\models"
OUT_RENDERS = r"C:\Users\tycku\.gemini\antigravity\scratch\buildsmart\public\renders"
OUT_TEX = r"C:\Users\tycku\.gemini\antigravity\scratch\buildsmart\blender_scripts\textures"
os.makedirs(OUT_MODELS, exist_ok=True)
os.makedirs(OUT_RENDERS, exist_ok=True)
os.makedirs(OUT_TEX, exist_ok=True)

# ===================== 5x7 CRISP PIXEL FONT FOR PROCEDURAL LABELS =====================
FONT_5X7 = {
    'A': ["01110","10001","10001","11111","10001","10001","10001"],
    'B': ["11110","10001","10001","11110","10001","10001","11110"],
    'C': ["01111","10000","10000","10000","10000","10000","01111"],
    'D': ["11110","10001","10001","10001","10001","10001","11110"],
    'E': ["11111","10000","10000","11110","10000","10000","11111"],
    'F': ["11111","10000","10000","11110","10000","10000","10000"],
    'G': ["01111","10000","10000","10111","10001","10001","01110"],
    'H': ["10001","10001","10001","11111","10001","10001","10001"],
    'I': ["11111","00100","00100","00100","00100","00100","11111"],
    'J': ["00111","00010","00010","00010","10010","10010","01100"],
    'K': ["10001","10010","10100","11000","10100","10010","10001"],
    'L': ["10000","10000","10000","10000","10000","10000","11111"],
    'M': ["10001","11011","10101","10101","10001","10001","10001"],
    'N': ["10001","11001","10101","10011","10001","10001","10001"],
    'O': ["01110","10001","10001","10001","10001","10001","01110"],
    'P': ["11110","10001","10001","11110","10000","10000","10000"],
    'Q': ["01110","10001","10001","10001","10101","10010","01101"],
    'R': ["11110","10001","10001","11110","10100","10010","10001"],
    'S': ["01111","10000","10000","01110","00001","00001","11110"],
    'T': ["11111","00100","00100","00100","00100","00100","00100"],
    'U': ["10001","10001","10001","10001","10001","10001","01110"],
    'V': ["10001","10001","10001","10001","10001","01010","00100"],
    'W': ["10001","10001","10001","10101","10101","11011","10001"],
    'X': ["10001","10001","01010","00100","01010","10001","10001"],
    'Y': ["10001","10001","01010","00100","00100","00100","00100"],
    'Z': ["11111","00001","00010","00100","01000","10000","11111"],
    '0': ["01110","10011","10101","10101","11001","10001","01110"],
    '1': ["00100","01100","00100","00100","00100","00100","01110"],
    '2': ["01110","10001","00001","00110","01000","10000","11111"],
    '3': ["11110","00001","00001","01110","00001","00001","11110"],
    '4': ["00010","00110","01010","10010","11111","00010","00010"],
    '5': ["11111","10000","11110","00001","00001","10001","01110"],
    '6': ["01110","10000","11110","10001","10001","10001","01110"],
    '7': ["11111","00001","00010","00100","01000","01000","01000"],
    '8': ["01110","10001","10001","01110","10001","10001","01110"],
    '9': ["01110","10001","10001","01111","00001","00001","01110"],
    '-': ["00000","00000","00000","11111","00000","00000","00000"],
    ' ': ["00000","00000","00000","00000","00000","00000","00000"],
    '.': ["00000","00000","00000","00000","00000","01100","01100"],
}

def draw_text(img, text, x0, y0, scale, color):
    """Draw crisp uppercase text into RGBA float array (H, W, 4), origin bottom-left."""
    h, w, _ = img.shape
    cx = x0
    for ch in text.upper():
        glyph = FONT_5X7.get(ch, FONT_5X7[' '])
        for row_idx, row in enumerate(glyph):
            for col_idx, bit in enumerate(row):
                if bit == '1':
                    px = cx + col_idx * scale
                    py = y0 + (6 - row_idx) * scale
                    x1, x2 = max(0, px), min(w, px + scale)
                    y1, y2 = max(0, py), min(h, py + scale)
                    if x2 > x1 and y2 > y1:
                        img[y1:y2, x1:x2, :3] = color
                        img[y1:y2, x1:x2, 3] = 1.0
        cx += 6 * scale

def save_bpy_image(name, arr):
    """Create a packed bpy.data.images image from (H, W, 4) float32 numpy array."""
    h, w, _ = arr.shape
    if name in bpy.data.images:
        bpy.data.images.remove(bpy.data.images[name])
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=True)
    img.pixels.foreach_set(arr.ravel().astype(np.float32))
    filepath = os.path.join(OUT_TEX, f"{name}.png")
    img.filepath_raw = filepath
    img.file_format = 'PNG'
    img.save()
    img.pack()
    return img

def make_pcb_texture(name, base_rgb=(0.04, 0.05, 0.07), trace_rgb=(0.14, 0.22, 0.19)):
    w, h = 512, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, 0] = base_rgb[0]
    arr[:, :, 1] = base_rgb[1]
    arr[:, :, 2] = base_rgb[2]
    # Add fine copper traces
    for y in range(10, h - 10, 8):
        arr[y:y+2, 16:w-16, :3] = trace_rgb
    for x in range(20, w - 20, 16):
        arr[16:h-16, x:x+2, :3] = (trace_rgb[0]*0.8, trace_rgb[1]*0.8, trace_rgb[2]*0.8)
    # Gold micro vias
    for y in range(14, h - 14, 24):
        for x in range(24, w - 24, 32):
            arr[y:y+4, x:x+4, :3] = (0.78, 0.62, 0.22)
    # White silkscreen border
    arr[4:7, 4:w-4, :3] = (0.7, 0.75, 0.8)
    arr[h-7:h-4, 4:w-4, :3] = (0.7, 0.75, 0.8)
    draw_text(arr, "ASUS PCB REV 2.6", 24, 18, 2, (0.78, 0.82, 0.88))
    return save_bpy_image(name, arr)

def make_metal_shroud_texture(name, base_rgb, accent_rgb, pattern="brushed", label_text=""):
    w, h = 512, 512
    arr = np.ones((h, w, 4), dtype=np.float32)
    rng = np.random.default_rng(abs(hash(name)) % 100000)
    # Brushed horizontal grain
    streaks = rng.uniform(-0.025, 0.025, size=(h, 1, 1))
    noise = rng.uniform(-0.012, 0.012, size=(h, w, 1))
    for c in range(3):
        arr[:, :, c] = np.clip(base_rgb[c] + streaks[:, :, 0] + noise[:, :, 0], 0.01, 0.98)

    if pattern == "strix":
        # Cyber diagonal ROG slash stripes
        yy, xx = np.mgrid[0:h, 0:w]
        diag = (xx + yy) % 64
        mask1 = (diag < 10) & (xx > 300)
        mask2 = ((diag >= 14) & (diag < 20)) & (xx > 330)
        arr[mask1, :3] = accent_rgb
        arr[mask2, :3] = (0.05, 0.85, 0.95)
    elif pattern == "tuf":
        # Tactical military diagonal yellow hazard accents
        yy, xx = np.mgrid[0:h, 0:w]
        stripe = ((xx - yy) % 48) < 12
        band = (yy > 20) & (yy < 65) & (xx > 40) & (xx < 220)
        arr[stripe & band, :3] = accent_rgb
    elif pattern == "prime":
        # Minimalist curved geometric silver contour lines
        yy, xx = np.mgrid[0:h, 0:w]
        dist = np.sqrt((xx - 120.0)**2 + (yy - 260.0)**2)
        ring1 = (dist > 165) & (dist < 171)
        ring2 = (dist > 195) & (dist < 199)
        arr[ring1 | ring2, :3] = accent_rgb
    elif pattern == "astral":
        # Die-cast metallic geometric bevel lines
        arr[20:26, 20:w-20, :3] = accent_rgb
        arr[h-26:h-20, 20:w-20, :3] = accent_rgb
        for x in range(80, w-80, 120):
            arr[26:60, x:x+4, :3] = (0.45, 0.5, 0.56)

    if label_text:
        draw_text(arr, label_text, 28, h // 2 - 14, 4, accent_rgb)
    return save_bpy_image(name, arr)

def make_nameplate_texture(name, title_text, sub_text, bg_rgb, accent_rgb):
    w, h = 512, 128
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = bg_rgb
    # Accent edge glow strip
    arr[4:10, 12:w-12, :3] = accent_rgb
    arr[h-10:h-4, 12:w-12, :3] = accent_rgb
    draw_text(arr, title_text, 22, 66, 5, (0.97, 0.99, 1.0))
    draw_text(arr, sub_text, 24, 24, 3, accent_rgb)
    return save_bpy_image(name, arr)

def make_seal_texture(name):
    w, h = 256, 128
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = (0.78, 0.09, 0.12)
    arr[6:14, 6:w-6, :3] = (0.98, 0.78, 0.18)
    arr[h-14:h-6, 6:w-6, :3] = (0.98, 0.78, 0.18)
    draw_text(arr, "WARRANTY", 22, 72, 4, (1.0, 0.95, 0.85))
    draw_text(arr, "VOID SEAL", 26, 26, 3, (0.98, 0.85, 0.25))
    return save_bpy_image(name, arr)

def make_die_texture(name, tint_rgb=(0.12, 0.35, 0.58)):
    w, h = 256, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = tint_rgb
    # Micro lithography compute blocks
    for gy in range(8, h-8, 20):
        for gx in range(8, w-8, 24):
            arr[gy:gy+14, gx:gx+18, 0] = min(1.0, tint_rgb[0] + 0.14)
            arr[gy:gy+14, gx:gx+18, 1] = min(1.0, tint_rgb[1] + 0.22)
            arr[gy:gy+14, gx:gx+18, 2] = min(1.0, tint_rgb[2] + 0.28)
            arr[gy+2:gy+12, gx+2:gx+16, :3] *= 0.85
    return save_bpy_image(name, arr)

def make_cpu_ihs_texture(name, line1, line2, line3, accent_rgb=(0.12, 0.14, 0.18)):
    w, h = 512, 512
    arr = np.ones((h, w, 4), dtype=np.float32)
    rng = np.random.default_rng(abs(hash(name)) % 100000)
    streaks = rng.uniform(-0.02, 0.02, size=(h, 1, 1))
    # Brushed nickel-plated copper sheen
    arr[:, :, 0] = np.clip(0.76 + streaks[:, :, 0], 0.65, 0.88)
    arr[:, :, 1] = np.clip(0.78 + streaks[:, :, 0], 0.68, 0.90)
    arr[:, :, 2] = np.clip(0.81 + streaks[:, :, 0], 0.70, 0.93)
    # Subtle laser-etched frame & markings
    arr[42:48, 42:w-42, :3] = (0.35, 0.38, 0.42)
    arr[h-48:h-42, 42:w-42, :3] = (0.35, 0.38, 0.42)
    draw_text(arr, line1, 66, 330, 6, accent_rgb)
    draw_text(arr, line2, 66, 240, 5, (0.20, 0.23, 0.27))
    draw_text(arr, line3, 66, 155, 4, (0.30, 0.34, 0.40))
    draw_text(arr, "2026 BUILDSMART", 72, 76, 3, (0.38, 0.42, 0.46))
    return save_bpy_image(name, arr)

def make_lga_pads_texture(name):
    w, h = 256, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = (0.04, 0.30, 0.18)
    for y in range(10, h-10, 8):
        for x in range(10, w-10, 8):
            if 92 < x < 164 and 92 < y < 164:
                continue
            arr[y:y+5, x:x+5, :3] = (0.88, 0.70, 0.20)
    return save_bpy_image(name, arr)

# ===================== MATERIAL HELPERS =====================
def make_pbr_mat(name, base_color=(0.2,0.2,0.2,1), metallic=0.5, roughness=0.35, emission=None, emission_strength=0.0, image=None, emissive_image=False):
    if name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[name])
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if image is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = image
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if emissive_image and emission_strength > 0:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    elif emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat

def clear_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh, do_unlink=True)
    for mat in list(bpy.data.materials):
        bpy.data.materials.remove(mat, do_unlink=True)
    for img in list(bpy.data.images):
        bpy.data.images.remove(img, do_unlink=True)
    for light in list(bpy.data.lights):
        bpy.data.lights.remove(light, do_unlink=True)
    for cam in list(bpy.data.cameras):
        bpy.data.cameras.remove(cam, do_unlink=True)

def create_beveled_box(name, size, loc=(0,0,0), rot=(0,0,0), bevel=0.02, mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size)*0.32), segments=2, affect='EDGES')
    bm.to_mesh(mesh)
    bm.free()
    # Add clean Box UV projection
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    # Simple planar UV on top/front faces for crisp labels
    uv_layer = mesh.uv_layers.new(name="UVMap")
    xs = [v.co.x for v in mesh.vertices]
    ys = [v.co.y for v in mesh.vertices]
    zs = [v.co.z for v in mesh.vertices]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    dx = max(max_x - min_x, 1e-4)
    dy = max(max_y - min_y, 1e-4)
    dz = max(max_z - min_z, 1e-4)
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for li in poly.loop_indices:
            v = mesh.vertices[mesh.loops[li].vertex_index].co
            if az >= ax and az >= ay:
                u = (v.x - min_x) / dx
                vv = (v.y - min_y) / dy
            elif ay >= ax:
                u = (v.x - min_x) / dx
                vv = (v.z - min_z) / dz
            else:
                u = (v.y - min_y) / dy
                vv = (v.z - min_z) / dz
            uv_layer.data[li].uv = (u, vv)
    if parent:
        obj.parent = parent
    return obj

def create_cylinder(name, radius, depth, segments=28, loc=(0,0,0), rot=(0,0,0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius, depth=depth)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj

def create_ring_torus(name, major_r, minor_r, seg_maj=36, seg_min=10, loc=(0,0,0), rot=(0,0,0), mat=None, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts_grid = []
    for i in range(seg_maj):
        theta = (i / seg_maj) * math.tau
        ct, st = math.cos(theta), math.sin(theta)
        ring = []
        for j in range(seg_min):
            phi = (j / seg_min) * math.tau
            cp, sp = math.cos(phi), math.sin(phi)
            r = major_r + minor_r * cp
            ring.append(bm.verts.new((r * ct, r * st, minor_r * sp)))
        verts_grid.append(ring)
    for i in range(seg_maj):
        ni = (i + 1) % seg_maj
        for j in range(seg_min):
            nj = (j + 1) % seg_min
            bm.faces.new((verts_grid[i][j], verts_grid[ni][j], verts_grid[ni][nj], verts_grid[i][nj]))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj

def join_children_to_mesh(empty_parent, final_name):
    """Join all mesh children of empty_parent into a single clean mesh centered at empty_parent's origin."""
    children = [o for o in empty_parent.children if o.type == 'MESH']
    if not children:
        return empty_parent
    bpy.ops.object.select_all(action='DESELECT')
    for c in children:
        c.select_set(True)
    bpy.context.view_layer.objects.active = children[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    # Unparent keeping world transform, then move origin to empty_parent's location
    world_mat = joined.matrix_world.copy()
    joined.parent = None
    joined.matrix_world = world_mat
    pivot = empty_parent.location.copy()
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    joined.name = final_name
    bpy.data.objects.remove(empty_parent, do_unlink=True)
    return joined

def build_axial_fan(name, radius, loc, blade_mat, hub_mat, ring_mat, blade_count=9, flip_z=False):
    root = bpy.data.objects.new(name + "_tmp", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc
    # Central hub + metallic cap
    create_cylinder("hub", radius * 0.30, 0.14, 24, loc=(0, 0, 0), mat=hub_mat, parent=root)
    create_cylinder("cap", radius * 0.20, 0.16, 24, loc=(0, 0, 0.01 if not flip_z else -0.01), mat=ring_mat, parent=root)
    # Outer Axial-Tech barrier ring (signature ASUS feature!)
    create_ring_torus("barrier", radius * 0.94, 0.032, 32, 8, loc=(0, 0, 0), mat=blade_mat, parent=root)
    # Aerodynamic pitched blades
    for b in range(blade_count):
        ang = (b / blade_count) * math.tau
        bx = math.cos(ang) * (radius * 0.57)
        by = math.sin(ang) * (radius * 0.57)
        pitch = 0.42 if not flip_z else -0.42
        create_beveled_box(
            f"blade_{b}",
            (radius * 0.64, 0.17, 0.028),
            loc=(bx, by, 0),
            rot=(pitch, 0.0, ang),
            bevel=0.008,
            mat=blade_mat,
            parent=root,
        )
    return join_children_to_mesh(root, name)

def setup_studio_and_render(png_path, cam_loc=(5.6, -5.8, 4.4), target=(0, 0, 0.2), ortho_scale=None):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 640
    scene.render.resolution_y = 400
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'

    # Clean studio world
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.04, 0.05, 0.07, 1.0)
        bg.inputs[1].default_value = 0.55

    # 3-Point Studio Lights
    lights = []
    def add_light(lname, ltype, loc, energy, color=(1,1,1), size=4.0):
        ld = bpy.data.lights.new(lname, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == 'AREA':
            ld.size = size
        lo = bpy.data.objects.new(lname, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        direction = Vector(target) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        lights.append(lo)

    add_light("Key", 'AREA', (6.5, -6.5, 7.5), 650, (1.0, 0.99, 0.96), 5.0)
    add_light("Fill", 'AREA', (-6.5, -3.5, 4.5), 260, (0.70, 0.88, 1.0), 6.0)
    add_light("Rim", 'AREA', (0.0, 6.5, 4.8), 380, (0.85, 0.95, 1.0), 5.0)

    cam_data = bpy.data.cameras.new("RenderCam")
    cam_data.lens = 50
    cam_obj = bpy.data.objects.new("RenderCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = cam_loc
    direction = Vector(target) - Vector(cam_loc)
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj

    scene.render.filepath = png_path
    bpy.ops.render.render(write_still=True)

    # Remove studio lights & camera before exporting GLB!
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    for lo in lights:
        bpy.data.objects.remove(lo, do_unlink=True)

def export_glb(glb_path):
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
    )

# ===================== MASTER ASUS GPU BUILDER (5 DISTINCT FAMILIES!) =====================
def build_asus_gpu(
    model_id,
    family_style,      # 'astral', 'strix', 'tuf', 'prime3', 'prime2'
    title_text,
    sub_text,
    card_len,
    card_wid,
    thick_z,
    fan_count,
    has_rear_fan,
    shroud_rgb,
    accent_rgb,
    trim_rgb,
    chiplet_die=False,
):
    clear_scene()

    # Generate embedded PBR textures
    tex_pcb = make_pcb_texture(f"tex_pcb_{model_id}")
    tex_shroud = make_metal_shroud_texture(f"tex_shroud_{model_id}", shroud_rgb, accent_rgb, pattern=family_style.replace('3','').replace('2',''))
    tex_bp = make_metal_shroud_texture(f"tex_bp_{model_id}", (shroud_rgb[0]*0.85, shroud_rgb[1]*0.85, shroud_rgb[2]*0.85), accent_rgb, pattern=family_style.replace('3','').replace('2',''), label_text=title_text)
    tex_plate = make_nameplate_texture(f"tex_plate_{model_id}", title_text, sub_text, (0.04, 0.05, 0.07), accent_rgb)
    tex_seal = make_seal_texture(f"tex_seal_{model_id}")
    tex_die = make_die_texture(f"tex_die_{model_id}", (0.10, 0.32, 0.56) if not chiplet_die else (0.45, 0.12, 0.22))

    mat_pcb = make_pbr_mat("Mat_PCB", (0.05,0.06,0.08,1), metallic=0.2, roughness=0.55, image=tex_pcb)
    mat_gold = make_pbr_mat("Mat_Gold", (0.92,0.72,0.22,1), metallic=0.95, roughness=0.20)
    mat_steel = make_pbr_mat("Mat_Steel", (0.78,0.82,0.86,1), metallic=0.90, roughness=0.22)
    mat_vram = make_pbr_mat("Mat_VRAM", (0.08,0.09,0.11,1), metallic=0.25, roughness=0.40)
    mat_vrm = make_pbr_mat("Mat_VRM", (0.30,0.33,0.38,1), metallic=0.78, roughness=0.30)
    mat_copper = make_pbr_mat("Mat_Copper", (0.86,0.44,0.18,1), metallic=0.94, roughness=0.18)
    mat_fin = make_pbr_mat("Mat_Fin", (0.66,0.70,0.75,1), metallic=0.88, roughness=0.28)
    mat_sub = make_pbr_mat("Mat_DieSub", (0.04,0.34,0.22,1), metallic=0.25, roughness=0.45)
    mat_die = make_pbr_mat("Mat_Die", (0.25,0.65,0.95,1), metallic=0.96, roughness=0.07, emission=(accent_rgb[0], accent_rgb[1], accent_rgb[2], 1), emission_strength=0.25, image=tex_die)
    mat_shroud = make_pbr_mat("Mat_Shroud", (*shroud_rgb, 1), metallic=0.78 if family_style in ('astral','tuf') else 0.45, roughness=0.28, image=tex_shroud)
    mat_trim = make_pbr_mat("Mat_Trim", (*trim_rgb, 1), metallic=0.88, roughness=0.20)
    mat_bp = make_pbr_mat("Mat_Backplate", (*shroud_rgb, 1), metallic=0.80, roughness=0.28, image=tex_bp)
    mat_rgb = make_pbr_mat("Mat_RGB", (*accent_rgb, 1), metallic=0.1, roughness=0.15, emission=(*accent_rgb, 1), emission_strength=3.2)
    mat_blade = make_pbr_mat("Mat_Blade", (0.07,0.08,0.10,1), metallic=0.35, roughness=0.32)
    mat_hub = make_pbr_mat("Mat_Hub", (0.14,0.16,0.20,1), metallic=0.85, roughness=0.20)
    mat_plate = make_pbr_mat("Mat_Nameplate", (1,1,1,1), metallic=0.25, roughness=0.18, emission_strength=1.15, image=tex_plate, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.25, roughness=0.20, image=tex_seal)

    # Note: Blender Z is UP; Three.js Y is UP (glTF exporter converts Z-up -> Y-up automatically!)
    # So we build card horizontally in X (length) x Y (width), Z (thickness)!

    # 1. Layer_PCB (z = 0.0)
    pcb_root = bpy.data.objects.new("pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb_root)
    pcb_len = card_len * 0.84
    pcb_wid = card_wid * 0.90
    create_beveled_box("pcb_board", (pcb_len, pcb_wid, 0.09), loc=(-card_len*0.05, 0, 0), bevel=0.015, mat=mat_pcb, parent=pcb_root)
    # PCIe x16 edge tab + gold fingers along +Y side
    create_beveled_box("pcie_tab", (1.85, 0.24, 0.08), loc=(-card_len*0.16, pcb_wid*0.54, 0), bevel=0.01, mat=mat_pcb, parent=pcb_root)
    create_beveled_box("pcie_gold", (1.72, 0.14, 0.095), loc=(-card_len*0.16, pcb_wid*0.60, 0), bevel=0.005, mat=mat_gold, parent=pcb_root)
    # 12V-2x6 power connector along -Y edge
    create_beveled_box("pwr_conn", (0.44, 0.24, 0.22), loc=(card_len*0.22, -pcb_wid*0.44, 0.14), bevel=0.015, mat=mat_vram, parent=pcb_root)
    # Stainless Steel Multi-Slot I/O Bracket on -X end
    create_beveled_box("io_bracket", (0.09, card_wid*0.98, thick_z*0.92), loc=(-card_len*0.50, 0, thick_z*0.28), bevel=0.01, mat=mat_steel, parent=pcb_root)
    # DisplayPort / HDMI ports on bracket
    for dp in range(4):
        create_beveled_box(f"port_{dp}", (0.14, 0.24, 0.11), loc=(-card_len*0.48, -0.75 + dp*0.48, 0.12), bevel=0.006, mat=mat_vram, parent=pcb_root)
    # VRAM Chips surrounding core (-0.45, 0)
    vram_pos = [
        (-1.05, -0.58), (-1.05, 0.0), (-1.05, 0.58),
        (0.18, -0.58), (0.18, 0.0), (0.18, 0.58),
        (-0.72, -0.82), (-0.16, -0.82),
        (-0.72, 0.82), (-0.16, 0.82),
    ]
    for idx, (vx, vy) in enumerate(vram_pos):
        create_beveled_box(f"vram_{idx}", (0.30, 0.24, 0.07), loc=(vx, vy, 0.075), bevel=0.008, mat=mat_vram, parent=pcb_root)
    # VRM Chokes & Solid Capacitors (2 columns)
    for r in range(8):
        cy = -0.84 + r * 0.24
        create_beveled_box(f"choke_r_{r}", (0.20, 0.19, 0.14), loc=(0.88, cy, 0.11), bevel=0.012, mat=mat_vrm, parent=pcb_root)
        create_cylinder(f"cap_r_{r}", 0.065, 0.15, 16, loc=(1.16, cy, 0.115), mat=mat_steel, parent=pcb_root)
        create_beveled_box(f"choke_l_{r}", (0.18, 0.18, 0.13), loc=(-1.55, cy, 0.105), bevel=0.01, mat=mat_vrm, parent=pcb_root)
    join_children_to_mesh(pcb_root, "Layer_PCB")

    # 2. Layer_Die (z = 0.08)
    die_root = bpy.data.objects.new("die_tmp", None)
    bpy.context.scene.collection.objects.link(die_root)
    create_beveled_box("die_pkg", (1.12, 1.12, 0.065), loc=(-0.44, 0, 0.08), bevel=0.01, mat=mat_sub, parent=die_root)
    create_beveled_box("die_shim", (0.94, 0.94, 0.03), loc=(-0.44, 0, 0.11), bevel=0.006, mat=mat_steel, parent=die_root)
    if chiplet_die:
        create_beveled_box("gcd", (0.50, 0.58, 0.08), loc=(-0.44, 0, 0.135), bevel=0.008, mat=mat_die, parent=die_root)
        for side in (-1, 1):
            for j in (-1, 0, 1):
                create_beveled_box(f"mcd_{side}_{j}", (0.15, 0.17, 0.078), loc=(-0.44 + side*0.37, j*0.23, 0.135), bevel=0.005, mat=mat_die, parent=die_root)
    else:
        ds = 0.70 if family_style == 'astral' else 0.56
        create_beveled_box("gpu_die", (ds, ds*0.92, 0.085), loc=(-0.44, 0, 0.138), bevel=0.008, mat=mat_die, parent=die_root)
    join_children_to_mesh(die_root, "Layer_Die")

    # 3. Layer_Backplate (z = -0.18)
    bp_root = bpy.data.objects.new("bp_tmp", None)
    bpy.context.scene.collection.objects.link(bp_root)
    create_beveled_box("bp_plate", (card_len, card_wid, 0.09), loc=(0, 0, -0.18), bevel=0.02, mat=mat_bp, parent=bp_root)
    # Retention X-bracket around GPU core on backplate
    create_beveled_box("x_arm1", (0.85, 0.12, 0.04), loc=(-0.44, 0, -0.23), rot=(0, 0, 0.785), bevel=0.008, mat=mat_steel, parent=bp_root)
    create_beveled_box("x_arm2", (0.85, 0.12, 0.04), loc=(-0.44, 0, -0.23), rot=(0, 0, -0.785), bevel=0.008, mat=mat_steel, parent=bp_root)
    # Accent glow trim on backplate
    create_beveled_box("bp_glow", (card_len*0.48, 0.10, 0.035), loc=(-0.3, -card_wid*0.36, -0.23), bevel=0.006, mat=mat_rgb, parent=bp_root)
    # Rear flow-through vent ring (or 4th fan housing on ROG Astral!)
    if has_rear_fan:
        create_ring_torus("astral_rear_ring", 0.72, 0.05, 32, 10, loc=(card_len*0.31, 0, -0.23), mat=mat_trim, parent=bp_root)
    else:
        for v in range(6):
            create_beveled_box(f"vent_{v}", (0.09, card_wid*0.62, 0.04), loc=(card_len*0.18 + v*0.22, 0, -0.22), bevel=0.006, mat=mat_trim, parent=bp_root)
    join_children_to_mesh(bp_root, "Layer_Backplate")

    # 4. Layer_Seal (Warranty Seal / Пломба on X-bracket screw + top tamper tab)
    seal_root = bpy.data.objects.new("seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal_root)
    create_beveled_box("seal_screw", (0.42, 0.24, 0.03), loc=(-0.16, 0.28, -0.26), bevel=0.005, mat=mat_seal, parent=seal_root)
    create_beveled_box("seal_top", (0.58, 0.26, 0.04), loc=(-0.44, -card_wid*0.48, thick_z + 0.04), bevel=0.006, mat=mat_seal, parent=seal_root)
    join_children_to_mesh(seal_root, "Layer_Seal")

    # 5. Layer_Heatsink (Dense Fin Stack + Copper Vapor Chamber + 6 Heatpipes)
    hs_root = bpy.data.objects.new("hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs_root)
    fin_h = thick_z * 0.56
    fin_z = 0.22 + fin_h * 0.5
    fin_n = 34 if fan_count == 3 else 24
    for i in range(fin_n):
        fx = -card_len*0.45 + (i / (fin_n - 1)) * (card_len * 0.90)
        create_beveled_box(f"fin_{i}", (0.045, card_wid*0.86, fin_h), loc=(fx, 0, fin_z), bevel=0.004, mat=mat_fin, parent=hs_root)
    # Copper vapor chamber base
    create_beveled_box("vapor_base", (1.55, 1.48, 0.11), loc=(-0.44, 0, 0.21), bevel=0.015, mat=mat_copper, parent=hs_root)
    # 5-6 Copper Heatpipes running lengthwise
    pipe_count = 6 if family_style in ('astral', 'strix') else 4
    for p in range(pipe_count):
        py = -0.78 + (p / max(1, pipe_count - 1)) * 1.56
        pz = 0.34 + (p % 2) * 0.14
        create_cylinder(f"pipe_{p}", 0.055, card_len*0.88, 14, loc=(0, py, pz), rot=(0, math.pi/2, 0), mat=mat_copper, parent=hs_root)
    join_children_to_mesh(hs_root, "Layer_Heatsink")

    # 6. Layer_Shroud (Authentic ASUS ROG Astral / ROG Strix / TUF Gaming / ASUS PRIME Geometry!)
    shroud_root = bpy.data.objects.new("shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud_root)
    shroud_z = thick_z * 0.56
    rail_h = thick_z * 0.84

    # Sculpted Front & Rear Side Walls
    create_beveled_box("rail_front", (card_len + 0.12, 0.24, rail_h), loc=(0, -card_wid*0.49, shroud_z), bevel=0.045, mat=mat_shroud, parent=shroud_root)
    create_beveled_box("rail_back", (card_len + 0.12, 0.22, rail_h), loc=(0, card_wid*0.49, shroud_z), bevel=0.04, mat=mat_shroud, parent=shroud_root)
    # Right End Cap
    create_beveled_box("end_cap", (0.28, card_wid + 0.10, rail_h), loc=(card_len*0.50, 0, shroud_z), bevel=0.05, mat=mat_shroud, parent=shroud_root)
    # Left End Collar
    create_beveled_box("left_collar", (0.24, card_wid + 0.08, rail_h*0.85), loc=(-card_len*0.46, 0, shroud_z), bevel=0.04, mat=mat_shroud, parent=shroud_root)

    # Top Shroud Face Bridge Bars between fans
    top_z = thick_z * 0.94
    create_beveled_box("top_edge_f", (card_len + 0.10, 0.34, 0.14), loc=(0, -card_wid*0.44, top_z), bevel=0.03, mat=mat_shroud, parent=shroud_root)
    create_beveled_box("top_edge_b", (card_len + 0.10, 0.34, 0.14), loc=(0, card_wid*0.44, top_z), bevel=0.03, mat=mat_shroud, parent=shroud_root)

    # Family-Specific Iconic ASUS Signature Details!
    if family_style == 'astral':
        # Die-cast silver/titanium corner exoskeleton armor & restrained crisp RGB bar
        for sx in (-1, 1):
            for sy in (-1, 1):
                create_beveled_box(f"astral_armor_{sx}_{sy}", (0.78, 0.38, rail_h*1.04), loc=(sx*(card_len*0.43), sy*(card_wid*0.47), shroud_z+0.02), bevel=0.055, mat=mat_trim, parent=shroud_root)
        # Signature slim horizontal ROG Astral RGB light strip
        create_beveled_box("astral_rgb", (card_len*0.62, 0.07, 0.08), loc=(0, -card_wid*0.57, top_z-0.08), bevel=0.015, mat=mat_rgb, parent=shroud_root)
    elif family_style == 'strix':
        # Iconic glowing RGB Tail-Ring at the right endcap + diagonal cyber slash bars!
        create_beveled_box("strix_tail_rgb", (0.14, card_wid*0.92, rail_h*0.88), loc=(card_len*0.53, 0, shroud_z), bevel=0.04, mat=mat_rgb, parent=shroud_root)
        create_beveled_box("strix_slash_1", (0.88, 0.12, 0.12), loc=(card_len*0.26, -card_wid*0.44, top_z+0.04), rot=(0, 0, 0.30), bevel=0.02, mat=mat_rgb, parent=shroud_root)
        create_beveled_box("strix_slash_2", (0.75, 0.12, 0.12), loc=(-card_len*0.26, card_wid*0.44, top_z+0.04), rot=(0, 0, 0.30), bevel=0.02, mat=mat_trim, parent=shroud_root)
        create_beveled_box("strix_side_rgb", (card_len*0.30, 0.06, 0.08), loc=(card_len*0.30, -card_wid*0.57, top_z-0.06), bevel=0.015, mat=mat_rgb, parent=shroud_root)
    elif family_style == 'tuf':
        # Military-grade chamfered armored gunmetal bumpers + amber TUF emblem light
        for sx in (-1, 1):
            create_beveled_box(f"tuf_bumper_{sx}", (0.55, card_wid+0.18, rail_h*0.92), loc=(sx*card_len*0.46, 0, shroud_z), bevel=0.06, mat=mat_trim, parent=shroud_root)
        create_beveled_box("tuf_amber_glow", (0.68, 0.08, 0.16), loc=(card_len*0.26, -card_wid*0.57, shroud_z+0.12), bevel=0.02, mat=mat_rgb, parent=shroud_root)
    else:
        # ASUS PRIME: Sleek minimalist 2.5-slot flat chamfered silver/white geometric accents
        create_beveled_box("prime_silver_bar", (card_len*0.88, 0.08, 0.09), loc=(0, -card_wid*0.55, top_z-0.04), bevel=0.02, mat=mat_trim, parent=shroud_root)
        create_beveled_box("prime_top_strip", (card_len*0.76, 0.10, 0.05), loc=(0, card_wid*0.48, top_z+0.06), bevel=0.01, mat=mat_trim, parent=shroud_root)

    # Fan Intake Bezel Cowlings on Shroud
    fan_r = 0.80 if fan_count == 3 else 0.94
    fan_xs = [(-1.82, 0.0, 1.82)[i] for i in range(3)] if fan_count == 3 else [-1.18, 1.18]
    for idx, fx in enumerate(fan_xs):
        create_ring_torus(f"bezel_{idx}", fan_r + 0.08, 0.06, 36, 10, loc=(fx, 0, top_z + 0.03), mat=mat_trim, parent=shroud_root)

    join_children_to_mesh(shroud_root, "Layer_Shroud")

    # Separate Illuminated Side Brand Nameplate so Three.js can dynamically stamp ANY GPU name onto it!
    np_root = bpy.data.objects.new("np_tmp", None)
    bpy.context.scene.collection.objects.link(np_root)
    create_beveled_box("brand_plate", (card_len*0.50, 0.06, rail_h*0.44), loc=(-card_len*0.10, -card_wid*0.57, shroud_z+0.02), bevel=0.01, mat=mat_plate, parent=np_root)
    join_children_to_mesh(np_root, "Layer_Nameplate")

    # 7. Individual Spinning Fans (Layer_Fan_0, Layer_Fan_1, Layer_Fan_2 + Layer_Fan_Rear for ROG Astral!)
    for idx, fx in enumerate(fan_xs):
        build_axial_fan(
            f"Layer_Fan_{idx}",
            radius=fan_r,
            loc=(fx, 0, top_z + 0.02),
            blade_mat=mat_blade,
            hub_mat=mat_hub,
            ring_mat=mat_rgb if family_style in ('astral', 'strix') else mat_trim,
            blade_count=11 if family_style == 'astral' else 9,
        )

    if has_rear_fan:
        build_axial_fan(
            "Layer_Fan_Rear",
            radius=0.68,
            loc=(card_len*0.31, 0, -0.23),
            blade_mat=mat_blade,
            hub_mat=mat_hub,
            ring_mat=mat_trim,
            blade_count=9,
            flip_z=True,
        )

    # Render crisp 2D Studio PNG Thumbnail BEFORE export (full framing with margin)!
    render_path = os.path.join(OUT_RENDERS, f"{model_id}.png")
    cam_dist = 1.24 if fan_count == 3 else 1.02
    setup_studio_and_render(render_path, cam_loc=(4.9*cam_dist, -6.2*cam_dist, 4.9*cam_dist), target=(0, 0, 0.30))

    # Export multi-layer GLB with embedded textures!
    glb_path = os.path.join(OUT_MODELS, f"{model_id}.glb")
    export_glb(glb_path)
    print(f"Built GPU {model_id}: GLB + PNG done!")

# ===================== MASTER CPU BUILDER (4 DISTINCT ARCHITECTURES!) =====================
def build_cpu_model(model_id, style, line1, line2, line3, sub_rgb, accent_rgb, has_pins=False):
    clear_scene()

    tex_ihs = make_cpu_ihs_texture(f"tex_ihs_{model_id}", line1, line2, line3, accent_rgb)
    tex_pads = make_lga_pads_texture(f"tex_pads_{model_id}")
    tex_die = make_die_texture(f"tex_cpudie_{model_id}", (0.14, 0.38, 0.68))
    tex_seal = make_seal_texture(f"tex_cpuseal_{model_id}")

    mat_sub = make_pbr_mat("Mat_Sub", (*sub_rgb, 1), metallic=0.25, roughness=0.45)
    mat_gold = make_pbr_mat("Mat_Gold", (0.94,0.74,0.22,1), metallic=0.96, roughness=0.18)
    mat_pads = make_pbr_mat("Mat_LGA", (1,1,1,1), metallic=0.88, roughness=0.24, image=tex_pads)
    mat_ihs = make_pbr_mat("Mat_IHS", (1,1,1,1), metallic=0.92, roughness=0.18, image=tex_ihs)
    mat_die = make_pbr_mat("Mat_Die", (0.28,0.68,0.96,1), metallic=0.96, roughness=0.06, emission=(0.15,0.55,0.95,1), emission_strength=0.25, image=tex_die)
    mat_iod = make_pbr_mat("Mat_IOD", (0.58,0.32,0.88,1), metallic=0.94, roughness=0.08, emission=(0.45,0.20,0.85,1), emission_strength=0.20, image=tex_die)
    mat_smd = make_pbr_mat("Mat_SMD", (0.78,0.62,0.28,1), metallic=0.8, roughness=0.28)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.25, roughness=0.22, image=tex_seal)

    is_xeon = (style == 'xeon')
    is_tall = (style == 'lga1851')
    sub_w = 3.4 if is_xeon else 2.6
    sub_d = 3.8 if is_xeon else (3.15 if is_tall else 2.6)

    # 1. Layer_PCB (Substrate + SMD caps + Underside LGA pads OR real 3D Gold PGA Pins!)
    pcb_root = bpy.data.objects.new("cpu_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb_root)
    create_beveled_box("substrate", (sub_w, sub_d, 0.16), loc=(0, 0, 0), bevel=0.025, mat=mat_sub, parent=pcb_root)
    # Pin-1 gold alignment triangle corner
    create_beveled_box("pin1_tri", (0.24, 0.24, 0.175), loc=(-sub_w*0.43, -sub_d*0.43, 0.005), bevel=0.01, mat=mat_gold, parent=pcb_root)

    if has_pins:
        # REAL 3D Metallic Gold PGA Pins (AMD Athlon AM4!)
        grid_n = 11
        for ix in range(grid_n):
            for iy in range(grid_n):
                if 3 <= ix <= 7 and 3 <= iy <= 7:
                    continue
                px = -sub_w*0.42 + (ix / (grid_n - 1)) * sub_w * 0.84
                py = -sub_d*0.42 + (iy / (grid_n - 1)) * sub_d * 0.84
                create_cylinder(f"pin_{ix}_{iy}", 0.024, 0.22, 6, loc=(px, py, -0.18), mat=mat_gold, parent=pcb_root)
    else:
        # Textured gold LGA contact pad matrix on bottom face
        create_beveled_box("lga_pad_plate", (sub_w*0.92, sub_d*0.92, 0.03), loc=(0, 0, -0.095), bevel=0.005, mat=mat_pads, parent=pcb_root)

    # Tiny SMD capacitors around perimeter (signature AM5 / server PCB detail!)
    for s in range(6):
        offset = -0.85 + s * 0.34
        create_beveled_box(f"smd_l_{s}", (0.12, 0.06, 0.05), loc=(-sub_w*0.44, offset, 0.10), bevel=0.005, mat=mat_smd, parent=pcb_root)
        create_beveled_box(f"smd_r_{s}", (0.12, 0.06, 0.05), loc=(sub_w*0.44, offset, 0.10), bevel=0.005, mat=mat_smd, parent=pcb_root)
    join_children_to_mesh(pcb_root, "Layer_PCB")

    # 2. Layer_Die (Silicon Dies Under IHS — Deliddable!)
    die_root = bpy.data.objects.new("cpu_die_tmp", None)
    bpy.context.scene.collection.objects.link(die_root)
    if style == 'am5':
        # 2x Zen 5 CCD + 3D V-Cache + I/O Die
        create_beveled_box("iod", (1.12, 0.72, 0.11), loc=(0, 0.42, 0.13), bevel=0.01, mat=mat_iod, parent=die_root)
        create_beveled_box("ccd_0", (0.66, 0.46, 0.12), loc=(-0.44, -0.44, 0.135), bevel=0.01, mat=mat_die, parent=die_root)
        create_beveled_box("ccd_1", (0.66, 0.46, 0.12), loc=(0.44, -0.44, 0.135), bevel=0.01, mat=mat_die, parent=die_root)
    elif style == 'lga1851':
        # 4 Arrow Lake Foveros Tiles
        create_beveled_box("tile_compute", (0.92, 0.78, 0.11), loc=(-0.34, 0.44, 0.13), bevel=0.01, mat=mat_die, parent=die_root)
        create_beveled_box("tile_gpu", (0.56, 0.78, 0.11), loc=(0.54, 0.44, 0.13), bevel=0.01, mat=mat_iod, parent=die_root)
        create_beveled_box("tile_soc", (0.86, 0.68, 0.11), loc=(-0.34, -0.44, 0.13), bevel=0.01, mat=mat_iod, parent=die_root)
        create_beveled_box("tile_io", (0.56, 0.68, 0.11), loc=(0.54, -0.44, 0.13), bevel=0.01, mat=mat_die, parent=die_root)
    elif style == 'xeon':
        # Giant 306mm2 Broadwell-EP 14-Core Server Die
        create_beveled_box("xeon_die", (1.52, 1.92, 0.13), loc=(0, 0, 0.14), bevel=0.015, mat=mat_die, parent=die_root)
    else:
        # Athlon Picasso APU Die
        create_beveled_box("athlon_die", (0.88, 1.05, 0.11), loc=(0, 0, 0.13), bevel=0.012, mat=mat_die, parent=die_root)
    join_children_to_mesh(die_root, "Layer_Die")

    # 3. Layer_IHS (Authentic Sculpted Nickel Heatspreader!)
    ihs_root = bpy.data.objects.new("cpu_ihs_tmp", None)
    bpy.context.scene.collection.objects.link(ihs_root)
    create_beveled_box("ihs_main", (sub_w*0.76, sub_d*0.76, 0.24), loc=(0, 0, 0.28), bevel=0.045, mat=mat_ihs, parent=ihs_root)
    if style == 'am5':
        # Signature AM5 notched "octopus" side tabs
        for sx in (-1, 1):
            for sy in (-0.52, 0.52):
                create_beveled_box(f"tab_x_{sx}_{sy}", (0.34, 0.42, 0.14), loc=(sx*sub_w*0.42, sy, 0.18), bevel=0.02, mat=mat_ihs, parent=ihs_root)
        for sy in (-1, 1):
            for sx in (-0.52, 0.52):
                create_beveled_box(f"tab_y_{sx}_{sy}", (0.42, 0.34, 0.14), loc=(sx, sy*sub_d*0.42, 0.18), bevel=0.02, mat=mat_ihs, parent=ihs_root)
    elif style == 'xeon':
        # Signature LGA2011-3 server clamping wings
        create_beveled_box("wing_l", (0.38, 1.35, 0.12), loc=(-sub_w*0.44, 0, 0.18), bevel=0.02, mat=mat_ihs, parent=ihs_root)
        create_beveled_box("wing_r", (0.38, 1.35, 0.12), loc=(sub_w*0.44, 0, 0.18), bevel=0.02, mat=mat_ihs, parent=ihs_root)
    else:
        # Lower skirt flange
        create_beveled_box("ihs_skirt", (sub_w*0.86, sub_d*0.86, 0.08), loc=(0, 0, 0.14), bevel=0.02, mat=mat_ihs, parent=ihs_root)
    join_children_to_mesh(ihs_root, "Layer_IHS")

    # 4. Layer_Seal (Factory Warranty Seal)
    seal_root = bpy.data.objects.new("cpu_seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal_root)
    create_beveled_box("seal", (0.70, 0.28, 0.04), loc=(sub_w*0.30, -sub_d*0.32, 0.42), bevel=0.006, mat=mat_seal, parent=seal_root)
    join_children_to_mesh(seal_root, "Layer_Seal")

    render_path = os.path.join(OUT_RENDERS, f"{model_id}.png")
    setup_studio_and_render(render_path, cam_loc=(3.2, -3.5, 3.8), target=(0, 0, 0.15))

    glb_path = os.path.join(OUT_MODELS, f"{model_id}.glb")
    export_glb(glb_path)
    print(f"Built CPU {model_id}: GLB + PNG done!")

# ===================== BUILD ALL 9 TEXTURED MASTER MODELS & 2D RENDERS! =====================
# 1. ASUS ROG Astral (Flagship NVIDIA: RTX 5090 / 5080 — Quad-Fan!)
build_asus_gpu(
    model_id="gpu_rog_astral",
    family_style="astral",
    title_text="ROG ASTRAL",
    sub_text="GEFORCE RTX 5090",
    card_len=6.1,
    card_wid=2.65,
    thick_z=1.18,
    fan_count=3,
    has_rear_fan=True,
    shroud_rgb=(0.09, 0.10, 0.13),
    accent_rgb=(0.08, 0.90, 0.82),
    trim_rgb=(0.68, 0.72, 0.78),
)

# 2. ASUS ROG Strix (High-End NVIDIA: RTX 5070 Ti / 5070 / RTX 4090 / 4080S)
build_asus_gpu(
    model_id="gpu_rog_strix",
    family_style="strix",
    title_text="ROG STRIX",
    sub_text="GEFORCE RTX",
    card_len=5.85,
    card_wid=2.55,
    thick_z=1.06,
    fan_count=3,
    has_rear_fan=False,
    shroud_rgb=(0.07, 0.08, 0.11),
    accent_rgb=(0.95, 0.14, 0.28),
    trim_rgb=(0.10, 0.78, 0.96),
)

# 3. ASUS TUF Gaming (Mid/Entry NVIDIA: RTX 5060 Ti / 5060 / 5050 / 4060 / 3060 / GTX)
build_asus_gpu(
    model_id="gpu_tuf_gaming",
    family_style="tuf",
    title_text="TUF GAMING",
    sub_text="GEFORCE RTX",
    card_len=5.45,
    card_wid=2.45,
    thick_z=0.98,
    fan_count=3,
    has_rear_fan=False,
    shroud_rgb=(0.13, 0.14, 0.16),
    accent_rgb=(0.96, 0.68, 0.10),
    trim_rgb=(0.24, 0.27, 0.30),
)

# 3b. ASUS TUF Gaming Compact 2-Fan (Entry NVIDIA: RTX 5050 / 4060 / 3050 / GTX 1660 / 1060)
build_asus_gpu(
    model_id="gpu_tuf_2fan",
    family_style="tuf",
    title_text="TUF GAMING",
    sub_text="GEFORCE COMPACT",
    card_len=4.45,
    card_wid=2.36,
    thick_z=0.90,
    fan_count=2,
    has_rear_fan=False,
    shroud_rgb=(0.14, 0.15, 0.17),
    accent_rgb=(0.96, 0.68, 0.10),
    trim_rgb=(0.24, 0.27, 0.31),
)

# 4. ASUS PRIME Triple-Fan (AMD Radeon RX 9070 XT / 9070 / 7900 XTX / 7800 XT)
build_asus_gpu(
    model_id="gpu_asus_prime_3fan",
    family_style="prime3",
    title_text="ASUS PRIME",
    sub_text="RADEON RX 9070 XT",
    card_len=5.55,
    card_wid=2.36,
    thick_z=0.84,
    fan_count=3,
    has_rear_fan=False,
    shroud_rgb=(0.08, 0.09, 0.10),
    accent_rgb=(0.92, 0.16, 0.22),
    trim_rgb=(0.82, 0.85, 0.90),
    chiplet_die=True,
)

# 5. ASUS PRIME Dual-Fan Compact (AMD Radeon RX 9060 XT / 9060 / 9050 / 7600 / 6600 / RX 580)
build_asus_gpu(
    model_id="gpu_asus_prime_2fan",
    family_style="prime2",
    title_text="ASUS PRIME",
    sub_text="RADEON RX COMPACT",
    card_len=4.45,
    card_wid=2.32,
    thick_z=0.80,
    fan_count=2,
    has_rear_fan=False,
    shroud_rgb=(0.10, 0.11, 0.13),
    accent_rgb=(0.92, 0.18, 0.24),
    trim_rgb=(0.86, 0.88, 0.92),
    chiplet_die=False,
)

# 6-9. Detailed 3D CPUs (AM5 X3D, LGA1851 Core Ultra, LGA2011-3 Xeon, AM4 PGA Athlon)
build_cpu_model("cpu_am5_x3d", "am5", "AMD RYZEN", "9850X3D", "AM5 ZEN 5", (0.04, 0.36, 0.22), (0.85, 0.14, 0.16), has_pins=False)
build_cpu_model("cpu_lga1851_ultra", "lga1851", "INTEL CORE", "ULTRA 9 285K", "LGA1851", (0.04, 0.26, 0.44), (0.05, 0.35, 0.72), has_pins=False)
build_cpu_model("cpu_xeon_2011", "xeon", "INTEL XEON", "E5-2680 V4", "LGA2011-3 14C", (0.05, 0.32, 0.18), (0.72, 0.48, 0.05), has_pins=False)
build_cpu_model("cpu_athlon_am4", "athlon", "AMD ATHLON", "3000G AM4", "PGA PINS", (0.04, 0.38, 0.24), (0.08, 0.50, 0.45), has_pins=True)

# Save final showcase .blend with ROG Astral loaded for user inspection in Blender!
clear_scene()
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT_MODELS, "gpu_rog_astral.glb"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_MODELS, "..", "..", "blender_scripts", "BuildSmart_ROG_Astral_Showcase.blend"))
print("ALL 9 BLENDER 3D GLB MODELS + 9 STUDIO 2D PNG RENDERS COMPLETE!")
