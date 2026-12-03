"""Build Black Shuck's lead forepaw, shoulder clumps, and runtime asset."""
from importlib import import_module
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector
import numpy as np


DEST = Path(__file__).resolve().parent
TEXTURES = DEST / "contact-textures"
sys.path.insert(0, str(DEST.parents[1] / "hachishakusama" / "source"))
form = import_module("build-blender-head")


def write_maps():
    TEXTURES.mkdir(exist_ok=True)
    size = 512
    u, v = np.meshgrid(np.linspace(0, 1, size), np.linspace(1, 0, size))
    rng = np.random.default_rng(527)
    grain = rng.uniform(-1, 1, u.shape)
    mottle = np.sin(48 * u + 4 * np.sin(v * 12)) * np.cos(30 * v + 3 * u)
    fibers = (.53 * np.sin(509 * u + 5 * np.sin(14 * v + u * 8))
              + .31 * np.sin(901 * u + 67 * v)
              + .16 * np.sin(1228 * u - 109 * v))
    pebbles = np.sin(183 * u + 2.8 * np.cos(136 * v)) * np.cos(165 * v + 3.1 * np.sin(92 * u))
    scoring = np.maximum(0, np.cos(85 * u + 58 * v)) ** 16
    for name, base, shade, relief, roughness in [
        ("fur", (41, 43, 48), 7 * mottle + 9 * fibers + 2 * grain,
         .32 * fibers + .19 * mottle + .072 * grain, .82 + .052 * mottle + .038 * fibers),
        ("pad", (56, 46, 47), 6 * mottle + 7 * pebbles - 8 * scoring + 3 * grain,
         .40 * pebbles - .25 * scoring + .06 * grain, .84 + .06 * pebbles + .03 * mottle),
    ]:
        rgb = np.array(base) + shade[..., None]
        dy, dx = np.gradient(relief)
        normal = np.stack([-dx * .61, dy * .61, np.ones_like(dx)], axis=-1)
        normal /= np.linalg.norm(normal, axis=-1)[..., None]
        for suffix, image in [
            ("color", rgb),
            ("normal", (normal * .5 + .5) * 255),
            ("roughness", np.repeat(roughness[..., None] * 255, 3, axis=-1)),
        ]:
            form.png(TEXTURES / f"{name}-{suffix}.png", np.uint8(np.clip(image, 0, 255)))


def textured(name, material_name, textures=TEXTURES):
    result = form.material(material_name, (.041, .04, .04), .80)
    nodes = result.node_tree.nodes
    links = result.node_tree.links
    shader = nodes.get('Principled BSDF')
    for i, (channel, target) in enumerate([("color", "Base Color"), ("roughness", "Roughness"),
                                           ("normal", "Normal")]):
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(textures / f"{name}-{channel}.png"))
        tex.image.colorspace_settings.name = 'sRGB' if channel == 'color' else 'Non-Color'
        tex.location = (-590, 240 - i * 290)
        if channel == "normal":
            normal = nodes.new("ShaderNodeNormalMap")
            normal.location = (-266, -275)
            normal.inputs["Strength"].default_value = .74
            links.new(tex.outputs["Color"], normal.inputs["Color"])
            links.new(normal.outputs["Normal"], shader.inputs[target])
        else:
            links.new(tex.outputs["Color"], shader.inputs[target])
    return result


def group(name):
    node = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(node)
    return node


def settle(obj):
    obj.shape_key_add(name="Basis")
    key = obj.shape_key_add(name="ToeSettle")
    for point in key.data:
        # Compress the lifted skin and claws around a fixed sole.
        point.co.z *= .90
        point.co.z = max(point.co.z, 0)


def padded_form(name, parent, material, center, scale, *, floor=.002, flex=False):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28)
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    cx, cy, cz = center
    rx, ry, rz = scale
    for point in obj.data.vertices:
        x, depth, height = point.co
        y = max(floor, cy + ry * height + .004 * sin(x * 5 + depth * 4) * (1 - abs(height)))
        z = cz - rz * depth
        x = cx + rx * x * (1 + .16 * depth - .064 * height)
        point.co = form.xyz(x, y, z)
    obj.data.materials.append(material)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    if flex:
        settle(obj)


def surface(name, parent, material, vertices, faces, coords):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    uvs = mesh.uv_layers.new(name="Surface UV")
    for poly in mesh.polygons:
        poly.use_smooth = True
        for loop in poly.loop_indices:
            uvs.data[loop].uv = coords[mesh.loops[loop].vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(material)
    return obj


def claw(name, parent, material, x, z, length):
    rows, sides = 15, 12
    verts, coords, faces = [], [], []
    for ring in range(rows):
        t = ring / (rows - 1)
        center_z = z + length * t
        center_y = .051 - .010 * t - .025 * t ** 2
        radius = .0117 * (1 - .94 * t) ** .84
        for side in range(sides):
            a = side * 2 * pi / sides
            verts.append(form.xyz(x + .008 * t + radius * cos(a),
                                  center_y + .77 * radius * sin(a), center_z + .22 * radius * sin(a)))
            coords.append((side / sides, t))
            if ring:
                a0 = (ring - 1) * sides + side
                b0 = (ring - 1) * sides + (side + 1) % sides
                faces.append((a0, b0, b0 + sides, a0 + sides))
    faces.extend([tuple(reversed(range(sides))), tuple(range((rows - 1) * sides, rows * sides))])
    settle(surface(name, parent, material, verts, faces, coords))


def clump(name, parent, material, theta, latitude, width, length, crest, phase):
    center_x, center_y, center_z = -.186, .780, .273
    rx, ry, rz = .188, .288, .183
    rows, cols = 14, 7
    verts, uv, faces = [], [], []
    for j in range(rows):
        t = j / (rows - 1)
        spread = (.32 + .68 * sin(pi * (.08 + .89 * t))) * (1 - .89 * t)
        for i in range(cols):
            u = i / (cols - 1)
            cross = 2 * u - 1
            phi = latitude - length * t + .038 * cross * spread
            az = theta - .22 * t + width * cross * spread + .049 * sin(t * 2.1 + phase)
            ix, iy, iz = -cos(phi) * cos(az), sin(phi), cos(phi) * sin(az)
            profile = sin(pi * t) ** .68 * (1 - cross ** 2) ** .77
            height = -.004 + .008 * sin(.5 * pi * t) + crest * profile
            height += .0023 * sin(18 * u + 7 * t + phase) * profile
            verts.append(form.xyz(center_x + ix * (rx + height), center_y + iy * (ry + height),
                                  center_z + iz * (rz + height)))
            uv.append((u, t))
            if i and j:
                p = j * cols + i
                faces.append((p - cols - 1, p - 1, p, p - cols))
    surface(name, parent, material, verts, faces, uv)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    write_maps()
    fur = textured("fur", "Wet charcoal fur")
    pad = textured("pad", "Scuffed paw leather")
    horn = form.material("Dark worn claw keratin", (.136, .112, .086), .48)
    paw = group("LeadForepaw")
    padded_form("Paw instep", paw, fur, (0, .057, .036), (.117, .061, .114))
    padded_form("Main cushion", paw, pad, (0, .023, .064), (.096, .023, .074), floor=0)
    for i, (x, advance) in enumerate([(-.081, .103), (-.032, .124), (.027, .123), (.079, .109)], 1):
        rz = .052 if i == 2 else .046
        padded_form(f"Toe {i}", paw, fur, (x, .042, advance), (.035, .043, rz), flex=True)
        padded_form(f"Toe pad {i}", paw, pad, (x, .015, advance + .003), (.023, .015, .027), floor=0)
        claw(f"Claw {i}", paw, horn, x, advance + .031, .060 if i in (2, 3) else .052)

    shoulder = group("LeadShoulder")
    rng = np.random.default_rng(84)
    for row, latitude in enumerate((-.16, .14, .47, .78, 1.04)):
        for col, theta in enumerate(np.linspace(.04, 1.47, 7)):
            width = rng.uniform(.082, .145)
            length = rng.uniform(.34, .62) * (1 + row * .022)
            crest = rng.uniform(.009, .018) * (.82 + row * .095)
            clump(f"Shoulder lock {row + 1}.{col + 1}", shoulder, fur, theta + rng.uniform(-.095, .095),
                  latitude + rng.uniform(-.075, .075), width, length, crest, rng.uniform(0, 2 * pi))
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST / "black-shuck-paw-shoulder.blend"), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST / "black-shuck-paw-shoulder.glb"), export_format='GLB')


if __name__ == "__main__":
    build()
