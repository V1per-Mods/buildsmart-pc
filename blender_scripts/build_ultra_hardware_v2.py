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

# ===================== CRISP PIXEL FONT =====================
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
    '+': ["00000","00100","00100","11111","00100","00100","00000"],
}

def draw_text(img, text, x0, y0, scale, color):
    h, w, _ = img.shape
    cx = x0
    for ch in text.upper():
        glyph = FONT_5X7.get(ch, FONT_5X7[' '])
        for ri, row in enumerate(glyph):
            for ci, bit in enumerate(row):
                if bit == '1':
                    px = cx + ci * scale
                    py = y0 + (6 - ri) * scale
                    x1, x2 = max(0, px), min(w, px + scale)
                    y1, y2 = max(0, py), min(h, py + scale)
                    if x2 > x1 and y2 > y1:
                        img[y1:y2, x1:x2, :3] = color
                        img[y1:y2, x1:x2, 3] = 1.0
        cx += 6 * scale

def save_bpy_image(name, arr):
    h, w, _ = arr.shape
    if name in bpy.data.images:
        bpy.data.images.remove(bpy.data.images[name])
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=True)
    img.pixels.foreach_set(arr.ravel().astype(np.float32))
    fp = os.path.join(OUT_TEX, f"{name}.png")
    img.filepath_raw = fp
    img.file_format = 'PNG'
    img.save()
    img.pack()
    return img

def clear_scene():
    for col in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for item in list(col):
            col.remove(item, do_unlink=True)

# ===================== PROCEDURAL PBR TEXTURES =====================
def make_pcb_texture(name, base_rgb=(0.035, 0.045, 0.055), trace_rgb=(0.11, 0.19, 0.16), label="ASUS PCB REV 3.0"):
    w, h = 512, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = base_rgb
    # Angled PCB signal buses
    for y in range(10, h-10, 6):
        arr[y:y+1, 14:w-14, :3] = trace_rgb
    for x in range(16, w-16, 14):
        arr[14:h-14, x:x+1, :3] = (trace_rgb[0]*0.7, trace_rgb[1]*0.7, trace_rgb[2]*0.7)
    # Gold vias
    for y in range(14, h-14, 22):
        for x in range(22, w-22, 28):
            arr[y:y+3, x:x+3, :3] = (0.82, 0.65, 0.22)
    arr[4:6, 4:w-4, :3] = (0.65, 0.70, 0.75)
    arr[h-6:h-4, 4:w-4, :3] = (0.65, 0.70, 0.75)
    draw_text(arr, label, 22, 16, 2, (0.82, 0.86, 0.90))
    return save_bpy_image(name, arr)

def make_shroud_texture(name, base_rgb, accent_rgb, pattern="astral", label_text=""):
    w, h = 512, 512
    arr = np.ones((h, w, 4), dtype=np.float32)
    rng = np.random.default_rng(abs(hash(name)) % 100000)
    streaks = rng.uniform(-0.022, 0.022, size=(h, 1, 1))
    grain = rng.uniform(-0.008, 0.008, size=(h, w, 1))
    for c in range(3):
        arr[:, :, c] = np.clip(base_rgb[c] + streaks[:, :, 0] + grain[:, :, 0], 0.01, 0.98)

    yy, xx = np.mgrid[0:h, 0:w]
    if pattern == "strix":
        diag = (xx + yy) % 58
        arr[(diag < 8) & (xx > 280), :3] = accent_rgb
        arr[(diag >= 12) & (diag < 18) & (xx > 310), :3] = (0.04, 0.82, 0.96)
    elif pattern == "tuf":
        stripe = ((xx - yy) % 42) < 11
        arr[stripe & (yy > 28) & (yy < 76) & (xx > 40) & (xx < 230), :3] = accent_rgb
    elif pattern == "prime":
        dist = np.sqrt((xx - 130.0)**2 + (yy - 256.0)**2)
        arr[((dist > 155) & (dist < 160)) | ((dist > 184) & (dist < 188)), :3] = (0.80, 0.84, 0.88)
    elif pattern == "astral":
        arr[18:22, 24:w-24, :3] = accent_rgb
        arr[h-22:h-18, 24:w-24, :3] = accent_rgb
        for x in range(70, w-70, 110):
            arr[24:64, x:x+3, :3] = (0.50, 0.56, 0.62)

    if label_text:
        draw_text(arr, label_text, 28, h // 2 - 14, 4, accent_rgb)
    return save_bpy_image(name, arr)

def make_nameplate_texture(name, title_text, sub_text, bg_rgb, accent_rgb):
    w, h = 512, 128
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = bg_rgb
    arr[5:10, 12:w-12, :3] = accent_rgb
    arr[h-10:h-5, 12:w-12, :3] = accent_rgb
    draw_text(arr, title_text, 22, 66, 5, (0.98, 0.99, 1.0))
    draw_text(arr, sub_text, 24, 24, 3, accent_rgb)
    return save_bpy_image(name, arr)

def make_circular_seal_texture(name, brand="ASUS"):
    """Realistic circular white/silver/red tamper screw warranty seal!"""
    w, h = 256, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt((xx - 128.0)**2 + (yy - 128.0)**2)
    arr[:, :, :3] = (0.92, 0.94, 0.96)
    arr[(r > 108) & (r < 122), :3] = (0.84, 0.10, 0.14)
    arr[(r > 96) & (r < 103), :3] = (0.90, 0.72, 0.18)
    bx = 68 if len(brand) >= 4 else 94
    draw_text(arr, brand, bx, 152, 5, (0.12, 0.14, 0.18))
    draw_text(arr, "VOID", 76, 108, 4, (0.82, 0.08, 0.12))
    draw_text(arr, "SEAL", 78, 68, 4, (0.18, 0.20, 0.24))
    return save_bpy_image(name, arr)

def make_die_texture(name, tint_rgb=(0.10, 0.34, 0.62)):
    w, h = 256, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = tint_rgb
    for gy in range(6, h-6, 16):
        for gx in range(6, w-6, 20):
            arr[gy:gy+11, gx:gx+15, 0] = min(1.0, tint_rgb[0] + 0.16)
            arr[gy:gy+11, gx:gx+15, 1] = min(1.0, tint_rgb[1] + 0.24)
            arr[gy:gy+11, gx:gx+15, 2] = min(1.0, tint_rgb[2] + 0.30)
            arr[gy+2:gy+9, gx+2:gx+13, :3] *= 0.82
    return save_bpy_image(name, arr)

def make_cpu_ihs_texture(name, line1, line2, line3, accent_rgb):
    w, h = 512, 512
    arr = np.ones((h, w, 4), dtype=np.float32)
    rng = np.random.default_rng(abs(hash(name)) % 100000)
    streaks = rng.uniform(-0.018, 0.018, size=(h, 1, 1))
    arr[:, :, 0] = np.clip(0.78 + streaks[:, :, 0], 0.68, 0.90)
    arr[:, :, 1] = np.clip(0.80 + streaks[:, :, 0], 0.70, 0.92)
    arr[:, :, 2] = np.clip(0.83 + streaks[:, :, 0], 0.72, 0.95)
    # Realistic QR matrix corner
    for qy in range(8):
        for qx in range(8):
            if (qx * 7 + qy * 13) % 3 == 0:
                arr[72+qy*6:78+qy*6, 370+qx*6:376+qx*6, :3] = (0.15, 0.17, 0.20)
    draw_text(arr, line1, 68, 345, 6, accent_rgb)
    draw_text(arr, line2, 68, 255, 5, (0.16, 0.18, 0.22))
    draw_text(arr, line3, 68, 175, 4, (0.28, 0.31, 0.36))
    draw_text(arr, "DIFFUSED IN TAIWAN", 68, 92, 2, (0.34, 0.37, 0.42))
    return save_bpy_image(name, arr)

def make_lga_pads_texture(name):
    w, h = 256, 256
    arr = np.ones((h, w, 4), dtype=np.float32)
    arr[:, :, :3] = (0.04, 0.28, 0.16)
    for y in range(8, h-8, 6):
        for x in range(8, w-8, 6):
            if 88 < x < 168 and 88 < y < 168:
                continue
            arr[y:y+4, x:x+4, :3] = (0.90, 0.72, 0.20)
    return save_bpy_image(name, arr)

def make_pbr_mat(name, base_color=(0.2,0.2,0.2,1), metallic=0.5, roughness=0.35, emission=None, emission_strength=0.0, image=None, emissive_image=False, alpha=1.0):
    if name in bpy.data.materials:
        bpy.data.materials.remove(bpy.data.materials[name])
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.85
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.03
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

# ===================== ADVANCED SMOOTH GEOMETRY HELPERS =====================
def apply_box_uvs(mesh):
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active
    if not mesh.vertices:
        return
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
                uv_layer.data[li].uv = ((v.x - min_x)/dx, (v.y - min_y)/dy)
            elif ay >= ax:
                uv_layer.data[li].uv = ((v.x - min_x)/dx, (v.z - min_z)/dz)
            else:
                uv_layer.data[li].uv = ((v.y - min_y)/dy, (v.z - min_z)/dz)

def set_smooth_with_bevel(obj, smooth=True):
    if obj.type != 'MESH':
        return
    for p in obj.data.polygons:
        p.use_smooth = smooth

def create_beveled_box(name, size, loc=(0,0,0), rot=(0,0,0), bevel=0.025, segs=3, mat=None, parent=None, smooth=False):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size)*0.36), segments=segs, affect='EDGES')
    bm.to_mesh(mesh)
    bm.free()
    apply_box_uvs(mesh)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        set_smooth_with_bevel(obj, True)
    if parent:
        obj.parent = parent
    return obj

def create_extruded_poly(name, pts_2d, thickness, z_center=0.0, bevel=0.03, segs=3, mat=None, parent=None, smooth=False):
    """Extrude ANY custom 2D sculpted silhouette (chamfered GPU shroud, octopus AM5 IHS, curved RAM fin!)"""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    z0 = z_center - thickness * 0.5
    verts_b = [bm.verts.new((x, y, z0)) for (x, y) in pts_2d]
    face_b = bm.faces.new(verts_b)
    bmesh.ops.recalc_face_normals(bm, faces=[face_b])
    ret = bmesh.ops.extrude_face_region(bm, geom=[face_b])
    extruded_verts = [e for e in ret['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=extruded_verts, vec=(0, 0, thickness))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, thickness*0.35), segments=segs, affect='EDGES')
    bm.to_mesh(mesh)
    bm.free()
    apply_box_uvs(mesh)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        set_smooth_with_bevel(obj, True)
    if parent:
        obj.parent = parent
    return obj

def boolean_subtract_cylinders(target_obj, cyl_specs):
    """Carve TRUE smooth cylindrical fan apertures / vents right out of solid sculpted shrouds & backplates!"""
    for idx, (cx, cy, cz, radius, depth) in enumerate(cyl_specs):
        cutter = create_cylinder(f"cut_{idx}", radius, depth, segments=48, loc=(cx, cy, cz))
        mod = target_obj.modifiers.new(name=f"BoolCut_{idx}", type='BOOLEAN')
        mod.operation = 'DIFFERENCE'
        mod.object = cutter
        bpy.context.view_layer.objects.active = target_obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter, do_unlink=True)
    apply_box_uvs(target_obj.data)

def create_cylinder(name, radius, depth, segments=32, loc=(0,0,0), rot=(0,0,0), mat=None, parent=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius, depth=depth)
    bm.to_mesh(mesh)
    bm.free()
    apply_box_uvs(mesh)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        set_smooth_with_bevel(obj, True)
    if parent:
        obj.parent = parent
    return obj

def create_ring_torus(name, major_r, minor_r, seg_maj=44, seg_min=14, loc=(0,0,0), rot=(0,0,0), mat=None, parent=None):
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
    set_smooth_with_bevel(obj, True)
    if parent:
        obj.parent = parent
    return obj

def create_curved_heatpipe(name, points, radius=0.052, mat=None, parent=None):
    """Build real smooth S-bent tubular copper heatpipes via Bezier/Poly spline + bevel depth!"""
    curve_data = bpy.data.curves.new(name=name + "_crv", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 5
    curve_data.resolution_u = 10
    spline = curve_data.splines.new('NURBS')
    spline.points.add(len(points) - 1)
    for idx, (x, y, z) in enumerate(points):
        spline.points[idx].co = (x, y, z, 1.0)
    spline.use_endpoint_u = True
    crv_obj = bpy.data.objects.new(name + "_tmpcrv", curve_data)
    bpy.context.scene.collection.objects.link(crv_obj)
    bpy.ops.object.select_all(action='DESELECT')
    crv_obj.select_set(True)
    bpy.context.view_layer.objects.active = crv_obj
    bpy.ops.object.convert(target='MESH')
    mesh_obj = bpy.context.view_layer.objects.active
    mesh_obj.name = name
    if mat:
        mesh_obj.data.materials.append(mat)
    set_smooth_with_bevel(mesh_obj, True)
    if parent:
        mesh_obj.parent = parent
    return mesh_obj

def build_curved_axial_fan(name, radius, loc, blade_mat, hub_mat, ring_mat, blade_count=11, flip_z=False):
    """True aerodynamic swept curved-blade ASUS Axial-Tech fan with outer barrier ring & smooth shading!"""
    root = bpy.data.objects.new(name + "_tmp", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc

    create_cylinder("hub", radius * 0.30, 0.14, 32, loc=(0, 0, 0), mat=hub_mat, parent=root)
    create_cylinder("cap", radius * 0.22, 0.165, 32, loc=(0, 0, 0.012 if not flip_z else -0.012), mat=ring_mat, parent=root)
    create_ring_torus("barrier", radius * 0.94, 0.032, 44, 10, loc=(0, 0, 0), mat=blade_mat, parent=root)

    # Sculpted curved swept airfoil blades via lofted cross-sections!
    mesh = bpy.data.meshes.new(name + "_blades")
    bm = bmesh.new()
    sign = -1.0 if flip_z else 1.0
    for b in range(blade_count):
        base_ang = (b / blade_count) * math.tau
        rings = []
        steps = 6
        for s in range(steps):
            t = s / (steps - 1)
            r = radius * (0.28 + t * 0.66)
            sweep = base_ang + (t ** 1.35) * 0.58 * sign
            chord = radius * (0.16 + math.sin(t * math.pi) * 0.14)
            pitch = (0.58 - t * 0.22) * sign
            thick = 0.018 * (1.0 - t * 0.35)
            # Local tangent & normal vectors
            cx, cy = math.cos(sweep) * r, math.sin(sweep) * r
            tx, ty = -math.sin(sweep), math.cos(sweep)
            cp, sp = math.cos(pitch), math.sin(pitch)
            pts = [
                (cx - tx * chord * 0.5 * cp, cy - ty * chord * 0.5 * cp, -chord * 0.5 * sp + thick),
                (cx + tx * chord * 0.5 * cp, cy + ty * chord * 0.5 * cp,  chord * 0.5 * sp + thick),
                (cx + tx * chord * 0.5 * cp, cy + ty * chord * 0.5 * cp,  chord * 0.5 * sp - thick),
                (cx - tx * chord * 0.5 * cp, cy - ty * chord * 0.5 * cp, -chord * 0.5 * sp - thick),
            ]
            rings.append([bm.verts.new(p) for p in pts])
        for s in range(steps - 1):
            r0, r1 = rings[s], rings[s + 1]
            for k in range(4):
                kn = (k + 1) % 4
                bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    b_obj = bpy.data.objects.new("blades", mesh)
    bpy.context.scene.collection.objects.link(b_obj)
    b_obj.data.materials.append(blade_mat)
    set_smooth_with_bevel(b_obj, True)
    b_obj.parent = root
    return join_children_to_mesh(root, name)

def join_children_to_mesh(empty_parent, final_name):
    children = [o for o in empty_parent.children if o.type == 'MESH']
    if not children:
        return empty_parent
    bpy.ops.object.select_all(action='DESELECT')
    for c in children:
        c.select_set(True)
    bpy.context.view_layer.objects.active = children[0]
    if len(children) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    world_mat = joined.matrix_world.copy()
    joined.parent = None
    joined.matrix_world = world_mat
    pivot = empty_parent.location.copy()
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    joined.name = final_name
    bpy.data.objects.remove(empty_parent, do_unlink=True)
    return joined

def setup_studio_and_render(png_path, cam_loc=(5.6, -6.5, 4.8), target=(0, 0, 0.25)):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 680
    scene.render.resolution_y = 420
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.04, 0.05, 0.07, 1.0)
        bg.inputs[1].default_value = 0.65

    lights = []
    def add_light(lname, loc, energy, color=(1,1,1), size=5.0):
        ld = bpy.data.lights.new(lname, type='AREA')
        ld.energy = energy
        ld.color = color
        ld.size = size
        lo = bpy.data.objects.new(lname, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        lights.append(lo)

    add_light("Key", (6.5, -6.8, 7.8), 760, (1.0, 0.99, 0.96), 5.5)
    add_light("Fill", (-6.8, -3.5, 4.5), 310, (0.72, 0.88, 1.0), 6.0)
    add_light("Rim", (0.5, 6.8, 5.2), 460, (0.88, 0.96, 1.0), 5.0)

    cam_data = bpy.data.cameras.new("RenderCam")
    cam_data.lens = 50
    cam_obj = bpy.data.objects.new("RenderCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = cam_loc
    cam_obj.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj

    scene.render.filepath = png_path
    bpy.ops.render.render(write_still=True)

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

# ===================== 1:1 SCULPTED ASUS GPU BUILDER (NON-BOXY + REAL SCREW SEAL!) =====================
def build_ultra_gpu(
    model_id,
    family_style,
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
    pat = family_style.replace('3', '').replace('2', '')
    tex_pcb = make_pcb_texture(f"tex_pcb_{model_id}", label=f"ASUS {title_text} PCB")
    tex_shroud = make_shroud_texture(f"tex_shroud_{model_id}", shroud_rgb, accent_rgb, pattern=pat)
    tex_bp = make_shroud_texture(f"tex_bp_{model_id}", (shroud_rgb[0]*0.9, shroud_rgb[1]*0.9, shroud_rgb[2]*0.9), accent_rgb, pattern=pat, label_text=title_text)
    tex_plate = make_nameplate_texture(f"tex_plate_{model_id}", title_text, sub_text, (0.03, 0.04, 0.06), accent_rgb)
    tex_seal = make_circular_seal_texture(f"tex_seal_{model_id}")
    tex_die = make_die_texture(f"tex_die_{model_id}", (0.10, 0.34, 0.60) if not chiplet_die else (0.48, 0.14, 0.24))

    mat_pcb = make_pbr_mat("Mat_PCB", (0.04,0.05,0.06,1), metallic=0.22, roughness=0.52, image=tex_pcb)
    mat_gold = make_pbr_mat("Mat_Gold", (0.94,0.74,0.22,1), metallic=0.96, roughness=0.18)
    mat_steel = make_pbr_mat("Mat_Steel", (0.80,0.84,0.88,1), metallic=0.92, roughness=0.20)
    mat_vram = make_pbr_mat("Mat_VRAM", (0.07,0.08,0.10,1), metallic=0.25, roughness=0.38)
    mat_pad = make_pbr_mat("Mat_ThermPad", (0.55,0.62,0.72,1), metallic=0.05, roughness=0.75)
    mat_vrm = make_pbr_mat("Mat_VRM", (0.28,0.31,0.36,1), metallic=0.78, roughness=0.28)
    mat_copper = make_pbr_mat("Mat_Copper", (0.88,0.46,0.18,1), metallic=0.95, roughness=0.16)
    mat_fin = make_pbr_mat("Mat_Fin", (0.70,0.74,0.79,1), metallic=0.90, roughness=0.26)
    mat_sub = make_pbr_mat("Mat_DieSub", (0.04,0.36,0.22,1), metallic=0.25, roughness=0.42)
    mat_die = make_pbr_mat("Mat_Die", (0.28,0.68,0.98,1), metallic=0.97, roughness=0.05, emission=(*accent_rgb, 1), emission_strength=0.22, image=tex_die)
    mat_shroud = make_pbr_mat("Mat_Shroud", (*shroud_rgb, 1), metallic=0.78 if family_style in ('astral','tuf') else 0.42, roughness=0.26, image=tex_shroud)
    mat_trim = make_pbr_mat("Mat_Trim", (*trim_rgb, 1), metallic=0.90, roughness=0.18)
    mat_bp = make_pbr_mat("Mat_Backplate", (*shroud_rgb, 1), metallic=0.82, roughness=0.26, image=tex_bp)
    mat_rgb = make_pbr_mat("Mat_RGB", (*accent_rgb, 1), metallic=0.1, roughness=0.12, emission=(*accent_rgb, 1), emission_strength=3.6)
    mat_blade = make_pbr_mat("Mat_Blade", (0.06,0.07,0.09,1), metallic=0.38, roughness=0.30)
    mat_hub = make_pbr_mat("Mat_Hub", (0.14,0.16,0.20,1), metallic=0.88, roughness=0.18)
    mat_plate = make_pbr_mat("Mat_Nameplate", (1,1,1,1), metallic=0.25, roughness=0.16, emission_strength=1.25, image=tex_plate, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.15, roughness=0.25, image=tex_seal)

    # 1. Layer_PCB (1:1 Detailed Multi-Layer PCB + DrMOS + 12V-2x6 + PCIe Fingers + SMD Cluster!)
    pcb_root = bpy.data.objects.new("pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb_root)
    pcb_len = card_len * 0.80
    pcb_wid = card_wid * 0.88
    create_beveled_box("pcb_board", (pcb_len, pcb_wid, 0.085), loc=(-card_len*0.07, 0, 0), bevel=0.015, mat=mat_pcb, parent=pcb_root)
    # PCIe 5.0 x16 Edge Tab + 16 individual golden finger clusters
    create_beveled_box("pcie_tab", (1.92, 0.24, 0.075), loc=(-card_len*0.18, pcb_wid*0.54, 0), bevel=0.01, mat=mat_pcb, parent=pcb_root)
    for fi in range(18):
        fx = -card_len*0.18 - 0.85 + fi * 0.10
        create_beveled_box(f"finger_{fi}", (0.06, 0.15, 0.092), loc=(fx, pcb_wid*0.60, 0), bevel=0.003, mat=mat_gold, parent=pcb_root)
    # 12V-2x6 16-Pin Power Header with internal brass pins
    create_beveled_box("pwr_hdr", (0.46, 0.24, 0.22), loc=(card_len*0.20, -pcb_wid*0.44, 0.14), bevel=0.015, mat=mat_vram, parent=pcb_root)
    for pi in range(6):
        create_cylinder(f"pwr_pin_{pi}", 0.018, 0.12, 8, loc=(card_len*0.20 - 0.15 + pi*0.06, -pcb_wid*0.53, 0.14), rot=(math.pi/2, 0, 0), mat=mat_gold, parent=pcb_root)
    # Stainless I/O Bracket with real recessed display ports + vent slots
    create_beveled_box("io_bracket", (0.09, card_wid*0.98, thick_z*0.92), loc=(-card_len*0.50, 0, thick_z*0.28), bevel=0.012, mat=mat_steel, parent=pcb_root)
    for dp in range(4):
        create_beveled_box(f"dp_shell_{dp}", (0.16, 0.24, 0.12), loc=(-card_len*0.47, -0.78 + dp*0.50, 0.12), bevel=0.008, mat=mat_steel, parent=pcb_root)
        create_beveled_box(f"dp_hole_{dp}", (0.18, 0.19, 0.07), loc=(-card_len*0.48, -0.78 + dp*0.50, 0.12), bevel=0.004, mat=mat_vram, parent=pcb_root)
    # GDDR7/GDDR6 Memory Modules + Blue-Grey Thermal Pads surrounding GPU Core (-0.48, 0)
    vram_pos = [
        (-1.12, -0.58), (-1.12, 0.0), (-1.12, 0.58),
        (0.16, -0.58), (0.16, 0.0), (0.16, 0.58),
        (-0.80, -0.84), (-0.48, -0.84), (-0.16, -0.84),
        (-0.80, 0.84), (-0.48, 0.84), (-0.16, 0.84),
    ]
    for idx, (vx, vy) in enumerate(vram_pos):
        create_beveled_box(f"vram_{idx}", (0.28, 0.23, 0.065), loc=(vx, vy, 0.075), bevel=0.006, mat=mat_vram, parent=pcb_root)
        create_beveled_box(f"vpad_{idx}", (0.24, 0.19, 0.02), loc=(vx, vy, 0.115), bevel=0.003, mat=mat_pad, parent=pcb_root)
    # 24-Phase VRM Alloy Chokes, DrMOS & 10K Solid Caps (both sides of core!)
    for r in range(10):
        cy = -0.92 + r * 0.205
        create_beveled_box(f"drmos_r_{r}", (0.11, 0.11, 0.05), loc=(0.64, cy, 0.065), bevel=0.005, mat=mat_vram, parent=pcb_root)
        create_beveled_box(f"choke_r_{r}", (0.19, 0.17, 0.14), loc=(0.86, cy, 0.11), bevel=0.015, mat=mat_vrm, parent=pcb_root)
        create_cylinder(f"cap_r_{r}", 0.058, 0.15, 16, loc=(1.12, cy, 0.115), mat=mat_steel, parent=pcb_root)
        create_beveled_box(f"choke_l_{r}", (0.18, 0.17, 0.13), loc=(-1.62, cy, 0.105), bevel=0.012, mat=mat_vrm, parent=pcb_root)
    # Rear GPU Core MLCC SMD Decoupling Array (visible when backplate is removed!)
    for sx in range(5):
        for sy in range(5):
            create_beveled_box(f"mlcc_{sx}_{sy}", (0.055, 0.032, 0.028), loc=(-0.70 + sx*0.11, -0.22 + sy*0.11, -0.055), bevel=0.003, mat=mat_gold, parent=pcb_root)
    join_children_to_mesh(pcb_root, "Layer_PCB")

    # 2. Layer_Die (Mirror Silicon Die + Retention Shim + Micro SMD Ring)
    die_root = bpy.data.objects.new("die_tmp", None)
    bpy.context.scene.collection.objects.link(die_root)
    create_beveled_box("die_pkg", (1.16, 1.16, 0.065), loc=(-0.48, 0, 0.08), bevel=0.012, mat=mat_sub, parent=die_root)
    create_beveled_box("die_shim", (0.98, 0.98, 0.025), loc=(-0.48, 0, 0.115), bevel=0.005, mat=mat_steel, parent=die_root)
    # Micro SMD caps around silicon package
    for k in range(8):
        ang = (k / 8) * math.tau
        create_beveled_box(f"dcap_{k}", (0.05, 0.03, 0.025), loc=(-0.48 + math.cos(ang)*0.48, math.sin(ang)*0.48, 0.12), rot=(0, 0, ang), bevel=0.002, mat=mat_gold, parent=die_root)
    if chiplet_die:
        create_beveled_box("gcd", (0.50, 0.58, 0.085), loc=(-0.48, 0, 0.14), bevel=0.008, mat=mat_die, parent=die_root)
        for side in (-1, 1):
            for j in (-1, 0, 1):
                create_beveled_box(f"mcd_{side}_{j}", (0.15, 0.17, 0.08), loc=(-0.48 + side*0.37, j*0.23, 0.14), bevel=0.005, mat=mat_die, parent=die_root)
    else:
        ds = 0.72 if family_style == 'astral' else 0.58
        create_beveled_box("gpu_die", (ds, ds*0.92, 0.088), loc=(-0.48, 0, 0.142), bevel=0.008, mat=mat_die, parent=die_root)
    join_children_to_mesh(die_root, "Layer_Die")

    # 3. Layer_Backplate (Chamfered Sculpted Metal Backplate + REAL Rear Aperture Cutout + 4 Chrome Spring Screws!)
    bp_root = bpy.data.objects.new("bp_tmp", None)
    bpy.context.scene.collection.objects.link(bp_root)
    hw, hl = card_wid * 0.5, card_len * 0.5
    chamf = 0.22
    bp_pts = [(-hl+chamf, -hw), (hl-chamf, -hw), (hl, -hw+chamf), (hl, hw-chamf), (hl-chamf, hw), (-hl+chamf, hw), (-hl, hw-chamf), (-hl, -hw+chamf)]
    bp_plate = create_extruded_poly("bp_plate", bp_pts, 0.09, z_center=-0.18, bevel=0.022, segs=3, mat=mat_bp)
    if has_rear_fan:
        # Real Boolean cylindrical cutout for ROG Astral 4th rear fan!
        boolean_subtract_cylinders(bp_plate, [(card_len*0.31, 0, -0.18, 0.72, 0.40)])
        bp_plate.parent = bp_root
        create_ring_torus("astral_rear_ring", 0.74, 0.048, 40, 12, loc=(card_len*0.31, 0, -0.22), mat=mat_trim, parent=bp_root)
    else:
        bp_plate.parent = bp_root
        for v in range(6):
            create_beveled_box(f"vent_{v}", (0.08, card_wid*0.58, 0.035), loc=(card_len*0.18 + v*0.21, 0, -0.225), bevel=0.006, mat=mat_trim, parent=bp_root)
    # Retention X-Bracket + 4 Realistic Chrome Spring Screws on GPU Backplate!
    create_beveled_box("x_arm1", (0.94, 0.12, 0.04), loc=(-0.48, 0, -0.235), rot=(0, 0, 0.785), bevel=0.008, mat=mat_steel, parent=bp_root)
    create_beveled_box("x_arm2", (0.94, 0.12, 0.04), loc=(-0.48, 0, -0.235), rot=(0, 0, -0.785), bevel=0.008, mat=mat_steel, parent=bp_root)
    screw_coords = [(-0.80, -0.32), (-0.80, 0.32), (-0.16, -0.32), (-0.16, 0.32)]
    for si, (sx, sy) in enumerate(screw_coords):
        create_cylinder(f"spring_screw_{si}", 0.085, 0.07, 18, loc=(sx, sy, -0.255), mat=mat_steel, parent=bp_root)
    create_beveled_box("bp_glow", (card_len*0.44, 0.08, 0.03), loc=(-0.3, -card_wid*0.38, -0.235), bevel=0.008, mat=mat_rgb, parent=bp_root)
    join_children_to_mesh(bp_root, "Layer_Backplate")

    # 4. Layer_Seal — AUTHENTIC 1:1 WARRANTY SEAL LOCATION DIRECTLY ON THE TOP-RIGHT BACKPLATE SPRING SCREW!
    seal_root = bpy.data.objects.new("seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal_root)
    create_cylinder("screw_seal_sticker", 0.125, 0.016, 28, loc=(-0.16, 0.32, -0.295), mat=mat_seal, parent=seal_root)
    join_children_to_mesh(seal_root, "Layer_Seal")

    # 5. Layer_Heatsink (46 Thin Aluminum Fins + Copper Vapor Chamber + REAL S-BENT Curved Copper Heatpipes!)
    hs_root = bpy.data.objects.new("hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs_root)
    fin_h = thick_z * 0.56
    fin_z = 0.22 + fin_h * 0.5
    fin_n = 46 if fan_count == 3 else 34
    for i in range(fin_n):
        fx = -card_len*0.45 + (i / (fin_n - 1)) * (card_len * 0.90)
        create_beveled_box(f"fin_{i}", (0.032, card_wid*0.84, fin_h), loc=(fx, 0, fin_z), bevel=0.003, segs=1, mat=mat_fin, parent=hs_root)
    # Copper Vapor Chamber Coldplate
    create_beveled_box("vapor_base", (1.62, 1.54, 0.11), loc=(-0.48, 0, 0.21), bevel=0.02, mat=mat_copper, parent=hs_root)
    # REAL S-BENT CURVED COPPER HEATPIPES looping through the coldplate & fin array!
    pipe_n = 6 if family_style in ('astral', 'strix') else 4
    for p in range(pipe_n):
        py_out = -0.78 + (p / max(1, pipe_n - 1)) * 1.56
        py_mid = py_out * 0.42
        pz_hi = 0.38 + (p % 2) * 0.18
        pts = [
            (-card_len*0.44, py_out, pz_hi),
            (-1.25, py_mid, 0.24),
            (-0.48, py_mid, 0.22),
            (0.35, py_mid, 0.26),
            (card_len*0.24, py_out, pz_hi),
            (card_len*0.45, py_out * 0.92, pz_hi + 0.05),
        ]
        create_curved_heatpipe(f"hpipe_{p}", pts, radius=0.052, mat=mat_copper, parent=hs_root)
    join_children_to_mesh(hs_root, "Layer_Heatsink")

    # 6. Layer_Shroud — TRUE SCULPTED SOLID MOLDED SHELL WITH BOOLEAN-CARVED CIRCULAR FAN APERTURES!
    shroud_root = bpy.data.objects.new("shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud_root)
    fan_r = 0.80 if fan_count == 3 else 0.94
    fan_xs = [-1.82, 0.0, 1.82] if fan_count == 3 else [-1.18, 1.18]
    top_z = thick_z * 0.92
    shroud_z = thick_z * 0.56
    rail_h = thick_z * 0.82

    # Sculpted chamfered octagonal solid shroud shell (NOT 4 glued boxy sticks!)
    sh_hw = (card_wid + 0.14) * 0.5
    sh_hl = (card_len + 0.16) * 0.5
    sc = 0.30 if family_style in ('astral', 'strix') else (0.36 if family_style == 'tuf' else 0.18)
    sh_pts = [
        (-sh_hl + sc, -sh_hw), (sh_hl - sc, -sh_hw), (sh_hl, -sh_hw + sc),
        (sh_hl, sh_hw - sc), (sh_hl - sc, sh_hw), (-sh_hl + sc, sh_hw),
        (-sh_hl, sh_hw - sc), (-sh_hl, -sh_hw + sc),
    ]
    shroud_shell = create_extruded_poly("shroud_shell", sh_pts, rail_h, z_center=shroud_z, bevel=0.065, segs=3, mat=mat_shroud)
    # Carve out inner heatsink bay + circular fan apertures using exact Boolean difference!
    # First hollow bottom cavity so fins sit cleanly inside
    inner_cutter = create_beveled_box("inner_cav", (card_len - 0.36, card_wid - 0.32, rail_h * 0.84), loc=(0, 0, shroud_z - 0.14), bevel=0.04)
    mod_in = shroud_shell.modifiers.new("Hollow", type='BOOLEAN')
    mod_in.operation = 'DIFFERENCE'
    mod_in.object = inner_cutter
    bpy.context.view_layer.objects.active = shroud_shell
    bpy.ops.object.modifier_apply(modifier=mod_in.name)
    bpy.data.objects.remove(inner_cutter, do_unlink=True)
    # Now carve smooth circular cylindrical fan wells right through the top shroud face!
    cyl_cuts = [(fx, 0, top_z, fan_r + 0.06, 0.65) for fx in fan_xs]
    boolean_subtract_cylinders(shroud_shell, cyl_cuts)
    shroud_shell.parent = shroud_root

    # Machined Metallic Fan Trim Rings seated flush in the carved circular apertures
    for idx, fx in enumerate(fan_xs):
        create_ring_torus(f"bezel_{idx}", fan_r + 0.065, 0.045, 44, 12, loc=(fx, 0, top_z + 0.03), mat=mat_trim, parent=shroud_root)

    # Signature ASUS Sculpted Lineup Accents
    if family_style == 'astral':
        for sx in (-1, 1):
            for sy in (-1, 1):
                create_beveled_box(f"astral_armor_{sx}_{sy}", (0.86, 0.34, rail_h*1.03), loc=(sx*(card_len*0.42), sy*(card_wid*0.48), shroud_z+0.01), bevel=0.06, segs=3, mat=mat_trim, parent=shroud_root)
        create_beveled_box("astral_rgb", (card_len*0.60, 0.06, 0.065), loc=(0.05, -sh_hw-0.02, top_z-0.10), bevel=0.015, mat=mat_rgb, parent=shroud_root)
    elif family_style == 'strix':
        # Curved RGB Tail Ring on right endcap + cyber diagonal grooves
        create_beveled_box("strix_tail_rgb", (0.16, card_wid*0.86, rail_h*0.82), loc=(sh_hl+0.01, 0, shroud_z), bevel=0.055, segs=3, mat=mat_rgb, parent=shroud_root)
        create_beveled_box("strix_slash_1", (0.90, 0.10, 0.07), loc=(card_len*0.26, -card_wid*0.44, top_z+0.05), rot=(0, 0, 0.32), bevel=0.018, mat=mat_rgb, parent=shroud_root)
        create_beveled_box("strix_slash_2", (0.76, 0.09, 0.07), loc=(-card_len*0.26, card_wid*0.44, top_z+0.05), rot=(0, 0, 0.32), bevel=0.018, mat=mat_trim, parent=shroud_root)
    elif family_style == 'tuf':
        for sx in (-1, 1):
            create_beveled_box(f"tuf_armor_{sx}", (0.58, card_wid+0.20, rail_h*0.92), loc=(sx*card_len*0.46, 0, shroud_z), bevel=0.07, segs=3, mat=mat_trim, parent=shroud_root)
        # Exposed industrial Torx bolt heads on TUF armor
        for bx in (-card_len*0.44, card_len*0.44):
            for by in (-card_wid*0.42, card_wid*0.42):
                create_cylinder(f"bolt_{bx}_{by}", 0.055, 0.06, 6, loc=(bx, by, top_z+0.04), mat=mat_steel, parent=shroud_root)
        create_beveled_box("tuf_amber_led", (0.64, 0.06, 0.14), loc=(card_len*0.27, -sh_hw-0.02, shroud_z+0.06), bevel=0.02, mat=mat_rgb, parent=shroud_root)
    else:
        # ASUS PRIME: Sleek curved chamfered brushed-silver aesthetic accent bar
        create_beveled_box("prime_silver", (card_len*0.86, 0.06, 0.07), loc=(0, -sh_hw-0.01, top_z-0.06), bevel=0.02, mat=mat_trim, parent=shroud_root)
        create_beveled_box("prime_back_trim", (card_len*0.74, 0.08, 0.04), loc=(0, card_wid*0.48, top_z+0.05), bevel=0.012, mat=mat_trim, parent=shroud_root)

    join_children_to_mesh(shroud_root, "Layer_Shroud")

    # Separate Illuminated Side Brand Nameplate
    np_root = bpy.data.objects.new("np_tmp", None)
    bpy.context.scene.collection.objects.link(np_root)
    create_beveled_box("brand_plate", (card_len*0.46, 0.05, rail_h*0.40), loc=(-card_len*0.10, -sh_hw-0.025, shroud_z+0.02), bevel=0.012, mat=mat_plate, parent=np_root)
    join_children_to_mesh(np_root, "Layer_Nameplate")

    # 7. Curved Swept-Blade Axial-Tech Spinning Fans
    for idx, fx in enumerate(fan_xs):
        build_curved_axial_fan(
            f"Layer_Fan_{idx}",
            radius=fan_r,
            loc=(fx, 0, top_z - 0.02),
            blade_mat=mat_blade,
            hub_mat=mat_hub,
            ring_mat=mat_rgb if family_style in ('astral', 'strix') else mat_trim,
            blade_count=11 if family_style == 'astral' else 9,
        )

    if has_rear_fan:
        build_curved_axial_fan(
            "Layer_Fan_Rear",
            radius=0.68,
            loc=(card_len*0.31, 0, -0.22),
            blade_mat=mat_blade,
            hub_mat=mat_hub,
            ring_mat=mat_trim,
            blade_count=9,
            flip_z=True,
        )

    # Render crisp 2D studio PNG & Export GLB
    cam_dist = 1.24 if fan_count == 3 else 1.02
    setup_studio_and_render(os.path.join(OUT_RENDERS, f"{model_id}.png"), cam_loc=(4.9*cam_dist, -6.2*cam_dist, 4.9*cam_dist), target=(0, 0, 0.30))
    export_glb(os.path.join(OUT_MODELS, f"{model_id}.glb"))
    print(f"[ULTRA GPU] {model_id} done!")

# ===================== 1:1 SCULPTED ULTRA CPU BUILDER =====================
def build_ultra_cpu(model_id, style, line1, line2, line3, sub_rgb, accent_rgb, has_pins=False):
    clear_scene()
    tex_ihs = make_cpu_ihs_texture(f"tex_ihs_{model_id}", line1, line2, line3, accent_rgb)
    tex_pads = make_lga_pads_texture(f"tex_pads_{model_id}")
    tex_die = make_die_texture(f"tex_cpudie_{model_id}", (0.12, 0.38, 0.68))
    tex_seal = make_circular_seal_texture(f"tex_cpuseal_{model_id}", brand="QC")

    mat_sub = make_pbr_mat("Mat_Sub", (*sub_rgb, 1), metallic=0.22, roughness=0.42)
    mat_gold = make_pbr_mat("Mat_Gold", (0.95,0.75,0.22,1), metallic=0.97, roughness=0.16)
    mat_pads = make_pbr_mat("Mat_LGA", (1,1,1,1), metallic=0.90, roughness=0.22, image=tex_pads)
    mat_ihs = make_pbr_mat("Mat_IHS", (1,1,1,1), metallic=0.93, roughness=0.16, image=tex_ihs)
    mat_die = make_pbr_mat("Mat_Die", (0.28,0.68,0.98,1), metallic=0.97, roughness=0.05, emission=(0.15,0.55,0.95,1), emission_strength=0.24, image=tex_die)
    mat_iod = make_pbr_mat("Mat_IOD", (0.58,0.32,0.90,1), metallic=0.95, roughness=0.07, emission=(0.45,0.20,0.85,1), emission_strength=0.18, image=tex_die)
    mat_smd = make_pbr_mat("Mat_SMD", (0.76,0.60,0.24,1), metallic=0.82, roughness=0.25)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.15, roughness=0.25, image=tex_seal)

    is_xeon = (style == 'xeon')
    is_tall = (style == 'lga1851')
    sub_w = 3.45 if is_xeon else 2.65
    sub_d = 3.85 if is_xeon else (3.25 if is_tall else 2.65)

    # 1. Layer_PCB
    pcb_root = bpy.data.objects.new("cpu_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb_root)
    create_beveled_box("substrate", (sub_w, sub_d, 0.16), loc=(0, 0, 0), bevel=0.03, segs=3, mat=mat_sub, parent=pcb_root)
    create_beveled_box("pin1_tri", (0.22, 0.22, 0.175), loc=(-sub_w*0.44, -sub_d*0.44, 0.004), bevel=0.01, mat=mat_gold, parent=pcb_root)

    if has_pins:
        # 180+ real 3D metallic gold PGA pins!
        grid_n = 14
        for ix in range(grid_n):
            for iy in range(grid_n):
                if 5 <= ix <= 8 and 5 <= iy <= 8:
                    continue
                px = -sub_w*0.43 + (ix / (grid_n - 1)) * sub_w * 0.86
                py = -sub_d*0.43 + (iy / (grid_n - 1)) * sub_d * 0.86
                create_cylinder(f"pin_{ix}_{iy}", 0.020, 0.22, 6, loc=(px, py, -0.18), mat=mat_gold, parent=pcb_root, smooth=False)
    else:
        create_beveled_box("lga_pad_plate", (sub_w*0.92, sub_d*0.92, 0.03), loc=(0, 0, -0.095), bevel=0.005, mat=mat_pads, parent=pcb_root)
        # Center bottom MLCC capacitor pocket (authentic LGA detail!)
        for cx in range(4):
            for cy in range(4):
                create_beveled_box(f"bcap_{cx}_{cy}", (0.09, 0.05, 0.04), loc=(-0.24 + cx*0.16, -0.24 + cy*0.16, -0.11), bevel=0.004, mat=mat_smd, parent=pcb_root)

    # Perimeter SMD capacitors tucked cleanly into AM5 notches / PCB rim
    for s in range(8):
        off = -0.92 + s * 0.26
        create_beveled_box(f"smd_l_{s}", (0.11, 0.055, 0.048), loc=(-sub_w*0.44, off, 0.10), bevel=0.005, mat=mat_smd, parent=pcb_root)
        create_beveled_box(f"smd_r_{s}", (0.11, 0.055, 0.048), loc=(sub_w*0.44, off, 0.10), bevel=0.005, mat=mat_smd, parent=pcb_root)
    join_children_to_mesh(pcb_root, "Layer_PCB")

    # 2. Layer_Die (1:1 Authentic Deliddable Silicon Dies!)
    die_root = bpy.data.objects.new("cpu_die_tmp", None)
    bpy.context.scene.collection.objects.link(die_root)
    if style == 'am5':
        create_beveled_box("iod", (1.14, 0.72, 0.11), loc=(0, 0.42, 0.13), bevel=0.012, mat=mat_iod, parent=die_root)
        create_beveled_box("ccd_0", (0.66, 0.46, 0.12), loc=(-0.44, -0.44, 0.135), bevel=0.012, mat=mat_die, parent=die_root)
        create_beveled_box("ccd_1", (0.66, 0.46, 0.12), loc=(0.44, -0.44, 0.135), bevel=0.012, mat=mat_die, parent=die_root)
    elif style == 'lga1851':
        create_beveled_box("interposer", (1.65, 1.85, 0.04), loc=(0.08, 0, 0.095), bevel=0.008, mat=mat_sub, parent=die_root)
        create_beveled_box("tile_compute", (0.94, 0.80, 0.10), loc=(-0.32, 0.44, 0.145), bevel=0.01, mat=mat_die, parent=die_root)
        create_beveled_box("tile_gpu", (0.56, 0.80, 0.10), loc=(0.54, 0.44, 0.145), bevel=0.01, mat=mat_iod, parent=die_root)
        create_beveled_box("tile_soc", (0.86, 0.68, 0.10), loc=(-0.32, -0.44, 0.145), bevel=0.01, mat=mat_iod, parent=die_root)
        create_beveled_box("tile_io", (0.56, 0.68, 0.10), loc=(0.54, -0.44, 0.145), bevel=0.01, mat=mat_die, parent=die_root)
    elif style == 'xeon':
        create_beveled_box("xeon_die", (1.56, 1.98, 0.13), loc=(0, 0, 0.14), bevel=0.016, mat=mat_die, parent=die_root)
    else:
        create_beveled_box("athlon_die", (0.90, 1.08, 0.115), loc=(0, 0, 0.135), bevel=0.012, mat=mat_die, parent=die_root)
    join_children_to_mesh(die_root, "Layer_Die")

    # 3. Layer_IHS — SCULPTED REAL 2D PROFILE EXTRUDED IHS (Authentic Octopus AM5 / Winged Xeon / Chamfered Intel!)
    ihs_root = bpy.data.objects.new("cpu_ihs_tmp", None)
    bpy.context.scene.collection.objects.link(ihs_root)
    if style == 'am5':
        # True single-piece 8-notch AM5 "octopus" profile!
        a, b, c = 1.18, 0.88, 0.34
        am5_pts = [
            (-b, -a), (-c, -a), (-c, -b), (c, -b), (c, -a), (b, -a),
            (b, -b), (a, -b), (a, -c), (b, -c), (b, c), (a, c), (a, b), (b, b),
            (b, a), (c, a), (c, b), (-c, b), (-c, a), (-b, a),
            (-b, b), (-a, b), (-a, c), (-b, c), (-b, -c), (-a, -c), (-a, -b), (-b, -b),
        ]
        p1 = create_extruded_poly("am5_base", am5_pts, 0.12, z_center=0.15, bevel=0.025, segs=3, mat=mat_ihs, parent=ihs_root)
        p2 = create_extruded_poly("am5_top", [(-0.88,-0.88),(0.88,-0.88),(0.96,-0.78),(0.96,0.78),(0.88,0.88),(-0.88,0.88),(-0.96,0.78),(-0.96,-0.78)], 0.22, z_center=0.29, bevel=0.05, segs=3, mat=mat_ihs, parent=ihs_root)
    elif style == 'xeon':
        # Winged LGA2011-3 server IHS profile
        xeon_pts = [
            (-1.35,-1.52),(1.35,-1.52),(1.55,-1.28),(1.55,-0.55),(1.68,-0.45),(1.68,0.45),(1.55,0.55),(1.55,1.28),
            (1.35,1.52),(-1.35,1.52),(-1.55,1.28),(-1.55,0.55),(-1.68,0.45),(-1.68,-0.45),(-1.55,-0.55),(-1.55,-1.28),
        ]
        create_extruded_poly("xeon_base", xeon_pts, 0.11, z_center=0.14, bevel=0.025, segs=3, mat=mat_ihs, parent=ihs_root)
        create_extruded_poly("xeon_top", [(-1.18,-1.36),(1.18,-1.36),(1.32,-1.18),(1.32,1.18),(1.18,1.36),(-1.18,1.36),(-1.32,1.18),(-1.32,-1.18)], 0.24, z_center=0.29, bevel=0.055, segs=3, mat=mat_ihs, parent=ihs_root)
    else:
        w1, d1 = sub_w*0.43, sub_d*0.43
        w2, d2 = sub_w*0.37, sub_d*0.37
        create_extruded_poly("ihs_flange", [(-w1,-d1+0.15),(-w1+0.15,-d1),(w1-0.15,-d1),(w1,-d1+0.15),(w1,d1-0.15),(w1-0.15,d1),(-w1+0.15,d1),(-w1,d1-0.15)], 0.09, z_center=0.13, bevel=0.02, segs=3, mat=mat_ihs, parent=ihs_root)
        create_extruded_poly("ihs_cap", [(-w2,-d2+0.14),(-w2+0.14,-d2),(w2-0.14,-d2),(w2,-d2+0.14),(w2,d2-0.14),(w2-0.14,d2),(-w2+0.14,d2),(-w2,d2-0.14)], 0.24, z_center=0.28, bevel=0.055, segs=3, mat=mat_ihs, parent=ihs_root)
    join_children_to_mesh(ihs_root, "Layer_IHS")

    # 4. Layer_Seal (Small authentic QC/warranty tamper seal on substrate corner, keeping IHS clean!)
    seal_root = bpy.data.objects.new("cpu_seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal_root)
    create_cylinder("cpu_seal", 0.15, 0.018, 28, loc=(sub_w*0.38, -sub_d*0.38, 0.10), mat=mat_seal, parent=seal_root)
    join_children_to_mesh(seal_root, "Layer_Seal")

    setup_studio_and_render(os.path.join(OUT_RENDERS, f"{model_id}.png"), cam_loc=(3.4, -3.7, 4.0), target=(0, 0, 0.16))
    export_glb(os.path.join(OUT_MODELS, f"{model_id}.glb"))
    print(f"[ULTRA CPU] {model_id} done!")

# ===================== 5 NEW 1:1 PC COMPONENT MODELS (MB, RAM, SSD, PSU, CASE!) =====================
def build_ultra_motherboard():
    """ASUS ROG Crosshair X870E Hero (1:1 ATX Motherboard with removable M.2 & VRM armor!)"""
    clear_scene()
    tex_pcb = make_pcb_texture("tex_mb_pcb", (0.03,0.035,0.045), (0.09,0.12,0.14), "ROG CROSSHAIR X870E HERO")
    tex_io = make_nameplate_texture("tex_mb_io", "ROG HERO", "X870E POLYM0 II", (0.04,0.05,0.07), (0.95,0.14,0.28))
    tex_qcode = make_nameplate_texture("tex_mb_qcode", "A0", "POST OK", (0.02,0.02,0.02), (0.98,0.15,0.15))
    tex_seal = make_circular_seal_texture("tex_mb_seal")

    mat_pcb = make_pbr_mat("Mat_PCB", (0.04,0.045,0.055,1), metallic=0.20, roughness=0.50, image=tex_pcb)
    mat_alu = make_pbr_mat("Mat_Alu", (0.14,0.16,0.19,1), metallic=0.86, roughness=0.24)
    mat_steel = make_pbr_mat("Mat_Steel", (0.82,0.85,0.89,1), metallic=0.93, roughness=0.18)
    mat_gold = make_pbr_mat("Mat_Gold", (0.94,0.74,0.22,1), metallic=0.96, roughness=0.18)
    mat_copper = make_pbr_mat("Mat_Copper", (0.86,0.44,0.18,1), metallic=0.94, roughness=0.18)
    mat_dark = make_pbr_mat("Mat_Dark", (0.06,0.07,0.08,1), metallic=0.30, roughness=0.45)
    mat_io = make_pbr_mat("Mat_IO", (1,1,1,1), metallic=0.25, roughness=0.18, emission_strength=1.2, image=tex_io, emissive_image=True)
    mat_qcode = make_pbr_mat("Mat_QCode", (1,1,1,1), metallic=0.1, roughness=0.1, emission_strength=1.6, image=tex_qcode, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.15, roughness=0.25, image=tex_seal)

    # 1. Layer_PCB (Full ATX 5.0 x 6.2 scaled board + AM5 ILM Socket + 4x DDR5 DIMM + 2x Steel PCIe + 18+2+2 VRM + CMOS + I/O!)
    pcb = bpy.data.objects.new("mb_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb)
    create_beveled_box("atx_pcb", (5.0, 6.2, 0.10), loc=(0, 0, 0), bevel=0.02, mat=mat_pcb, parent=pcb)
    # AM5 Metallic ILM CPU Socket + Retention Arm
    create_beveled_box("am5_base", (1.28, 1.32, 0.14), loc=(-0.20, 1.35, 0.10), bevel=0.015, mat=mat_dark, parent=pcb)
    create_beveled_box("am5_ilm", (1.16, 1.20, 0.16), loc=(-0.20, 1.35, 0.13), bevel=0.015, mat=mat_steel, parent=pcb)
    create_cylinder("ilm_lever", 0.032, 1.35, 12, loc=(0.52, 1.35, 0.18), rot=(math.pi/2, 0, 0), mat=mat_steel, parent=pcb)
    # 4x DDR5 DIMM Slots with Locking Latches
    for d in range(4):
        dx = 1.05 + d * 0.24
        create_beveled_box(f"dimm_{d}", (0.14, 2.55, 0.22), loc=(dx, 1.35, 0.15), bevel=0.01, mat=mat_dark, parent=pcb)
        create_beveled_box(f"dimm_slot_{d}", (0.04, 2.40, 0.24), loc=(dx, 1.35, 0.16), bevel=0.004, mat=mat_gold, parent=pcb)
        create_beveled_box(f"latch_t_{d}", (0.14, 0.16, 0.26), loc=(dx, 2.68, 0.17), bevel=0.01, mat=mat_steel, parent=pcb)
    # 2x Steel-Armored PCIe 5.0 x16 Slots + 3x M.2 NVMe Connectors underneath M.2 armor
    for pi, py in enumerate((-0.45, -1.75)):
        create_beveled_box(f"pcie_armor_{pi}", (2.45, 0.22, 0.22), loc=(-0.75, py, 0.15), bevel=0.012, mat=mat_steel, parent=pcb)
        create_beveled_box(f"pcie_core_{pi}", (2.32, 0.09, 0.24), loc=(-0.75, py, 0.16), bevel=0.005, mat=mat_dark, parent=pcb)
    for mi, my in enumerate((0.15, -1.10, -2.35)):
        create_beveled_box(f"m2_conn_{mi}", (0.48, 0.16, 0.12), loc=(-1.45, my, 0.10), bevel=0.008, mat=mat_dark, parent=pcb)
        create_cylinder(f"m2_latch_{mi}", 0.055, 0.14, 14, loc=(0.35, my, 0.11), mat=mat_steel, parent=pcb)
    # 18+2+2 VRM Alloy Chokes & 10K Black Metallic Capacitors around CPU socket
    for v in range(10):
        vy = 0.45 + v * 0.21
        create_beveled_box(f"vrm_ch_l_{v}", (0.18, 0.16, 0.15), loc=(-1.25, vy, 0.12), bevel=0.01, mat=mat_alu, parent=pcb)
        create_cylinder(f"vrm_cp_l_{v}", 0.055, 0.16, 14, loc=(-1.02, vy, 0.12), mat=mat_dark, parent=pcb)
    for v in range(8):
        vx = -1.05 + v * 0.22
        create_beveled_box(f"vrm_ch_t_{v}", (0.16, 0.18, 0.15), loc=(vx, 2.38, 0.12), bevel=0.01, mat=mat_alu, parent=pcb)
    # 24-Pin ATX + Dual 8-Pin EPS Power Headers + 4x SATA + CR2032 Chrome CMOS Battery + Q-Code POST Display
    create_beveled_box("atx_24", (0.28, 1.35, 0.28), loc=(2.28, 0.95, 0.18), bevel=0.012, mat=mat_dark, parent=pcb)
    create_beveled_box("eps_8a", (0.42, 0.26, 0.26), loc=(-1.45, 2.86, 0.18), bevel=0.012, mat=mat_steel, parent=pcb)
    create_beveled_box("eps_8b", (0.42, 0.26, 0.26), loc=(-0.95, 2.86, 0.18), bevel=0.012, mat=mat_steel, parent=pcb)
    create_cylinder("cmos_cr2032", 0.24, 0.09, 28, loc=(0.55, -0.78, 0.09), mat=mat_steel, parent=pcb)
    create_beveled_box("qcode", (0.34, 0.26, 0.14), loc=(2.05, 2.65, 0.12), bevel=0.01, mat=mat_qcode, parent=pcb)
    # Rear I/O Port Stack + Gold WiFi 7 Antenna SMA Connectors
    create_beveled_box("rear_io_blk", (0.58, 2.65, 0.72), loc=(-2.22, 1.45, 0.40), bevel=0.02, mat=mat_steel, parent=pcb)
    create_cylinder("wifi_sma_1", 0.06, 0.24, 16, loc=(-2.56, 0.45, 0.32), rot=(0, math.pi/2, 0), mat=mat_gold, parent=pcb)
    create_cylinder("wifi_sma_2", 0.06, 0.24, 16, loc=(-2.56, 0.68, 0.32), rot=(0, math.pi/2, 0), mat=mat_gold, parent=pcb)
    join_children_to_mesh(pcb, "Layer_PCB")

    # 2. Layer_Shroud (Massive L-Shaped VRM Heatsink + Polymo RGB I/O Armor + Bridging Copper Heatpipe!)
    shroud = bpy.data.objects.new("mb_shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud)
    create_beveled_box("vrm_io_shroud", (1.05, 2.85, 0.84), loc=(-1.92, 1.50, 0.48), bevel=0.045, segs=3, mat=mat_alu, parent=shroud)
    create_beveled_box("polymo_panel", (1.95, 0.68, 0.06), loc=(-1.92, 1.50, 0.92), rot=(0, 0, -math.pi/2), bevel=0.015, mat=mat_io, parent=shroud)
    create_beveled_box("vrm_top_blk", (2.15, 0.62, 0.68), loc=(-0.30, 2.68, 0.40), bevel=0.04, segs=3, mat=mat_alu, parent=shroud)
    create_curved_heatpipe("vrm_bridge_pipe", [(-1.65, 1.25, 0.42), (-1.52, 2.55, 0.42), (0.55, 2.65, 0.42)], radius=0.055, mat=mat_copper, parent=shroud)
    join_children_to_mesh(shroud, "Layer_Shroud")

    # 3. Layer_Heatsink (Removable M.2 Armor Plates & X870E Chipset Heatsink!)
    hs = bpy.data.objects.new("mb_hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs)
    create_beveled_box("m2_heatsink_top", (2.25, 0.44, 0.22), loc=(-0.55, 0.15, 0.24), bevel=0.025, segs=3, mat=mat_alu, parent=hs)
    create_beveled_box("m2_heatsink_bot", (2.25, 1.55, 0.18), loc=(-0.55, -1.72, 0.22), bevel=0.025, segs=3, mat=mat_alu, parent=hs)
    create_beveled_box("chipset_armor", (1.65, 1.75, 0.28), loc=(1.42, -1.55, 0.24), bevel=0.035, segs=3, mat=mat_alu, parent=hs)
    create_beveled_box("chipset_accent", (1.20, 0.14, 0.05), loc=(1.42, -1.55, 0.39), bevel=0.01, mat=mat_io, parent=hs)
    join_children_to_mesh(hs, "Layer_Heatsink")

    # 4. Layer_Seal
    seal = bpy.data.objects.new("mb_seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal)
    create_cylinder("mb_qc_seal", 0.16, 0.02, 24, loc=(-1.42, 0.15, 0.36), mat=mat_seal, parent=seal)
    join_children_to_mesh(seal, "Layer_Seal")

    setup_studio_and_render(os.path.join(OUT_RENDERS, "mobo_rog_x870e.png"), cam_loc=(5.9, -6.8, 7.2), target=(0, 0, 0.2))
    export_glb(os.path.join(OUT_MODELS, "mobo_rog_x870e.glb"))
    print("[ULTRA MOBO] mobo_rog_x870e done!")

def build_ultra_ram():
    """G.Skill Trident Z5 Neo RGB DDR5 (Dual-Channel 2-Stick Sculpted Wing-Fin Kit!)"""
    clear_scene()
    tex_pcb = make_pcb_texture("tex_ram_pcb", (0.03,0.035,0.045), (0.14,0.18,0.16), "DDR5-6400 CL30 10L")
    tex_rgb = make_nameplate_texture("tex_ram_rgb", "TRIDENT Z5", "NEO RGB DDR5", (0.05,0.06,0.09), (0.05,0.92,0.78))

    mat_pcb = make_pbr_mat("Mat_PCB", (0.04,0.045,0.055,1), metallic=0.22, roughness=0.48, image=tex_pcb)
    mat_gold = make_pbr_mat("Mat_Gold", (0.95,0.75,0.22,1), metallic=0.96, roughness=0.16)
    mat_ic = make_pbr_mat("Mat_DRAM", (0.07,0.08,0.10,1), metallic=0.28, roughness=0.36)
    mat_black_alu = make_pbr_mat("Mat_BlackAlu", (0.09,0.10,0.12,1), metallic=0.82, roughness=0.26)
    mat_silver_alu = make_pbr_mat("Mat_SilverAlu", (0.78,0.82,0.86,1), metallic=0.92, roughness=0.18)
    mat_rgb = make_pbr_mat("Mat_RGBBar", (0.15,0.95,0.85,1), metallic=0.05, roughness=0.12, emission=(0.08,0.95,0.75,1), emission_strength=3.4)
    mat_label = make_pbr_mat("Mat_Label", (1,1,1,1), metallic=0.25, roughness=0.2, emission_strength=0.9, image=tex_rgb, emissive_image=True)

    # Dual-Channel 2-Stick Placement (y = -0.55 and y = +0.55)
    pcb = bpy.data.objects.new("ram_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb)
    die = bpy.data.objects.new("ram_die_tmp", None)
    bpy.context.scene.collection.objects.link(die)
    shroud = bpy.data.objects.new("ram_shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud)

    for stick_i, sy in enumerate((-0.55, 0.55)):
        # PCB + 288-pin notched gold bottom fingers
        create_beveled_box(f"pcb_{stick_i}", (5.2, 0.08, 1.25), loc=(0, sy, 0.65), bevel=0.01, mat=mat_pcb, parent=pcb)
        create_beveled_box(f"gold_l_{stick_i}", (2.42, 0.095, 0.16), loc=(-1.32, sy, 0.08), bevel=0.005, mat=mat_gold, parent=pcb)
        create_beveled_box(f"gold_r_{stick_i}", (2.32, 0.095, 0.16), loc=(1.36, sy, 0.08), bevel=0.005, mat=mat_gold, parent=pcb)

        # 8x SK Hynix DDR5 DRAM ICs + Central PMIC Power Controller (revealed when heatspreader removed!)
        for ic in range(8):
            ix = -2.18 + ic * 0.62
            if ic == 4:
                continue
            create_beveled_box(f"dram_{stick_i}_{ic}", (0.42, 0.14, 0.48), loc=(ix, sy, 0.62), bevel=0.008, mat=mat_ic, parent=die)
        create_beveled_box(f"pmic_{stick_i}", (0.28, 0.15, 0.28), loc=(0.24, sy, 0.62), bevel=0.008, mat=mat_silver_alu, parent=die)

        # Sculpted Trident Z5 Curved Dual-Texture Wing Heatspreader (Front & Back Shells!)
        for side in (-1, 1):
            create_beveled_box(f"hs_main_{stick_i}_{side}", (5.28, 0.10, 1.38), loc=(0, sy + side*0.11, 0.92), bevel=0.032, segs=3, mat=mat_black_alu, parent=shroud)
            # Signature Brushed Silver Center Swoop Strip
            create_beveled_box(f"hs_swoop_{stick_i}_{side}", (3.40, 0.05, 0.36), loc=(0.15, sy + side*0.165, 1.04), rot=(0, 0.06, 0), bevel=0.015, mat=mat_silver_alu, parent=shroud)
            # Winged Top Fins
            create_beveled_box(f"hs_wing_l_{stick_i}_{side}", (1.55, 0.08, 0.24), loc=(-1.72, sy + side*0.115, 1.66), rot=(0, -0.10, 0), bevel=0.02, mat=mat_black_alu, parent=shroud)
            create_beveled_box(f"hs_wing_r_{stick_i}_{side}", (1.55, 0.08, 0.24), loc=(1.72, sy + side*0.115, 1.66), rot=(0, 0.10, 0), bevel=0.02, mat=mat_black_alu, parent=shroud)
        # Signature Frosted Full-Length RGB Diffuser Spine on Top
        create_beveled_box(f"rgb_bar_{stick_i}", (5.16, 0.16, 0.24), loc=(0, sy, 1.66), bevel=0.04, segs=3, mat=mat_rgb, parent=shroud)
        create_beveled_box(f"badge_{stick_i}", (1.65, 0.04, 0.26), loc=(-0.95, sy - 0.175, 0.96), bevel=0.006, mat=mat_label, parent=shroud)

    join_children_to_mesh(pcb, "Layer_PCB")
    join_children_to_mesh(die, "Layer_Die")
    join_children_to_mesh(shroud, "Layer_Shroud")

    setup_studio_and_render(os.path.join(OUT_RENDERS, "ram_trident_z5.png"), cam_loc=(4.7, -5.8, 3.2), target=(0, 0, 0.85))
    export_glb(os.path.join(OUT_MODELS, "ram_trident_z5.glb"))
    print("[ULTRA RAM] ram_trident_z5 done!")

def build_ultra_ssd():
    """Samsung 990 PRO / 9100 PRO M.2 2280 NVMe SSD with Angular Shark-Fin Heatsink!"""
    clear_scene()
    tex_pcb = make_pcb_texture("tex_ssd_pcb", (0.03,0.035,0.04), (0.12,0.16,0.14), "SAMSUNG 990 PRO NVME")
    tex_top = make_nameplate_texture("tex_ssd_top", "SAMSUNG 990 PRO", "NVME M.2 PCIE 4.0", (0.06,0.07,0.09), (0.08,0.86,0.96))
    tex_seal = make_circular_seal_texture("tex_ssd_seal", brand="QC")

    mat_pcb = make_pbr_mat("Mat_PCB", (0.04,0.045,0.05,1), metallic=0.2, roughness=0.48, image=tex_pcb)
    mat_gold = make_pbr_mat("Mat_Gold", (0.95,0.75,0.22,1), metallic=0.96, roughness=0.16)
    mat_nickel = make_pbr_mat("Mat_Ctrl", (0.82,0.86,0.90,1), metallic=0.94, roughness=0.14)
    mat_nand = make_pbr_mat("Mat_NAND", (0.07,0.08,0.10,1), metallic=0.25, roughness=0.38)
    mat_hs = make_pbr_mat("Mat_HS", (0.12,0.14,0.17,1), metallic=0.86, roughness=0.24)
    mat_rgb = make_pbr_mat("Mat_RGB", (0.08,0.88,0.96,1), metallic=0.1, roughness=0.12, emission=(0.08,0.88,0.96,1), emission_strength=3.4)
    mat_top = make_pbr_mat("Mat_Top", (1,1,1,1), metallic=0.35, roughness=0.20, emission_strength=0.95, image=tex_top, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.15, roughness=0.25, image=tex_seal)

    # 1. Layer_PCB (Authentic 22x80mm M.2 Proportions: 5.4 x 1.50 + M-key Gold Fingers + Rear Screw Notch!)
    pcb = bpy.data.objects.new("ssd_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb)
    create_beveled_box("m2_pcb", (5.2, 1.48, 0.08), loc=(0, 0, 0), bevel=0.012, mat=mat_pcb, parent=pcb)
    # M-key gold contacts on left (-X) edge
    create_beveled_box("mkey_main", (0.34, 0.96, 0.095), loc=(-2.66, -0.18, 0), bevel=0.005, mat=mat_gold, parent=pcb)
    create_beveled_box("mkey_key", (0.34, 0.24, 0.095), loc=(-2.66, 0.56, 0), bevel=0.005, mat=mat_gold, parent=pcb)
    # Rear semicircular mounting brass ring
    create_ring_torus("mount_ring", 0.16, 0.035, 24, 8, loc=(2.58, 0, 0), mat=mat_gold, parent=pcb)
    join_children_to_mesh(pcb, "Layer_PCB")

    # 2. Layer_Die (Nickel-Coated Pascal/Presto Controller + LPDDR4 DRAM + 2x V-NAND Flash!)
    die = bpy.data.objects.new("ssd_die_tmp", None)
    bpy.context.scene.collection.objects.link(die)
    create_beveled_box("ctrl_nickel", (0.95, 0.95, 0.085), loc=(-1.45, 0, 0.08), bevel=0.012, mat=mat_nickel, parent=die)
    create_beveled_box("dram_cache", (0.58, 0.72, 0.075), loc=(-0.45, 0, 0.075), bevel=0.01, mat=mat_nand, parent=die)
    create_beveled_box("vnand_1", (1.18, 1.06, 0.085), loc=(0.68, 0, 0.08), bevel=0.01, mat=mat_nand, parent=die)
    create_beveled_box("vnand_2", (1.18, 1.06, 0.085), loc=(1.95, 0, 0.08), bevel=0.01, mat=mat_nand, parent=die)
    join_children_to_mesh(die, "Layer_Die")

    # 3. Layer_Heatsink (Sculpted Angular Shark-Fin Aluminum Heatsink + Embedded Slim RGB Bar!)
    hs = bpy.data.objects.new("ssd_hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs)
    create_beveled_box("hs_body", (5.15, 1.62, 0.44), loc=(0.04, 0, 0.34), bevel=0.055, segs=3, mat=mat_hs, parent=hs)
    # Sculpted cooling grooves on top (flanking the clean center nameplate strip!)
    for g in range(5):
        create_beveled_box(f"groove_{g}", (0.68, 0.34, 0.07), loc=(-1.65 + g*0.85, 0.56, 0.55), rot=(0, 0.12, 0), bevel=0.014, mat=mat_hs, parent=hs)
        create_beveled_box(f"groove_f_{g}", (0.68, 0.26, 0.06), loc=(-1.65 + g*0.85, -0.58, 0.54), rot=(0, 0.12, 0), bevel=0.012, mat=mat_hs, parent=hs)
    create_beveled_box("ssd_rgb_strip", (3.20, 0.07, 0.055), loc=(0.10, -0.78, 0.54), bevel=0.01, mat=mat_rgb, parent=hs)
    create_beveled_box("ssd_label_plate", (3.40, 0.68, 0.05), loc=(-0.10, 0, 0.585), bevel=0.008, mat=mat_top, parent=hs)
    join_children_to_mesh(hs, "Layer_Heatsink")

    # 4. Layer_Backplate (Bottom Thermal Backplate)
    bp = bpy.data.objects.new("ssd_bp_tmp", None)
    bpy.context.scene.collection.objects.link(bp)
    create_beveled_box("ssd_bot_plate", (5.10, 1.58, 0.10), loc=(0.04, 0, -0.10), bevel=0.02, mat=mat_hs, parent=bp)
    join_children_to_mesh(bp, "Layer_Backplate")

    # 5. Layer_Seal (Samsung Warranty Sticker on side screw!)
    seal = bpy.data.objects.new("ssd_seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal)
    create_cylinder("ssd_seal", 0.14, 0.016, 24, loc=(2.32, -0.82, 0.22), rot=(math.pi/2, 0, 0), mat=mat_seal, parent=seal)
    join_children_to_mesh(seal, "Layer_Seal")

    setup_studio_and_render(os.path.join(OUT_RENDERS, "ssd_990_pro.png"), cam_loc=(4.3, -5.2, 3.6), target=(0, 0, 0.22))
    export_glb(os.path.join(OUT_MODELS, "ssd_990_pro.glb"))
    print("[ULTRA SSD] ssd_990_pro done!")

def build_ultra_psu():
    """ASUS ROG Thor 1300W Platinum III ATX 3.1 PSU — Detachable Magnetic OLED + Real Internals + Spinning 135mm Fan!"""
    clear_scene()
    tex_oled = make_nameplate_texture("tex_psu_oled", "842 W", "ROG THOR 1300W III", (0.02,0.03,0.04), (0.10,0.95,0.65))
    tex_pcb = make_pcb_texture("tex_psu_pcb", (0.04,0.06,0.05), (0.18,0.22,0.16), "GAN MOSFET ATX 3.1")
    tex_seal = make_circular_seal_texture("tex_psu_seal")

    mat_case = make_pbr_mat("Mat_Case", (0.09,0.10,0.12,1), metallic=0.82, roughness=0.28)
    mat_silver = make_pbr_mat("Mat_Silver", (0.76,0.80,0.85,1), metallic=0.92, roughness=0.20)
    mat_copper = make_pbr_mat("Mat_Copper", (0.88,0.44,0.16,1), metallic=0.94, roughness=0.18)
    mat_pcb = make_pbr_mat("Mat_PCB", (0.04,0.06,0.05,1), metallic=0.2, roughness=0.5, image=tex_pcb)
    mat_cap = make_pbr_mat("Mat_Cap", (0.06,0.16,0.34,1), metallic=0.45, roughness=0.24)
    mat_yellow = make_pbr_mat("Mat_Trafo", (0.92,0.74,0.12,1), metallic=0.25, roughness=0.35)
    mat_red = make_pbr_mat("Mat_Red", (0.88,0.10,0.14,1), metallic=0.2, roughness=0.3)
    mat_dark = make_pbr_mat("Mat_Dark", (0.05,0.06,0.07,1), metallic=0.35, roughness=0.4)
    mat_oled = make_pbr_mat("Mat_OLED", (1,1,1,1), metallic=0.15, roughness=0.10, emission_strength=1.45, image=tex_oled, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1,1,1,1), metallic=0.15, roughness=0.25, image=tex_seal)

    # 1. Layer_PCB (Real 1:1 Internal PSU Electronics: Main PCB, Twin 450V Bulk Caps, Copper Toroidal Coils, Transformer, Modular Panel!)
    pcb = bpy.data.objects.new("psu_pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb)
    create_beveled_box("psu_bot", (4.10, 3.25, 0.14), loc=(0, 0, -0.82), bevel=0.02, mat=mat_case, parent=pcb)
    create_beveled_box("main_pcb", (3.80, 2.95, 0.08), loc=(0, 0, -0.70), bevel=0.01, mat=mat_pcb, parent=pcb)
    # Twin Huge Japanese 450V Bulk Capacitors
    create_cylinder("bulk_cap_1", 0.36, 1.05, 28, loc=(-1.15, -0.65, -0.14), mat=mat_cap, parent=pcb)
    create_cylinder("bulk_cap_2", 0.36, 1.05, 28, loc=(-1.15, 0.25, -0.14), mat=mat_cap, parent=pcb)
    # Main Yellow Switching Transformer + Copper-Wound Toroidal Choke!
    create_beveled_box("main_trafo", (0.95, 0.88, 0.92), loc=(0.05, 0.05, -0.20), bevel=0.04, mat=mat_yellow, parent=pcb)
    create_ring_torus("copper_toroid", 0.34, 0.14, 28, 12, loc=(-0.15, -0.95, -0.35), rot=(math.pi/2, 0, 0.4), mat=mat_copper, parent=pcb)
    create_ring_torus("copper_toroid2", 0.24, 0.09, 24, 10, loc=(1.10, -0.85, -0.42), rot=(math.pi/2, 0, 0), mat=mat_copper, parent=pcb)
    # Secondary Filter Caps
    for ci in range(5):
        create_cylinder(f"sec_cap_{ci}", 0.11, 0.48, 16, loc=(1.18, -0.25 + ci*0.26, -0.42), mat=mat_dark, parent=pcb)
    # Front Modular Socket Bay (+X face: 24-pin, CPU/PCIe 8-pin, 12V-2x6 ATX 3.1)
    create_beveled_box("mod_panel", (0.14, 3.15, 1.65), loc=(2.02, 0, 0), bevel=0.02, mat=mat_case, parent=pcb)
    for row in range(2):
        for col in range(4):
            create_beveled_box(f"sock_{row}_{col}", (0.18, 0.48, 0.34), loc=(2.06, -1.05 + col*0.70, -0.35 + row*0.62), bevel=0.01, mat=mat_dark, parent=pcb)
    # Rear Exhaust + AC C14 Inlet + Red Rocker Power Switch (-X face)
    create_beveled_box("rear_panel", (0.14, 3.15, 1.65), loc=(-2.02, 0, 0), bevel=0.02, mat=mat_case, parent=pcb)
    create_beveled_box("ac_inlet", (0.18, 0.56, 0.38), loc=(-2.08, -0.85, -0.25), bevel=0.015, mat=mat_dark, parent=pcb)
    create_beveled_box("pwr_switch", (0.20, 0.34, 0.24), loc=(-2.09, -0.25, -0.25), bevel=0.01, mat=mat_red, parent=pcb)
    join_children_to_mesh(pcb, "Layer_PCB")

    # 2. Layer_Heatsink (Internal GaN MOSFET Finned Aluminum Heatsinks)
    hs = bpy.data.objects.new("psu_hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs)
    create_beveled_box("gan_hs_1", (1.65, 0.22, 0.88), loc=(-0.25, 0.92, -0.22), bevel=0.02, mat=mat_silver, parent=hs)
    create_beveled_box("gan_hs_2", (1.45, 0.22, 0.82), loc=(0.82, 0.55, -0.24), bevel=0.02, mat=mat_silver, parent=hs)
    join_children_to_mesh(hs, "Layer_Heatsink")

    # 3. Layer_Shroud (Removable Sculpted Outer Cover with Boolean Circular Fan Opening + Magnetic OLED Wattage Screen!)
    shroud = bpy.data.objects.new("psu_shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud)
    top_lid = create_beveled_box("top_lid", (4.16, 3.30, 0.22), loc=(0, 0, 0.80), bevel=0.04, segs=3, mat=mat_case)
    boolean_subtract_cylinders(top_lid, [(0, 0, 0.80, 1.24, 0.60)])
    top_lid.parent = shroud
    # Protective Fan Grille Bars + Machined Silver Trim Ring
    create_ring_torus("fan_trim", 1.26, 0.055, 44, 12, loc=(0, 0, 0.90), mat=mat_silver, parent=shroud)
    for g in range(5):
        create_beveled_box(f"grille_{g}", (2.48, 0.05, 0.04), loc=(0, -0.82 + g*0.41, 0.92), bevel=0.008, mat=mat_silver, parent=shroud)
    # Side Walls + Signature Detachable Magnetic OLED Wattage Screen!
    create_beveled_box("side_front", (4.14, 0.14, 1.72), loc=(0, -1.60, 0), bevel=0.03, mat=mat_case, parent=shroud)
    create_beveled_box("side_back", (4.14, 0.14, 1.72), loc=(0, 1.60, 0), bevel=0.03, mat=mat_case, parent=shroud)
    create_beveled_box("oled_frame", (1.94, 0.09, 0.74), loc=(-0.45, -1.68, 0.05), bevel=0.025, mat=mat_silver, parent=shroud)
    join_children_to_mesh(shroud, "Layer_Shroud")

    # Separate Crisp Magnetic OLED Wattage Display (Layer_Nameplate — never loses UVs from Boolean join!)
    oled_root = bpy.data.objects.new("psu_oled_tmp", None)
    bpy.context.scene.collection.objects.link(oled_root)
    create_beveled_box("oled_screen", (1.80, 0.06, 0.60), loc=(-0.45, -1.73, 0.05), bevel=0.008, mat=mat_oled, parent=oled_root)
    join_children_to_mesh(oled_root, "Layer_Nameplate")

    # 4. Layer_Fan_0 (Real Curved-Blade 135mm Spinning Axial-Tech Fan!)
    build_curved_axial_fan("Layer_Fan_0", radius=1.18, loc=(0, 0, 0.68), blade_mat=mat_dark, hub_mat=mat_case, ring_mat=mat_silver, blade_count=11)

    # 5. Layer_Seal (Real Warranty Seal Over Top Cover Screw!)
    seal = bpy.data.objects.new("psu_seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal)
    create_cylinder("psu_seal", 0.16, 0.02, 24, loc=(1.82, -1.38, 0.92), mat=mat_seal, parent=seal)
    join_children_to_mesh(seal, "Layer_Seal")

    setup_studio_and_render(os.path.join(OUT_RENDERS, "psu_rog_thor.png"), cam_loc=(4.6, -5.8, 3.8), target=(0, 0, 0.05))
    export_glb(os.path.join(OUT_MODELS, "psu_rog_thor.glb"))
    print("[ULTRA PSU] psu_rog_thor done!")

def build_ultra_case():
    """Lian Li O11 Vision — 3-Sided Column-Less Panoramic Tempered Glass Dual-Chamber PC Case!"""
    clear_scene()
    mat_frame = make_pbr_mat("Mat_Frame", (0.10,0.11,0.13,1), metallic=0.84, roughness=0.26)
    mat_silver = make_pbr_mat("Mat_Silver", (0.80,0.84,0.88,1), metallic=0.92, roughness=0.18)
    mat_dark = make_pbr_mat("Mat_Dark", (0.05,0.06,0.07,1), metallic=0.40, roughness=0.42)
    mat_glass = make_pbr_mat("Mat_Glass", (0.76,0.92,0.98,1), metallic=0.10, roughness=0.04, alpha=0.15)
    mat_rgb = make_pbr_mat("Mat_RGB", (0.10,0.95,0.68,1), metallic=0.1, roughness=0.12, emission=(0.10,0.95,0.68,1), emission_strength=3.5)

    # 1. Layer_PCB (Dual-Chamber Metal Frame, Motherboard Tray, Rubber Grommets, Machined Feet, Rear Mesh!)
    chassis = bpy.data.objects.new("case_chassis_tmp", None)
    bpy.context.scene.collection.objects.link(chassis)
    # Bottom Base + Elevated Machined Aluminum Feet
    create_beveled_box("base_plate", (4.4, 2.75, 0.22), loc=(0, 0, -1.85), bevel=0.03, mat=mat_frame, parent=chassis)
    for fx in (-1.75, 1.75):
        for fy in (-1.02, 1.02):
            create_cylinder(f"foot_{fx}_{fy}", 0.24, 0.18, 24, loc=(fx, fy, -2.04), mat=mat_silver, parent=chassis)
    # Rear Panel (-X) + Right Chamber Side Panel (+Y) + Internal Dual-Chamber Motherboard Tray Divider
    create_beveled_box("rear_wall", (0.14, 2.75, 3.70), loc=(-2.14, 0, 0), bevel=0.025, mat=mat_frame, parent=chassis)
    create_beveled_box("right_wall", (4.4, 0.14, 3.70), loc=(0, 1.32, 0), bevel=0.025, mat=mat_frame, parent=chassis)
    create_beveled_box("mobo_tray", (3.85, 0.09, 3.40), loc=(-0.22, 0.45, 0), bevel=0.02, mat=mat_dark, parent=chassis)
    # Rubber Cable Routing Grommets
    for gi in range(3):
        create_beveled_box(f"grommet_{gi}", (0.28, 0.14, 0.65), loc=(0.45, 0.45, -0.85 + gi*0.85), bevel=0.02, mat=mat_frame, parent=chassis)
    # Bottom Intake Accent Light Strip + Front I/O USB-C Block
    create_beveled_box("front_io", (0.55, 0.24, 0.12), loc=(1.85, -1.24, -1.72), bevel=0.015, mat=mat_silver, parent=chassis)
    create_beveled_box("bottom_rgb", (4.15, 0.08, 0.06), loc=(0, -1.34, -1.76), bevel=0.01, mat=mat_rgb, parent=chassis)
    join_children_to_mesh(chassis, "Layer_PCB")

    # 2. Layer_Shroud (Removable 3-Sided Seamless Column-Less Panoramic Tempered Glass Panels + Slim Trim!)
    glass = bpy.data.objects.new("case_glass_tmp", None)
    bpy.context.scene.collection.objects.link(glass)
    create_beveled_box("glass_side", (4.30, 0.05, 3.60), loc=(0, -1.34, 0.02), bevel=0.008, mat=mat_glass, parent=glass)
    create_beveled_box("glass_front", (0.05, 2.68, 3.60), loc=(2.16, 0, 0.02), bevel=0.008, mat=mat_glass, parent=glass)
    create_beveled_box("glass_top", (4.30, 2.68, 0.05), loc=(0, 0, 1.84), bevel=0.008, mat=mat_glass, parent=glass)
    # Slim black tempered-glass border trim strips (top & bottom silkscreen edges)
    create_beveled_box("glass_trim_t", (4.34, 0.08, 0.12), loc=(0, -1.35, 1.78), bevel=0.01, mat=mat_frame, parent=glass)
    create_beveled_box("glass_trim_ft", (0.08, 2.72, 0.12), loc=(2.17, 0, 1.78), bevel=0.01, mat=mat_frame, parent=glass)
    join_children_to_mesh(glass, "Layer_Shroud")

    # 3. 3x Side Intake ARGB Fans + 1x Rear Exhaust Fan (ALL spinning in 3D!)
    for fi in range(3):
        fz = -0.98 + fi * 0.98
        fan = build_curved_axial_fan(f"Layer_Fan_{fi}", radius=0.44, loc=(1.28, 0.38, fz), blade_mat=mat_dark, hub_mat=mat_frame, ring_mat=mat_rgb, blade_count=9)
        fan.rotation_euler = (math.pi / 2, 0, 0)
    rear_fan = build_curved_axial_fan("Layer_Fan_Rear", radius=0.44, loc=(-2.00, -0.35, 0.85), blade_mat=mat_dark, hub_mat=mat_frame, ring_mat=mat_rgb, blade_count=9)
    rear_fan.rotation_euler = (0, math.pi / 2, 0)

    setup_studio_and_render(os.path.join(OUT_RENDERS, "case_o11_vision.png"), cam_loc=(7.4, -7.8, 3.8), target=(0, 0, -0.1))
    export_glb(os.path.join(OUT_MODELS, "case_o11_vision.glb"))
    print("[ULTRA CASE] case_o11_vision done!")

# ===================== RUN ALL 14 ULTRA-DETAILED 1:1 BLENDER MODELS! =====================
# 6 Sculpted ASUS GPUs (ROG Astral Quad-Fan, ROG Strix, TUF 3-Fan & 2-Fan, ASUS PRIME 3-Fan & 2-Fan)
build_ultra_gpu("gpu_rog_astral", "astral", "ROG ASTRAL", "GEFORCE RTX 5090", 6.1, 2.65, 1.18, 3, True, (0.09,0.10,0.13), (0.08,0.92,0.84), (0.72,0.76,0.82))
build_ultra_gpu("gpu_rog_strix", "strix", "ROG STRIX", "GEFORCE RTX", 5.85, 2.55, 1.06, 3, False, (0.07,0.08,0.11), (0.96,0.14,0.28), (0.10,0.80,0.96))
build_ultra_gpu("gpu_tuf_gaming", "tuf", "TUF GAMING", "GEFORCE RTX", 5.45, 2.45, 0.98, 3, False, (0.13,0.14,0.16), (0.96,0.68,0.10), (0.24,0.27,0.31))
build_ultra_gpu("gpu_tuf_2fan", "tuf", "TUF GAMING", "GEFORCE COMPACT", 4.45, 2.36, 0.90, 2, False, (0.14,0.15,0.17), (0.96,0.68,0.10), (0.24,0.27,0.31))
build_ultra_gpu("gpu_asus_prime_3fan", "prime3", "ASUS PRIME", "RADEON RX 9070 XT", 5.55, 2.36, 0.84, 3, False, (0.08,0.09,0.10), (0.94,0.16,0.22), (0.84,0.87,0.92), chiplet_die=True)
build_ultra_gpu("gpu_asus_prime_2fan", "prime2", "ASUS PRIME", "RADEON RX COMPACT", 4.45, 2.32, 0.80, 2, False, (0.10,0.11,0.13), (0.94,0.18,0.24), (0.86,0.88,0.92), chiplet_die=False)

# 4 Sculpted CPUs (AM5 Octopus IHS, LGA1851 4-Tile, Xeon Winged Server, Athlon 3D PGA Pins!)
build_ultra_cpu("cpu_am5_x3d", "am5", "AMD RYZEN", "9850X3D", "AM5 ZEN 5", (0.04,0.36,0.22), (0.85,0.14,0.16), has_pins=False)
build_ultra_cpu("cpu_lga1851_ultra", "lga1851", "INTEL CORE", "ULTRA 9 285K", "LGA1851", (0.04,0.26,0.44), (0.05,0.35,0.72), has_pins=False)
build_ultra_cpu("cpu_xeon_2011", "xeon", "INTEL XEON", "E5-2680 V4", "LGA2011-3 14C", (0.05,0.32,0.18), (0.72,0.48,0.05), has_pins=False)
build_ultra_cpu("cpu_athlon_am4", "athlon", "AMD ATHLON", "3000G AM4", "PGA PINS", (0.04,0.38,0.24), (0.08,0.50,0.45), has_pins=True)

# 5 Brand-New 1:1 PC Components (Motherboard, RAM, NVMe SSD, PSU, Panoramic Case!)
build_ultra_motherboard()
build_ultra_ram()
build_ultra_ssd()
build_ultra_psu()
build_ultra_case()

# Save showcase .blend with ROG Astral loaded for user inspection in Blender 5.3!
clear_scene()
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT_MODELS, "gpu_rog_astral.glb"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_MODELS, "..", "..", "blender_scripts", "BuildSmart_ROG_Astral_Showcase.blend"))
print("=== ALL 15 ULTRA-DETAILED 1:1 BLENDER GLB MODELS + 15 STUDIO 2D RENDERS COMPLETE! ===")
