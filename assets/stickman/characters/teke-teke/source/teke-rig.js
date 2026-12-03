import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';
import {key,grain,range} from '../../../motion-math.js';
import {buildHauntedFace,animateHauntedFace} from './teke-haunted-face.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const up=V(0,1,0);
const unitSphere=new T.SphereGeometry(1,32,22);
const glaze=(c,r=.88)=>new T.MeshStandardMaterial({color:c,roughness:r});
const geometryCache=new Map();
const field=(x,y)=>Math.sin(x*.064 + Math.sin(y*.046)*2.8)
  + Math.sin(y*.087+Math.cos(x*.028)*3.4)+.55*Math.sin(x*.197+y*.151);

function surface(type){
  const presets={
    skin:{base:[156,151,128],dark:[45,44,42]},
    cloth:{base:[89,116,109],dark:[47,57,48]},
    trim:{base:[169,167,147],dark:[52,51,47]},
    hair:{base:[31,36,45],dark:[25,28,30]},
    blood:{base:[115,35,37],dark:[41,23,22]},
  };
  const {base,dark}=presets[type];
  const s=256;
  const colorCanvas=document.createElement('canvas');
  const bumpCanvas=document.createElement('canvas');
  colorCanvas.width=bumpCanvas.width=s;
  colorCanvas.height=bumpCanvas.height=s;
  const cc=colorCanvas.getContext('2d'), bc=bumpCanvas.getContext('2d');
  const rgb=cc.createImageData(s,s), bump=bc.createImageData(s,s);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const i=(y*s+x), k=i*4;
    const pixels=grain(i+153)-.5;
    const mottle=field(x,y)*(type==='skin'?.23:.19);
    const weave=(Math.sin(x*2.22)*Math.cos(y*2.18))*.17;
    const pore=type==='cloth'||type==='trim'?weave:type==='hair'?Math.sin(x*2.35)*.09:pixels*.32;
    const fleck=pixels>.455?-.23:0;
    const map=mottle+pore+fleck;
    for(let c=0;c<3;c++){
      rgb.data[k+c]=base[c]+map*dark[c]+(c===0&&type==='skin'?Math.sin(y*.12+x*.08)*4:0);
      bump.data[k+c]=128+(map*.65+pixels*.69)*89;
    }
    rgb.data[k+3]=bump.data[k+3]=255;
  }
  cc.putImageData(rgb,0,0);
  bc.putImageData(bump,0,0);
  const col=new T.CanvasTexture(colorCanvas), relief=new T.CanvasTexture(bumpCanvas);
  col.colorSpace=T.SRGBColorSpace;
  for(const map of [col,relief]){
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;
  }
  if(type==='cloth'||type==='trim'){
    col.repeat.set(2,2);
    relief.repeat.set(2,2);
  }
  return new T.MeshStandardMaterial({map:col,bumpMap:relief,
    bumpScale:type==='skin'?.023:type==='hair'?.010:type==='cloth'?.018:.013,
    roughness:type==='skin'?.96:type==='hair'?.77:type==='blood'?.81:.98});
}
function facialGeometry(){
  if(geometryCache.has('face'))return geometryCache.get('face');
  const face=new T.SphereGeometry(1,56,44);
  const p=face.attributes.position;
  const shape=(x,y,fx,fy,rx,ry)=>Math.exp(-((x-fx)**2/rx+(y-fy)**2/ry));
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const jaw=y<0 ? 1+.18*y : 1+.06*y;
    if(z>0){
      const cheek=shape(Math.abs(x),y,.60,-.17,.048,.085)*.13;
      const orbital=shape(Math.abs(x),y,.43,.16,.077,.042)*-.21;
      const brow=shape(Math.abs(x),y,.45,.35,.097,.035)*.105;
      const chin=shape(x,y,0,-.68,.16,.048)*.12;
      const muzzle=shape(x,y,0,-.34,.24,.055)*.077;
      const nose=shape(x,y,0,.0,.022,.10)*.25+shape(x,y,0,-.11,.036,.018)*.19;
      z+=(cheek+orbital+brow+chin+muzzle+nose)*Math.min(1,z*1.8);
    }
    x*=jaw;
    p.setXYZ(i,x,y,z);
  }
  p.needsUpdate=true;
  face.computeVertexNormals();
  geometryCache.set('face',face);
  return face;
}
function mesh(parent,mat,scale,pos=[0,0,0],geo=unitSphere){
  const m=new T.Mesh(geo,mat);
  m.scale.set(...scale);
  m.position.set(...pos);
  parent.add(m);
  return m;
}
function makeBlenderHairCap(){
  const geometry=unitSphere.clone();
  const points=geometry.attributes.position;
  for(let i=0;i<points.count;i++){
    const z=points.getZ(i);
    if(z<=0)continue;
    const y=.139+.251*points.getY(i);
    const recess=1-T.MathUtils.smoothstep(y,.12,.25);
    points.setZ(i,z*(1-.39*recess));
  }
  geometry.computeVertexNormals();
  return geometry;
}
function tube(parent,mat,values,rad=.01,res=17){
  const curve=new T.CatmullRomCurve3(values.map(([x,y,z])=>V(x,y,z)));
  const g=new T.TubeGeometry(curve,res,rad,6,false);
  const m=new T.Mesh(g,mat);
  parent.add(m);
  return m;
}
function ribbon(parent,mat,coords,width=.07){
  const curve=new T.CatmullRomCurve3(coords.map(p=>V(...p)));
  const points=[], uvs=[], indices=[];
  for(let i=0;i<=19;i++){
    const t=i/19, p=curve.getPoint(t), tan=curve.getTangent(t);
    const side=V(-tan.y,tan.x,0).normalize();
    const w=width*Math.pow(1-t,.73)*(.82+.17*Math.sin(t*3.1415))+.0015;
    for(let j=0;j<3;j++){
      const q=p.clone().addScaledVector(side,(j-1)*w);
      q.z+=(j===1?.02*(1-t):0);
      points.push(q.x,q.y,q.z);
      uvs.push(j/2,t);
    }
    if(i)for(let j=0;j<2;j++){
      const q=(i-1)*3+j;
      indices.push(q,q+3,q+1,q+1,q+3,q+4);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const obj=new T.Mesh(geo,mat);
  parent.add(obj);
  return obj;
}
function segment(m,a,b,rx,rz){
  const d=b.clone().sub(a);
  m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(up,d.clone().normalize());
  m.scale.set(rx,d.length()*.59,rz);
}
function buildHand(parent,skin,nail,blood,marked,detail){
  if(detail){
    const root=detail.clone(true);
    const fingers=range(4,i=>root.getObjectByName(`Finger_${i}`));
    if(fingers.some(finger=>!finger))throw new Error('Teke Teke hand needs four finger pivots');
    if(!marked)root.scale.x=-1;
    else for(let i=0;i<4;i++){
      mesh(root,blood,[.019+grain(i)*.008,.0025,.024],[grain(i+5)*.102-.052,.046,grain(i+7)*.076]);
    }
    parent.add(root);
    return {root,fingers};
  }
  const root=new T.Group();
  parent.add(root);
  mesh(root,skin,[.091,.041,.106],[0,.016,.024]);
  const fingers=range(4,(i)=>{
    const pivot=new T.Group();
    pivot.position.set((i-1.5)*.047,.015,.093);
    root.add(pivot);
    const len=[.067,.082,.083,.061][i];
    mesh(pivot,skin,[.019,.021,len*.57],[0,.005,len*.32]);
    mesh(pivot,skin,[.017,.016,len*.37],[0,-.004,len*.87]);
    mesh(pivot,nail,[.013,.007,.022],[0,.009,len*.95]);
    if(marked)mesh(pivot,blood,[.016,.007,.025],[0,.019,len*.60]);
    return pivot;
  });
  const thumb=mesh(root,skin,[.042,.024,.067],[-.086,.012,.044]);
  thumb.rotation.y=-.55;
  if(marked){
    range(7,i=>mesh(root,blood,[.019+grain(i)*.011,.005,.024],[grain(i+5)*.117-.06,.049,grain(i+7)*.12]));
  }
  return {root,fingers};
}
export function buildTekeTeke(scene,{haunted=false,blenderHead,contacts}={}){
  const detailedHand=contacts?.getObjectByName('TekeHand');
  const detailedCuff=contacts?.getObjectByName('TekeCuff');
  if(contacts&&(!detailedHand||!detailedCuff?.isMesh)){
    throw new Error('Teke Teke contact asset needs TekeHand and TekeCuff');
  }
  const skin=surface('skin'), cloth=surface('cloth'), trim=surface('trim'), hair=surface('hair'), blood=surface('blood');
  hair.side=T.DoubleSide;
  const hairLine=glaze('#5d5c56',.79), shadow=glaze('#3a3937'), black=glaze('#211b25'), nail=glaze('#a39e86');
  const root=new T.Group();
  const torso=new T.Group();
  root.add(torso); scene.add(root);
  mesh(torso,cloth,[.335,.210,.43],[0,-.117,-.30]);
  mesh(torso,cloth,[.442,.251,.222],[0,-.009,.012]);
  mesh(torso,shadow,[.308,.102,.257],[0,-.198,-.44]);
  const leftCollar=mesh(torso,trim,[.153,.039,.081],[-.119,.112,.181]);leftCollar.rotation.z=-.29;
  const rightCollar=mesh(torso,trim,[.154,.039,.081],[.119,.115,.181]);rightCollar.rotation.z=.29;
  mesh(torso,blood,[.051,.117,.020],[.016,-.011,.228]);
  mesh(torso,cloth,[.026,.203,.026],[.017,-.051,.219]);
  for(const side of [-1,1]){
    tube(torso,trim,[[.14*side,.118,.171],[.23*side,.11,.203],[.28*side,.078,.211],[.36*side,.039,.18]],.005);
    for(let i=0;i<8;i++)mesh(torso,trim,[.008,.003,.003],[side*(.158+i*.026),.119-i*.011,.205+Math.sin(i/7*3.14)*.012]);
  }
  for(let i=0;i<3;i++)mesh(torso,black,[.013,.019,.013],[.016,-.049-i*.056,.251-i*.007]);
  const neck=mesh(torso,skin,[.081,.098,.087],[0,.222,.068]);
  const head=new T.Group();
  torso.add(head);
  const originalHead=blenderHead?new T.Group():head;
  if(blenderHead)head.add(originalHead,blenderHead);
  const hauntedFace=haunted?buildHauntedFace(originalHead,{mesh,tube,surface,glaze}):null;
  const eyePivots=blenderHead?['EyeAim_L','EyeAim_R'].map(name=>blenderHead.getObjectByName(name)):[];
  let mouth;
  blenderHead?.traverse(node=>{
    if(node.morphTargetDictionary?.CrookedSmile!==undefined)mouth=node;
  });
  if(blenderHead&&(!mouth||eyePivots.some(eye=>!eye))){
    throw new Error('Teke Teke GLB needs EyeAim_L, EyeAim_R and CrookedSmile');
  }
  const lids=[];
  if(!haunted){
  mesh(head,skin,[.244,.342,.215],[0,.011,.032],facialGeometry());
  // Half-lidded eyes, set back against the sculpted sockets.
  const sclera=glaze('#a8a591',.95), iris=glaze('#596454',.84);
  for(const side of [-1,1]){
    const x=side*.105;
    const socket=mesh(head,shadow,[.078,.042,.033],[x,.049,.187]);
    socket.rotation.z=.105*side;
    const e=mesh(head,sclera,[.051,.019,.024],[x,.048,.217]);
    const irisObj=mesh(head,iris,[.018,.020,.010],[x+side*.003,.048,.235]);
    const pupil=mesh(head,black,[.007,.015,.008],[x+side*.003,.047,.243]);
    mesh(head,nail,[.002,.002,.004],[x-.005,.054,.244]);
    tube(head,black,[[x-.046,.05,.217],[x,.071,.231],[x+.051,.049,.215]],.006,9);
    tube(head,shadow,[[x-.060,.090,.197],[x,-.02*side+.105,.208],[x+.062,.086,.202]],.009,11);
    tube(head,shadow,[[x-.049,.012,.196],[x,.005,.207],[x+.048,.014,.200]],.004,8);
    mesh(head,skin,[.048,.08,.053],[side*.233,-.030,.019]);
    lids.push({e,iris:irisObj,pupil});
  }
  mesh(head,skin,[.045,.042,.032],[0,-.059,.257]);
  for(const side of [-1,1])mesh(head,black,[.015,.008,.012],[side*.023,-.084,.276]);
  const lips=glaze('#71544e');
  tube(head,lips,[[-.092,-.152,.205],[-.043,-.151,.234],[0,-.162,.245],[.044,-.153,.230],[.088,-.151,.207]],.014);
  tube(head,black,[[-.075,-.157,.216],[-.039,-.156,.243],[0,-.165,.255],[.039,-.159,.242],[.072,-.155,.214]],.0045);
  tube(head,shadow,[[-.056,-.189,.214],[-.009,-.188,.227],[.047,-.190,.212]],.0045);
  }
  // Dark base visible between the locks. Ribbons provide torn, asymmetric silhouettes.
  const hairCap=mesh(head,hair,haunted?[.248,.251,.229]:[.251,.252,.221],
    haunted?[0,.139,-.012]:[0,.126,-.025]);
  const blenderHairCap=blenderHead?makeBlenderHairCap():null;
  const locks=new T.Group(); head.add(locks);
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const q=i/7, x=side*(haunted?.218+q*.067:.238+q*.074);
    const pts=[[side*(.096+q*.137),.292-q*.05,.10-q*.19],[x,.167,.084-q*.17],
      [x-side*.011,-.062,.127-q*.17],[x+side*.044,-.237-q*.061,.084-q*.086],
      [x+side*.064,-.372-(i%4)*.032,.025-q*.048]];
    ribbon(locks,hair,pts,.035+grain(i+42)*.023);
    tube(locks,hairLine,pts.map(([a,b,c],j)=>[a+side*.006,b,c+.016*(1-j/5)]),.00135,19);
  }
  for(let i=0;i<11;i++){
    const q=i/10;
    const over=(1-q)*(.105+grain(i+29)*.047);
    const pts=haunted?[
      [-.140+q*.281,.35+grain(i+17)*.020,.077],[-.204+q*.384,.276,.184],
      [-.240+q*.414,.173,.237],[-.247+q*.431,.096-over*.68,.242],
      [-.241+q*.416,.068-over,.217]]:
      [[-.11+q*.247,.348,.056],[-.183+q*.37,.284,.166],
      [-.215+q*.40,.172,.233],[-.248+q*.40,.076+q*.077,.222],
      [-.248+q*.405,-.069+q*.13,.193]];
    if(blenderHead&&i>=2&&i<=9){
      pts[3][1]=.142+grain(i+63)*.017;
      pts[4][1]=i===5?.094:.112+grain(i+13)*.026;
    }
    ribbon(locks,hair,pts,haunted?.030+.010*grain(i+3):.036);
    tube(locks,hairLine,pts.map(([x,y,z],j)=>[x+.005,y,z+.010*(1-j*.1)]),.00155,22);
  }
  if(haunted){
    const crown=[
      [[.005,.373,.062],[-.019,.329,.163],[-.042,.259,.221],[-.034,.215,.236],[-.021,.169,.239]],
      [[.036,.369,.060],[.008,.330,.160],[-.016,.273,.215],[-.013,.226,.237],[-.032,.190,.229]],
      [[.078,.359,.080],[.046,.329,.161],[.042,.268,.221],[.048,.214,.239],[.081,.157,.238]],
    ];
    crown.forEach((pts,i)=>{
      ribbon(locks,hair,pts,.037-i*.004);
      tube(locks,hairLine,pts.map(([x,y,z])=>[x+.008,y,z+.011]),.00135,21);
    });
  }
  const arms=[-1,1].map(side=>{
    const sleeve=mesh(root,cloth,[1,1,1]);
    const forearm=mesh(root,cloth,[1,1,1]);
    const elbow=mesh(root,cloth,[.12,.112,.125]);
    const cuff=mesh(root,trim,[1,1,1]);
    if(detailedCuff){
      cuff.geometry=detailedCuff.geometry;
      cuff.material=detailedCuff.material;
    }
    const shoulder=mesh(root,cloth,[.160,.153,.152]);
    const patches=range(8,i=>mesh(root,blood,[.018+grain(i)*.017,.025+grain(i+1)*.014,.006]));
    for(const p of patches)p.rotation.z=(grain(p.id+26)-.5)*2.2;
    const hand=buildHand(root,skin,nail,blood,side===-1,detailedHand);
    return {side,sleeve,forearm,elbow,cuff,shoulder,patches,hand};
  });
  return {root,torso,head,neck,hairCap,blenderHairCap,locks,arms,lids,hauntedFace,originalHead,blenderHead,eyePivots,mouth,contacts};
}

export function poseTekeTeke(rig,f,contactLead=0){
  const motion=rig.contacts&&f>=72&&f<90?key(f,[[72,72],[79,72],[90,90]]):f;
  const depth=key(motion,[[28,-.57],[44,-.56],[53,-.51],[63,-.15],[68,-.15],[77,.225],[81,.255],
    [87,.58],[90,.88],[94,.95],[101,1.085],[110,.99,true],[129,1.01],[179,1.015]]);
  const y=key(motion,[[28,.42],[44,.422],[53,.36],[63,.47],[68,.367],[77,.465],[83,.43],[90,.55],
    [94,.435],[101,.43],[110,.459],[129,.46],[179,.449]]);
  const shift=key(motion,[[44,0],[53,-.075],[63,-.028],[68,.086],[77,.03],[86,-.075],[90,.079],[103,.023],[179,0]]);
  const roll=key(motion,[[44,.01],[53,-.14],[63,-.05],[68,.14],[77,.051],[84,-.059],[90,-.15],[97,-.087],[128,-.02]]);
  rig.torso.position.set(shift,y,depth);
  rig.torso.rotation.set(key(motion,[[44,.10],[53,.18],[64,.01],[68,.18],[79,.10],[90,.39],[99,.19],[113,.15]]),0,roll);
  rig.head.position.set(key(f,[[44,-.035],[68,.015],[90,-.095],[107,-.019]]),.461,
    key(f,[[44,.05],[80,.068],[87,-.034],[90,-.20],[97,-.07],[108,.046]]));
  rig.head.rotation.set(key(f,[[29,.25],[44,.02],[53,.17],[68,.10],[80,.027],[90,.45],[99,.27],[110,.025]]),.044*Math.sin(f*.074),-.082-roll*.29);
  if(rig.hauntedFace){
    const eyeHold=key(motion,[[28,.23],[41,.055],[49,.065],[75,.045],[85,.155],[89,.46],[96,.45],[106,.076],[179,.072]]);
    rig.head.rotation.x=eyeHold;
    rig.head.rotation.z=-.079-roll*.78;
    rig.head.rotation.y=key(f,[[28,-.11],[41,0],[85,-.005],[90,.11],[104,0]]);
    animateHauntedFace(rig.hauntedFace,f);
  }
  if(rig.blenderHead){
    const reveal=f>=34;
    rig.originalHead.visible=!reveal;
    rig.blenderHead.visible=reveal;
    rig.neck.position.z=reveal?.022:.068;
    rig.neck.scale.z=reveal?.072:.087;
    rig.hairCap.geometry=reveal?rig.blenderHairCap:unitSphere;
    const gaze=key(f,[[34,.14],[42,-.060,true],[87,-.036],[90,.054],[102,-.018,true]]);
    for(const eye of rig.eyePivots)eye.rotation.set(gaze,.034,0,'YXZ');
    rig.mouth.morphTargetInfluences[rig.mouth.morphTargetDictionary.CrookedSmile]=
      key(f,rig.contacts?[[71,0],[78,.34,true],[84,1,true],[91,.58],[101,.73],[117,.17,true]]:
        [[65,0],[73,.15],[85,1,true],[91,.58],[101,.73],[117,.17,true]]);
  }
  rig.locks.rotation.x=key(f,[[45,0],[53,.08],[58,-.11],[68,.11],[75,-.12],[90,-.22],[96,.16],[114,0]]);
  rig.locks.rotation.z=key(f,[[45,0],[52,.048],[62,.035],[68,-.065],[78,-.045],[91,.112],[111,.006]]);
  const blink=(f===43||f===44||f===108||f===109)?.16:f===42||f===107?.63:1;
  for(const {e,iris,pupil} of rig.lids){
    e.scale.y=.019*blink; iris.scale.y=.020*blink; pupil.scale.y=.015*blink;
  }
  rig.torso.updateMatrixWorld(true);
  const catchWeight=rig.blenderHead?key(f,[[94,0],[101,.58],[106,1,true]]):0;
  for(const arm of rig.arms){
    const left=arm.side<0;
    const ez=left ? key(motion,[[28,-.24],[47,-.24],[53,.127],[64,.127],[68,.18],[77,.49],
      [85,.76],[90,.92],[98,1.27],[106,1.34],[179,1.34]]) :
      key(motion,[[28,-.17],[54,-.17],[60,.07],[68,.52],[77,.52],[83,.64],[90,.88],[97,1.19],[106,1.38],[179,1.38]]);
    const ey=left ? key(motion,[[45,.109],[49,.23],[53,.11],[64,.11],[72,.22],[77,.149],
      [84,.232],[90,.261],[97,.155],[105,.126]]) :
      key(motion,[[45,.115],[57,.124],[63,.264],[68,.11],[77,.11],[85,.21],[90,.270],[96,.155],[105,.13]]);
    const ex=arm.side*(left?key(motion,[[45,.41],[53,.422],[64,.422],[79,.372],[96,.409]]):
      key(motion,[[45,.42],[61,.45],[68,.397],[77,.397],[92,.40],[107,.43]]));
    const shoulder=rig.torso.localToWorld(V(arm.side*.31,.05,.094));
    if(!left){
      shoulder.z += .17 * key(f,[[82,0],[90,1],[99,0]]) + contactLead;
      shoulder.y += .049 * key(f,[[82,0],[90,1],[105,0]]);
    }
    const elbow=V(ex,ey,ez);
    const wrist=V(ex-arm.side*.019,Math.max(.055,ey-.051),ez+key(f,[[30,.202],[80,.202],[85,.169],[90,.090],[102,.22]]));
    const brace=rig.contacts&&left?key(f,[[70,0],[72,1,true],[79,1],[84,0,true]]):0;
    if(brace){
      elbow.lerp(V(-.398,.115,.313),brace);
      wrist.lerp(V(-.380,.025,.501),brace);
    }
    if(f>=85&&f<=90)wrist.z=Math.min(wrist.z,1.035);
    if(catchWeight){
      const x=arm.side*(left?.390:.414);
      elbow.lerp(V(x,.120,left?1.145:1.17),catchWeight);
      wrist.lerp(V(x,rig.contacts?.026:.045,left?1.325:1.344),catchWeight);
    }
    arm.shoulder.position.copy(shoulder);
    arm.elbow.position.copy(elbow);
    segment(arm.sleeve,shoulder,elbow,.119,.115);
    segment(arm.forearm,elbow,wrist,.089,.09);
    segment(arm.cuff,wrist.clone().lerp(elbow,.23),wrist,.093,.091);
    arm.hand.root.position.copy(wrist);
    arm.hand.root.rotation.z=-arm.side*.087;
    arm.hand.root.rotation.x=T.MathUtils.lerp(T.MathUtils.lerp(
      key(f,[[44,-.11],[50,.19],[53,-.13],[62,.12],[68,-.14],[85,.26],[91,.49],[110,-.12]]),.04,brace),.09,catchWeight);
    arm.hand.fingers.forEach((p,i)=>{
      const plant=left?f>=53&&f<=64:f>=68&&f<=77;
      p.rotation.x=plant?-.08:.14+i*.04;
      if(f>=102)p.rotation.x=key(f,[[102,.11],[108,-.21],[126,.11]]);
      if(brace)p.rotation.x=T.MathUtils.lerp(p.rotation.x,.22+(i%3)*.073,brace*key(f,[[72,0],[78,1,true],[82,1]]));
      p.rotation.x=T.MathUtils.lerp(p.rotation.x,-.038,catchWeight);
    });
    arm.patches.forEach((p,i)=>{
      if(left){
        p.position.copy(wrist).add(V((i%3-1)*.036,.047+grain(i)*.037,-.040-i*.017));
        p.scale.set(.019+grain(i)*.012,.02,.007);
      }else{
        const x=(i%4-1.5)*.029;
        const y=.035-i*.010;
        const z=.151*Math.sqrt(Math.max(.05,1-(x/.16)**2-(y/.153)**2));
        p.position.copy(shoulder).add(V(x,y,z+.0015));
        p.rotation.y=x/.162;
        p.rotation.x=-y/.154;
        if(rig.blenderHead){
          if(f>=34)p.scale.set(.018+grain(i)*.013,.017+grain(i+1)*.013,.002);
          else p.scale.set(.018+grain(i)*.017,.025+grain(i+1)*.014,.006);
        }
      }
    });
  }
}
