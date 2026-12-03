"""Author Black Shuck's textured muzzle, amber eye, and articulated teeth in Blender."""
from importlib import import_module
from math import atan2, copysign, cos, pi, sin, sqrt
from pathlib import Path
import sys

import bpy
from mathutils import Vector
import numpy as np


DEST = Path(__file__).resolve().parent
TEXTURES = DEST / "fang-textures"
sys.path.insert(0, str(DEST))
kit = import_module("build-blender-paw-shoulder")
form = kit.form

UPPER = [
    (-.247,.010,.002,-.026),(-.219,.105,.106,-.130),(-.146,.177,.177,-.159),
    (-.056,.208,.213,-.177),(.037,.203,.211,-.164),(.111,.181,.172,-.132),
    (.184,.157,.115,-.131),(.239,.144,.068,-.137),(.295,.135,.043,-.139),
    (.347,.111,.020,-.136),(.388,.089,.005,-.114),(.421,.048,-.027,-.086),
    (.428,.012,-.039,-.058),
]
LOWER = [
    (-.054,.031,-.105,-.161),(-.011,.100,-.106,-.197),(.068,.138,-.108,-.219),
    (.145,.137,-.110,-.215),(.232,.128,-.107,-.199),(.303,.118,-.107,-.177),
    (.356,.106,-.111,-.163),(.389,.064,-.115,-.148),(.403,.011,-.120,-.132),
]
HINGE = Vector((0, -.106, .045))


def write_maps():
    TEXTURES.mkdir(exist_ok=True)
    u, v = np.meshgrid(np.linspace(0, 1, 768), np.linspace(1, 0, 512))
    n = np.random.default_rng(91).uniform(-1, 1, u.shape)
    fibers = (.55*np.sin(538*u+11*np.sin(v*8)) + .28*np.sin(1064*u-41*v)
              + .17*np.sin(2012*u+97*v))
    mottle = np.sin(49*u+47*v)*np.cos(27*u-45*v)
    pitting = np.clip(np.sin(114*u+61*v)*np.sin(109*v+35*u)-.62, 0, 1)**.6
    enamel = np.sin(451*u+11*v)*np.sin(116*v-33*u)+.15*n
    root_stain = (1-v)**5
    lip = np.exp(-((u-.75)/.16)**2) * np.clip((v-.54)*5,0,1)
    for name, base, tint, relief, rough in [
        ("muzzle",(36,38,42),6*fibers+10*mottle-12*lip+3.1*n,
         .17*fibers+.27*mottle-.32*pitting+.08*n,.83+.067*mottle-.12*lip),
        ("nose",(31,31,34),4*mottle-12*pitting+2*n,
         .55*pitting+.24*mottle+.095*n,.45+.07*mottle+.08*pitting),
        ("enamel",(183,163,124),6*mottle+5*enamel-53*root_stain,
         .28*enamel+.10*mottle,.37+.11*root_stain+.052*mottle),
    ]:
        color = np.array(base, dtype=float) + tint[...,None]
        if name=="muzzle":
            color += lip[...,None]*np.array([5.,0.,3.])
        dy, dx = np.gradient(relief)
        normal = np.stack([-dx*.78,dy*.78,np.ones_like(dx)],axis=-1)
        normal /= np.linalg.norm(normal,axis=-1)[...,None]
        for suffix, image in [
            ("color",color),("normal",(normal*.5+.5)*255),
            ("roughness",np.repeat(rough[...,None]*255,3,axis=-1)),
        ]:
            form.png(TEXTURES/f"{name}-{suffix}.png",np.uint8(np.clip(image,0,255)))


def profile(rows,z):
    index=next(i for i in range(len(rows)-1) if z <= rows[i+1][0]+1e-8)
    a,b=rows[index:index+2]
    p=rows[max(0,index-1)]
    q=rows[min(len(rows)-1,index+2)]
    length=b[0]-a[0]
    t=(z-a[0])/length
    return tuple((2*t**3-3*t**2+1)*a[i]+(t**3-2*t*t+t)*length*(b[i]-p[i])/(b[0]-p[0])+
                 (-2*t**3+3*t*t)*b[i]+(t**3-t*t)*length*(q[i]-a[i])/(q[0]-a[0])
                 for i in (1,2,3))


def sculpt(rows,z,angle,upper,lift=0):
    width,top,bottom=profile(rows,z)
    c,s=cos(angle),sin(angle)
    x=width*copysign(abs(c)**.75,c)
    y=(top+bottom)*.5+(top-bottom)*.5*copysign(abs(s)**.71,s)
    if upper:
        cheek=.010*float(form.spot(x,z,-.127,.155,.043,.096))
        y+=cheek*(.5-.5*s)
        if s<0:
            muzzle=float(form.spot(abs(x),z,.095,.308,.057,.115))
            y-=.038*muzzle*abs(c)
            near=.98 if x<0 else .29
            # Lift the cheek-side edge of the same muzzle surface.
            y+=lift*.099*muzzle*near*(min(1,-s*2)**1.65)
            z-=lift*.016*muzzle*near*abs(s)
    elif s>0:
        hollow=float(form.spot(x,z,0,.236,.062,.132))
        y-=.026*hollow*s**1.5
    return Vector((x,y,z))


def loft(name,parent,material,rows,upper,inside=None):
    count,rings=120,92
    verts,uv,faces,target=[],[],[],[]
    for j in range(rings+1):
        t=j/rings
        z=rows[0][0]+(rows[-1][0]-rows[0][0])*t
        for i in range(count):
            a=2*pi*i/count
            p=sculpt(rows,z,a,upper)
            verts.append(form.xyz(*(p if upper else p-HINGE)))
            uv.append((i/count,t))
            if upper:
                target.append(form.xyz(*sculpt(rows,z,a,True,1)))
            if j:
                a0=(j-1)*count+i
                b0=(j-1)*count+(i+1)%count
                faces.append((a0,b0,b0+count,a0+count))
    faces.extend([tuple(reversed(range(count))),tuple(range(rings*count,(rings+1)*count))])
    obj=kit.surface(name,parent,material,verts,faces,uv)
    if inside:
        obj.data.materials.append(inside)
        for face in obj.data.polygons[:-2]:
            theta=(face.index%count+.5)*2*pi/count
            if sin(theta)>.62:
                face.material_index=1
    if upper:
        obj.shape_key_add(name="Basis")
        morph=obj.shape_key_add(name="LeftLipLift")
        for p,co in zip(morph.data,target):
            p.co=co
    return obj


def sculpted_nose(parent,material,nostril):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=36)
    obj=bpy.context.object
    obj.name="Canine nose"
    obj.parent=parent
    obj.data.materials.append(material)
    obj.data.materials.append(nostril)
    cavities=[]
    for v in obj.data.vertices:
        x,depth,h=v.co
        y=-.040 + h*.051
        z=.384-depth*.047 - .011*abs(x)**1.55
        world_x=x*(.086+.015*h)
        openings=sum(float(form.spot(world_x,y,s*.043,-.050,.017,.009)) for s in (-1,1))
        cavities.append(openings if depth<-.1 else 0)
        if depth<0:
            z-=.022*openings*abs(depth)**.6
        v.co=form.xyz(world_x,y,z)
    for p in obj.data.polygons:
        p.use_smooth=True
        if sum(cavities[i] for i in p.vertices)/len(p.vertices)>.48:
            p.material_index=1


def fang(name,parent,mat,x,y,z,length,radius,bend,lower=False):
    count,rings=20,24
    verts,uv,faces=[],[],[]
    for j in range(rings+1):
        t=j/rings
        rx=radius*max(.022, (1-.995*t)**.73)
        for i in range(count):
            a=2*pi*i/count
            p=Vector((x+cos(a)*rx*1.05-copysign(.007*t*t,x),
                      y+length*t*(1 if lower else -1),
                      z+rx*sin(a)*.72-bend*t*t))
            verts.append(form.xyz(*(p-HINGE if lower else p)))
            uv.append((i/count,1-t))
            if j:
                prev=(j-1)*count+i
                nxt=(j-1)*count+(i+1)%count
                faces.append((prev,prev+count,nxt+count,nxt) if lower else
                             (prev,nxt,nxt+count,prev+count))
    caps=[tuple(reversed(range(count))),tuple(range(rings*count,(rings+1)*count))]
    faces.extend([tuple(reversed(cap)) for cap in caps] if lower else caps)
    kit.surface(name,parent,mat,verts,faces,uv)


def eye(parent,muzzle,eye_mat):
    center=Vector((-.151,.074,.191))
    axis=Vector((.77,0,.638))
    normal=Vector((-.638,.045,.77)).normalized()
    up=Vector((0,1,0))
    count=88
    radii=(0,.10,.22,.34,.46,.58,.71,.84,.95,1.0)
    verts,uv,faces,colors=[],[],[],[]
    for j,r in enumerate(radii):
        r=max(.001,r)
        for i in range(count):
            a=2*pi*i/count
            x=cos(a)*.045*r
            y=(sin(a)*.016 - .007*cos(a))*r
            p=center+axis*x+up*y+normal*(.024-.010*r*r)
            verts.append(form.xyz(*p))
            uv.append((i/count,r))
            iris=sqrt(((x-.008)/.022)**2+((y+.001)/.018)**2)
            pupil=sqrt(((x-.010)/.0054)**2+((y+.001)/.018)**2)
            ray=atan2(y+.001,x-.008)
            light=.68+.14*sin(22*ray+5*iris)+.077*cos(39*ray+4*iris)
            tone=(.92*light,.36*light,.035*light) if iris<1 else (.049,.030,.018)
            if iris>.85 or r>.87:
                tone=tuple(c*(.64 if r<.87 else .44) for c in tone)
            if pupil<1:
                tone=(.012,.006,.002)
            glint=float(form.spot(x,y,.001,.0056,.0028,.0025))
            colors.append(tuple(c+(1-c)*glint*.69 for c in tone)+(1,))
            if j:
                prev=(j-1)*count+i
                nxt=(j-1)*count+(i+1)%count
                faces.append((prev,prev+count,nxt+count,nxt))
    obj=kit.surface("Single amber eye",parent,eye_mat,verts,faces,uv)
    color=obj.data.color_attributes.new(name="Amber iris",type='FLOAT_COLOR',domain='POINT')
    color.data.foreach_set('color',[v for row in colors for v in row])
    shader=eye_mat.node_tree.nodes.get('Principled BSDF')
    mix=eye_mat.node_tree.nodes.new("ShaderNodeVertexColor")
    mix.layer_name=color.name
    eye_mat.node_tree.links.new(mix.outputs["Color"],shader.inputs["Base Color"])
    shader.inputs["Specular IOR Level"].default_value=.03

    verts,uv,faces=[],[],[]
    for j in range(8):
        t=j/7
        for i in range(count):
            a=2*pi*i/count
            u=cos(a)
            v=sin(a)
            x=u*(.045+.026*t)
            y=(.016+.027*t)*v - .007*u
            depth=.013+.006*sin(pi*t)-.043*t
            if v>0:
                depth+=.021*t*v
                y+=.009*sin(pi*t)*v
            p=center+axis*x+up*y+normal*depth
            verts.append(form.xyz(*p))
            uv.append((i/count,.38+.36*t))
            if j:
                prev=(j-1)*count+i
                nxt=(j-1)*count+(i+1)%count
                faces.append((prev,prev+count,nxt+count,nxt))
    kit.surface("Sculpted orbit and lids",parent,muzzle,verts,faces,uv)


def brow_fur(parent,material):
    verts, uv, faces=[],[],[]
    rng=np.random.default_rng(43)
    for row,z in enumerate((-.065,-.018,.034,.079,.116)):
        for angle in np.linspace(.51,2.65,10):
            begin=len(verts)
            angle+=rng.uniform(-.08,.08)
            length=rng.uniform(.038,.086)
            width=rng.uniform(.038,.074)
            for j in range(8):
                t=j/7
                depth=z-length*t
                for i in range(5):
                    u=i/4
                    cross=2*u-1
                    az=angle+.054*t+width*cross*(1-.89*t)
                    height=-.001+.0032*sin(pi*t)*(1-cross**2)+.0021*t
                    p=sculpt(UPPER,depth,az,True)+Vector((cos(az)*height,sin(az)*height,0))
                    verts.append(form.xyz(*p))
                    uv.append((u,t))
                    if j and i:
                        index=begin+j*5+i
                        faces.append((index-6,index-1,index,index-5))
    kit.surface("Layered brow and crown fur",parent,material,verts,faces,uv)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    write_maps()
    muzzle=kit.textured("muzzle","Charcoal muzzle and lip",TEXTURES)
    nose=kit.textured("nose","Weathered nose",TEXTURES)
    enamel=kit.textured("enamel","Worn ivory enamel",TEXTURES)
    dark=form.material("Nostril interior",(.011,.008,.009),.71)
    gum=form.material("Dark gumline",(.030,.012,.016),.77)
    inner=form.material("Inside of lower lip",(.0034,.0011,.0019),.85)
    tongue=form.material("Shadowed tongue",(.011,.0026,.0044),.69)
    eye_mat=form.material("Amber eye",(.37,.16,.019),.85)
    root=kit.group("FangHead")
    loft("Upper head and lip lift",root,muzzle,UPPER,True)
    sculpted_nose(root,nose,dark)
    eye(root,muzzle,eye_mat)
    brow_fur(root,muzzle)
    jaw=kit.group("JawHinge")
    jaw.parent=root
    jaw.location=form.xyz(*HINGE)
    loft("Lower lip and jaw",jaw,muzzle,LOWER,False,inner)
    form.sphere("Tongue behind teeth",(0,-.027,.171),(.043,.012,.075),tongue,jaw)
    for side in (-1,1):
        for n,(x,z,length,radius) in enumerate([
            (.084,.347,.096,.0175),(.098,.310,.067,.0121),(.108,.275,.054,.0122),
            (.115,.238,.055,.013),(.118,.202,.044,.0115),
        ]):
            fang(f"Upper tooth {side:+d}.{n+1}",root,enamel,side*x,-.071,z,length,radius,.041 if not n else .011)
        for n,(x,z,length) in enumerate([(.056,.332,.027),(.079,.291,.023),(.084,.249,.024)]):
            fang(f"Lower tooth {side:+d}.{n+1}",jaw,enamel,side*x,-.126,z,length,.009,.005,True)
    # Gum and throat sit behind the crown row and under the lifting lip.
    form.sphere("Upper gum", (0,-.089,.230), (.126,.040,.151), gum,root)
    form.sphere("Back of mouth", (0,-.034,.097), (.109,.052,.124), dark,jaw)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST/"black-shuck-fang-head.blend"),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(DEST/"black-shuck-fang-head.glb"),export_format="GLB")


if __name__=="__main__":
    build()
