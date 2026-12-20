import bpy
import bmesh
import math
import os
import sys
from mathutils import Vector

# Reuse the exact sculpting, Boolean, curved-fan, curved-heatpipe & PBR texture helpers from build_ultra_hardware_v2.py!
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)

# Import helpers by exec-ing only definitions up to the run section
v2_path = os.path.join(SCRIPT_DIR, "build_ultra_hardware_v2.py")
with open(v2_path, "r", encoding="utf-8") as f:
    src = f.read()
cutoff = src.index("# ===================== RUN ALL")
ns = {"__file__": v2_path, "__name__": "ultra_lib"}
exec(compile(src[:cutoff], v2_path, "exec"), ns)

clear_scene = ns["clear_scene"]
make_pcb_texture = ns["make_pcb_texture"]
make_shroud_texture = ns["make_shroud_texture"]
make_nameplate_texture = ns["make_nameplate_texture"]
make_circular_seal_texture = ns["make_circular_seal_texture"]
make_die_texture = ns["make_die_texture"]
make_pbr_mat = ns["make_pbr_mat"]
create_beveled_box = ns["create_beveled_box"]
create_extruded_poly = ns["create_extruded_poly"]
create_cylinder = ns["create_cylinder"]
create_ring_torus = ns["create_ring_torus"]
create_curved_heatpipe = ns["create_curved_heatpipe"]
boolean_subtract_cylinders = ns["boolean_subtract_cylinders"]
join_children_to_mesh = ns["join_children_to_mesh"]
build_curved_axial_fan = ns["build_curved_axial_fan"]
setup_studio_and_render = ns["setup_studio_and_render"]
export_glb = ns["export_glb"]
OUT_MODELS = ns["OUT_MODELS"]
OUT_RENDERS = ns["OUT_RENDERS"]


def build_classic_gpu(
    model_id,
    classic_style,
    title_text,
    sub_text,
    card_len,
    card_wid,
    card_h,
    fan_count,
    shroud_rgb,
    accent_rgb,
    trim_rgb,
    seal_brand="MSI",
    is_blower=False,
    white_armor=False,
):
    clear_scene()

    tex_pcb = make_pcb_texture(f"tex_pcb_{model_id}", (0.03, 0.038, 0.05), (0.10, 0.14, 0.12), f"{title_text} PCB")
    bp_pattern = "tuf" if classic_style == "msi_trio" else ("prime" if classic_style == "sapphire_nitro" else "astral")
    tex_bp = make_shroud_texture(f"tex_bp_{model_id}", (0.08, 0.09, 0.11), accent_rgb, bp_pattern, f"{title_text}")
    tex_plate = make_nameplate_texture(f"tex_np_{model_id}", title_text, sub_text, (0.04, 0.05, 0.06), accent_rgb)
    tex_seal = make_circular_seal_texture(f"tex_seal_{model_id}", brand=seal_brand)
    tex_die = make_die_texture(f"tex_die_{model_id}", (0.10, 0.34, 0.62))

    mat_pcb = make_pbr_mat("Mat_PCB", (0.04, 0.05, 0.06, 1), metallic=0.22, roughness=0.50, image=tex_pcb)
    mat_gold = make_pbr_mat("Mat_Gold", (0.95, 0.75, 0.22, 1), metallic=0.96, roughness=0.16)
    mat_die = make_pbr_mat("Mat_Die", (0.28, 0.70, 0.98, 1), metallic=0.97, roughness=0.05, emission=(0.14, 0.52, 0.92, 1), emission_strength=0.25, image=tex_die)
    mat_vram = make_pbr_mat("Mat_VRAM", (0.06, 0.07, 0.09, 1), metallic=0.25, roughness=0.38)
    mat_vrm = make_pbr_mat("Mat_VRM", (0.15, 0.17, 0.20, 1), metallic=0.72, roughness=0.32)
    mat_smd = make_pbr_mat("Mat_SMD", (0.76, 0.58, 0.24, 1), metallic=0.80, roughness=0.25)
    mat_copper = make_pbr_mat("Mat_Copper", (0.88, 0.45, 0.18, 1), metallic=0.95, roughness=0.16)
    mat_nickel = make_pbr_mat("Mat_Nickel", (0.80, 0.84, 0.88, 1), metallic=0.95, roughness=0.15)
    mat_fin = make_pbr_mat("Mat_Fin", (0.76, 0.80, 0.84, 1), metallic=0.92, roughness=0.24)
    mat_steel = make_pbr_mat("Mat_Steel", (0.82, 0.85, 0.89, 1), metallic=0.94, roughness=0.17)
    mat_shroud = make_pbr_mat("Mat_Shroud", (*shroud_rgb, 1), metallic=0.58, roughness=0.30)
    mat_trim = make_pbr_mat("Mat_Trim", (*trim_rgb, 1), metallic=0.82, roughness=0.22)
    mat_red = make_pbr_mat("Mat_MSI_Red", (0.86, 0.06, 0.10, 1), metallic=0.45, roughness=0.26)
    mat_white = make_pbr_mat("Mat_Armor_White", (0.90, 0.92, 0.94, 1), metallic=0.22, roughness=0.28)
    mat_rgb = make_pbr_mat("Mat_RGB", (*accent_rgb, 1), metallic=0.10, roughness=0.15, emission=(*accent_rgb, 1), emission_strength=3.6)
    mat_blade = make_pbr_mat("Mat_Blade", (0.055, 0.062, 0.075, 1), metallic=0.38, roughness=0.28)
    mat_hub = make_pbr_mat("Mat_Hub", (*accent_rgb, 1) if classic_style == "msi_gaming_x" else (0.16, 0.18, 0.22, 1), metallic=0.78, roughness=0.22)
    mat_bp = make_pbr_mat("Mat_Backplate", (0.12, 0.13, 0.16, 1), metallic=0.80, roughness=0.28, image=tex_bp)
    mat_plate = make_pbr_mat("Mat_Nameplate", (1, 1, 1, 1), metallic=0.25, roughness=0.18, emission_strength=1.35, image=tex_plate, emissive_image=True)
    mat_seal = make_pbr_mat("Mat_Seal", (1, 1, 1, 1), metallic=0.15, roughness=0.25, image=tex_seal)

    die_x = -card_len * 0.10

    # 1. Layer_PCB (Detailed PCB + VRM + Dual 8-Pin PCIe Power + I/O Bracket + Gold PCIe Fingers)
    pcb_root = bpy.data.objects.new("pcb_tmp", None)
    bpy.context.scene.collection.objects.link(pcb_root)
    pcb_len = card_len * 0.86
    pcb_x = -card_len * 0.06
    create_beveled_box("pcb_board", (pcb_len, card_wid * 0.86, 0.10), loc=(pcb_x, 0, 0), bevel=0.02, mat=mat_pcb, parent=pcb_root)
    # Gold PCIe x16 edge connector fingers
    for fi in range(28):
        fx = pcb_x - pcb_len * 0.34 + fi * 0.088
        if fi == 6:
            continue
        create_beveled_box(f"pcie_f_{fi}", (0.048, 0.22, 0.115), loc=(fx, card_wid * 0.48, 0), bevel=0.004, mat=mat_gold, parent=pcb_root)
    # Steel Rear I/O Bracket + HDMI / DP Ports
    create_beveled_box("io_plate", (0.12, card_wid * 0.96, card_h * 0.92), loc=(-card_len * 0.50, 0, card_h * 0.24), bevel=0.02, mat=mat_steel, parent=pcb_root)
    for pi in range(4):
        create_beveled_box(f"port_{pi}", (0.20, 0.26, 0.14), loc=(-card_len * 0.45, -0.68 + pi * 0.45, 0.22), bevel=0.01, mat=mat_steel, parent=pcb_root)
    # Dual 8-pin classic PCIe power headers
    for pwr in range(2):
        create_beveled_box(f"pwr8_{pwr}", (0.42, 0.24, 0.26), loc=(card_len * 0.20 + pwr * 0.50, -card_wid * 0.40, 0.18), bevel=0.015, mat=mat_vram, parent=pcb_root)
    # VRM Chokes + Capacitors
    for vi in range(8):
        vy = -card_wid * 0.33 + vi * (card_wid * 0.66 / 7)
        create_beveled_box(f"choke_r_{vi}", (0.20, 0.19, 0.18), loc=(die_x + 1.18, vy, 0.14), bevel=0.012, mat=mat_vrm, parent=pcb_root)
        create_cylinder(f"cap_r_{vi}", 0.06, 0.19, 14, loc=(die_x + 1.44, vy, 0.14), mat=mat_steel, parent=pcb_root)
    for vi in range(6):
        vy = -card_wid * 0.26 + vi * (card_wid * 0.52 / 5)
        create_beveled_box(f"choke_l_{vi}", (0.19, 0.18, 0.17), loc=(die_x - 1.15, vy, 0.135), bevel=0.012, mat=mat_vrm, parent=pcb_root)
    join_children_to_mesh(pcb_root, "Layer_PCB")

    # 2. Layer_Die (Silicon GPU Die + Substrate + VRAM Modules + MLCC SMD Caps)
    die_root = bpy.data.objects.new("die_tmp", None)
    bpy.context.scene.collection.objects.link(die_root)
    create_beveled_box("gpu_sub", (0.98, 0.98, 0.07), loc=(die_x, 0, 0.085), bevel=0.012, mat=mat_pcb, parent=die_root)
    create_beveled_box("gpu_die", (0.62, 0.66, 0.095), loc=(die_x, 0, 0.13), bevel=0.01, mat=mat_die, parent=die_root)
    for mi in range(6):
        off = -0.34 + mi * 0.136
        create_beveled_box(f"mlcc_t_{mi}", (0.055, 0.032, 0.035), loc=(die_x + off, 0.42, 0.13), bevel=0.004, mat=mat_smd, parent=die_root)
        create_beveled_box(f"mlcc_b_{mi}", (0.055, 0.032, 0.035), loc=(die_x + off, -0.42, 0.13), bevel=0.004, mat=mat_smd, parent=die_root)
    for mx, my in [(-0.78, -0.42), (-0.78, 0.0), (-0.78, 0.42), (0.78, -0.42), (0.78, 0.0), (0.78, 0.42), (-0.34, 0.78), (0.34, 0.78)]:
        create_beveled_box(f"vram_{mx}_{my}", (0.26, 0.29, 0.075), loc=(die_x + mx, my, 0.095), bevel=0.008, mat=mat_vram, parent=die_root)
    join_children_to_mesh(die_root, "Layer_Die")

    # 3. Layer_Backplate + 4 Retention X-Bracket Spring Screws
    bp_root = bpy.data.objects.new("bp_tmp", None)
    bpy.context.scene.collection.objects.link(bp_root)
    hl, hw = card_len * 0.49, card_wid * 0.47
    ch = 0.22
    bp_pts = [(-hl + ch, -hw), (hl - ch, -hw), (hl, -hw + ch), (hl, hw - ch), (hl - ch, hw), (-hl + ch, hw), (-hl, hw - ch), (-hl, -hw + ch)]
    create_extruded_poly("bp_main", bp_pts, 0.09, z_center=-0.16, bevel=0.02, segs=3, mat=mat_bp, parent=bp_root)
    create_beveled_box("x_bar_1", (1.20, 0.12, 0.04), loc=(die_x, 0, -0.22), rot=(0, 0, math.pi / 4), bevel=0.008, mat=mat_steel, parent=bp_root)
    create_beveled_box("x_bar_2", (1.20, 0.12, 0.04), loc=(die_x, 0, -0.22), rot=(0, 0, -math.pi / 4), bevel=0.008, mat=mat_steel, parent=bp_root)
    screw_offs = [(-0.42, -0.42), (0.42, -0.42), (-0.42, 0.42), (0.42, 0.42)]
    for si, (sx, sy) in enumerate(screw_offs):
        create_cylinder(f"ret_screw_{si}", 0.075, 0.08, 18, loc=(die_x + sx, sy, -0.24), mat=mat_steel, parent=bp_root)
    join_children_to_mesh(bp_root, "Layer_Backplate")

    # 4. Layer_Seal — Real 1:1 Tamper Seal Seated Flush Over Rear Backplate Spring Screw!
    seal_root = bpy.data.objects.new("seal_tmp", None)
    bpy.context.scene.collection.objects.link(seal_root)
    create_cylinder("screw_seal", 0.125, 0.018, 28, loc=(die_x + 0.42, -0.42, -0.292), mat=mat_seal, parent=seal_root)
    join_children_to_mesh(seal_root, "Layer_Seal")

    # 5. Layer_Heatsink (44 Dense Aluminum Fins + Sculpted S-Bent Heatpipes!)
    hs_root = bpy.data.objects.new("hs_tmp", None)
    bpy.context.scene.collection.objects.link(hs_root)
    hs_h = card_h * 0.56
    hs_z = 0.14 + hs_h * 0.5
    create_beveled_box("vapor_plate", (1.42, 1.38, 0.12), loc=(die_x, 0, 0.21), bevel=0.02, mat=mat_nickel if classic_style.startswith("msi") else mat_copper, parent=hs_root)
    fin_count = 36 if is_blower else 44
    fin_span = card_len * (0.64 if is_blower else 0.88)
    fin_start = -card_len * 0.42 if is_blower else -fin_span * 0.5
    for fi in range(fin_count):
        fx = fin_start + (fi / (fin_count - 1)) * fin_span
        create_beveled_box(f"fin_{fi}", (0.024, card_wid * 0.80, hs_h), loc=(fx, 0, hs_z), bevel=0.0, mat=mat_fin, parent=hs_root)
    pipe_mat = mat_nickel if classic_style == "msi_gaming_x" else mat_copper
    for pi in range(5):
        py = -card_wid * 0.32 + pi * (card_wid * 0.64 / 4)
        mid_z = hs_z + 0.18 if pi in (0, 4) else hs_z - 0.04
        pts = [(-card_len * 0.42, py * 0.72, mid_z), (die_x, py * 0.42, 0.22), (card_len * 0.14, py * 0.90, mid_z), (card_len * 0.38 if not is_blower else card_len * 0.20, py * 0.78, hs_z + 0.08)]
        create_curved_heatpipe(f"hp_{pi}", pts, radius=0.056, mat=pipe_mat, parent=hs_root)
    join_children_to_mesh(hs_root, "Layer_Heatsink")

    # 6. Layer_Shroud — ICONIC SCULPTED CLASSIC SHROUDS (MSI Gaming X / Trio / Armor 2X / Blower / Sapphire NITRO+!)
    shroud_root = bpy.data.objects.new("shroud_tmp", None)
    bpy.context.scene.collection.objects.link(shroud_root)
    rail_h = card_h * 0.84
    shroud_z = 0.10 + rail_h * 0.5
    top_z = shroud_z + rail_h * 0.5
    sh_hl, sh_hw = card_len * 0.50, card_wid * 0.50

    if is_blower:
        fan_xs = [card_len * 0.28]
        fan_r = card_wid * 0.37
    elif fan_count == 3:
        fan_xs = [-card_len * 0.30, 0.0, card_len * 0.30]
        fan_r = min(card_wid * 0.40, card_len * 0.135)
    else:
        fan_xs = [-card_len * 0.21, card_len * 0.21]
        fan_r = min(card_wid * 0.42, card_len * 0.19)

    sc = 0.32 if classic_style in ("msi_gaming_x", "msi_trio") else 0.24
    sh_pts = [(-sh_hl + sc, -sh_hw), (sh_hl - sc, -sh_hw), (sh_hl, -sh_hw + sc), (sh_hl, sh_hw - sc), (sh_hl - sc, sh_hw), (-sh_hl + sc, sh_hw), (-sh_hl, sh_hw - sc), (-sh_hl, -sh_hw + sc)]
    shroud_shell = create_extruded_poly("shroud_shell", sh_pts, rail_h, z_center=shroud_z, bevel=0.06, segs=3, mat=mat_shroud)
    inner_cutter = create_beveled_box("inner_cav", (card_len - 0.36, card_wid - 0.30, rail_h * 0.84), loc=(0, 0, shroud_z - 0.12), bevel=0.04)
    mod_in = shroud_shell.modifiers.new("Hollow", type='BOOLEAN')
    mod_in.operation = 'DIFFERENCE'
    mod_in.object = inner_cutter
    bpy.context.view_layer.objects.active = shroud_shell
    bpy.ops.object.modifier_apply(modifier=mod_in.name)
    bpy.data.objects.remove(inner_cutter, do_unlink=True)
    cyl_cuts = [(fx, 0, top_z, fan_r + 0.055, 0.65) for fx in fan_xs]
    boolean_subtract_cylinders(shroud_shell, cyl_cuts)
    shroud_shell.parent = shroud_root

    # Fan Trim Bezels
    for idx, fx in enumerate(fan_xs):
        b_mat = mat_red if (classic_style == "msi_gaming_x" and idx == 1) else (mat_white if white_armor else mat_trim)
        create_ring_torus(f"bezel_{idx}", fan_r + 0.06, 0.042, 44, 12, loc=(fx, 0, top_z + 0.028), mat=b_mat, parent=shroud_root)

    # Signature Classic Design Details!
    if classic_style == "msi_gaming_x":
        # Iconic MSI Twin Frozr VI Crimson-Red Dragon Claws & Angular Red Wing Plate on Right Side!
        create_beveled_box("msi_red_wing_f", (card_len * 0.44, 0.24, 0.08), loc=(card_len * 0.22, -sh_hw + 0.14, top_z + 0.03), bevel=0.025, mat=mat_red, parent=shroud_root)
        create_beveled_box("msi_red_wing_b", (card_len * 0.44, 0.24, 0.08), loc=(card_len * 0.22, sh_hw - 0.14, top_z + 0.03), bevel=0.025, mat=mat_red, parent=shroud_root)
        # 3 Glowing Red Dragon Claw LEDs near the right fan!
        for ci in range(3):
            create_beveled_box(f"claw_f_{ci}", (0.38, 0.055, 0.05), loc=(card_len * 0.02 + ci * 0.15, -sh_hw + 0.22, top_z + 0.05), rot=(0, 0, 0.48), bevel=0.01, mat=mat_rgb, parent=shroud_root)
            create_beveled_box(f"claw_b_{ci}", (0.38, 0.055, 0.05), loc=(card_len * 0.02 + ci * 0.15, sh_hw - 0.22, top_z + 0.05), rot=(0, 0, -0.48), bevel=0.01, mat=mat_rgb, parent=shroud_root)
        # Signature Exposed Thick Chrome Heatpipe Looping Out the Front Side!
        create_curved_heatpipe("msi_side_pipe", [(-0.85, -sh_hw + 0.06, shroud_z - 0.12), (-0.15, -sh_hw - 0.06, shroud_z - 0.16), (0.65, -sh_hw + 0.06, shroud_z - 0.12)], radius=0.065, mat=mat_nickel, parent=shroud_root)
    elif classic_style == "msi_trio":
        # MSI Gaming X/Z Trio: Diagonal RGB Claw Slashes between fans + Full-Length Top RGB Lightbar!
        for sx in (-card_len * 0.15, card_len * 0.15):
            for ci in range(3):
                create_beveled_box(f"trio_claw_{sx}_{ci}", (0.42, 0.045, 0.045), loc=(sx, -0.68 + ci * 0.16, top_z + 0.045), rot=(0, 0, 0.35), bevel=0.008, mat=mat_rgb, parent=shroud_root)
                create_beveled_box(f"trio_claw2_{sx}_{ci}", (0.42, 0.045, 0.045), loc=(sx, 0.68 - ci * 0.16, top_z + 0.045), rot=(0, 0, -0.35), bevel=0.008, mat=mat_rgb, parent=shroud_root)
        create_beveled_box("trio_rgb_bar", (card_len * 0.68, 0.06, 0.07), loc=(0.15, -sh_hw - 0.02, top_z - 0.08), bevel=0.015, mat=mat_rgb, parent=shroud_root)
    elif classic_style == "msi_armor":
        # Iconic Black & White "Panda" Geometric Armor Wing Overlays!
        create_beveled_box("armor_w_1", (card_len * 0.38, 0.32, 0.075), loc=(-card_len * 0.25, -sh_hw + 0.18, top_z + 0.03), rot=(0, 0, -0.10), bevel=0.02, mat=mat_white, parent=shroud_root)
        create_beveled_box("armor_w_2", (card_len * 0.38, 0.32, 0.075), loc=(card_len * 0.25, sh_hw - 0.18, top_z + 0.03), rot=(0, 0, -0.10), bevel=0.02, mat=mat_white, parent=shroud_root)
        create_beveled_box("armor_w_side", (card_len * 0.28, 0.05, rail_h * 0.65), loc=(card_len * 0.32, -sh_hw - 0.015, shroud_z), bevel=0.015, mat=mat_white, parent=shroud_root)
    elif is_blower:
        # Classic Reference / Aero Sculpted Geometric Aluminum Facets + Viewing Window!
        create_beveled_box("blower_rib_1", (card_len * 0.46, card_wid * 0.78, 0.07), loc=(-card_len * 0.14, 0, top_z + 0.03), bevel=0.025, mat=mat_trim, parent=shroud_root)
        for ri in range(4):
            create_beveled_box(f"blower_ridge_{ri}", (0.14, card_wid * 0.68, 0.06), loc=(-card_len * 0.30 + ri * 0.42, 0, top_z + 0.065), rot=(0, 0, 0.25), bevel=0.012, mat=mat_shroud, parent=shroud_root)
        create_beveled_box("blower_stripe", (card_len * 0.56, 0.06, 0.07), loc=(-card_len * 0.10, -sh_hw - 0.02, top_z - 0.10), bevel=0.015, mat=mat_rgb, parent=shroud_root)
    else:
        # Sapphire NITRO+: Sleek Brushed Silver/Gunmetal Armor + Full-Length Ice-Blue RGB Accent Bar!
        create_beveled_box("nitro_silver_f", (card_len * 0.90, 0.16, 0.07), loc=(0, -sh_hw + 0.10, top_z + 0.03), bevel=0.02, mat=mat_trim, parent=shroud_root)
        create_beveled_box("nitro_silver_b", (card_len * 0.90, 0.16, 0.07), loc=(0, sh_hw - 0.10, top_z + 0.03), bevel=0.02, mat=mat_trim, parent=shroud_root)
        create_beveled_box("nitro_rgb", (card_len * 0.78, 0.06, 0.065), loc=(0, -sh_hw - 0.02, top_z - 0.09), bevel=0.015, mat=mat_rgb, parent=shroud_root)

    join_children_to_mesh(shroud_root, "Layer_Shroud")

    # Separate Illuminated Side Nameplate (Supports dynamic GPU model stamping in 3D!)
    np_root = bpy.data.objects.new("np_tmp", None)
    bpy.context.scene.collection.objects.link(np_root)
    create_beveled_box("brand_plate", (card_len * 0.46, 0.05, rail_h * 0.40), loc=(-card_len * 0.10, -sh_hw - 0.025, shroud_z + 0.02), bevel=0.012, mat=mat_plate, parent=np_root)
    join_children_to_mesh(np_root, "Layer_Nameplate")

    # 7. Curved Swept-Blade Spinning Fans (or High-Blade Radial Blower Turbine!)
    for idx, fx in enumerate(fan_xs):
        build_curved_axial_fan(
            f"Layer_Fan_{idx}",
            radius=fan_r,
            loc=(fx, 0, top_z - 0.02),
            blade_mat=mat_blade,
            hub_mat=mat_hub,
            ring_mat=mat_red if classic_style == "msi_gaming_x" else mat_trim,
            blade_count=19 if is_blower else (11 if classic_style == "msi_trio" else 9),
        )

    cam_dist = 1.22 if fan_count == 3 else 1.04
    setup_studio_and_render(os.path.join(OUT_RENDERS, f"{model_id}.png"), cam_loc=(4.9 * cam_dist, -6.2 * cam_dist, 4.9 * cam_dist), target=(0, 0, 0.28))
    export_glb(os.path.join(OUT_MODELS, f"{model_id}.glb"))
    print(f"[CLASSIC GPU] {model_id} done!")


# ===================== GENERATE ALL 5 CLASSIC GPU MODELS =====================
build_classic_gpu("gpu_msi_gaming_x", "msi_gaming_x", "MSI GAMING X", "TWIN FROZR VI", 4.95, 2.48, 0.92, 2, (0.07, 0.075, 0.09), (0.95, 0.10, 0.16), (0.28, 0.30, 0.34), seal_brand="MSI")
build_classic_gpu("gpu_msi_gaming_trio", "msi_trio", "MSI GAMING TRIO", "TRI-FROZR 2 RGB", 5.85, 2.52, 1.04, 3, (0.10, 0.11, 0.14), (0.96, 0.16, 0.32), (0.58, 0.62, 0.68), seal_brand="MSI")
build_classic_gpu("gpu_msi_armor_2x", "msi_armor", "MSI ARMOR 2X", "CLASSIC OC EDITION", 4.65, 2.38, 0.86, 2, (0.08, 0.09, 0.10), (0.88, 0.92, 0.96), (0.86, 0.89, 0.92), seal_brand="MSI", white_armor=True)
build_classic_gpu("gpu_msi_aero_blower", "blower", "REFERENCE BLOWER", "RADIAL TURBINE", 4.85, 2.28, 0.82, 1, (0.12, 0.13, 0.15), (0.12, 0.92, 0.44), (0.72, 0.76, 0.80), seal_brand="QC", is_blower=True)
build_classic_gpu("gpu_sapphire_nitro", "sapphire_nitro", "SAPPHIRE NITRO+", "RADEON TRI-X", 5.65, 2.46, 0.98, 3, (0.12, 0.13, 0.16), (0.12, 0.84, 0.98), (0.76, 0.80, 0.86), seal_brand="QC")
print("=== ALL 5 CLASSIC MSI / BLOWER / SAPPHIRE MODELS GENERATED! ===")
