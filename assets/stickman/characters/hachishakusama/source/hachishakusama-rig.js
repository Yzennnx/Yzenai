import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';
import {grain,key} from '../../../motion-math.js';

const vector=(x,y,z)=>new T.Vector3(x,y,z);
const up=vector(0,1,0);
const sphere=new T.SphereGeometry(1,24,18);
const cylinder=new T.CylinderGeometry(1,1,1,16,4);
const matte=(color,roughness=.92)=>new T.MeshStandardMaterial({color,roughness});

function surface(rgb,weave,bumpScale,wear=0){
  const size=192;
  const maps=[document.createElement('canvas'),document.createElement('canvas')];
  for(const map of maps) map.width=map.height=size;
  const ctx=maps.map(map=>map.getContext('2d'));
  const [color,depth]=ctx.map(c=>c.createImageData(size,size));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const n=y*size+x,i=n*4;
    const fiber=weave*(Math.sin(x*1.58+.62*Math.sin(y*.27))+Math.sin(y*1.92)*.64);
    const stain=Math.sin(x*.069+Math.sin(y*.09)*1.7)+Math.sin(y*.05-x*.033);
    const fleck=grain(n+70)-.5;
    const grime=wear*(1-y/size)**4*(.63+.33*Math.sin(x*.078));
    for(let ch=0;ch<3;ch++){
      color.data[i+ch]=rgb[ch]+fiber*5+stain*7+fleck*15-grime;
      depth.data[i+ch]=128+fiber*26+stain*11+fleck*37;
    }
    color.data[i+3]=depth.data[i+3]=255;
  }
  ctx[0].putImageData(color,0,0);ctx[1].putImageData(depth,0,0);
  const [map,bumpMap]=maps.map(m=>new T.CanvasTexture(m));
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,bumpMap,bumpScale,roughness:.93});
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const object=new T.Mesh(geometry,material);
  object.position.set(x,y,z);parent.add(object);return object;
}
function volume(parent,mat,p,s){
  const item=mesh(parent,sphere,mat,...p);item.scale.set(...s);return item;
}
function tube(parent,mat,points,radius){
  const curve=new T.CatmullRomCurve3(points.map(p=>vector(...p)));
  return mesh(parent,new T.TubeGeometry(curve,18,radius,6),mat);
}
function span(item,a,b,width,depth=width){
  const delta=b.clone().sub(a);
  item.position.copy(a).lerp(b,.5);
  item.quaternion.setFromUnitVectors(up,delta.clone().normalize());
  item.scale.set(width,delta.length(),depth);
}
function foldedDress(){
  const rings=[[.43,.026],[.46,.071],[.43,.19],[.37,.52],[.30,.89],[.23,1.18],
    [.205,1.46],[.247,1.72],[.276,1.88],[.19,1.98]];
  const geo=new T.LatheGeometry(rings.map(p=>new T.Vector2(...p)),80);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=Math.atan2(z,x);
    const fold=(.053*(1-y/2)+.025)*Math.sin(t*13+y*1.3)+.022*Math.cos(t*7-y*1.1);
    p.setXYZ(i,x*(1+fold),y+.015*Math.sin(9*t)*(1-y/2)**5,z*(.68+fold));
  }
  geo.computeVertexNormals();return geo;
}
function brimGeometry(){
  const profile=[[0,.155],[.09,.153],[.16,.139],[.19,.064],[.228,.035],[.34,.027],[.45,.010],[.51,-.010],[.51,-.024],[.34,-.003],[.18,.017],[0,.019]];
  const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),t=Math.atan2(z,x);
    p.setXYZ(i,x*(1+.034*Math.sin(t*5)),p.getY(i)+r*r*(.11*Math.sin(t*3)+.07*Math.cos(t*5)),z*.89);
  }
  geo.computeVertexNormals();return geo;
}
function makeArm(root,cloth,skin,nail){
  const upper=mesh(root,cylinder,cloth),fore=mesh(root,cylinder,cloth);
  const joint=volume(root,cloth,[0,0,0],[.066,.069,.066]);
  const cuff=volume(root,cloth,[0,0,0],[.076,.043,.058]);
  const palm=volume(root,skin,[0,0,0],[.062,.103,.029]);
  const fingers=Array.from({length:5},()=>({
    base:mesh(root,cylinder,skin),tip:mesh(root,cylinder,skin),
    knuckle:volume(root,skin,[0,0,0],[.015,.017,.016]),
    end:volume(root,skin,[0,0,0],[.013,.018,.013]),
    nail:volume(root,nail,[0,0,0],[.009,.013,.004]),
  }));
  return {upper,fore,joint,cuff,palm,fingers};
}

function applyContactDetail(arm,asset){
  const replace=(target,name)=>{
    const part=asset.getObjectByName(name);
    if(!part?.isMesh)throw new Error(`Missing Hachishakusama contact mesh ${name}`);
    target.geometry=part.geometry;
    target.material=part.material;
  };
  replace(arm.palm,'HachiPalm');
  arm.palm.scale.z=.025;
  replace(arm.cuff,'HachiCuff');
  for(const finger of arm.fingers){
    replace(finger.base,'HachiPhalanx');
    replace(finger.tip,'HachiPhalanx');
    replace(finger.knuckle,'HachiKnuckle');
    replace(finger.end,'HachiFingerPad');
    replace(finger.nail,'HachiNail');
  }
}

const faceBottom=-.187,faceTop=.240;
const eyeHeight=side=>.078+side*.004;
const spot=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
const jawRadius=y=>key(y,[[faceBottom,.078],[-.133,.090,true],[-.044,.103,true],[.034,.128,true],[.107,.114,true],[.165,.125,true],[faceTop,.112,true]]);
function mouthLine(x){return -.087+.10*x+.0024*Math.cos(x*61);}
function faceDepth(x,y,front){
  const height=(y-faceBottom)/(faceTop-faceBottom)*2-1;
  const curvature=Math.sqrt(Math.max(0,1-height*height-(x/jawRadius(y))**2));
  const profile=.044+(front?.112:-.100)*curvature;
  if(!front)return profile;
  let depth=profile;
  for(const side of [-1,1]){
    const eye=eyeHeight(side);
    depth-=.033*spot(x,y,side*.058,eye,.041,.026);
    depth+=.015*spot(x,y,side*.082,.034,.032,.021);
    depth-=.011*spot(x,y,side*.092,-.007,.024,.039);
    depth+=.012*spot(x,y,side*.057,eye+.033,.042,.016);
  }
  depth+=.027*spot(x,y,.006,.066,.016,.051);
  depth+=.038*spot(x,y,.010,.025,.023,.021);
  depth-=.007*spot(x,y,.025,.012,.009,.010);
  depth+=.013*spot(x,y,-.004,-.129,.041,.026);
  depth-=.009*spot(x,y,-.003,mouthLine(x),.043,.008);
  return T.MathUtils.lerp(profile,depth,T.MathUtils.smoothstep(curvature,0,.31));
}

function sculptFace(head,skin){
  const geometry=new T.SphereGeometry(1,128,112);
  const position=geometry.attributes.position;
  const colors=[];
  const color=new T.Color();
  for(let i=0;i<position.count;i++){
    const lat=position.getY(i),front=position.getZ(i)>=0;
    const y=T.MathUtils.lerp(faceBottom,faceTop,(lat+1)/2);
    const x=position.getX(i)*jawRadius(y);
    const shadow=Math.max(...[-1,1].map(side=>spot(x,y,side*.058,eyeHeight(side),.042,.031)));
    const lower=spot(x,y,-.01,-.092,.061,.025);
    const fade=front?1-.56*shadow-.12*lower:1;
    color.setRGB(fade,fade*(1-.09*shadow),fade*(1-.04*shadow));
    colors.push(color.r,color.g,color.b);
    position.setXYZ(i,x,y,faceDepth(x,y,front));
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material=skin.clone();material.vertexColors=true;
  mesh(head,geometry,material);

  placeFacePatch(head,matte('#281b25'),-.047,.046,mouthLine,.003,.0048,.0028);
}

function placeFacePatch(head,material,left,right,center,above,below,offset){
  const geometry=new T.PlaneGeometry(1,1,48,8);
  const position=geometry.attributes.position;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i)+.5;
    const v=position.getY(i)+.5;
    const x=T.MathUtils.lerp(left,right,u);
    const edge=Math.sin(Math.PI*u)**.77;
    const y=center(x)+edge*T.MathUtils.lerp(-below,above,v);
    position.setXYZ(i,x,y,faceDepth(x,y,true)+offset);
  }
  geometry.computeVertexNormals();
  mesh(head,geometry,material);
}

function setEye(head,side,skin){
  const x=side*.058,y=eyeHeight(side);
  placeFacePatch(head,matte(side<0?'#505451':'#62534f'),x-.026,x+.026,px=>y+.045*(px-x),.009,.0065,.0031);
  for(const sign of [-1,1]){
    const top=sign>0;
    const lid=[[-.028,-.001],[-.014,top?.007:-.004],[0,top?.009:-.005],[.014,top?.007:-.004],[.028,.002]]
      .map(([dx,dy])=>[x+dx,y+dy,faceDepth(x+dx,y+dy,true)+.003]);
    tube(head,skin,lid,top?.0018:.0012);
  }
  const gaze=new T.Group();head.add(gaze);
  volume(gaze,matte(side<0?'#435657':'#39302d'),[0,0,0],[.0082,.0060,.0020]);
  volume(gaze,matte('#101217'),[.001,0,.0023],[side<0?.0024:.0039,side<0?.0031:.0045,.0012]);
  volume(gaze,new T.MeshBasicMaterial({color:'#92a1a7'}),[-.002,.002,.0039],[.0013,.0008,.0007]);
  return {gaze,x,y};
}

export function buildHachishakusama(scene,face,contact){
  const root=new T.Group();scene.add(root);
  const cloth=surface([170,162,143],1,.018,45);
  const hat=surface([178,168,140],1.7,.018,17);
  hat.side=T.DoubleSide;
  const skin=surface([150,129,119],.12,.011);
  const hair=surface([41,34,35],1.1,.013);
  const hairLight=matte('#4c3e3d');
  const seam=matte('#8a7d67');
  const nail=matte('#b4a199');
  const torso=new T.Group();torso.position.set(0,1.72,.48);root.add(torso);
  mesh(root,foldedDress(),cloth,0,0,.48);
  volume(root,skin,[.001,2.045,.496],[.066,.193,.073]);
  mesh(root,new T.CylinderGeometry(.075,.156,.129,32),cloth,0,2.005,.496).scale.z=.73;
  tube(root,seam,[[.078,1.93,.637],[.071,1.64,.648],[.067,1.22,.645],[.095,.71,.726],[.118,.062,.785]],.005);
  tube(root,seam,[[-.16,1.86,.611],[-.084,1.77,.646],[0,1.75,.654],[.077,1.77,.65],[.16,1.86,.612]],.011);
  for(const side of [-1,1]) volume(root,matte('#463d3e'),[side*.135,.044,.60],[.075,.034,.139]);
  const head=new T.Group();head.position.set(0,2.235,.49);root.add(head);
  volume(head,hair,[0,.055,-.038],[.141,.197,.107]);
  const eyePivots=face?['EyeAim_L','EyeAim_R'].map(name=>{
    const pivot=face.getObjectByName(name);
    if(!pivot)throw new Error(`Missing Hachishakusama eye pivot ${name}`);
    return pivot;
  }):[];
  if(face)head.add(face);
  else sculptFace(head,skin);
  const eyes=[];
  for(const side of [-1,1]){
    if(!face)eyes.push(setEye(head,side,skin));
    for(let i=0;i<11;i++){
      const shift=grain(i+22+side*19),length=.18+.31*grain(i+51);
      const wx=side*(.097+.075*shift);
      const z=.010+.089*grain(i+71);
      tube(head,i%4===0?hairLight:hair,[[wx,.23,z-.015],[wx*1.12,.083,z],[wx*1.07,-.093,z+.012],
        [wx*(1.1+shift*.32),-length,z-.049]],.006+.009*shift);
    }
  }
  mesh(head,brimGeometry(),hat,0,.209,.004);
  mesh(head,new T.TorusGeometry(.203,.014,9,70),seam,0,.261,.004).rotation.x=-Math.PI/2;
  const arms=[makeArm(root,cloth,skin,nail),makeArm(root,cloth,skin,nail)];
  let glint;
  const revealMaterials=new Map();
  if(contact){
    applyContactDetail(arms[0],contact);
    const near=eyePivots[1];
    if(!near)throw new Error('Hachishakusama gaze-first proof needs its Blender head');
    const glintMaterial=new T.MeshBasicMaterial({color:'#aacada',transparent:true,opacity:0,depthWrite:false});
    face.traverse(node=>{
      const color=node.material?.color;
      if(color&&!revealMaterials.has(node.material))revealMaterials.set(node.material,color.clone());
    });
    glint=volume(near,glintMaterial,[-.0035,.0024,.0316],[.0019,.00125,.0008]);
  }
  return {root,torso,head,eyes,eyePivots,arms,contact,glint,revealMaterials};
}

export const GLASS_CONTACT_FRAME=105;

export function poseHachishakusama(rig,frame,paneAt,watch=vector(.99,1.22,2.66)){
  const chin=key(frame,rig.contact?[[0,.68],[125,.68],[129,.31,true],[158,.31],[184,-.115,true],[224,-.14]]:
    [[0,.68],[129,.68],[140,.57],[184,-.115,true],[224,-.14]]);
  const turn=key(frame,[[rig.contact?158:126,0],[184,.17,true]]);
  const roll=key(frame,rig.contact?[[158,0],[184,.058,true]]:[[0,0],[174,.058,true]]);
  rig.head.rotation.set(chin,.035+turn,-.065+roll);
  const target=rig.head.worldToLocal(watch.clone());
  for(const {gaze,x,y} of rig.eyes){
    const dx=T.MathUtils.clamp((target.x-x)*.010,-.008,.008);
    const dy=T.MathUtils.clamp((target.y-y)*.004,-.0016,.002);
    gaze.position.set(x+dx,y+dy,faceDepth(x+dx,y+dy,true)+.0036);
  }
  for(const pivot of rig.eyePivots){
    const localWatch=pivot.parent.worldToLocal(watch.clone()).sub(pivot.position);
    const yaw=Math.atan2(localWatch.x,localWatch.z);
    const pitch=-Math.atan2(localWatch.y,Math.hypot(localWatch.x,localWatch.z));
    // Hold the pupil inside the narrow opening even with the Runner far below the brim.
    const offset=rig.contact?key(frame,[[0,.25],[156,.25],[184,0,true]]):0;
    pivot.rotation.set(T.MathUtils.clamp(pitch,-.11,.11),T.MathUtils.clamp(yaw-offset,-.25,.25),0,'YXZ');
  }
  if(rig.glint){
    const shade=key(frame,[[120,1],[130,.15,true],[157,.15],[182,1,true]]);
    for(const [material,color] of rig.revealMaterials)material.color.copy(color).multiplyScalar(shade);
    rig.glint.material.opacity=key(frame,[[135,0],[145,.93,true],[156,.74],[167,0,true]]);
    rig.glint.visible=rig.glint.material.opacity>.002;
  }
  const reach=key(frame,[[64,0],[78,.14],[GLASS_CONTACT_FRAME,1,true]]);
  const settle=key(frame,[[GLASS_CONTACT_FRAME,0],[117,1,true]]);
  rig.arms.forEach((arm,index)=>{
    const side=index===0?1:-1;
    const amount=index===0?reach:0;
    const shoulder=vector(side*.221,1.87,.48);
    const wrist=vector(side*(.307+.106*amount),1.20+.45*amount,.57+.636*amount);
    const elbow=shoulder.clone().lerp(wrist,.49);
    elbow.x+=side*(.089-.027*amount);
    elbow.y-=.09*amount;
    arm.joint.position.copy(elbow);
    span(arm.upper,shoulder,elbow,.077);
    span(arm.fore,elbow,wrist,.067+.004*settle*amount,.063);
    arm.cuff.position.copy(wrist).lerp(elbow,.075);
    if(index===0&&rig.contact)arm.cuff.quaternion.setFromUnitVectors(up,wrist.clone().sub(elbow).normalize());
    const palm=wrist.clone().add(vector(0,-.081+.168*amount,.013+.042*amount));
    arm.palm.position.copy(palm);
    arm.palm.rotation.x=-.22*amount;
    arm.fingers.forEach((finger,i)=>{
      const width=(i-2)*.027;
      const length=[.064,.102,.131,.12,.092][i];
      const a=palm.clone().add(vector(width*(.91+.13*amount),-.047+.107*amount,.012));
      const b=a.clone().add(vector(width*.13,length*(-.47+.97*amount),.013));
      const tip=b.clone().add(vector(width*.075,length*(-.53+1.06*amount),.007));
      tip.z=T.MathUtils.lerp(tip.z,paneAt(tip.x)-.016,amount**4);
      b.z=T.MathUtils.lerp(b.z,tip.z-.039,amount**3);
      span(finger.base,a,b,.0135);
      span(finger.tip,b,tip,.012);
      finger.knuckle.position.copy(b);finger.end.position.copy(tip);
      finger.nail.position.copy(tip).add(vector(0,0,-.010));
    });
  });
}
