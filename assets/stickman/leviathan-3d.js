import {THREE} from '../../tools/remotion/scene-runtime.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const ink = new THREE.MeshStandardMaterial({color:'#19282a',roughness:.78});
const rim = new THREE.MeshStandardMaterial({color:'#969889',roughness:.82});
const plate = new THREE.MeshStandardMaterial({color:'#465657',roughness:.87,flatShading:true});
const skin = new THREE.MeshStandardMaterial({
  vertexColors:true,color:'#ffffff',roughness:.73,metalness:.045,side:THREE.DoubleSide,
});
const brass = new THREE.MeshStandardMaterial({color:'#8d7253',metalness:.42,roughness:.63});
const cold = new THREE.Color('#294047');
const warm = new THREE.Color('#667871');
const dark = new THREE.Color('#273638');
const cloud = new THREE.MeshStandardMaterial({
  color:'#aacabf',roughness:.47,emissive:'#515d52',emissiveIntensity:.14,
});
const normalEye = new THREE.MeshStandardMaterial({color:'#596453',roughness:.48});
const seedSkull = [
  [-.91,.77,.88,.06],[-.65,.95,.96,.07],[-.26,1.02,.86,.065],
  [.08,.93,.70,.022],[.38,.79,.56,.01],[.66,.67,.44,-.01],
  [.87,.54,.30,-.023],[1.01,.29,.175,-.04],[1.09,0,0,-.043],
];

function surface(parent,geometry,material) {
  const mesh=new THREE.Mesh(geometry,material);
  parent.add(mesh);
  return mesh;
}

function tube(parent,points,width,material) {
  return surface(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,width,8,false),material);
}

function crestGeometry() {
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([
    -.14,-.12,.21, .14,-.12,.21, .18,-.10,-.32, -.18,-.10,-.32,
    0,.13,.07, -.015,.23,-.18, 0,.08,-.38,
  ],3));
  geometry.setIndex([0,1,4,0,4,5,0,5,3,1,2,5,1,5,4,3,5,6,2,6,5,2,3,6,0,3,2,0,2,1]);
  geometry.computeVertexNormals();
  return geometry;
}

function ringSurface(rings,slices) {
  const geometry=new THREE.BufferGeometry();
  const positions=new Float32Array(rings*slices*3);
  const colors=new Float32Array(positions.length);
  const indices=[];
  for (let r=0;r<rings-1;r++) for(let i=0;i<slices;i++) {
    const a=r*slices+i, b=r*slices+(i+1)%slices;
    indices.push(a,a+slices,b,b,a+slices,b+slices);
  }
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geometry.setIndex(indices);
  return geometry;
}

function skinColor(geometry,offset,x,y,z,top) {
  const grain=Math.sin(x*29+z*6.3)*Math.cos(y*39+z*18)*.055;
  const patch=Math.sin(x*3.9+z*2.2)*Math.sin(z*7-y*3.5)*.14;
  const lit=Math.max(0,Math.min(1,.22+.66*top+patch+grain));
  const mottled=cold.clone().lerp(warm,lit);
  mottled.lerp(dark,.17*Math.max(0,Math.cos(x*10+z*15)));
  geometry.attributes.color.setXYZ(offset,mottled.r,mottled.g,mottled.b);
}

function makeSkull() {
  const group=new THREE.Group();
  const slices=80;
  const geometry=ringSurface(seedSkull.length,slices);
  for (const [r,[z0,w,h,center]] of seedSkull.entries()) for(let i=0;i<slices;i++){
    const angle=i/slices*Math.PI*2;
    const s=Math.sin(angle),c=Math.cos(angle);
    const x=Math.sign(c)*Math.abs(c)**.82*w*(1+.023*s+.019*Math.sin(z0*9+angle*3));
    const y=center+Math.sign(s)*Math.abs(s)**(s>0?1.16:.81)*h*(s>0?.92:.57)
      -.046*Math.max(0,-c)*Math.abs(s);
    const z=z0+Math.exp(-((z0-.53)**2)*10)*.049*Math.sin(5.2*x+.5);
    const index=r*slices+i;
    geometry.attributes.position.setXYZ(index,x,y,z);
    skinColor(geometry,index,x,y,z,Math.max(0,s));
  }
  geometry.computeVertexNormals();
  const form=surface(group,geometry,skin);
  const ray=new THREE.Raycaster();
  const front=(x,y,offset=.012)=>{
    ray.set(V(x,y,3),V(0,0,-1));
    const hit=ray.intersectObject(form,false)[0];
    return V(x,y,(hit?.point.z??.55)+offset);
  };
  const sidePoint=(side,y,z,offset=.011)=>{
    ray.set(V(3*side,y,z),V(-side,0,0));
    const hit=ray.intersectObject(form,false)[0];
    return V((hit?.point.x??side*.89)+offset*side,y,z);
  };
  const seam=[
    [-.67,-.204],[-.51,-.167],[-.34,-.146],[-.16,-.137],[.071,-.143],
    [.28,-.165],[.43,-.156],[.60,-.189],[.69,-.230],
  ].map(([x,y])=>front(x,y,.011));
  tube(group,seam,.011,ink);

  for (const side of [-1,1]) {
    const x=side*(side<0?.524:.565);
    const y=side<0?.267:.225;
    const eyePoint=front(x,y,.011);
    const socket=surface(group,new THREE.SphereGeometry(1,24,16),ink);
    socket.position.copy(eyePoint);
    socket.scale.set(.093,.034,.020);
    socket.rotation.z=.33*side;
    const eye=surface(group,new THREE.SphereGeometry(1,20,16),side<0?cloud:normalEye);
    eye.position.copy(eyePoint).add(V(.009*side,-.004,.018));
    eye.scale.set(.054,.016,.010);
    eye.rotation.z=.33*side;
    const pupil=surface(group,new THREE.SphereGeometry(1,12,8),ink);
    pupil.position.copy(eye.position).add(V(.011*side,.001,.009));
    pupil.scale.set(.005,side<0?.008:.013,.004);
    tube(group,[[x-.118,y+.030],[x-.039,y+.051],[x+.039,y+.062],[x+.118,y+.05]]
      .map(([a,b])=>front(a,b,.028)),.035,plate);
    for(const offset of [-.57,-.36,-.15]) {
      tube(group,[[.43,offset-.142],[.24,offset-.023],[.049,offset],[-.259,offset-.095]]
        .map(([a,b])=>sidePoint(side,a,b)),.027,ink);
    }
  }
  for(const dx of [0,.082]) {
    tube(group,[[.26+dx,.463],[.13+dx,.371],[.149+dx,.318],[.061+dx,.239]]
      .map(([x,y])=>front(x,y,.018)),.010,rim);
  }
  const railing=new THREE.Group();
  railing.position.copy(sidePoint(1,-.19,.35,.041));
  group.add(railing);
  tube(railing,[V(0,.08,0),V(.021,-.197,.13),V(.13,-.256,.49),V(.128,-.041,.48)],.026,brass);
  tube(railing,[V(.037,-.154,.041),V(.17,-.221,.57)],.023,brass);
  const crown=surface(group,crestGeometry(),plate);
  crown.position.set(0,.814,-.42);
  crown.scale.set(1.44,1.04,1.16);
  return {group,railing};
}

const smooth = p => p*p*(3-2*p);
const clamp = x => Math.max(0,Math.min(1,x));
const ease = (t,a,b) => smooth(clamp((t-a)/(b-a)));

export function makeLeviathan3D(scene) {
  const {group:skull,railing}=makeSkull();
  scene.add(skull);
  const rings=36, slices=38;
  const geometry=ringSurface(rings,slices);
  for (let r=0;r<rings;r++) for(let i=0;i<slices;i++) {
    const angle=i/slices*Math.PI*2;
    skinColor(geometry,r*slices+i,Math.cos(angle),Math.sin(angle),r*.23,Math.max(0,Math.sin(angle)));
  }
  const body=surface(scene,geometry,skin);
  body.frustumCulled=false;
  const scutes=Array.from({length:8},()=>surface(scene,crestGeometry(),plate));
  const foamGeometry=new THREE.BufferGeometry();
  const foamData=new Float32Array(28*6);
  foamGeometry.setAttribute('position',new THREE.BufferAttribute(foamData,3));
  const foam=new THREE.LineSegments(foamGeometry,new THREE.LineBasicMaterial({
    color:'#cee7d8',transparent:true,opacity:.67,depthWrite:false,
  }));
  scene.add(foam);
  foam.frustumCulled=false;
  foam.renderOrder=7;
  return {skull,railing,body,scutes,rings,slices,foam,foamData};
}

export function poseLeviathan3D(model,{x,y,z,turn,time,waterY,push}) {
  const {skull,railing,body,scutes,rings,slices,foam,foamData}=model;
  const yaw=-1.64*turn;
  skull.position.set(x,y,z);
  skull.rotation.set(-.08*push,yaw,-.066*push,'YXZ');
  railing.rotation.x=.22*Math.sin(Math.max(0,time-2.24)*23)*Math.exp(-5*Math.max(0,time-2.24));
  const geometry=body.geometry;
  const sections=[];
  const center=V(x-Math.sin(yaw)*.39,y-.06,z-Math.cos(yaw)*.39);
  for(let r=0;r<rings;r++) {
    const p=r/(rings-1);
    const heading=-1.64*ease(turn,Math.min(.63,p*.71),1)+.32*Math.sin(p*4+time*.83)*p*turn;
    if(r>0) center.add(V(-Math.sin(heading)*.165,0,-Math.cos(heading)*.165));
    const w=(.89+.19*ease(p,.01,.24))*(1-.98*ease(p,.39,1));
    const h=(.81+.42*ease(p,.05,.26))*(1-.96*ease(p,.47,1));
    const cy=y-.17-.24*p+.225*push*ease(p,.03,.16)*(1-ease(p,.27,.68));
    sections.push({x:center.x,z:center.z,w,yaw:heading,crest:cy+.89*h});
    for(let i=0;i<slices;i++) {
      const angle=i/slices*Math.PI*2;
      const s=Math.sin(angle);
      const side=Math.cos(angle)*w;
      geometry.attributes.position.setXYZ(r*slices+i,center.x+Math.cos(heading)*side,
        cy+Math.sign(s)*Math.abs(s)**(s>0?1.29:.88)*h*(s>0?.89:.67),
        center.z-Math.sin(heading)*side);
    }
  }
  geometry.attributes.position.needsUpdate=true;
  geometry.computeVertexNormals();
  scutes.forEach((scute,i)=>{
    const part=sections[4+i*3];
    const taper=1-.058*i;
    scute.position.set(part.x,part.crest-.049,part.z);
    scute.rotation.y=part.yaw;
    scute.scale.set(taper*(i<2?1.20:1),taper*(i<3?1.28:1),.87*taper);
  });
  for(let i=0;i<28;i++) {
    const side=i%2 ? 1 : -1;
    const t=(i*.271+time*.34)%1;
    const row=Math.floor(t*26);
    const section=sections[row];
    const next=sections[row+1];
    const spread=section.w*1.09+.18+.16*Math.sin(i*4.23+time*2.6);
    const ax=section.x+side*spread*Math.cos(section.yaw);
    const az=section.z-side*spread*Math.sin(section.yaw);
    const bx=next.x+side*(spread+.09)*Math.cos(next.yaw);
    const bz=next.z-side*(spread+.09)*Math.sin(next.yaw);
    foamData.set([ax,waterY+.075,az,bx,waterY+.075,bz],i*6);
  }
  foam.geometry.attributes.position.needsUpdate=true;
  foam.material.opacity=.21+.34*push+.16*turn;
}
