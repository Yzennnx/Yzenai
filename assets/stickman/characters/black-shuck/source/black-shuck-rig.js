import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';
import {grain,key} from '../../../motion-math.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);
const sphere=new T.SphereGeometry(1,36,25);
const barb=new T.ConeGeometry(1,1,3,1);
const furs=new T.MeshStandardMaterial({color:'#b8b0b3',roughness:.98});
const material=(c,roughness=.9)=>new T.MeshStandardMaterial({color:c,roughness});
const color=new T.Color();
const matrix=new T.Matrix4();
const rotation=new T.Quaternion();

function coatSurface(base,weave,bumpScale){
  const size=128;
  const canvas=document.createElement('canvas'),depth=document.createElement('canvas');
  canvas.width=canvas.height=depth.width=depth.height=size;
  const ctx=canvas.getContext('2d'), bc=depth.getContext('2d');
  const img=ctx.createImageData(size,size), relief=bc.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const id=y*size+x,i=id*4;
    const mottling=Math.sin(x*.112+Math.sin(y*.042)*2.8)+Math.sin(y*.064+Math.cos(x*.076)*2.2);
    const striation=Math.sin(x*1.97+Math.sin(y*.081)*1.4)*weave;
    const rough=grain(id+17)-.5;
    for(let c=0;c<3;c++){
      img.data[i+c]=base[c]+mottling*4.8+striation*6+rough*18;
      relief.data[i+c]=128+mottling*11+striation*26+rough*54;
    }
    img.data[i+3]=relief.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);bc.putImageData(relief,0,0);
  const map=new T.CanvasTexture(canvas), bumpMap=new T.CanvasTexture(depth);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,bumpMap,bumpScale,roughness:.93});
}
function part(parent,mat,at,scale){
  const m=new T.Mesh(sphere,mat);
  m.position.set(...at);m.scale.set(...scale);
  parent.add(m);
  return m;
}
function stroke(parent,mat,points,rad){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  const m=new T.Mesh(new T.TubeGeometry(curve,18,rad,6,false),mat);
  parent.add(m);return m;
}
function plate(parent,mat,points,z,thickness=.052){
  const s=new T.Shape();
  points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:true,
    bevelThickness:.033,bevelSize:.035,bevelSegments:3,steps:1}),mat);
  m.position.z=z;parent.add(m);return m;
}
function fur(parent,at,scale,count,length,seed){
  const inst=new T.InstancedMesh(barb,furs,count);
  const [ax,ay,az]=scale;
  const wind=v(0,-.73,-1);
  for(let i=0;i<count;i++){
    const n=i+seed*2401, sy=2*grain(n+45)-1, a=Math.PI*2*grain(n+96);
    const r=Math.sqrt(1-sy*sy), sx=r*Math.cos(a), sz=r*Math.sin(a);
    const normal=v(sx/ax,sy/ay,sz/az).normalize();
    const direction=wind.clone().addScaledVector(normal,-wind.dot(normal)).normalize();
    direction.multiplyScalar(1.18).addScaledVector(normal,.23+.33*grain(n+92)).normalize();
    const clump=length*(.42+.86*grain(n+2));
    const p=v(at[0]+sx*ax,at[1]+sy*ay,at[2]+sz*az).addScaledVector(direction,clump*.29);
    rotation.setFromUnitVectors(up,direction);
    const width=.007+.013*grain(n+98);
    matrix.compose(p,rotation,v(width,clump,width*.51));
    inst.setMatrixAt(i,matrix);
    const shade=.010+.027*grain(n+11)+.013*Math.sin(5*sy+a*1.8)**2;
    color.setRGB(shade*.77,shade*.86,shade);
    inst.setColorAt(i,color);
  }
  inst.instanceMatrix.needsUpdate=true;
  inst.instanceColor.needsUpdate=true;
  parent.add(inst);
}
function clothedVolume(parent,mat,at,scale,count,length,seed){
  part(parent,mat,at,scale);
  fur(parent,at,scale,count,length,seed);
}
function segment(mesh,a,b,radius,depth=radius){
  const d=b.clone().sub(a);
  mesh.position.copy(a).lerp(b,.5);
  mesh.quaternion.setFromUnitVectors(up,d.clone().normalize());
  mesh.scale.set(radius,d.length()*.62,depth);
}
function leg(parent,coat,padMat,clawMat,side,fore,detailedPaw){
  const upper=part(parent,coat,[0,0,0],[1,1,1]);
  const lower=part(parent,coat,[0,0,0],[1,1,1]);
  const joint=part(parent,coat,[0,0,0],[.095,.104,.094]);
  const paw=new T.Group();parent.add(paw);
  const settling=[];
  if(detailedPaw){
    paw.add(detailedPaw);
    detailedPaw.traverse(node=>{
      const index=node.morphTargetDictionary?.ToeSettle;
      if(index!==undefined)settling.push({node,index});
    });
    if(!settling.length)throw new Error('Black Shuck forepaw needs a ToeSettle morph target');
  }else{
    part(paw,coat,[0,.044,.041],[.130,.054,.146]);
    part(paw,padMat,[0,.021,.062],[.100,.023,.115]);
    for(let digit=0;digit<4;digit++){
      const x=(digit-1.5)*.061;
      part(paw,coat,[x,.036,.126],[.040,.037,.071]);
      stroke(paw,clawMat,[[x,.051,.163],[x,.042,.187],[x,.020,.210]],.011);
    }
  }
  return {side,fore,upper,lower,joint,paw,settling};
}

function faceControls(asset){
  const head=asset.getObjectByName('FangHead');
  const jaw=head?.getObjectByName('JawHinge');
  let lip;
  head?.traverse(node=>{
    const index=node.morphTargetDictionary?.LeftLipLift;
    if(index!==undefined)lip={node,index};
    if(node.material?.name==='Amber eye'&&node.geometry?.attributes.color){
      node.material=new T.MeshBasicMaterial({vertexColors:true});
    }
  });
  if(!head||!jaw||!lip)throw new Error('Black Shuck face needs FangHead, JawHinge, and LeftLipLift');
  return {head,jaw,lip};
}

export function buildBlackShuck(scene,details,faceAsset){
  const detailedPaw=details?.getObjectByName('LeadForepaw');
  const detailedShoulder=details?.getObjectByName('LeadShoulder');
  if(details&&(!detailedPaw||!detailedShoulder)){
    throw new Error('Black Shuck GLB needs LeadForepaw and LeadShoulder');
  }
  const coat=coatSurface([35,39,47],.86,.033);
  const muzzle=coatSurface([65,62,64],.41,.029);
  const nose=coatSurface([43,39,43],.04,.024);
  const pads=coatSurface([46,39,42],.31,.016);
  const claws=material('#6b6867',.91), voidMat=material('#13151b',.96);
  const lip=material('#312831'), earInside=material('#4a363f',.99);
  const root=new T.Group(),torso=new T.Group();root.add(torso);scene.add(root);
  clothedVolume(torso,coat,[0,.821,-.19],[.266,.299,.590],3400,.098,1);
  clothedVolume(torso,coat,[0,.953,.148],[.314,.342,.337],2800,.107,2);
  clothedVolume(torso,coat,[0,.757,-.54],[.246,.254,.266],1400,.075,3);
  for(const side of [-1,1]){
    const sculpted=side===-1&&detailedShoulder;
    clothedVolume(torso,coat,[.186*side,.780,.273],[.188,.288,.183],
      sculpted?455:1050,sculpted?.040:.072,side===1?8:7);
    clothedVolume(torso,coat,[.156*side,.695,-.475],[.157,.247,.231],820,.076,side===1?10:9);
  }
  if(detailedShoulder)torso.add(detailedShoulder);
  const tail=new T.Group();tail.position.set(0,.838,-.683);torso.add(tail);
  stroke(tail,coat,[[0,0,0],[-.107,-.054,-.107],[-.243,-.150,-.182],[-.328,-.207,-.219]],.061);
  clothedVolume(tail,coat,[-.188,-.132,-.156],[.16,.107,.10],620,.062,6);
  clothedVolume(torso,coat,[0,1.041,.336],[.243,.247,.281],1850,.103,4);
  const head=new T.Group();torso.add(head);
  const face=faceAsset?faceControls(faceAsset):null;
  if(face){
    head.add(face.head);
    fur(head,[0,.041,-.067],[.217,.186,.158],1440,.033,12);
  }else{
    clothedVolume(head,coat,[0,.039,.011],[.224,.219,.223],2100,.045,12);
  }
  clothedVolume(head,coat,[0,-.064,-.14],[.227,.183,.167],920,.077,13);
  if(!face){
    const brow=part(head,coat,[0,.053,.151],[.20,.106,.127]);brow.rotation.x=.12;
    part(head,muzzle,[0,-.068,.180],[.172,.096,.211]);
    part(head,muzzle,[0,-.132,.188],[.139,.062,.169]);
    part(head,nose,[0,-.071,.386],[.101,.060,.062]);
    for(const side of [-1,1]){
      part(head,voidMat,[side*.048,-.069,.439],[.026,.016,.014]);
      part(head,muzzle,[side*.099,-.105,.278],[.075,.055,.111]);
      stroke(head,lip,[[side*.146,-.099,.173],[side*.131,-.129,.237],
        [side*.092,-.134,.331],[side*.056,-.123,.361]],.012);
      for(let i=0;i<5;i++){
        const x=side*(.109+i*.009);
        part(head,voidMat,[x,-.070-i*.010,.312-i*.018],[.008,.007,.004]);
      }
      const gap=side<0?.035:.023;
      const eyeSocket=part(head,voidMat,[side*.172,.043,.151],[.058,.052,.057]);
      eyeSocket.rotation.y=side*.51;
      const e=part(head,material(side<0?'#805216':'#171821',.50),
        [side*.175,.044,.194],[.036,gap,.024]);
      e.rotation.y=side*.44;
      const iris=new T.MeshStandardMaterial({color:'#be782b',emissive:'#ab5909',emissiveIntensity:.85,roughness:.64});
      if(side<0){
        const eye=part(head,iris,[-.176,.044,.215],[.026,.026,.012]);eye.rotation.y=-.50;
        part(head,voidMat,[-.179,.044,.224],[.008,.010,.009]);
        part(head,material('#d6aa65',.61),[-.186,.055,.221],[.005,.007,.006]);
      }
      stroke(head,coat,[[side*.130,.068,.197],[side*.172,.079,.196],
        [side*.227,.054,.146]],.017);
    }
  }
  for(const side of [-1,1]){
    const ear=new T.Group();head.add(ear);
    ear.position.set(side*.154,.161,-.042);
    plate(ear,coat,[[side*-.054,-.02],[side*.026,.238],[side*.142,.266],
      [side*.104,.114],[side*.076,.015]],-.032,.067);
    plate(ear,earInside,[[side*-.013,.012],[side*.037,.189],
      [side*.103,.215],[side*.068,.075]],.024,.014);
    ear.rotation.z=side*.11;
  }
  const legs=[];
  for(const fore of [false,true])for(const side of [-1,1]){
    legs.push(leg(root,coat,pads,claws,side,fore,fore&&side<0?detailedPaw:null));
  }
  return {root,torso,head,tail,legs,face};
}

export function blackShuckPaw(f,side,fore){
  if(!fore)return v(side*.196,0,-.509+(side===1?.058:0));
  if(side===1)return v(.223,0,.254);
  return v(
    key(f,[[0,-.203],[21,-.203],[47,-.216,true],[179,-.216]]),
    key(f,[[0,0],[21,0],[30,.106,true],[45,.012,true],[47,0,true],[179,0]]),
    key(f,[[0,.243],[21,.243],[47,.662,true],[179,.662]])
  );
}

export function poseBlackShuck(rig,f){
  const advance=key(f,[[0,-.121],[14,-.109],[31,-.074],[47,.047],[60,.177,true],
    [82,.243,true],[108,.279,true],[179,.279]]);
  const roll=key(f,[[0,0],[25,.035],[44,.045],[53,-.061],[66,-.037],[97,-.018],[179,-.018]]);
  const lift=key(f,[[0,-.04],[42,-.055],[55,-.067],[67,-.014],[93,-.003],[179,-.003]]);
  const inhale=key(f,[[0,0],[119,0],[126,.022,true],[135,-.014,true],[159,0],[179,0]]);
  rig.torso.position.set(-.008+roll*.33,lift+inhale,advance);
  rig.torso.rotation.z=roll;
  rig.tail.rotation.y=key(f,[[0,-.19],[43,-.29],[69,-.18],[179,-.19]]);
  rig.head.position.set(-.055,.997,.486);
  rig.head.rotation.set(key(f,[[0,.24],[19,.13],[47,.21],[72,.095],[112,-.014],[137,-.018],[179,-.017]]),
    key(f,[[0,-.182],[50,-.165],[113,-.046],[153,-.027],[179,-.025]]),-.028);
  if(rig.face){
    const {jaw,lip}=rig.face;
    lip.node.morphTargetInfluences[lip.index]=key(f,[[155,0],[161,.53,true],[168,1,true],[179,.98]]);
    jaw.rotation.x=key(f,[[157,0],[161,.082],[165,.221,true],[169,.237,true],[179,.234]]);
  }
  rig.torso.updateMatrixWorld(true);
  for(const {fore,side,paw,upper,lower,joint,settling} of rig.legs){
    const point=blackShuckPaw(f,side,fore);
    paw.position.copy(point);
    paw.rotation.y=side*.088;
    const toeWeight=key(f,[[43,0],[47,.25],[54,1,true],[67,.76],[74,.96],[87,.78,true]]);
    for(const {node,index} of settling)node.morphTargetInfluences[index]=toeWeight;
    const shoulder=rig.torso.localToWorld(v((fore?.225:.189)*side,fore?.835:.713,fore?.214:-.482));
    const ankle=point.clone().add(v(0,.086,-.019));
    const bend=shoulder.clone().lerp(ankle,fore?.47:.51);
    bend.z+=fore?-.129:.165;
    bend.x+=side*.016;
    joint.position.copy(bend);
    segment(upper,shoulder,bend,fore?.131:.123,fore?.117:.116);
    segment(lower,bend,ankle,fore?.077:.073,fore?.083:.078);
  }
}
