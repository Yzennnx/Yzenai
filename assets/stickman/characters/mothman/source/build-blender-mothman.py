"""Build the Mothman face, layered wings, torso, and contact talons."""
from importlib import import_module
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
import numpy as np

DEST = Path(__file__).resolve().parent
sys.path.insert(0, str(DEST.parents[4] / "tools"))
parts = import_module("build-containment-hands")
kit, form = parts.kit, parts.form


def make_maps(folder):
    folder.mkdir(exist_ok=True)
    u, v = np.meshgrid(np.linspace(0, 1, 640), np.linspace(1, 0, 640))
    rng = np.random.default_rng(154)
    dust = rng.uniform(-1, 1, u.shape)
    wear = np.cos(24*u + 5*np.sin(8*v))*np.sin(34*v - 18*u)
    ribs = np.exp(-((np.sin(pi*(8*v+1.7*u+.44*np.sin(9*u))))/.225)**2)
    fur = np.sin(277*u+12*np.sin(v*64)+92*v)*np.cos(51*v+13*u)
    scales = np.cos(133*v+13*np.sin(37*u))*np.cos(128*u)
    edge = np.exp(-v*18)+np.exp((v-1)*24)
    for label, base, relief, tone, rough in (
        ("hide",(62,64,69),.22*fur+.30*scales+.22*wear,9*wear+5*fur+4*scales,.83),
        ("wing",(58,64,69), .28*ribs+.22*fur+.22*wear,9*wear+9*ribs+11*edge+5*fur,.83),
        ("claw",(116,101,88),.27*fur+.29*wear,12*wear+5*fur+10*v,.62),
    ):
        depth = relief+.08*dust
        dy, dx = np.gradient(depth)
        normal = np.stack([-dx*1.2,dy*1.2,np.ones_like(dx)],axis=-1)
        normal /= np.linalg.norm(normal,axis=-1)[...,None]
        for channel, values in (
            ("color",np.array(base)+(tone+3*dust)[...,None]),
            ("normal",(normal*.5+.5)*255),
            ("roughness",np.repeat((rough+.06*wear-.035*fur)[...,None]*255,3,axis=-1)),
        ):
            form.png(folder/f"{label}-{channel}.png",np.uint8(np.clip(values,0,255)))
    return [kit.textured(label,label.title(),folder) for label in ("hide","wing","claw")]


def face(hide):
    node = kit.group("MothHead")
    spot = form.spot
    def skull(u,v):
        angle = (u-.5)*2*pi
        latitude = (v-.5)*pi
        y = .219*np.sin(latitude)
        x = np.interp(y,[-.22,-.13,-.06,.06,.16,.22],[.08,.116,.167,.194,.161,.098])*np.sin(angle)*np.cos(latitude)
        front = np.cos(angle)
        active = np.clip(front*2,0,1)
        z = .141*front*np.cos(latitude)
        z += active*(.045*spot(x,y,0,.038,.041,.090)+.023*spot(x,y,0,-.103,.053,.033))
        field = np.ones_like(x)*5
        for side in (-1,1):
            slant = .044+side*.24*(x-side*.102)
            socket = np.sqrt(((x-side*.102)/.060)**2+((y-slant)/(.031 if side<0 else .027))**2)
            z += active*(.022*np.exp(-((socket-1.2)/.46)**2)-.032*spot(x,y,side*.10,.04,.055,.049))
            z += active*(.029*spot(x,y,side*.115,.091,.068,.020)+.015*spot(x,y,side*.139,-.036,.038,.035))
            field = np.minimum(field,socket-.72)
        grain = np.cos(x*184+7*np.sin(y*71))*np.sin(y*165+x*55)
        z += .0026*grain*np.cos(latitude)
        return x,y,z,np.where(front>.32,field,5)
    model = form.sculpt_mesh(hide,skull)
    model.name = "Sculpted recessed orbital mask"
    model.parent = node
    eye = form.material("Blackened ruby eyes",(.18,.005,.007),.42)
    shader = eye.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Emission Color"].default_value=(.48,.005,.011,1)
    shader.inputs["Emission Strength"].default_value=.24
    for side, label in ((-1,"L"),(1,"R")):
        pivot = kit.group("Eye_"+label)
        pivot.parent = node
        pivot.location = form.xyz(side*.102,.044,.093)
        form.sphere("Ruby cornea",(0,0,.014),(.046,.024 if side<0 else .021,.016),eye,pivot)
        pupil = form.material("Deep carmine",(.035,.0015,.003),.43)
        form.sphere("Narrow pupil",(0,.003,.028),(.004,.013,.003),pupil,pivot)
        for i in range(3):
            crown = parts.blob(f"Layered brow plate {label} {i}",node,hide,
                (side*(.125+i*.021),.119+i*.023,-.024-i*.011),(.034,.069-i*.007,.058),
                lambda x,y,z:(x*(1-.33*y),y,z*(1-.21*y)))
            crown.rotation_euler.y = -side*.39
    return node


def wing(label, side, membrane, hide):
    pivot = kit.group("Wing_"+label)
    count, depth = 71, 33
    verts, faces, uv = [], [], []
    # Heights of the leading and trailing edges, in shoulder-local space.
    x_knots = [0,.15,.34,.57,.75,.88,1]
    top = [.08,.32,.55,.75,.85,.84,.70]
    bottom = [-.54,-.81,-.89,-.73,-.49,-.16,.68]
    def sheet(span,t):
        a = np.interp(span,x_knots,top)
        b = np.interp(span,x_knots,bottom)
        scallop = .065*sin(23*pi*span)**2*sin(pi*span)**.75
        a -= .018*sin(17*pi*span)**2*sin(pi*span)
        b += scallop
        ribbing = .010*sin(19*pi*span+3.3*t+1.6*sin(span*15))*sin(pi*t)*sin(pi*span)
        return side*(.02+.80*span),float((1-t)*a+t*b),.032*sin(pi*t)-.102*span-.041*t+ribbing
    for i in range(count):
        for j in range(depth):
            span,t=i/(count-1),j/(depth-1)
            verts.append(form.xyz(*sheet(span,t)))
            uv.append((span,1-t))
            if i and j:
                k=i*depth+j
                quad=(k-depth-1,k-1,k,k-depth)
                faces.append(quad if side>0 else quad[::-1])
    sheet_mesh=kit.surface("Scalloped ribbed membrane "+label,pivot,membrane,verts,faces,uv)
    thickness=sheet_mesh.modifiers.new("Membrane thickness","SOLIDIFY")
    thickness.thickness=.007
    for n, end in enumerate((.21,.39,.58,.74,.88,.99)):
        line=bpy.data.curves.new(f"Raised wing rib {label} {n}","CURVE")
        line.dimensions="3D"
        line.bevel_depth=.008 if n<4 else .007
        line.bevel_resolution=2
        spline=line.splines.new('POLY')
        spline.points.add(13)
        for i, pt in enumerate(spline.points):
            phase=i/13
            x,y,z=sheet(end*phase,.43+.51*phase if n<4 else .36-.26*phase)
            pt.co=(*form.xyz(x,y,z+.009),1)
            pt.radius=1-.76*phase
        rib=bpy.data.objects.new(line.name,line)
        bpy.context.collection.objects.link(rib)
        rib.parent=pivot
        rib.data.materials.append(hide)
        bpy.ops.object.select_all(action='DESELECT')
        rib.select_set(True)
        bpy.context.view_layer.objects.active=rib
        bpy.ops.object.convert(target='MESH')
    parts.blob("Folded shoulder scales "+label,pivot,hide,(side*.045,-.037,-.025),(.095,.21,.114))
    return pivot


def foot(hide, horn):
    node=kit.group("Talons")
    parts.blob("Sinewy talon base",node,hide,(0,.058,.014),(.081,.054,.091))
    for i in (-1,0,1):
        x=i*.044
        parts.blob("Jointed toe",node,hide,(x,.038,.080),(.026,.028,.081-abs(i)*.019),
                   lambda x,y,z:(x*(1-.28*z),y+.10*cos(9*z),z))
        kit.claw(f"Hooked claw {i+2}",node,horn,x,.118-abs(i)*.018,.073-abs(i)*.007)
    return node


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    hide, membrane, horn=make_maps(DEST/"textures")
    rig=kit.group("Mothman")
    for obj,pos in ((face(hide),(0,1.78,.11)),(wing("L",-1,membrane,hide),(-.15,1.43,-.095)),
                    (wing("R",1,membrane,hide),(.15,1.43,-.095)),(foot(hide,horn),(.205,.0,.06))):
        obj.parent=rig
        obj.location=form.xyz(*pos)
    trunk=kit.group("Thorax")
    trunk.parent=rig
    trunk.location=form.xyz(0,1.24,0)
    parts.blob("Layered thorax",trunk,hide,(0,0,0),(.242,.418,.181),
               lambda x,y,z:(x*(1+.18*y),y,z*(1+.13*sin(39*y+3*x)*max(0,z))))
    for i in range(7):
        side=(-1)**i
        parts.blob("Overlapping throat scales",trunk,hide,(side*.042,.055+i*.044,.145),(.085,.046,.045),
                   lambda x,y,z:(x*(.79+.21*y),y,z))
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST/"mothman-character.blend"),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST/"mothman-character.glb"),export_format="GLB")


if __name__=="__main__":
    build()
