import {THREE as T} from '../../../../../tools/remotion/scene-runtime.js';
import {key} from '../../../motion-math.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);
const sphere=new T.SphereGeometry(1,28,18);
const limb=new T.CylinderGeometry(.82,1,1,23);

function link(node,start,end,width,depth=width){
  const axis=end.clone().sub(start);
  node.position.copy(start).lerp(end,.5);
  node.quaternion.setFromUnitVectors(up,axis.clone().normalize());
  node.scale.set(width,axis.length(),depth);
}

export function buildMothman(scene,asset){
  const root=asset.getObjectByName('Mothman');
  const head=root?.getObjectByName('MothHead');
  const torso=root?.getObjectByName('Thorax');
  const foot=root?.getObjectByName('Talons');
  const wings=['L','R'].map(side=>root?.getObjectByName('Wing_'+side));
  const eyes=['L','R'].map(side=>head?.getObjectByName('Eye_'+side));
  if(!root||!head||!torso||!foot||wings.some(wing=>!wing)||eyes.some(eye=>!eye)){
    throw new Error('Mothman GLB needs the body, head, eyes, wings, and talons');
  }
  scene.add(root);
  const material=torso.children[0].material;
  const mesh=geometry=>{
    const node=new T.Mesh(geometry,material);
    root.add(node);
    return node;
  };
  const eyeMaterials=[];
  eyes.forEach(eye=>eye.traverse(node=>{
    if(node.isMesh&&node.name.startsWith('Ruby_cornea')){
      node.material=node.material.clone();
      eyeMaterials.push(node.material);
    }
  }));
  const legs=[-1,1].map(side=>{
    const talons=side===1?foot:foot.clone(true);
    root.add(talons);
    const knee=mesh(sphere);
    knee.scale.set(.092,.086,.080);
    return {side,talons,upper:mesh(limb),lower:mesh(limb),knee};
  });
  const arms=[-1,1].map(side=>{
    const wrist=mesh(sphere);
    wrist.scale.set(.048,.095,.042);
    return {side,upper:mesh(limb),lower:mesh(limb),wrist};
  });
  return {root,head,torso,eyes,eyeMaterials,wings,legs,arms};
}

export function poseMothman(rig,frame,{solo=false}={}){
  const load=key(frame,[[0,0],[77,0],[98,.72,true],[107,.85],[148,1,true],[269,.94]]);
  const spread=key(frame,[[0,0],[107,0],[125,.26,true],[157,.84,true],[175,1,true],[269,1]]);
  const follow=solo
    ?key(frame,[[0,-.19],[171,-.19],[194,-.08],[216,.027,true],[269,.027]])
    :key(frame,[[0,-.14],[143,-.14],[163,.01,true],[194,.05],[250,.35,true]]);
  const incline=solo?key(frame,[[214,0],[230,.17],[254,1,true],[269,1]]):0;
  const fold=solo?key(frame,[[216,0],[229,.32,true],[245,.48,true],[269,.48]]):0;
  const shoulderShift=solo?key(frame,[[34,0],[58,.020,true],[80,0,true]]):0;
  const z=.39+.10*load;
  rig.torso.position.set(0,1.176+.022*load-.04*incline,z+.165*incline);
  rig.torso.rotation.x=.39*incline;
  rig.head.position.set(.012+.029*incline,1.746+.030*load-.18*incline,z+.055+.53*incline);
  rig.head.rotation.set(.104-.07*spread+.068*incline,follow,-.085+.049*spread-.054*incline,'YXZ');
  for(const eye of rig.eyes)eye.rotation.y=follow*.51;
  for(const material of rig.eyeMaterials)material.emissiveIntensity=.22+.29*spread;
  rig.wings.forEach((wing,i)=>{
    const side=i===0?-1:1;
    wing.position.set(side*.132,1.45+.016*load+side*shoulderShift-.065*incline,z-.105+.23*incline);
    const slight=side>0?.033*(1-spread):0;
    wing.rotation.set(.025*spread,side*(1.39-1.38*spread+slight+(side<0?fold:0)),side*(.070-.027*spread),'YXZ');
  });
  for(const leg of rig.legs){
    const s=leg.side;
    const move=s===1?key(frame,[[0,0],[80,0],[98,1,true]]):0;
    const lift=Math.sin(Math.PI*move)*.145;
    leg.talons.position.set(s*(.184+.144*move),.001+.025*move+lift,s>0?.44+.466*move:.25);
    leg.talons.rotation.y=s*.091;
    const hip=v(s*.115,.94,z-.026+.07*incline);
    const ankle=leg.talons.position.clone().add(v(0,.075,-.008));
    const knee=hip.clone().lerp(ankle,.59).add(v(s*.047,.016,.16));
    leg.knee.position.copy(knee);
    link(leg.upper,knee,hip,.095,.083);
    link(leg.lower,ankle,knee,.058,.055);
  }
  for(const arm of rig.arms){
    const s=arm.side;
    const shoulder=v(s*.196,1.395+.034*spread+s*shoulderShift-.06*incline,z+.006+.24*incline);
    const elbow=v(s*(.236+.075*spread),1.115,z+.099+.13*incline);
    const wrist=v(s*(.215+.062*spread),.922+.116*spread,z+.154+.10*incline);
    arm.wrist.position.copy(wrist).add(v(0,-.058,.011));
    link(arm.upper,elbow,shoulder,.071,.060);
    link(arm.lower,wrist,elbow,.053,.047);
  }
  rig.root.updateMatrixWorld(true);
}
