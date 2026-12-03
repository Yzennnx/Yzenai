"""Sculpt and export the Mimic face, inspection hand, and cuff."""
from importlib import import_module
from pathlib import Path
import sys

import bpy
import numpy as np


DEST = Path(__file__).resolve().parent
sys.path.insert(0, str(DEST.parents[4] / "tools"))
hands = import_module("build-containment-hands")
kit, form = hands.kit, hands.form
spot = form.spot
EYES = ((-.064,.055,.092,.037,.029,.0115),(.070,.044,.089,.038,.028,.014))


def coords(u,v):
    angle=(u-.5)*2*np.pi
    latitude=(v-.5)*np.pi
    y=.240*np.sin(latitude)
    width=np.interp(y,[-.24,-.18,-.11,-.04,.04,.115,.19,.24],
                   [.087,.117,.141,.153,.167,.161,.153,.136])
    cap=np.cos(latitude)
    return width*np.sin(angle)*cap,y,np.cos(angle),cap


def mouth(x):
    return -.105+.028*x-.004*np.sin(x*35)+.002*np.cos(x*48)


def lid_distance(x,y,side,eye):
    cx,cy,_,_,w,h=eye
    line=cy+(x-cx)*(.10 if side<0 else -.18)
    return np.sqrt(((x-cx)/w)**2+((y-line)/np.where(y>line,h,.76*h))**2)


def sculpt(u,v):
    x,y,front,cap=coords(u,v)
    blend=np.clip(front*2,0,1)
    z=.014+front*cap*np.where(front>0,.128,.133)
    d=(.018*spot(x,y,.002,.044,.017,.049)+.036*spot(x,y,.007,-.015,.022,.024)
       +.018*spot(x,y,.010,-.038,.023,.013)
       -.016*spot(x,y,-.011,-.045,.009,.005)-.018*spot(x,y,.027,-.040,.009,.006)
       +.016*spot(x,y,-.003,-.165,.038,.026)-.009*spot(x,y,.002,-.133,.039,.008))
    for side,eye in zip((-1,1),EYES):
        cx,cy,*_=eye
        d-=.031*spot(x,y,cx,cy,.044,.029)
        d+=(.015 if side<0 else .025)*spot(x,y,cx+side*.014,cy+.028,.041,.019)
        d+=.018*spot(x,y,side*.096,-.008,.031,.023)
        d-=.031*spot(x,y,side*.101,-.063,.033,.042)
    lip=mouth(x)
    taper=np.sqrt(np.maximum(0,1-(x/.076)**2))
    d+=taper*(.010*spot(x,y,.006,lip+.007,.072,.006)+.011*spot(x,y,.011,lip-.010,.068,.007))
    z+=d*blend
    signed=np.ones_like(z)*10
    for side,eye in zip((-1,1),EYES):
        cx,cy,cz,radius,*_=eye
        distance=lid_distance(x,y,side,eye)
        z2=radius**2-(x-cx)**2-(y-cy)**2
        globe=cz+np.sqrt(np.maximum(0,z2))
        weight=np.clip((1.75-distance)/.76,0,1)
        weight=weight*weight*(3-2*weight)
        z+=(globe+.0027+.0023*np.exp(-((distance-1.08)/.32)**2)-z)*weight*blend
        floor=globe+.0024
        z=np.where((front>.3)&(z2>0),np.maximum(z,floor)+.0011*np.maximum(0,1-np.abs(z-floor)/.005)**2,z)
        signed=np.minimum(signed,distance-1)
    aperture=np.sqrt((x/.072)**2+((y-lip)/.0033)**2)
    return x,y,z,np.where(front>.3,np.minimum(signed,aperture-1),10)


def skin_maps(folder):
    folder.mkdir(exist_ok=True)
    n=768
    u,v=np.meshgrid((np.arange(n)+.5)/n,1-(np.arange(n)+.5)/n)
    x,y,front,_=coords(u,v)
    blend=np.clip(front*2,0,1)
    noise=np.random.default_rng(93).uniform(-1,1,(n,n))
    mottle=np.sin(103*x+37*y)*np.cos(64*y-14*x)+.39*np.sin(237*x+17*y)*np.sin(258*y-23*x)
    fibers=np.sin(1038*x-15*y)*np.cos(1121*y-26*x)
    sockets=sum(spot(x,y,cx,cy-.008,.043,.031) for cx,cy,*_ in EYES)
    folds=sum(np.exp(-((lid_distance(x,y,side,eye)-1.09)/.22)**2) for side,eye in zip((-1,1),EYES))
    lips=spot(x,y,0,mouth(x),.074,.016)
    temples=spot(x,y,-.115,.07,.030,.085)+spot(x,y,.119,.065,.030,.074)
    value=8*mottle+4*noise
    color=np.array([111.,104.,108.])+value[...,None]
    for field,delta in [(sockets,(-26,-30,-23)),(folds,(-14,-18,-15)),(lips,(-20,-25,-19)),(temples,(-8,-7,-8))]:
        color+=(field*blend)[...,None]*np.array(delta)
    height=.24*mottle+.13*fibers+.057*noise-.28*folds*blend
    dy,dx=np.gradient(height)
    normal=np.stack([-.65*dx,.65*dy,np.ones_like(dx)],axis=-1)
    normal/=np.linalg.norm(normal,axis=-1)[...,None]
    rough=.76+.052*mottle-.15*lips*blend
    for name,image in [('color',color),('normal',(normal*.5+.5)*255),
                       ('roughness',np.repeat(rough[...,None]*255,3,axis=-1))]:
        form.png(folder/f"skin-{name}.png",np.uint8(np.clip(image,0,255)))


def face():
    folder=DEST/"face-textures"
    skin_maps(folder)
    skin=form.skin_material(folder)
    root=kit.group("MimicFace")
    mesh=form.sculpt_mesh(skin,sculpt)
    mesh.name="Uneven brow and closed mouth"
    mesh.parent=root
    mesh.shape_key_add(name="Basis")
    morph=mesh.shape_key_add(name="CornerTighten")
    for point in morph.data:
        x,depth,y=point.co
        corner=float(spot(x,y,.059,mouth(x),.034,.022))
        corner*=min(1,max(0,(-depth-.063)/.042))
        point.co.x+=.013*corner
        point.co.z+=.022*corner
        point.co.y-=.0017*corner
    cavity=form.material("Shadow inside mouth",(.012,.004,.008),.96)
    form.sphere("Mouth cavity",(0,-.101,.067),(.078,.028,.036),cavity,root)
    for label,eye in zip(("L","R"),EYES):
        x,y,z,radius,*_=eye
        white=form.material(f"Pale sclera {label}",(.31,.303,.308),.49)
        form.sphere(f"Eye globe {label}",(x,y,z),(radius,)*3,white,root)
        pivot=kit.group(f"EyeAim_{label}")
        pivot.parent=root
        pivot.location=form.xyz(x,y,z)
        form.iris_cap(radius,.011 if label=="L" else .013,(.23,.274,.25),(.025,.025,.027),pivot,.55)


def hand():
    skin,cloth,nail=hands.maps(DEST/"hand-textures","mimic")
    root=kit.group("TapHand")
    root.location=form.xyz(.42,0,0)
    hands.blob("Palm with tendon relief",root,skin,(0,.005,.030),(.052,.024,.066),
               lambda x,y,z:(x*(.94+.09*z),y+.054*np.cos(16*x)*max(0,y),z))
    for i,(x,z,length) in enumerate([(-.030,.070,.043),(-.009,.072,.053),(.016,.075,.099),(.038,.067,.041)]):
        h=-.012 if i!=2 else .009
        hands.blob(f"Finger {i+1}",root,skin,(x,h,z+length*.42),(.011,.012,length*.56),
                   lambda x,y,z:(x*(1-.16*z+.08*np.cos(8*z)),y+.054*np.sin(8*z),z))
        hands.blob(f"Knuckle {i+1}",root,skin,(x,h+.003,z+length*.32),(.012,.011,.012))
        hands.blob(f"Nail bed {i+1}",root,nail,(x,h+.009,z+length*.83),(.008,.003,.014))
    thumb=hands.blob("Folded thumb",root,skin,(-.046,-.006,.035),(.015,.016,.035))
    thumb.rotation_euler.z=-.30
    tip=kit.group("TapTip")
    tip.parent=root
    tip.location=form.xyz(.016,.009,.173)
    cuff=hands.cuff(None,cloth,1,"MimicCuff")
    cuff.location=form.xyz(.61,0,0)


if __name__=="__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    face()
    hand()
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST/"mimic-character.blend"),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST/"mimic-character.glb"),export_format="GLB")
