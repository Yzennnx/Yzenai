"""Build Teke Teke's sculpt, skin maps, and expression control in Blender."""
from importlib import import_module
from pathlib import Path
import sys

import bpy
import numpy as np


DEST = Path(__file__).resolve().parent
TEXTURES = DEST / "face-textures"
sys.path.insert(0, str(DEST.parents[1] / "hachishakusama" / "source"))
form = import_module("build-blender-head")

spot = form.spot
EYES = ((-.102, .059, .159, .058, .046, .0155),
        (.103, .058, .154, .060, .046, .0175))


def coordinates(u, v):
    theta = (u - .5) * 2 * np.pi
    latitude = (v - .5) * np.pi
    y = .004 + .359 * np.sin(latitude)
    width = np.interp(y, [-.355, -.29, -.22, -.11, -.025, .10, .22, .36],
                      [.125, .145, .174, .198, .224, .230, .218, .199])
    cap = np.cos(latitude)
    return width * np.sin(theta) * cap, y, np.cos(theta), cap


def lip_line(x):
    return -.175 + .034 * x + .004 * np.cos(x * 43) - .003 * np.sin(64 * x)


def eyelid_coordinates(x, y, side, eye):
    cx, cy, _, _, width, height = eye
    line = cy + side * .13 * (x - cx)
    return np.sqrt(((x - cx) / width) ** 2 +
                   ((y - line) / np.where(y > line, height, height * .78)) ** 2)


def sculpt(u, v):
    x, y, front, cap = coordinates(u, v)
    facing = np.clip(front * 2, 0, 1)
    z = .021 + front * cap * np.where(front >= 0, .216, .208)
    depth = (.032 * spot(x, y, -.005, .052, .031, .087)
             + .034 * spot(x, y, .003, -.044, .027, .041)
             + .027 * spot(x, y, .008, -.073, .033, .020)
             + .022 * spot(x, y, -.028, -.078, .021, .017)
             + .020 * spot(x, y, .035, -.079, .020, .015)
             - .025 * spot(x, y, -.023, -.089, .011, .008)
             - .024 * spot(x, y, .031, -.089, .010, .008)
             + .012 * spot(x, y, -.012, -.126, .009, .033)
             + .009 * spot(x, y, .018, -.124, .008, .026)
             + .012 * spot(x, y, .003, -.141, .074, .041)
             + .029 * spot(x, y, -.005, -.276, .060, .037))
    for side, eye in zip((-1, 1), EYES):
        cx, cy, *_ = eye
        depth -= .042 * spot(x, y, cx, cy, .074, .049)
        depth += .027 * spot(x, y, cx - side * .010, cy + .049, .059, .027)
        depth += .029 * spot(x, y, side * .146, -.029, .047, .034)
        depth -= .035 * spot(x, y, side * .145, -.104, .045, .047)
        depth += .012 * spot(x, y, side * .162, -.214, .037, .049)
    lip = lip_line(x)
    width = np.sqrt(np.maximum(0, 1 - (x / .091) ** 2))
    depth += width * (.018 * spot(x, y, -.006, lip + .010, .083, .011) +
                      .016 * spot(x, y, .004, lip - .015, .076, .012))
    depth -= .009 * spot(x, y, .004, -.221, .068, .011)
    z += depth * facing
    signed = np.ones_like(z) * 10
    for side, eye in zip((-1, 1), EYES):
        cx, cy, cz, radius, *_ = eye
        distance = eyelid_coordinates(x, y, side, eye)
        sphere_depth = radius ** 2 - (x - cx) ** 2 - (y - cy) ** 2
        globe = cz + np.sqrt(np.maximum(0, sphere_depth))
        lid = globe + .0025 + .0032 * np.exp(-((distance - 1.10) / .33) ** 2)
        weight = np.clip((1.83 - distance) / .86, 0, 1)
        weight *= weight * (3 - 2 * weight)
        z += facing * weight * (lid - z)
        floor = globe + .0026
        blend = np.maximum(0, .007 - np.abs(z - floor)) / .007
        z = np.where((front > .3) & (sphere_depth > 0), np.maximum(z, floor) + .00175 * blend ** 2, z)
        signed = np.minimum(signed, distance - 1)
    mouth = np.sqrt((x / .084) ** 2 + ((y - lip) / .0068) ** 2)
    return x, y, z, np.where(front > .3, np.minimum(signed, mouth - 1), 10)


def write_maps():
    TEXTURES.mkdir(exist_ok=True)
    size = 1024
    u, v = np.meshgrid((np.arange(size) + .5) / size, 1 - (np.arange(size) + .5) / size)
    x, y, front, _ = coordinates(u, v)
    facing = np.clip(front * 2, 0, 1)
    rng = np.random.default_rng(27)
    flecks = rng.uniform(-1, 1, u.shape)
    mottle = (np.sin(39 * x + 31 * y) * np.cos(51 * y - 13 * x) +
              .57 * np.sin(107 * x - 29 * y) * np.cos(89 * y + 18 * x) +
              .27 * np.sin(253 * x + 17 * y) * np.cos(224 * y - 63 * x))
    eyes = np.zeros_like(x)
    crease = np.zeros_like(x)
    brow = np.zeros_like(x)
    for side, eye in zip((-1, 1), EYES):
        cx, cy, *_ = eye
        eyes += spot(x, y, cx + side * .009, cy - .020, .069, .052)
        crease += np.exp(-((eyelid_coordinates(x, y, side, eye) - 1.05) / .22) ** 2)
        brow_curve = cy + .059 - 3.6 * (x - cx) ** 2 - side * .22 * (x - cx)
        brow += spot(x, y, cx, brow_curve, .054, .006) * (.65 + .35 * np.sin(910 * x - side * 170 * y))
    lip = spot(x, y, .000, lip_line(x) - .003, .078, .025)
    nostrils = spot(x, y, -.023, -.089, .010, .006) + spot(x, y, .031, -.089, .009, .006)
    hollow = spot(x, y, -.153, -.128, .050, .061) + spot(x, y, .151, -.127, .043, .060)
    color = np.array([133., 124., 121.]) + (8.2 * mottle + 4.5 * flecks)[..., None]
    for mask, delta in [(eyes, (-23, -30, -26)), (crease, (-9, -15, -11)),
                        (brow, (-38, -37, -32)), (lip, (-21, -37, -30)),
                        (nostrils, (-55, -53, -51)), (hollow, (-8, -14, -9))]:
        color += (facing * mask)[..., None] * np.array(delta)
    rough = .78 + .041 * mottle + .025 * flecks - facing * (.23 * lip + .15 * crease)
    relief = .23 * mottle + .11 * np.sin(800 * x + 43 * y) * np.cos(929 * y - 38 * x) + .07 * flecks
    relief -= (.55 * crease + .25 * hollow) * facing
    dy, dx = np.gradient(relief)
    normal = np.stack([-dx * .67, dy * .67, np.ones_like(dx)], axis=-1)
    normal /= np.linalg.norm(normal, axis=-1)[..., None]
    form.png(TEXTURES / "skin-color.png", np.uint8(np.clip(color, 0, 255)))
    form.png(TEXTURES / "skin-normal.png", np.uint8((normal * .5 + .5) * 255))
    form.png(TEXTURES / "skin-roughness.png", np.uint8(np.repeat(rough[..., None] * 255, 3, axis=-1)))


def put_smile(head):
    head.shape_key_add(name="Basis")
    smile = head.shape_key_add(name="CrookedSmile")
    for point in smile.data:
        x, depth, y = point.co
        corner = np.exp(-(((x - .071) / .047) ** 2 + ((y - lip_line(x)) / .036) ** 2))
        corner *= np.clip((-depth - .100) / .09, 0, 1)
        point.co.x += .011 * corner
        point.co.z += .027 * corner
        point.co.y -= .002 * corner


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    write_maps()
    head = form.sculpt_mesh(form.skin_material(TEXTURES), sculpt)
    put_smile(head)
    cavity = form.material("Recessed mouth", (.020, .007, .010), .82)
    form.sphere("Mouth interior", (.008, -.174, .128), (.095, .042, .041), cavity)
    for label, eye in zip(("L", "R"), EYES):
        x, y, z, radius, *_ = eye
        cloudy = label == "R"
        white = form.material(f"Sclera {label}", (.25, .256, .281) if cloudy else (.143, .122, .116), .40)
        form.sphere(f"Eye globe {label}", (x, y, z), (radius,) * 3, white)
        pivot = bpy.data.objects.new(f"EyeAim_{label}", None)
        bpy.context.collection.objects.link(pivot)
        pivot.location = form.xyz(x, y, z)
        form.iris_cap(radius, .024 if cloudy else .0165,
                      (.48, .53, .59) if cloudy else (.17, .184, .164),
                      (.306, .345, .387) if cloudy else (.012, .009, .010), pivot,
                      fiber_contrast=.18 if cloudy else 1)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST / "teke-teke-face.blend"), compress=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST / "teke-teke-face.glb"), export_format='GLB')


if __name__ == "__main__":
    build()
