"""Build Blender-authored contact pieces for the Teke Teke and Hachishakusama rigs."""
from importlib import import_module
from math import cos, pi, sin, sqrt
from pathlib import Path
import sys

import bpy
import numpy as np


CHARACTERS = Path(__file__).resolve().parents[1] / "assets/stickman/characters"
sys.path.insert(0, str(CHARACTERS / "black-shuck/source"))
kit = import_module("build-blender-paw-shoulder")
form = kit.form


def maps(folder, slug):
    folder.mkdir(exist_ok=True)
    u, v = np.meshgrid(np.linspace(0, 1, 512), np.linspace(1, 0, 512))
    seed = 318 if slug == "teke-teke" else 61
    noise = np.random.default_rng(seed).uniform(-1, 1, u.shape)
    mottle = np.sin(53*u + 4*np.cos(17*v)) * np.cos(35*v - 23*u)
    pores = np.sin(557*u+48*v)*np.cos(411*v-20*u)
    cross = .57*np.sin(1208*u+2*sin(.5))+.43*np.sin(1199*v+3*np.sin(u*17))
    vein = np.exp(-((u-.46-.019*np.sin(v*23)-.017*np.cos(v*45))/.009)**2)*np.sin(pi*v)**2
    ridges = np.sin(69*v+4*np.sin(u*2*pi))
    teke = slug == "teke-teke"
    for name, base, color, relief, rough in [
        ("skin",(132,120,116) if teke else (157,132,123),8*mottle+3*noise-6*vein,
         .24*mottle+.16*pores+.06*noise+.13*vein,.76+.052*mottle),
        ("cuff",(133,146,140) if teke else (162,152,134),6*mottle+5*cross+5*ridges+2*noise,
         .29*cross+.21*ridges+.08*noise,.88+.048*cross),
        ("nail",(145,125,108) if teke else (165,145,132),5*mottle+2.5*pores+2*noise+6*v,
         .16*pores+.11*mottle,.57+.065*mottle),
    ]:
        pixels = np.array(base, dtype=float)+color[...,None]
        if name == "skin":
            pixels += vein[...,None]*np.array([-6.,1.,4.])
        dy, dx = np.gradient(relief)
        normal = np.stack([-dx*.73,dy*.73,np.ones_like(dx)], axis=-1)
        normal /= np.linalg.norm(normal, axis=-1)[...,None]
        for channel, image in [
            ("color",pixels),("normal",(normal*.5+.5)*255),
            ("roughness",np.repeat(rough[...,None]*255,3,axis=-1)),
        ]:
            form.png(folder/f"{name}-{channel}.png",np.uint8(np.clip(image,0,255)))
    return [kit.textured(name,f"{slug} {name}",folder) for name in ("skin","cuff","nail")]


def blob(name, parent, material, center, size, sculpt=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=44,ring_count=30)
    obj=bpy.context.object
    obj.name=name
    obj.parent=parent
    for v in obj.data.vertices:
        x,neg_z,y=v.co
        q=(x,y,-neg_z)
        if sculpt:
            q=sculpt(*q)
        v.co=form.xyz(*(d+k*s for d,k,s in zip(center,q,size)))
    obj.data.materials.append(material)
    for face in obj.data.polygons:
        face.use_smooth=True
    return obj


def cuff(parent, material, length, name):
    n,rows=64,23
    verts,uv,faces=[],[],[]
    for j in range(rows):
        t=j/(rows-1)
        for i in range(n):
            theta=2*pi*i/n
            seam=.044*cos(11*theta+t*2.5)+.027*cos(23*theta-t*2)
            edge=.073*np.exp(-((t-.13)/.083)**2)+.069*np.exp(-((t-.86)/.085)**2)
            radius=.87+.064*t+edge+seam*(.64+.36*sin(pi*t))
            y=(t-.5)*length+.026*length*cos(8*theta+5*t)
            verts.append(form.xyz(radius*cos(theta),y,radius*sin(theta)))
            uv.append((i/n,t))
            if j:
                a=(j-1)*n+i
                b=(j-1)*n+(i+1)%n
                faces.append((a,a+n,b+n,b))
    faces.extend([tuple(range(n)),tuple(reversed(range((rows-1)*n,rows*n)))])
    return kit.surface(name,parent,material,verts,faces,uv)


def finger(parent, skin, nail, index, length):
    pivot=kit.group(f"Finger_{index}")
    pivot.parent=parent
    pivot.location=form.xyz((index-1.5)*.047,.015,.093)
    def knuckles(x,y,z):
        width=1-.16*z+.072*sin((z+.2)*8)
        return (x*width,y*(1-.18*z)+.09*sin((z+.10)*7),z)
    blob("Sculpted finger",pivot,skin,(0,.002,length*.50),(.0165,.016,length*.59),knuckles)
    blob("Joint crease relief",pivot,skin,(0,.006,length*.48),(.017,.014,.011))
    def tip(x,y,z):
        return (x*(1-.39*(z+1)/2),y-.52*max(0,z)**1.4,z)
    blob("Hooked nail",pivot,nail,(0,.009,length*.95),(.011,.006,.023),tip)


def teke(parts):
    skin,cloth,nail=parts
    hand=kit.group("TekeHand")
    blob("Tendon relief palm",hand,skin,(0,.013,.027),(.087,.034,.103),
         lambda x,y,z:(x*(.94+.1*z),y+.045*cos(13*x)*max(0,y),z))
    for i,length in enumerate((.067,.082,.083,.061)):
        finger(hand,skin,nail,i,length)
        x=(i-1.5)*.034
        blob("Dorsal tendon",hand,skin,(x,.032,.046),(.009,.013,.052))
    thumb=blob("Folded thumb",hand,skin,(-.077,.011,.046),(.023,.022,.050))
    thumb.rotation_euler.z=-.38
    wrist=cuff(None,cloth,1,"TekeCuff")
    wrist.location=form.xyz(.34,0,0)


def hachi(parts):
    skin,cloth,nail=parts
    palm=blob("HachiPalm",None,skin,(0,0,0),(1,1,1),lambda x,y,z:
              (x*(.86+.14*y),y,z*(.88+.09*cos(x*6))* (1+.061*sin(7*y))))
    def phalanx(x,y,z):
        radius=sqrt(max(0,1-y*y))
        taper=sqrt(max(0,1-(max(0,abs(y)-.74)/.26)**2))
        shape=(.92+.035*cos(y*8))*(taper/max(.001,radius))
        return (x*shape,y,z*shape*.90)
    pieces=[
        palm,
        blob("HachiPhalanx",None,skin,(0,0,0),(1,.64,1),phalanx),
        blob("HachiKnuckle",None,skin,(0,0,0),(1,1,1),lambda x,y,z:(x*.86,y,z*.86+.04*cos(4*x)*(1-y*y))),
        blob("HachiFingerPad",None,skin,(0,0,0),(1,1,1),lambda x,y,z:(x*(.89-.16*y),y*.91,z*.92)),
        blob("HachiNail",None,nail,(0,0,0),(1,1,1),lambda x,y,z:(x*(.95-.26*y),y,z*.77)),
        cuff(None,cloth,1.55,"HachiCuff"),
    ]
    for i,piece in enumerate(pieces):
        piece.location=form.xyz((i-2.5)*2.25,0,0)


def build(slug):
    dest=CHARACTERS/slug/"source"
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    parts=maps(dest/"hand-textures",slug)
    (teke if slug=="teke-teke" else hachi)(parts)
    bpy.ops.file.pack_all()
    path=dest/f"{slug}-contact"
    bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix(".blend")),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix(".glb")),export_format="GLB")


if __name__ == "__main__":
    selected=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else ["teke-teke","hachishakusama"]
    for character in selected:
        if character not in ("teke-teke","hachishakusama"):
            raise ValueError(f"Unknown contact asset {character}")
        build(character)
