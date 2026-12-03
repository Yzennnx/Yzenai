import * as T from 'three';
import roster from '../../../assets/stickman/roster.json' with {type:'json'};

export const POD_SPACING=2.46;
const selectionIndex=8;
export const ROSTER_LAP_LENGTH=POD_SPACING*roster.killers.length;

export function selectionRoster(winner){
  const slots=roster.killers;
  const winnerIndex=slots.findIndex(({id})=>id===winner);
  const offset=(winnerIndex-selectionIndex+slots.length)%slots.length;
  return slots.map((_,i)=>({...slots[(i+offset)%slots.length],x:(i-selectionIndex)*POD_SPACING}));
}

export function repeatRoster(slots){
  return [...slots.map(slot=>({...slot,x:slot.x-ROSTER_LAP_LENGTH,firstPass:true})),...slots];
}

export const CONTAINMENT_ROSTER=selectionRoster('teke');
export const TWO_PASS_ROSTER=repeatRoster(CONTAINMENT_ROSTER);
export const BLACK_SHUCK_ROSTER=selectionRoster('shuck');
export const BLACK_SHUCK_TWO_PASS=repeatRoster(BLACK_SHUCK_ROSTER);

const sphere=new T.SphereGeometry(1,20,14);
const up=new T.Vector3(0,1,0);
const p3=p=>new T.Vector3(...p);
const material=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness});
const glow=color=>new T.MeshBasicMaterial({color});
function mesh(root,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;
}
function part(root,mat,at,scale){
  const m=mesh(root,sphere,mat,...at);m.scale.set(...scale);return m;
}
function bridge(root,mat,a,b,rx,rz=rx){
  const av=p3(a),bv=p3(b),dir=bv.clone().sub(av);
  const m=part(root,mat,av.lerp(bv,.5).toArray(),[rx,dir.length()*.60,rz]);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
}
function taper(root,mat,a,b,ra,rb){
  const av=p3(a),bv=p3(b),dir=bv.clone().sub(av);
  const m=mesh(root,new T.CylinderGeometry(rb,ra,dir.length(),10),mat,...av.lerp(bv,.5).toArray());
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
}
function plate(root,mat,vertices,z,depth=.035){
  const s=new T.Shape();
  vertices.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  return mesh(root,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.017,
    bevelSize:.024,bevelSegments:2,steps:1}),mat,0,0,z);
}
function dress(root,mat,bottom,top,width,cuff,z){
  const points=[
    [width*.83,0],[width,.071],[width*.72,(top-bottom)*.55],[cuff,top-bottom],[0,top-bottom],
  ].map(([r,y])=>new T.Vector2(r,y));
  const m=mesh(root,new T.LatheGeometry(points,21),mat,0,bottom,z);
  return m;
}
function faceEyes(parent,eye,x,y,z,separation=.13){
  for(const side of [-1,1])part(parent,eye,[x+side*separation*.5,y,z],[.023,.017,.023]);
}
function headPivot(root,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);return g;
}
function canine(root,palette,horse=false){
  const {coal,mid,mane}=palette;
  const scale=horse?1.18:1;
  const g=new T.Group();g.scale.setScalar(scale);g.rotation.y=horse?-.80:-.41;root.add(g);
  const bodyY=horse?.84:.57;
  part(g,coal,[0,bodyY,-.12],[horse?.246:.255,horse?.285:.217,horse?.60:.55]);
  part(g,mid,[0,bodyY+.024,.23],[.263,horse?.255:.207,.271]);
  bridge(g,coal,[0,bodyY,.20],[0,bodyY+.31,.45],horse?.174:.185,.20);
  const head=headPivot(g,0,bodyY+.25,.47);
  part(head,mid,[0,.056,.055],[horse?.139:.144,horse?.208:.13,.170]);
  part(head,coal,[0,-.045,.189],[horse?.11:.126,horse?.129:.093,.178]);
  for(const side of [-1,1]){
    taper(head,coal,[side*.092,.131,.01],[side*.123,horse?.28:.255,-.025],.065,.009);
    for(const front of [-1,1]){
      const x=side*.172,z=front*.32+side*.036;
      bridge(g,coal,[x,bodyY,z],[x,bodyY*.48,z+.06*front],horse?.081:.092);
      taper(g,mid,[x,bodyY*.52,z+.07*front],[x,.087,z+.066],horse?.059:.076,.045);
      part(g,mane,[x,.056,z+.111],[horse?.077:.081,.057,.118]);
    }
  }
  const tail=bridge(g,mane,[0,bodyY+.07,-.60],[0,bodyY-.12,-.84],.068,.061);
  tail.rotation.x-=.18;
  part(head,horse?palette.ivory:palette.amber,[.101,.072,.13],[.026,.020,.022]);
  if(horse){
    const hair=bridge(g,mane,[0,bodyY+.12,.22],[0,bodyY+.43,.42],.094,.15);
    hair.position.z-=.053;
  }
  return g;
}
function humanoid(root,palette,id){
  const {coal,mid,ivory,cloth,red}=palette;
  const mimic=id==='mimic', tall=id==='tall', mary=id==='mary', mask=id==='mask';
  const shoulder=tall?2.18:mimic?1.67:1.63;
  const headY=tall?2.37:mimic?1.88:1.89;
  const body=mask?cloth:tall?ivory:mary?cloth:coal;
  if(tall||mary||mask){
    dress(root,body,.066,shoulder,tall?.355:.384,tall?.23:.195,-.01);
    for(const side of [-1,1])bridge(root,mid,[side*.115,.12,0],[side*.167,.055,.072],.076);
  }else{
    part(root,body,[0,1.187,.02],[.255,.49,.183]);
    for(const side of [-1,1]){
      const knee=[side*.178,.49,.159-(side+1)*.091],ankle=[side*.194,.079,.17];
      bridge(root,coal,[side*.137,.89,.04],knee,.101,.098);
      taper(root,mid,knee,ankle,.089,.059);
      part(root,coal,[ankle[0],.055,ankle[2]+.052],[.086,.051,.135]);
    }
  }
  part(root,body,[0,shoulder-.15,.09],[tall?.251:.252,.25,.15]);
  for(const side of [-1,1]){
    const elbow=[side*(mimic?.39:.32),shoulder-(mimic?.21:.29),mimic?.064:.043];
    const wrist=[side*(mimic?.53:.256),shoulder-(tall?.71:mimic?.56:.55),-.02+side*.065];
    bridge(root,body,[side*.195,shoulder-.027,.028],elbow,tall?.066:.094);
    taper(root,body,elbow,wrist,tall?.065:.087,tall?.037:.046);
    part(root,mimic?mid:ivory,wrist,[.043,.087,.038]);
  }
  const head=headPivot(root,mimic?.13:0,headY,0);
  if(!mimic){
    part(head,coal,[0,.025,-.036],[.163,.205,.131]);
    if(mary)for(const side of [-1,1])bridge(head,coal,[side*.122,.09,-.02],[side*.142,-.32,.013],.067,.055);
  }
  part(head,mimic?mid:ivory,[0,0,.025],[mimic?.177:.129,mimic?.222:.160,.120]);
  if(mask)part(head,ivory,[0,-.054,.122],[.113,.063,.041]);
  if(tall){
    mesh(head,new T.CylinderGeometry(.158,.204,.111,25),ivory,0,.135,0);
    mesh(head,new T.CylinderGeometry(.363,.365,.022,38),ivory,0,.102,0);
  }
  if(mimic){
    faceEyes(head,palette.pale,.009,.041,.141,.132);
    part(head,coal,[.026,-.098,.135],[.096,.047,.021]);
    for(let i=0;i<7;i++)part(head,ivory,[-.036+i*.022,-.086,.144],[.009,.019,.008]);
    head.rotation.z=-.112;
  }
  if(mary||mask)faceEyes(head,mary?red:coal,0,.015,.126);
  return head;
}
function mirror(root,palette,includeFigure){
  const frame=material('#6a6271',.61);
  const glass=new T.MeshStandardMaterial({color:'#7d97a7',metalness:.58,roughness:.36});
  const g=new T.Group();g.position.set(.023,0,-.29);g.rotation.y=-.13;root.add(g);
  const pane=mesh(g,new T.BoxGeometry(.93,2.27,.026),glass,0,1.211,0);
  for(const side of [-1,1]){
    mesh(g,new T.BoxGeometry(.049,2.39,.069),frame,side*.489,1.211,.018);
    mesh(g,new T.BoxGeometry(1.012,.049,.069),frame,0,1.211+side*1.182,.018);
  }
  if(includeFigure){
    const reflection=new T.Group();g.add(reflection);
    reflection.position.z=.074;reflection.scale.set(.64,.99,.33);
    humanoid(reflection,palette,'mary');
  }
  return pane;
}
export function buildMimicMirror(root){
  const pane=mirror(root,{},false);
  pane.parent.position.set(-.36,0,-.35);
  pane.material.color.set('#343845');
  pane.material.roughness=.76;
  return pane;
}
function moth(root,palette){
  const {coal,mid,red}=palette;
  for(const sign of [-1,1]){
    const wing=plate(root,mid,[[.13,1.63],[.48,2.15],[.89,2.22],[.86,1.66],
      [.71,1.70],[.65,1.19],[.48,1.25],[.29,.91],[.19,1.15]].map(([x,y])=>[x*sign,y]),-.093);
    wing.rotation.y=sign*.20;
    bridge(root,coal,[sign*.16,1.59,-.035],[sign*.68,1.91,-.091],.023);
    bridge(root,coal,[sign*.105,.94,.021],[sign*.174,.41,.07],.10);
    taper(root,coal,[sign*.174,.49,.07],[sign*.19,.088,.14],.08,.042);
    part(root,coal,[sign*.19,.054,.21],[.074,.055,.139]);
  }
  part(root,coal,[0,1.34,.02],[.262,.43,.174]);
  part(root,coal,[0,1.76,.05],[.182,.188,.141]);
  faceEyes(root,red,0,1.79,.195,.137);
}
function flatwoods(root,palette){
  const {coal,mid,red,ivory}=palette;
  dress(root,coal,.099,1.65,.433,.221,0);
  for(let i=0;i<7;i++){
    const x=(i-3)*.106;
    taper(root,mid,[x,.206,.314-Math.abs(x)*.31],[x*.54,1.385,.241-Math.abs(x)*.32],.026,.014);
  }
  plate(root,coal,[[0,2.47],[.38,2.04],[.389,1.787],[.241,1.593],[-.241,1.593],[-.389,1.787],[-.38,2.04]],-.109,.14);
  part(root,red,[0,1.93,.083],[.196,.232,.076]);
  faceEyes(root,ivory,0,1.985,.159,.152);
}
function devil(root,palette){
  const {coal,mid,ivory,amber}=palette;
  part(root,coal,[0,1.34,.10],[.212,.355,.183]);
  bridge(root,mid,[0,1.41,.09],[0,1.78,.167],.135,.141);
  part(root,mid,[0,1.89,.194],[.121,.174,.153]);
  part(root,coal,[0,1.795,.278],[.103,.091,.117]);
  for(const side of [-1,1]){
    taper(root,ivory,[side*.093,2.014,.153],[side*.171,2.29,.08],.039,.007);
    plate(root,coal,[[.12,1.61],[.46,2.17],[.40,1.43],[.28,1.16],[.25,1.41]].map(([x,y])=>[x*side,y]),-.087);
    bridge(root,coal,[side*.17,1.32,.083],[side*.34,.81,.091],.065);
    taper(root,mid,[side*.12,1.06,.08],[side*.205,.613,.19],.089,.057);
    taper(root,coal,[side*.205,.613,.19],[side*.208,.231,-.016],.071,.038);
    taper(root,mid,[side*.208,.231,-.016],[side*.211,.075,.13],.056,.052);
    part(root,coal,[side*.211,.063,.176],[.080,.061,.09]);
  }
  faceEyes(root,amber,0,1.915,.329,.107);
  const a=[0,1.09,-.045], b=[.425,.51,.02], c=[.67,.41,.12];
  bridge(root,coal,a,b,.039);
  taper(root,mid,b,c,.039,.018);
  taper(root,mid,c,[.746,.53,.153],.024,.005);
  taper(root,mid,c,[.778,.36,.139],.024,.005);
}

function horseman(root,palette){
  const mount=canine(root,palette,true);
  const {coal,mid,ivory}=palette;
  part(mount,coal,[0,1.30,-.194],[.214,.335,.141]);
  plate(mount,coal,[[0,1.69],[.27,1.55],[.29,1.13],[.49,.73],[.14,.86],[-.36,.76],[-.27,1.22],[-.20,1.59]],-.31,.063);
  mesh(mount,new T.CylinderGeometry(.090,.13,.073,14),mid,0,1.657,-.151);
  for(const side of [-1,1]){
    bridge(mount,mid,[side*.181,1.51,-.11],[side*.25,1.19,.23],.063);
    bridge(mount,coal,[side*.18,1.13,-.146],[side*.29,.85,-.034],.089);
    taper(mount,mid,[side*.29,.85,-.034],[side*.257,.57,-.142],.066,.057);
  }
  part(mount,ivory,[.07,1.18,.269],[.102,.144,.079]);
}
export function buildPassingThreat(scene,slot){
  const root=new T.Group();root.position.set(slot.x,0,.12);scene.add(root);
  const palette={
    coal:material('#1c2029'),mid:material('#35363d'),mane:material('#121820'),cloth:material('#4a4853'),
    ivory:material('#c4beac'),amber:glow('#ffc287'),red:glow('#d6514a'),pale:glow('#c5dbe0'),
  };
  let head;
  switch(slot.id){
    case 'shuck':canine(root,palette);break;
    case 'tall':head=humanoid(root,palette,'tall');break;
    case 'flatwoods':flatwoods(root,palette);break;
    case 'devil':devil(root,palette);break;
    case 'mary':mirror(root,palette,true);break;
    case 'horseman':horseman(root,palette);break;
    case 'mask':head=humanoid(root,palette,'mask');break;
    case 'moth':moth(root,palette);break;
    case 'mimic':head=humanoid(root,palette,'mimic');mirror(root,palette,true);break;
    default:break;
  }
  return {root,head,id:slot.id};
}
