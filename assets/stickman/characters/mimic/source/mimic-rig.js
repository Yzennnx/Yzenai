import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';
import {grain,key} from '../../../motion-math.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);
const sphere=new T.SphereGeometry(1,32,24);
const sleeve=new T.CylinderGeometry(1,1,1,24);
const mat=color=>new T.MeshStandardMaterial({color,roughness:.89});
export const TAP_X=.337;
export const TAP_Y=1.246;

function fabric(){
  const size=160;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const context=canvas.getContext('2d');
  const pixels=context.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x;
    const wear=5*Math.sin(.083*x+2*Math.sin(.061*y))+4*Math.sin(.098*y-x*.025);
    const weave=3*Math.cos(x*1.82)+2*Math.cos(y*2.04)+5*(grain(i+52)-.5);
    const value=38+wear+weave;
    pixels.data.set([value-2,value,value+5,255],i*4);
  }
  context.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.012,roughness:.93});
}
function part(root,geometry,material,position,scale){
  const mesh=new T.Mesh(geometry,material);
  root.add(mesh);
  if(position)mesh.position.set(...position);
  if(scale)mesh.scale.set(...scale);
  return mesh;
}
function segment(node,a,b,rx,rz=rx){
  const direction=b.clone().sub(a);
  node.position.copy(a).lerp(b,.5);
  node.quaternion.setFromUnitVectors(up,direction.clone().normalize());
  node.scale.set(rx,direction.length(),rz);
}

export function buildTapHand(asset,root,scale=1,runner=false){
  const source=asset.getObjectByName('TapHand');
  if(!source)throw new Error('Mimic GLB needs TapHand');
  const hand=source.clone(true);
  const marker=hand.getObjectByName('TapTip');
  if(!marker)throw new Error('Mimic GLB needs TapTip');
  if(runner){
    const tint=new T.Color('#dfb78d');
    hand.traverse(node=>{
      if(!node.isMesh)return;
      node.material=node.material.clone();
      node.material.color.lerp(tint,.31);
    });
  }
  hand.scale.setScalar(scale);
  root.add(hand);
  return {hand,marker};
}

export function placeTapHand(tap,point,yaw,pitch=0){
  const {hand,marker}=tap;
  hand.rotation.set(pitch,yaw,0,'YXZ');
  const offset=marker.position.clone().multiply(hand.scale).applyQuaternion(hand.quaternion);
  hand.position.copy(point).sub(offset);
  return hand.position;
}

export function tapPoints(frame,paneAt){
  const outside=key(frame,[[0,.56],[31,.48],[53,.25,true],[65,.13],[69,.081],[72,.003,true],
    [76,.13,true],[85,.13],[92,.068],[96,.003,true],[100,.14,true],[126,.24],[132,.228],
    [140,.126,true],[143,.110],[149,.116],[159,.34,true],[179,.36],[196,.62,true],[239,.72]]);
  const inside=key(frame,[[0,.64],[35,.61],[60,.37,true],[69,.20],[75,.106],[79,.003,true],
    [83,.15,true],[92,.15],[99,.068],[103,.003,true],[107,.15,true],[124,.23],[132,.23],
    [139,.082],[143,.003,true],[239,.003]]);
  const liftOutside=key(frame,[[0,.57],[27,.66],[53,1,true],[159,1],[180,.72,true],[204,.58,true]]);
  const liftInside=key(frame,[[0,.61],[42,.66],[69,1,true],[239,1]]);
  return {
    outside:v(TAP_X,TAP_Y*liftOutside,paneAt(TAP_X)+outside),
    inside:v(TAP_X,TAP_Y*liftInside,paneAt(TAP_X)-inside),
  };
}

export function buildMimic(scene,asset){
  const coat=fabric(),pants=mat('#262934'),shoe=mat('#181b22'),mark=mat('#68636a'),skin=mat('#71676b');
  const root=new T.Group();
  scene.add(root);
  const torso=new T.Group();
  root.add(torso);
  part(torso,sphere,coat,[0,-.030,0],[.200,.350,.131]);
  part(torso,sphere,coat,[0,.101,.005],[.220,.232,.137]);
  part(torso,sphere,coat,[0,.275,.025],[.111,.050,.088]);
  part(torso,sphere,skin,[-.006,.332,.035],[.069,.133,.068]);
  const seam=new T.CatmullRomCurve3([v(.017,.225,.134),v(.021,.079,.140),v(.014,-.092,.128),v(.027,-.282,.108)]);
  part(torso,new T.TubeGeometry(seam,16,.0034,6),mark);
  for(let i=0;i<6;i++)part(torso,sphere,mark,[.028,.174-i*.073,.135-i*.003],[.008,.009,.005]);
  const head=asset.getObjectByName('MimicFace');
  const cuffRef=asset.getObjectByName('MimicCuff');
  let smile;
  head?.traverse(node=>{
    const i=node.morphTargetDictionary?.CornerTighten;
    if(i!==undefined)smile={node,i};
  });
  const eyes=['EyeAim_L','EyeAim_R'].map(name=>head?.getObjectByName(name));
  if(!head||!cuffRef?.isMesh||!smile||eyes.some(eye=>!eye)){
    throw new Error('Mimic GLB needs the face, eye pivots, mouth control, and cuff');
  }
  head.traverse(node=>{
    if(node.isMesh&&node.name.startsWith('Eye_globe'))node.material.color.multiplyScalar(.36);
  });
  root.add(head);
  const arms=[-1,1].map(side=>({
    side,
    upper:part(root,sleeve,coat),
    lower:part(root,sleeve,coat),
    elbow:part(root,sphere,coat,null,[.066,.068,.064]),
    cuff:part(root,cuffRef.geometry,coat),
    tap:buildTapHand(asset,root,.94),
  }));
  const legs=[-1,1].map(side=>({
    side,
    thigh:part(root,sleeve,pants),
    shin:part(root,sleeve,pants),
    knee:part(root,sphere,pants,null,[.066,.071,.062]),
    shoe:part(root,sphere,shoe,null,[.069,.042,.139]),
  }));
  return {root,torso,head,eyes,smile,arms,legs};
}

export function poseMimic(rig,frame,inside){
  const tapLean=key(frame,[[0,0],[68,.045],[79,.077,true],[84,.030],[103,.084,true],
    [110,.046],[132,.042],[143,.093,true],[152,.093],[239,.079]]);
  const bx=-.174, bz=.563+tapLean;
  rig.torso.position.set(bx,1.266,bz);
  rig.torso.rotation.z=key(frame,[[0,-.042],[79,-.022],[103,-.015],[143,-.031],[239,-.021]]);
  const tilt=key(frame,[[0,-.112],[69,-.112],[79,-.075,true],[103,-.025],[143,-.087,true],[185,-.092],[239,-.123]]);
  rig.head.position.set(bx-.009,1.847,bz+.031);
  rig.head.rotation.set(.045-.029*tapLean,.14+tapLean*.48,tilt,'YXZ');
  for(const eye of rig.eyes)eye.rotation.set(.095, .14+.10*tapLean, 0, 'YXZ');
  const smile=key(frame,[[179,0],[184,.19],[203,.97,true],[239,.95]]);
  rig.smile.node.morphTargetInfluences[rig.smile.i]=smile;
  for(const arm of rig.arms){
    const side=arm.side;
    const target=side===1?inside:v(bx-.24,.80,bz+.076);
    const wrist=placeTapHand(arm.tap,target,side===1?.33:-.17,side===1?.075:1.12);
    const shoulder=v(bx+side*.202,1.48,bz+.017);
    const elbow=shoulder.clone().lerp(wrist,.50).add(v(side*.083,-.107,-.018));
    const join=wrist.clone().lerp(elbow,.17);
    arm.elbow.position.copy(elbow);
    segment(arm.upper,shoulder,elbow,.077,.071);
    segment(arm.lower,elbow,wrist,.057,.057);
    segment(arm.cuff,join,wrist,.058,.055);
  }
  for(const leg of rig.legs){
    const x=bx+leg.side*.133;
    const hip=v(bx+leg.side*.107,1.00,bz-.015);
    const knee=v(x,.558,.564+(leg.side>0?.041:0));
    const ankle=v(x,.087,.518+(leg.side>0?.064:0));
    leg.knee.position.copy(knee);
    segment(leg.thigh,hip,knee,.077,.069);
    segment(leg.shin,knee,ankle,.059,.053);
    leg.shoe.position.copy(ankle).add(v(0,-.044,.054));
  }
}
