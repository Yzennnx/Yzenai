"""Build the editable Hachishakusama head and its glTF export in Blender."""
from math import cos, exp, pi, sin, sqrt
from pathlib import Path
import struct
import zlib

import bpy
import numpy as np


DEST = Path(__file__).resolve().parent
TEXTURES = DEST / "face-textures"
EYES = ((-.051, .070, .101, .030, .026, .0084),
        (.053, .074, .097, .031, .025, .0097))


def spot(x, y, cx, cy, sx, sy):
    return np.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2))


def mouth_center(x):
    return -.076 + .041 * x + .0028 * np.cos(76 * x) - .002 * np.sin(34 * x)


def mouth_width(x):
    return np.sqrt(np.maximum(0, 1 - (x / .046) ** 2))


def head_coordinates(u, v):
    theta = (u - .5) * (2 * pi)
    latitude = (v - .5) * pi
    y = .022 + .207 * np.sin(latitude)
    width = np.interp(y, [-.185, -.153, -.119, -.075, -.024, .031, .085, .145, .23],
                      [.080, .089, .106, .111, .113, .131, .127, .132, .123])
    x = np.sin(theta) * np.cos(latitude) * width
    front = np.cos(theta)
    return x, y, front, np.cos(latitude)


def sculpt(u, v):
    x, y, front, cap = head_coordinates(u, v)
    facing = np.clip(front * 2, 0, 1)
    z = .022 + front * cap * np.where(front > 0, .124, .140)
    shape = np.zeros_like(x)
    for side, (cx, cy, cz, radius, width, height) in zip((-1, 1), EYES):
        shape -= .030 * spot(x, y, cx, cy, .042, .026)
        shape += .014 * spot(x, y, cx + side * .003, cy + .030, .035, .015)
        shape += .014 * spot(x, y, side * .087, .024, .029, .026)
        shape -= .020 * spot(x, y, side * .086, -.019, .031, .033)
        shape += .006 * spot(x, y, side * .090, -.117, .021, .022)

    shape += .023 * spot(x, y, -.001, .078, .019, .055)
    shape += .034 * spot(x, y, .003, .022, .018, .026)
    shape += .035 * spot(x, y, .004, .008, .020, .015)
    shape += .015 * spot(x, y, -.017, .002, .013, .013)
    shape += .017 * spot(x, y, .020, .004, .012, .012)
    shape -= .017 * spot(x, y, -.014, -.006, .008, .004)
    shape -= .016 * spot(x, y, .020, -.004, .008, .004)
    shape += .008 * spot(x, y, .004, -.015, .006, .014)
    shape += .007 * spot(x, y, -.009, -.033, .008, .019)
    shape += .007 * spot(x, y, .014, -.034, .007, .016)
    shape -= .006 * spot(x, y, .003, -.035, .005, .018)
    shape += .009 * spot(x, y, .002, -.055, .055, .028)
    mouth = mouth_center(x)
    lip = mouth_width(x)
    shape += .014 * lip * spot(x, y, 0, mouth + .008 + .002 * np.sin(125 * x) ** 2, .044, .006)
    shape += .008 * lip * spot(x, y, .006, mouth - .011, .042, .008)
    shape -= .004 * spot(x, y, .002, -.103, .032, .008)
    shape += .015 * spot(x, y, .002, -.132, .046, .030)
    shape += .003 * np.sin(x * 91 + y * 32) * np.sin(y * 74 + x * 20)
    z += shape * facing

    signed = np.ones_like(x) * 10
    for side, (cx, cy, cz, radius, width, height) in zip((-1, 1), EYES):
        xx = (x - cx) / width
        line = cy + side * .105 * (x - cx)
        yy = (y - line) / np.where(y > line, height, .80 * height)
        distance = np.sqrt(xx ** 2 + yy ** 2)
        upper = np.where(y > line, .0018, .0010)
        sphere_depth = radius ** 2 - (x - cx) ** 2 - (y - cy) ** 2
        globe = cz + np.sqrt(np.maximum(0, sphere_depth))
        lid = globe + .0018 + upper * np.exp(-((distance - 1.07) / .30) ** 2)
        # Blend the lid into the socket while enclosing the actual spherical eye.
        influence = np.clip((1.80 - distance) / .82, 0, 1)
        influence *= influence * (3 - 2 * influence)
        z += facing * influence * (lid - z)
        # Keep the entire forward hemisphere beneath the skin outside the opening.
        floor = globe + .002
        blend = np.maximum(0, .005 - np.abs(z - floor)) / .005
        lid_surface = np.maximum(z, floor) + .00125 * blend ** 2
        z = np.where((front > .3) & (sphere_depth > 0), lid_surface, z)
        signed = np.minimum(signed, distance - 1)
    mouth_distance = np.sqrt((x / .041) ** 2 + ((y - mouth) / .0033) ** 2)
    signed = np.where(front > .3, np.minimum(signed, mouth_distance - 1), 10)
    return x, y, z, signed


def png(path, pixels):
    height, width, _ = pixels.shape

    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))

    rows = b"".join(b"\0" + row.tobytes() for row in pixels)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" +
                     chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)) +
                     chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def write_maps():
    TEXTURES.mkdir(exist_ok=True)
    size = 1024
    u, v = np.meshgrid((np.arange(size) + .5) / size, 1 - (np.arange(size) + .5) / size)
    x, y, front, _ = head_coordinates(u, v)
    facing = np.clip(front * 2, 0, 1)
    stains = (np.sin(121 * x + 37 * y) * np.sin(81 * y - 37 * x) +
              .65 * np.sin(234 * x - 39 * y) * np.cos(155 * y + 23 * x) +
              .35 * np.sin(518 * x + 13 * y) * np.cos(268 * y - 109 * x))
    rng = np.random.default_rng(32)
    freckles = rng.uniform(-1, 1, u.shape)
    discoloration = np.zeros_like(x)
    rims = np.zeros_like(x)
    brows = np.zeros_like(x)
    for side, (cx, cy, _, _, width, height) in zip((-1, 1), EYES):
        discoloration += spot(x, y, cx + side * .006, cy - .011, .043, .026)
        distance = np.sqrt(((x - cx) / width) ** 2 + ((y - cy - side * .105 * (x - cx)) /
                                                     np.where(y > cy, height, .8 * height)) ** 2)
        rims += np.exp(-((distance - 1) / .20) ** 2)
        brow = cy + .030 - side * .15 * (x - cx) - 8 * (x - cx) ** 2
        brow_hairs = .64 + .36 * np.sin(1120 * x - side * 485 * y)
        brows += spot(x, y, cx, brow, .027, .0032) * brow_hairs
    lip = spot(x, y, .001, mouth_center(x) - .002, .039, .014)
    nostril = spot(x, y, -.014, -.006, .007, .003) + spot(x, y, .020, -.004, .007, .003)
    cheek = spot(x, y, -.087, -.021, .031, .039) + spot(x, y, .089, -.018, .028, .034)
    variation = 6 * stains + 4 * freckles
    colors = np.stack([137 + variation, 120 + variation, 112 + variation], axis=-1)
    for mask, delta in [(discoloration, (-29, -37, -29)), (rims, (-8, -18, -13)),
                        (brows, (-34, -31, -28)),
                        (lip, (-19, -35, -27)), (nostril, (-43, -43, -43)),
                        (cheek, (-11, -12, -6))]:
        colors += (mask * facing)[..., None] * np.array(delta)
    roughness = .76 + .029 * stains + .029 * freckles - facing * (
        .15 * lip + .12 * spot(x, y, .004, .013, .025, .038) + .12 * rims)
    pores = np.sin(1240 * x + 31 * y) * np.sin(1410 * y - 37 * x) + .42 * freckles
    relief = pores * .10 + .25 * stains
    for cx, cy, *_ in EYES:
        crease = spot(x, y, cx, cy - .017 + 1.8 * (x - cx) ** 2, .024, .0026)
        relief -= .70 * crease * facing
    dy, dx = np.gradient(relief)
    normal = np.stack([-dx * .56, dy * .56, np.ones_like(dx)], axis=-1)
    normal /= np.linalg.norm(normal, axis=-1)[..., None]
    png(TEXTURES / "skin-color.png", np.uint8(np.clip(colors, 0, 255)))
    png(TEXTURES / "skin-roughness.png", np.uint8(np.repeat(roughness[..., None] * 255, 3, axis=-1)))
    png(TEXTURES / "skin-normal.png", np.uint8((normal * .5 + .5) * 255))


def material(name, color, roughness):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    return result


def skin_material(textures=TEXTURES):
    result = material("Mottled skin", (.24, .18, .16), .76)
    nodes = result.node_tree.nodes
    links = result.node_tree.links
    shader = nodes.get('Principled BSDF')
    for index, (name, target) in enumerate([("color", "Base Color"), ("roughness", "Roughness"),
                                           ("normal", "Normal")]):
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(textures / f"skin-{name}.png"))
        tex.image.colorspace_settings.name = 'sRGB' if name == 'color' else 'Non-Color'
        tex.location = (-600, 240 - index * 300)
        if name == 'normal':
            normal = nodes.new('ShaderNodeNormalMap')
            normal.inputs["Strength"].default_value = .65
            normal.location = (-290, -340)
            links.new(tex.outputs['Color'], normal.inputs['Color'])
            links.new(normal.outputs['Normal'], shader.inputs[target])
        else:
            links.new(tex.outputs['Color'], shader.inputs[target])
    return result


def xyz(x, y, z):
    return float(x), -float(z), float(y)


def sculpt_mesh(skin, sculpt_shape=sculpt):
    cols, rows = 352, 268
    u, v = np.meshgrid(np.linspace(0, 1, cols + 1), np.linspace(.0002, .9998, rows + 1))
    x, y, z, field = (a.ravel() for a in sculpt_shape(u, v))
    uv = list(zip(u.ravel(), v.ravel()))
    vertices = [xyz(*p) for p in zip(x, y, z)]
    polygons = []
    intersections = {}

    def crossing(a, b):
        edge = tuple(sorted((a, b)))
        if edge not in intersections:
            t = field[a] / (field[a] - field[b])
            uu, vv = (p + t * (q - p) for p, q in zip(uv[a], uv[b]))
            intersections[edge] = len(vertices)
            point = sculpt_shape(np.array(uu), np.array(vv))
            vertices.append(xyz(*point[:3]))
            uv.append((uu, vv))
        return intersections[edge]

    for j in range(rows):
        for i in range(cols):
            a = j * (cols + 1) + i
            quad = (a, a + 1, a + cols + 2, a + cols + 1)
            if all(field[p] >= 0 for p in quad):
                polygons.append(quad)
                continue
            for tri in (quad[:3], (quad[0], *quad[2:])):
                clipped = []
                for first, second in zip(tri, (*tri[1:], tri[0])):
                    if field[first] >= 0:
                        clipped.append(first)
                    if (field[first] >= 0) != (field[second] >= 0):
                        clipped.append(crossing(first, second))
                if len(clipped) >= 3:
                    polygons.append(clipped)

    polygons += [tuple(range(cols - 1, -1, -1)), tuple(rows * (cols + 1) + i for i in range(cols))]
    mesh = bpy.data.meshes.new("Face sculpt with eyelid openings")
    mesh.from_pydata(vertices, [], polygons)
    mesh.update()
    obj = bpy.data.objects.new("Skin", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(skin)
    uvs = mesh.uv_layers.new(name="Skin UV")
    for poly in mesh.polygons:
        poly.use_smooth = True
        for loop in poly.loop_indices:
            uvs.data[loop].uv = uv[mesh.loops[loop].vertex_index]
    # Remove points inside the openings that aren't used by any face.
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.delete_loose(use_verts=True, use_edges=True, use_faces=False)
    bpy.ops.mesh.remove_doubles(threshold=.00001)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
    return obj


def sphere(name, pos, scale, mat, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32)
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.location = xyz(*pos)
    obj.scale = (scale[0], scale[2], scale[1])
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj


def iris_cap(radius, iris_size, tone, pupil, pivot, fiber_contrast=1):
    verts = [xyz(0, 0, radius + .00055)]
    colors = [(*pupil, 1)]
    steps, rings = 72, 12
    for j in range(1, rings + 1):
        t = j / rings
        rad = iris_size * t
        for i in range(steps):
            angle = 2 * pi * i / steps
            verts.append(xyz(rad * cos(angle), rad * sin(angle), sqrt(radius ** 2 - rad ** 2) + .00050))
            ray = .75 + fiber_contrast * (.21 * sin(29 * angle + 3 * t) + .09 * cos(41 * angle - 4 * t))
            edge = 1 - .75 * max(0, (t - .78) / .22)
            value = pupil if t < .39 else tuple(channel * ray * edge for channel in tone)
            colors.append((*value, 1))
    faces = [(0, 1 + i, 1 + (i + 1) % steps) for i in range(steps)]
    for j in range(rings - 1):
        a = 1 + j * steps
        for i in range(steps):
            nxt = (i + 1) % steps
            faces.append((a + i, a + i + steps, a + nxt + steps, a + nxt))
    mesh = bpy.data.meshes.new("Iris fibers")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    attr = mesh.color_attributes.new(name="Iris color", type='FLOAT_COLOR', domain='POINT')
    attr.data.foreach_set('color', [value for color in colors for value in color])
    obj = bpy.data.objects.new("Iris", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = pivot
    mat = material("Iris and pupil", (.06, .06, .061), .29)
    shader = mat.node_tree.nodes.get('Principled BSDF')
    color = mat.node_tree.nodes.new('ShaderNodeVertexColor')
    color.layer_name = attr.name
    mat.node_tree.links.new(color.outputs['Color'], shader.inputs['Base Color'])
    obj.data.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = True


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    write_maps()
    sculpt_mesh(skin_material())
    mouth = material("Mouth interior", (.035, .013, .016), .84)
    sphere("Mouth cavity", (.001, -.077, .102), (.048, .015, .027), mouth)
    for label, eye, tone, iris_size in zip(("L", "R"), EYES, ((.11, .156, .143), (.087, .074, .058)),
                                          (.0109, .0116)):
        x, y, z, radius, *_ = eye
        white = material(f"Muted sclera {label}", (.183, .165, .145), .34)
        sphere(f"Eye globe {label}", (x, y, z), (radius,) * 3, white)
        pivot = bpy.data.objects.new(f"EyeAim_{label}", None)
        bpy.context.collection.objects.link(pivot)
        pivot.location = xyz(x, y, z)
        iris_cap(radius, iris_size, tone, (.011, .009, .010), pivot)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST / "hachishakusama-face.blend"))
    bpy.ops.export_scene.gltf(filepath=str(DEST / "hachishakusama-face.glb"), export_format='GLB')


if __name__ == "__main__":
    build()
